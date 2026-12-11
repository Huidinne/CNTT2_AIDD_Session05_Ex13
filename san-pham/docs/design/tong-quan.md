# Thiết kế màn "Tổng quan tuần"

## 1. Nhu cầu

- **Ai dùng:** chị Linh, quản lý hành chính, phụ trách 3 phòng họp. Mở màn này sáng thứ Hai (xem tuần này) và chiều thứ Sáu (xem tuần sau).
- **Lời than:** "Tôi không nhìn được tình hình chung." Hiện app chỉ có danh sách phòng và lịch của riêng một người.
- **Cần quyết định:**
  1. Tuần này phòng nào, ngày nào đã kín? Nếu kín thì nhắc các nhóm dời lịch hoặc mượn thêm phòng.
  2. Khung giờ nào còn trống để xếp cuộc họp lớn (ví dụ cần Phòng Mai 20 người)?
  3. Có nhiều lịch bị hủy không? Nếu nhiều thì nhắc các nhóm đừng giữ chỗ rồi bỏ.
- **Ngoài phạm vi:** đặt, hủy, đổi lịch từ màn này; lọc theo người; xem theo tháng.

## 2. Hai phương án

| | A: Lưới tuần (phòng × ngày) | B: Thẻ xếp hạng phòng |
|---|---|---|
| Ảnh | ![Phương án A](phuong-an-a.png) | ![Phương án B](phuong-an-b.png) |
| Cách đọc | Mỗi ô là một phòng trong một ngày: số giờ đã đặt, phần trăm, các khung giờ; màu đậm dần theo mức kín | Mỗi phòng một thẻ, thanh phần trăm cả tuần, xếp từ bận nhất đến rảnh nhất |
| Quyết định 1 (kín ở đâu) | Có, chỉ ra đúng ngày nào | Chỉ biết phòng nào bận, và "ngày bận nhất" |
| Quyết định 2 (khung trống) | Có, thấy từng khung giờ đã đặt | Không: phải sang màn khác xem |
| Quyết định 3 (lịch hủy) | Có (tổng và từng phòng) | Có |
| Độ phức tạp | Cao hơn: lưới, 4 mức màu | Thấp |

Nguồn mockup: `mockups/phuong-an-a.html`, `mockups/phuong-an-b.html` (dữ liệu minh họa).

**Chọn A.** Lý do: quyết định quan trọng nhất của chị Linh là "ngày nào kín, khung nào còn trống". B chỉ cho biết phòng nào bận chung chung, chị vẫn phải mở từng lịch để tìm khung trống, nghĩa là chưa giải được lời than. Phần tốt của B (ba số tóm tắt) đã có ở đầu phương án A.

## 3. Màn hình đã chọn (A)

- Thêm nút điều hướng **"Tổng quan"** sau "Lịch của tôi". Tiêu đề màn: **"Tổng quan tuần"**. File mới: `src/Overview.jsx`.
- **Chọn tuần:** nút "‹ Tuần trước", nhãn tuần, nút "Tuần sau ›". Mặc định là tuần chứa hôm nay (tính theo giờ máy). Mỗi lần bấm lùi hoặc tiến 7 ngày.
- **Nhãn tuần:** "Thứ Hai, 14/12 – Thứ Sáu, 18/12". Ngày dùng đúng định dạng của MyBookings. Tách hàm `formatDate` ra `src/formatDate.js` để hai màn dùng chung, kết quả không đổi.
- **Ba số tóm tắt:** số lịch đã đặt; % giờ phòng đã dùng kèm "(x / y giờ)"; số lịch đã hủy kèm chữ "(vẫn lưu)".
- **Lưới:** hàng là mọi phòng (tên và sức chứa), cột là Thứ Hai đến Thứ Sáu, cột cuối là "Cả tuần".
  - **Ô có lịch:** dòng đầu "1,5 giờ · 15%", bên dưới liệt kê **tất cả** khung giờ "09:00–10:00" theo giờ bắt đầu, không cắt bớt.
  - **Ô không có lịch:** chữ "Trống".
  - **Cột "Cả tuần":** %, "x / 50 giờ", "n đã hủy".
- **Màu ô theo % của ngày:** 0% trắng; dưới 50% `#fbe9ea`; 50–79% `#f3b8bc`; từ 80% `#b3121b` chữ trắng. Có chú thích màu dưới lưới.
- **Cách tính:** giờ làm việc 08:00–18:00, Thứ Hai đến Thứ Sáu, tức 600 phút/ngày và 3000 phút/phòng/tuần. % = round(phút đã đặt / phút sức chứa × 100), được phép vượt 100, không cắt. Số giờ = phút / 60, tối đa 1 chữ số thập phân, dấu phẩy (`toLocaleString('vi-VN', {maximumFractionDigits: 1})`).
- **Ô có lịch ngắn (không được trông như ô trống):**
  - Màu trắng chỉ dành cho ô **không có lịch nào**. Ô có ít nhất một lịch luôn từ màu `#fbe9ea` trở lên.
  - Thời lượng dưới 60 phút hiện bằng phút, ví dụ "2 phút". Áp dụng cho ô, cột "Cả tuần" và ba số tóm tắt.
  - % của ô hoặc phòng có lịch mà làm tròn ra 0 thì hiện "<1%".
- **Trạng thái:** đang tải hiện "Đang tải tổng quan..."; lỗi hiện thông báo bằng class `error-text`. Tuần không có lịch vẫn hiện đủ lưới với các ô "Trống".
- **Màn hẹp:** lưới nằm trong khung `overflow-x: auto`. Không đổi `max-width` của `.app-container`.
- **Kiểu dáng:** dùng biến trong `src/styles.css` và thêm class mới vào cuối file. Không có nút xác nhận, không có `confirm()`: màn này chỉ xem.

## 4. Quy tắc dữ liệu: không làm mất thông tin

1. **Chỉ đọc.** `GET /api/overview` chỉ chạy `SELECT`, không `INSERT`, `UPDATE`, `DELETE`. Không thêm bảng, không đổi cột.
2. **Lịch đã hủy không bị bỏ.** Lịch có `cancelled_at` không cộng vào giờ đã đặt, nhưng được đếm vào `cancelledCount` (từng phòng và tổng) và hiện trên màn hình.
3. **Không bỏ sót phòng.** Mọi phòng trong bảng `rooms` đều có hàng, kể cả phòng không có lịch nào trong tuần.
4. **Không cắt khung giờ.** Ô hiện đủ mọi khung giờ còn hiệu lực. % vượt 100 vẫn hiện đúng số.

## 5. Sơ đồ dữ liệu (không thay đổi)

```mermaid
erDiagram
  rooms ||--o{ bookings : "có"
  rooms {
    INTEGER id PK
    TEXT name
    INTEGER capacity
  }
  bookings {
    INTEGER id PK
    INTEGER room_id FK
    TEXT owner
    TEXT title
    TEXT date "YYYY-MM-DD"
    TEXT start_time "HH:MM"
    TEXT end_time "HH:MM"
    TEXT cancelled_at "NULL = còn hiệu lực"
  }
```

## 6. API

`GET /api/overview?weekStart=YYYY-MM-DD`

- `weekStart` bắt buộc, đúng dạng `YYYY-MM-DD`, là ngày có thật và là **Thứ Hai**. Sai thì trả `400 {"error": "Thông tin chưa hợp lệ"}`.
- Lấy lịch có `date` từ `weekStart` đến `weekStart + 4 ngày`.
- `rooms` theo `id` tăng dần. `bookings` trong mỗi ngày theo `startTime` tăng dần. Chỉ chứa lịch còn hiệu lực.

Kết quả với dữ liệu mẫu ban đầu (`weekStart=2026-12-14`). Đây cũng là đáp án để kiểm:

```json
{
  "weekStart": "2026-12-14",
  "days": ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"],
  "dayMinutes": 600,
  "rooms": [
    {
      "id": 1, "name": "Phòng Sen", "capacity": 6,
      "bookedMinutes": 60, "capacityMinutes": 3000, "bookingCount": 1, "cancelledCount": 0,
      "days": [
        {"date": "2026-12-14", "bookedMinutes": 60, "bookings": [
          {"id": 1, "startTime": "09:00", "endTime": "10:00", "title": "Họp nhóm tuần", "owner": "Nam"}
        ]},
        {"date": "2026-12-15", "bookedMinutes": 0, "bookings": []},
        {"date": "2026-12-16", "bookedMinutes": 0, "bookings": []},
        {"date": "2026-12-17", "bookedMinutes": 0, "bookings": []},
        {"date": "2026-12-18", "bookedMinutes": 0, "bookings": []}
      ]
    },
    {
      "id": 2, "name": "Phòng Trúc", "capacity": 10,
      "bookedMinutes": 60, "capacityMinutes": 3000, "bookingCount": 1, "cancelledCount": 0,
      "days": [
        {"date": "2026-12-14", "bookedMinutes": 60, "bookings": [
          {"id": 3, "startTime": "13:30", "endTime": "14:30", "title": "Phỏng vấn", "owner": "Hà"}
        ]},
        "… 4 ngày còn lại: bookedMinutes 0, bookings []"
      ]
    },
    {
      "id": 3, "name": "Phòng Mai", "capacity": 20,
      "bookedMinutes": 90, "capacityMinutes": 3000, "bookingCount": 1, "cancelledCount": 0,
      "days": [
        {"date": "2026-12-14", "bookedMinutes": 0, "bookings": []},
        {"date": "2026-12-15", "bookedMinutes": 90, "bookings": [
          {"id": 2, "startTime": "14:00", "endTime": "15:30", "title": "Demo cho khách", "owner": "Nam"}
        ]},
        "… 3 ngày còn lại: bookedMinutes 0, bookings []"
      ]
    }
  ],
  "totals": {"bookingCount": 3, "bookedMinutes": 210, "capacityMinutes": 9000, "cancelledCount": 0}
}
```

(Dòng "… ngày còn lại" chỉ là viết tắt trong tài liệu. API thật luôn trả đủ 5 phần tử `days` cho mỗi phòng.)

## 7. Luồng dữ liệu

```mermaid
sequenceDiagram
  actor L as Chị Linh
  participant UI as Overview.jsx
  participant API as server/index.js
  participant DB as SQLite (data.db)
  L->>UI: Bấm "Tổng quan"
  UI->>UI: weekStart = Thứ Hai của tuần hiện tại
  UI->>API: GET /api/overview?weekStart=2026-12-14
  API->>API: Kiểm weekStart (đúng dạng, là Thứ Hai), sai thì 400
  API->>DB: SELECT * FROM rooms ORDER BY id
  API->>DB: SELECT bookings WHERE date BETWEEN weekStart AND weekStart+4
  DB-->>API: các dòng (kể cả đã hủy)
  API->>API: Gom theo phòng × ngày, tính phút, đếm đã hủy
  API-->>UI: 200 JSON
  UI-->>L: Ba số tóm tắt + lưới màu
  L->>UI: Bấm "Tuần sau ›"
  UI->>API: GET /api/overview?weekStart=2026-12-21
```

```mermaid
flowchart LR
  R[(rooms)] --> H[Mỗi phòng một hàng, kể cả phòng 0 lịch]
  B[(bookings trong tuần)] --> C{cancelled_at IS NULL?}
  C -- Có --> D[Cộng phút vào ô phòng × ngày + liệt kê khung giờ]
  C -- Không --> E[Cộng vào cancelledCount, không mất]
  D --> T[totals]
  E --> T
  H --> T
```

## 8. Tiêu chí kiểm (dữ liệu mẫu ban đầu: xóa `server/data.db` rồi chạy lại server)

1. `npm run build` chạy sạch.
2. `curl "http://localhost:5191/api/overview?weekStart=2026-12-14"` trả đúng như mục 6.
3. `weekStart=2026-12-15` (Thứ Ba), `weekStart=abc` hoặc thiếu `weekStart` đều trả 400.
4. Trên giao diện, bấm "Tuần sau ›" tới tuần 14/12:
   - Nhãn "Thứ Hai, 14/12 – Thứ Sáu, 18/12".
   - Tóm tắt: "3" lịch, "2%" "(3,5 / 150 giờ)", "0" đã hủy.
   - Sen, Thứ Hai: "1 giờ · 10%" và "09:00–10:00", màu `#fbe9ea`.
   - Trúc, Thứ Hai: "1 giờ · 10%" và "13:30–14:30".
   - Mai, Thứ Ba: "1,5 giờ · 15%" và "14:00–15:30".
   - 12 ô còn lại: "Trống".
5. Ở "Lịch của tôi", hủy "Họp nhóm tuần", rồi quay lại "Tổng quan" tuần 14/12:
   - Ô Sen Thứ Hai thành "Trống"; Sen cả tuần "1 đã hủy".
   - Tóm tắt "2" lịch, "1" đã hủy.
   - `npm run show:bookings` vẫn thấy dòng id 1 có `cancelled_at`.
6. Đọc code handler `/api/overview`: không có `INSERT`, `UPDATE`, `DELETE`. Toàn dự án không có `#1d4ed8`, không có `confirm(`.
7. Đặt thêm lịch Phòng Mai 16/12 08:00–08:02 (qua `POST /api/bookings`):
   - Ô Mai, Thứ Tư hiện "2 phút · <1%" và "08:00–08:02", màu `#fbe9ea`, không trắng.
   - Cột "Cả tuần" của Mai hiện "1,5 / 50 giờ", vì 92 phút tính ra giờ là 1,5.
8. Ba màn cũ vẫn chạy như trước. "Lịch của tôi" vẫn hiện ngày dạng "Thứ Hai, 14/12".
