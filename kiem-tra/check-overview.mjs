// Kiểm API /api/overview theo docs/design/tong-quan.md mục 6 và 8.
// Cách chạy: dữ liệu mẫu ban đầu (xóa server/data.db), `npm run server` đang chạy, rồi:
//   node check-overview.mjs            (kiểm trạng thái ban đầu)
//   node check-overview.mjs --sau-huy  (sau khi hủy "Họp nhóm tuần")
const BASE = process.env.OVERVIEW_URL || 'http://localhost:5191/api/overview';
const afterCancel = process.argv.includes('--sau-huy');
let failed = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ĐẠT ' : 'LỖI '} ${name}${ok ? '' : `  -> ${detail}`}`);
  if (!ok) failed++;
};

for (const bad of ['?weekStart=2026-12-15', '?weekStart=abc', '?weekStart=2026-02-30', '']) {
  const r = await fetch(BASE + bad);
  check(`400 với "${bad || '(thiếu weekStart)'}"`, r.status === 400, `nhận ${r.status}`);
}

const r = await fetch(`${BASE}?weekStart=2026-12-14`);
check('200 với weekStart=2026-12-14', r.status === 200, `nhận ${r.status}`);
const d = await r.json();
const days = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'];
check('days đủ 5 ngày', JSON.stringify(d.days) === JSON.stringify(days), JSON.stringify(d.days));
check('dayMinutes = 600', d.dayMinutes === 600, d.dayMinutes);
check('đủ 3 phòng theo id', JSON.stringify(d.rooms?.map((x) => x.id)) === '[1,2,3]', JSON.stringify(d.rooms?.map((x) => x.id)));

const expect = afterCancel
  ? {1: [0, 0, 1, []], 2: [60, 1, 0, [3]], 3: [90, 1, 0, [2]]}
  : {1: [60, 1, 0, [1]], 2: [60, 1, 0, [3]], 3: [90, 1, 0, [2]]};
for (const room of d.rooms ?? []) {
  const [mins, count, cancelled, ids] = expect[room.id];
  check(`${room.name}: bookedMinutes ${mins}`, room.bookedMinutes === mins, room.bookedMinutes);
  check(`${room.name}: bookingCount ${count}`, room.bookingCount === count, room.bookingCount);
  check(`${room.name}: cancelledCount ${cancelled}`, room.cancelledCount === cancelled, room.cancelledCount);
  check(`${room.name}: capacityMinutes 3000`, room.capacityMinutes === 3000, room.capacityMinutes);
  check(`${room.name}: đủ 5 ngày`, room.days?.length === 5, room.days?.length);
  const got = room.days?.flatMap((x) => x.bookings.map((b) => b.id)) ?? [];
  check(`${room.name}: lịch còn hiệu lực ${JSON.stringify(ids)}`, JSON.stringify(got) === JSON.stringify(ids), JSON.stringify(got));
}
const t = d.totals ?? {};
const tExp = afterCancel ? [2, 150, 1] : [3, 210, 0];
check(`totals.bookingCount ${tExp[0]}`, t.bookingCount === tExp[0], t.bookingCount);
check(`totals.bookedMinutes ${tExp[1]}`, t.bookedMinutes === tExp[1], t.bookedMinutes);
check('totals.capacityMinutes 9000', t.capacityMinutes === 9000, t.capacityMinutes);
check(`totals.cancelledCount ${tExp[2]}`, t.cancelledCount === tExp[2], t.cancelledCount);

console.log(failed ? `\n${failed} mục LỖI` : '\nTất cả ĐẠT');
process.exit(failed ? 1 : 0);
