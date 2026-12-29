# Changelog

## [0.2.0] - 2026-12-29

### Tính năng & Quy tắc mới (Cancel Guard)

- **Từ chối hủy lịch đã ở trạng thái `cancelled`:**
  - Endpoint `PATCH` / `POST /api/bookings/:id/cancel` trong `server/index.js` trả HTTP `409` với thông báo tiếng Việt (`Lịch này đã được hủy trước đó`) khi lịch được chọn đã ở trạng thái `cancelled`, áp dụng cho cả `scope: 'single'` và `scope: 'following'`.
- **Từ chối hủy lịch đã bắt đầu:**
  - Truy vấn thêm `start_time` của lịch và tính mốc thời gian bắt đầu từ `date` + `start_time` theo múi giờ `+07:00`.
  - Khi `nowMs >= bookingStartMs`, trả HTTP `409` với thông báo tiếng Việt (`Không thể hủy lịch đã bắt đầu`) và giữ nguyên dữ liệu trong SQLite.
  - Với `scope: 'following'`, kiểm tra lịch được chọn trước khi cập nhật bất kỳ buổi nào trong chuỗi lặp; nếu buổi được chọn chưa bắt đầu thì giữ nguyên hành vi chỉ hủy buổi đó và các buổi sau còn `booked`.
- **Kiểm soát thời gian trong kiểm thử:**
  - Bổ sung `getNowMs()` đọc `process.env.MOCK_NOW` (fallback `Date.now()`) trong `server/index.js` để test chạy ổn định không phụ thuộc đồng hồ máy thật.

### Kiểm thử & Xác minh

- Bổ sung 7 test mới trong `tests/cancel-guard.test.js` (kết hợp 8 test sẵn có trong `tests/booking-basics.test.js`).
- **`npm test`:** 15/15 tests pass (`docs/evidence/green-2.txt`).
- **Mutation test (`docs/evidence/mutation.txt`):** Khi tạm thời bỏ điều kiện chặn hủy lịch đã bắt đầu trong `server/index.js`, 3 test liên quan thất bại (`12 pass, 3 fail`); sau khi khôi phục code, toàn bộ 15/15 tests pass trở lại.
