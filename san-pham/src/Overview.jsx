import {useEffect, useState} from 'react';
import {formatDate} from './formatDate.js';

const toIsoDate = (date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// Thứ Hai của tuần chứa hôm nay (theo giờ máy).
const getCurrentMonday = () => {
  const today = new Date();
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
};

const addDays = (date, amount) => {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + amount);
  return next;
};

const percent = (booked, capacity) => Math.round((booked / capacity) * 100);

const formatHours = (minutes) =>
  (minutes / 60).toLocaleString('vi-VN', {maximumFractionDigits: 1});

const isShort = (minutes) => minutes > 0 && minutes < 60;

// Thời lượng dưới 60 phút hiện bằng phút ("2 phút"), còn lại bằng giờ ("1,5 giờ").
const formatDuration = (minutes) => (isShort(minutes) ? `${minutes} phút` : `${formatHours(minutes)} giờ`);

// "x / y giờ"; nếu x dưới 60 phút thì "x phút / y giờ".
const formatUsage = (booked, capacity) =>
  isShort(booked)
    ? `${booked} phút / ${formatHours(capacity)} giờ`
    : `${formatHours(booked)} / ${formatHours(capacity)} giờ`;

// Ô hoặc phòng có lịch mà % làm tròn ra 0 thì hiện "<1%".
const formatPercent = (booked, capacity) => {
  const value = percent(booked, capacity);
  return booked > 0 && value === 0 ? '<1%' : `${value}%`;
};

// Trắng chỉ dành cho ô không có lịch nào; ô có lịch luôn từ level-1 trở lên.
const levelClass = (value, hasBookings) => {
  if (!hasBookings) return 'overview-cell level-0';
  if (value >= 80) return 'overview-cell level-3';
  if (value >= 50) return 'overview-cell level-2';
  return 'overview-cell level-1';
};

export default function Overview() {
  const [monday, setMonday] = useState(getCurrentMonday);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const weekStart = toIsoDate(monday);
  const weekEnd = toIsoDate(addDays(monday, 4));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/overview?weekStart=${weekStart}`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Không tải được tổng quan');
        return result;
      })
      .then((result) => {
        if (active) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setData(null);
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [weekStart]);

  return (
    <section className="overview">
      <div className="overview-week">
        <button type="button" className="btn-secondary" onClick={() => setMonday((prev) => addDays(prev, -7))}>
          ‹ Tuần trước
        </button>
        <strong>
          {formatDate(weekStart)} – {formatDate(weekEnd)}
        </strong>
        <button type="button" className="btn-secondary" onClick={() => setMonday((prev) => addDays(prev, 7))}>
          Tuần sau ›
        </button>
      </div>

      {loading && <p className="status-text">Đang tải tổng quan...</p>}
      {!loading && error && <p className="error-text">{error}</p>}

      {!loading && !error && data && (
        <>
          <div className="overview-summary">
            <div>
              <b>{data.totals.bookingCount}</b>
              <span>lịch đã đặt</span>
            </div>
            <div>
              <b>{percent(data.totals.bookedMinutes, data.totals.capacityMinutes)}%</b>
              <span>
                giờ phòng đã dùng ({formatUsage(data.totals.bookedMinutes, data.totals.capacityMinutes)})
              </span>
            </div>
            <div>
              <b>{data.totals.cancelledCount}</b>
              <span>lịch đã hủy (vẫn lưu)</span>
            </div>
          </div>

          <div className="overview-scroll">
            <table className="overview-table">
              <thead>
                <tr>
                  <th>Phòng</th>
                  {data.days.map((date) => (
                    <th key={date}>{formatDate(date)}</th>
                  ))}
                  <th>Cả tuần</th>
                </tr>
              </thead>
              <tbody>
                {data.rooms.map((room) => (
                  <tr key={room.id}>
                    <td className="overview-room">
                      <b>{room.name}</b>
                      <span>{room.capacity} người</span>
                    </td>
                    {room.days.map((day) => {
                      const dayPercent = percent(day.bookedMinutes, data.dayMinutes);
                      return (
                        <td key={day.date} className={levelClass(dayPercent, day.bookings.length > 0)}>
                          {day.bookings.length === 0 ? (
                            <span className="overview-cell-head">Trống</span>
                          ) : (
                            <>
                              <span className="overview-cell-head">
                                {formatDuration(day.bookedMinutes)} · {formatPercent(day.bookedMinutes, data.dayMinutes)}
                              </span>
                              {day.bookings.map((booking) => (
                                <span key={booking.id} className="overview-slot">
                                  {booking.startTime}–{booking.endTime}
                                </span>
                              ))}
                            </>
                          )}
                        </td>
                      );
                    })}
                    <td className="overview-week-col">
                      <b>{formatPercent(room.bookedMinutes, room.capacityMinutes)}</b>
                      <span>{formatUsage(room.bookedMinutes, room.capacityMinutes)}</span>
                      <span>{room.cancelledCount} đã hủy</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overview-legend">
            <span><i className="level-0" />Trống</span>
            <span><i className="level-1" />Dưới 50%</span>
            <span><i className="level-2" />50–79%: gần kín</span>
            <span><i className="level-3" />Từ 80%: kín</span>
          </div>
        </>
      )}
    </section>
  );
}
