# Session 05 – Bài 13: Thiết kế màn mới "Tổng quan tuần"

Dự án: `starter-booking-app` (đặt phòng họp).

## Nhu cầu

- **Ai dùng:** chị Linh, quản lý hành chính, phụ trách 3 phòng họp.
- **Lời than:** "Tôi không nhìn được tình hình chung."
- **Cần quyết định:**
  1. Phòng nào, ngày nào đã kín (để nhắc dời lịch hoặc mượn phòng).
  2. Khung nào còn trống để xếp họp lớn.
  3. Có nhiều lịch bị hủy không.

## Hai phương án và lựa chọn

| A: Lưới tuần (phòng × ngày) | B: Thẻ xếp hạng phòng |
|---|---|
| ![A](san-pham/docs/design/phuong-an-a.png) | ![B](san-pham/docs/design/phuong-an-b.png) |

**Chọn A.** A trả lời được "ngày nào kín, khung nào còn trống". B chỉ cho biết phòng nào bận chung chung, chị Linh vẫn phải đi tìm khung trống ở chỗ khác. Ba số tóm tắt của B đã được đưa lên đầu A. Bảng so sánh đầy đủ ở mục 2 của [tong-quan.md](san-pham/docs/design/tong-quan.md).

## Quy tắc dữ liệu: không làm mất thông tin

- API tổng quan chỉ `SELECT`, không đổi bảng.
- Lịch đã hủy không cộng giờ nhưng được đếm riêng và hiện ra.
- Mọi phòng đều hiện, kể cả phòng không có lịch.
- Không cắt khung giờ, và % được phép vượt 100.

## Sản phẩm trong dự án

| File | Nội dung |
|---|---|
| `starter-booking-app/docs/design/tong-quan.md` | Nhu cầu, hai phương án, màn đã chọn, quy tắc dữ liệu, sơ đồ dữ liệu (Mermaid erDiagram), API kèm JSON đáp án, luồng dữ liệu (Mermaid sequence + flowchart), tiêu chí kiểm |
| `starter-booking-app/docs/design/phuong-an-a.png`, `phuong-an-b.png` | Ảnh mockup, chụp từ `mockups/*.html` |
| `starter-booking-app/AGENTS.md` | Thêm mục "Thiết kế" (trỏ tới docs/design) và "Không làm mất thông tin" |
| `starter-booking-app/src/Overview.jsx`, `src/formatDate.js` (mới); `src/main.jsx`, `src/MyBookings.jsx`, `src/styles.css`, `server/index.js` (sửa) | Code màn "Tổng quan tuần", do agent mới dựng |
| `san-pham/` | Bản sao các file trên |

## Giao dựng ở hội thoại mới

Dùng một agent con mới khởi tạo (được thầy cho phép), không mang ngữ cảnh thiết kế, chỉ trỏ vào thư mục starter-booking-app. Lời giao:

> Dựng màn "Tổng quan tuần" theo docs/design/tong-quan.md và AGENTS.md. Chỉ dựa vào file trong dự án; chỗ nào thiết kế không nói thì hỏi mình. Xong thì chạy `npm run build`, gọi thử API theo mục 8 bước 2–3, rồi liệt kê các file đã sửa.

## Kết quả kiểm (chi tiết trong [ai-log.md](ai-log.md), ảnh trong [evidence/](evidence/))

| Tiêu chí (tong-quan.md mục 8) | Kết quả |
|---|---|
| 1. `npm run build` | Sạch |
| 2–3. API đúng JSON đáp án, 400 khi weekStart sai | `check-overview.mjs`: Tất cả ĐẠT |
| 4. Giao diện tuần 14/12 | Khớp từng ô (man-tong-quan.png) |
| 5. Hủy qua giao diện, không mất dữ liệu | Sen trống, "1 đã hủy"; dòng vẫn còn trong DB (sau-huy.png) |
| 6. Không ghi DB, không `#1d4ed8`, không `confirm(` | Đạt |
| 7. Ô có lịch ngắn | **Lệch lúc đầu** ("0 giờ · 0%" nền trắng). Đã bổ sung thiết kế và giao sửa; giờ hiện "2 phút · <1%" (lech-truoc-sua.png → lech-sau-sua.png) |
| 8. Màn cũ vẫn chạy | "Lịch của tôi" vẫn đúng định dạng ngày (lich-cua-toi.png) |

Chạy lại kiểm: xóa `server/data.db`, chạy `npm run server` và `npm run dev`, rồi `node kiem-tra/check-overview.mjs`.
