import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw);
};

const BOOKING_SELECT = `
  SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
         b.date, b.start_time AS startTime, b.end_time AS endTime
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

const DAY_MINUTES = 600;
const WEEK_DAYS = 5;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Trả về 5 ngày (Thứ Hai–Thứ Sáu) dạng YYYY-MM-DD, hoặc null nếu weekStart không hợp lệ.
const getWeekDays = (weekStart) => {
  if (typeof weekStart !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) return null;
  const [year, month, day] = weekStart.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));
  if (start.getUTCFullYear() !== year || start.getUTCMonth() !== month - 1 || start.getUTCDate() !== day) return null;
  if (start.getUTCDay() !== 1) return null;
  return Array.from({length: WEEK_DAYS}, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
};

// Chỉ đọc: chỉ chạy SELECT.
const buildOverview = (weekStart, days) => {
  const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
  const rows = db
    .prepare(
      `SELECT id, room_id AS roomId, owner, title, date, start_time AS startTime, end_time AS endTime, cancelled_at AS cancelledAt
       FROM bookings
       WHERE date BETWEEN ? AND ?
       ORDER BY date ASC, start_time ASC, id ASC`,
    )
    .all(days[0], days[days.length - 1]);

  const totals = {bookingCount: 0, bookedMinutes: 0, capacityMinutes: 0, cancelledCount: 0};
  const roomResults = rooms.map((room) => {
    const result = {
      id: room.id,
      name: room.name,
      capacity: room.capacity,
      bookedMinutes: 0,
      capacityMinutes: DAY_MINUTES * WEEK_DAYS,
      bookingCount: 0,
      cancelledCount: 0,
      days: days.map((date) => ({date, bookedMinutes: 0, bookings: []})),
    };
    for (const row of rows) {
      if (row.roomId !== room.id) continue;
      if (row.cancelledAt !== null) {
        result.cancelledCount += 1;
        continue;
      }
      const day = result.days.find((item) => item.date === row.date);
      if (!day) continue;
      const minutes = toMinutes(row.endTime) - toMinutes(row.startTime);
      day.bookedMinutes += minutes;
      day.bookings.push({id: row.id, startTime: row.startTime, endTime: row.endTime, title: row.title, owner: row.owner});
      result.bookedMinutes += minutes;
      result.bookingCount += 1;
    }
    totals.bookingCount += result.bookingCount;
    totals.bookedMinutes += result.bookedMinutes;
    totals.capacityMinutes += result.capacityMinutes;
    totals.cancelledCount += result.cancelledCount;
    return result;
  });

  return {weekStart, days, dayMinutes: DAY_MINUTES, rooms: roomResults, totals};
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/overview') {
    const weekStart = url.searchParams.get('weekStart');
    const days = getWeekDays(weekStart);
    if (!days) return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    return send(response, 200, buildOverview(weekStart, days));
  }
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const baseQuery = `${BOOKING_SELECT} WHERE b.cancelled_at IS NULL`;
    const rows = owner
      ? db.prepare(`${baseQuery} AND b.owner = ? ORDER BY b.date ASC, b.start_time ASC`).all(owner)
      : db.prepare(`${baseQuery} ORDER BY b.date ASC, b.start_time ASC`).all();
    return send(response, 200, rows);
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = body || {};
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND cancelled_at IS NULL AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const result = db
      .prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL')
      .run(new Date().toISOString(), id);
    if (result.changes === 0) {
      return send(response, 404, {error: 'Không tìm thấy'});
    }
    return send(response, 200, {ok: true});
  }
  const rescheduleMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/reschedule$/);
  if (request.method === 'PATCH' && rescheduleMatch) {
    const id = Number(rescheduleMatch[1]);
    let body;
    try {
      body = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {startTime, endTime} = body || {};
    if (!startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const existing = db
      .prepare('SELECT id, room_id, owner, title, date FROM bookings WHERE id = ? AND cancelled_at IS NULL')
      .get(id);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy'});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE room_id = ? AND date = ? AND cancelled_at IS NULL AND id != ? AND start_time < ? AND end_time > ?')
      .get(existing.room_id, existing.date, id, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }
    let newId;
    db.exec('BEGIN');
    try {
      const updated = db
        .prepare('UPDATE bookings SET cancelled_at = ? WHERE id = ? AND cancelled_at IS NULL')
        .run(new Date().toISOString(), id);
      if (updated.changes === 0) {
        db.exec('ROLLBACK');
        return send(response, 404, {error: 'Không tìm thấy'});
      }
      const inserted = db
        .prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
        .run(existing.room_id, existing.owner, existing.title, existing.date, startTime, endTime);
      newId = Number(inserted.lastInsertRowid);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    const booking = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(newId);
    return send(response, 200, {ok: true, booking});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
