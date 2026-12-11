# Quy ước dự án đặt phòng họp

## Kỹ thuật
- Dùng React + Vite. Web chạy cổng 5190 (`npm run dev`), API chạy cổng 5191 (`npm run server`).

## Dữ liệu và API
- Hủy lịch không xóa dòng: ghi `cancelled_at` = thời điểm hủy. Lịch còn hiệu lực là `cancelled_at IS NULL`.
- Đặt hoặc đổi giờ trùng giờ với lịch còn hiệu lực của cùng phòng, cùng ngày thì API trả mã 409.
- Không xóa phòng đã từng có lịch (tính cả lịch đã hủy).

## Giao diện
- Màu chính `#b3121b` (biến `--primary` trong src/styles.css). Không dùng `#1d4ed8`: đó là màu của mockup cũ.
- Ngày hiển thị dạng "Thứ Hai, 14/12".
- Không dùng `confirm()`: xác nhận ngay trên thẻ (ví dụ nút "Chắc chắn hủy").

## Thiết kế
- Thiết kế từng màn nằm trong docs/design/. Làm đúng thiết kế; chỗ nào thiết kế không nói thì hỏi, không tự thêm.
- Màn "Tổng quan tuần": docs/design/tong-quan.md (mục 6 có JSON đáp án, mục 8 có tiêu chí kiểm).

## Không làm mất thông tin
- API thống kê, tổng quan chỉ đọc: chỉ `SELECT`, không thêm bảng, không đổi cột.
- Lịch đã hủy không bị bỏ: không cộng vào giờ đã đặt nhưng đếm riêng và hiện ra. Mọi phòng đều hiện, kể cả phòng không có lịch.

## Việc đang dở
- Xem docs/handoff.md. Phạm vi của từng buổi do người giao việc nói trong lời giao.
