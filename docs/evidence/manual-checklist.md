# Manual Test Checklist – Cancel Guard

Ngày kiểm thử: 29/12/2026

## Kết quả kiểm thử

- [x] Tạo lịch đặt phòng thành công, giao diện hiển thị thông báo thành công.
- [x] Hủy lịch chưa bắt đầu: API trả 200, trạng thái chuyển thành Đã hủy.
- [x] Hủy lịch đã bắt đầu: API trả 409, lịch vẫn giữ trạng thái Đã đặt.
- [x] Hủy các buổi còn lại của chuỗi lặp: buổi được chọn và các buổi phía sau được hủy; buổi trước đó giữ nguyên trạng thái.
- [x] Gửi lại yêu cầu hủy một lịch đã ở trạng thái `cancelled`: hệ thống trả HTTP 409, lịch vẫn giữ nguyên trạng thái `Đã hủy`.
- [x] Kiểm tra giao diện ở màn hình hẹp: giao diện hiển thị phù hợp, các thành phần không bị tràn hoặc chồng lấn, các nút vẫn sử dụng được.

## Kiểm thử tự động

- npm test: 15/15 passed.
- Mutation test: bỏ điều kiện chặn lịch đã bắt đầu, 3 test liên quan thất bại.
- Khôi phục code: 15/15 passed.
- npm run build: thành công.

## Ghi chú

Các lịch mẫu ban đầu vẫn hiển thị trong ứng dụng sau khi kiểm thử.
