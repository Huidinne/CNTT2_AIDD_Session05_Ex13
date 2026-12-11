# Ảnh và kết quả minh chứng

Ảnh chụp bằng Edge headless qua DevTools: script bấm các nút thật trên http://localhost:5190.

| File | Nội dung |
|---|---|
| man-tong-quan.png | Màn "Tổng quan tuần", tuần 14/12, dữ liệu mẫu ban đầu (mục 8 bước 4) |
| api-check.txt | `node kiem-tra/check-overview.mjs` trên dữ liệu ban đầu: Tất cả ĐẠT |
| lich-cua-toi.png | Màn cũ "Lịch của tôi" vẫn hiện "Thứ Hai, 14/12" sau khi tách formatDate |
| sau-huy.png | Tổng quan sau khi hủy "Họp nhóm tuần" qua giao diện: Sen trống, "1 đã hủy" |
| api-check-sau-huy.txt | `check-overview.mjs --sau-huy`: Tất cả ĐẠT |
| show-bookings-sau-huy.txt | `npm run show:bookings`: dòng id 1 vẫn còn, có cancelled_at |
| lech-truoc-sua.png | Chỗ lệch: lịch 2 phút hiện "0 giờ · 0%" trên nền trắng, giống ô trống |
| lech-sau-sua.png | Sau khi sửa: "2 phút · <1%" trên nền #fbe9ea; lịch 12 giờ hiện "120%" |
| tuan-trong.png | Tuần 07/12 không có lịch: vẫn hiện đủ lưới với các ô "Trống" |
