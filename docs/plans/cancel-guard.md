# Kế hoạch triển khai: Cancel Guard

## 1. Mục tiêu
Bổ sung quy tắc từ chối khi hủy lịch tại endpoint `PATCH` / `POST /api/bookings/:id/cancel` trong `server/index.js`:
1. Không cho phép hủy lịch đã bắt đầu.
2. Không cho phép hủy lịch đã ở trạng thái `cancelled`.

## 2. Tiêu chí nghiệm thu
- Lịch `booked`, chưa bắt đầu: hủy thành công, API trả `200` và trạng thái thành `cancelled`.
- ID không tồn tại: API trả `404`.
- Hủy các buổi còn lại của chuỗi lặp (`scope: 'following'`): chỉ hủy buổi được chọn và các buổi phía sau còn `booked`; các buổi trước đó không thay đổi.
- Lịch đã bắt đầu: API từ chối (trả `409`), trạng thái vẫn là `booked`.
- Lịch đã hủy (`cancelled`): API từ chối (trả `409`), trạng thái vẫn là `cancelled`.

## 3. Chiến lược kiểm thử thời gian ổn định
Hiện tại `tests/support/app-server.js` khởi chạy `server/index.js` qua `spawn` và hỗ trợ truyền biến môi trường `extraEnv`. Để kiểm thử điều kiện "lịch đã bắt đầu" ổn định, không phụ thuộc đồng hồ hay múi giờ ngầm định của máy chạy test:
- Trong `server/index.js`, tách hàm lấy thời điểm hiện tại `getNowMs()` đọc từ `process.env.MOCK_NOW` dưới dạng **ISO datetime có múi giờ rõ ràng**, ví dụ `2026-12-14T09:00:00+07:00` (parse bằng `Date.parse(process.env.MOCK_NOW)`, kiểm tra hợp lệ trước khi dùng). Khi không có `MOCK_NOW`, mặc định dùng `Date.now()`.
- Thống nhất cách tạo thời điểm bắt đầu của lịch từ `date` (`YYYY-MM-DD`) và `startTime` (`HH:MM`) với cùng múi giờ tường minh (ví dụ `${date}T${startTime}:00+07:00` hoặc múi giờ cấu hình thống nhất của ứng dụng) rồi quy đổi sang epoch milliseconds trước khi so sánh `nowMs >= startMs`.
- Trong test, dùng `startTestServer({MOCK_NOW: '2026-12-14T09:00:00+07:00'})` để cố định mốc thời gian, kiểm tra chính xác các biên: trước giờ bắt đầu (`2026-12-14T08:59:00+07:00`), đúng giờ bắt đầu (`2026-12-14T09:00:00+07:00`), và sau giờ bắt đầu (`2026-12-14T09:30:00+07:00`) mà không phụ thuộc múi giờ ngầm định hay giờ thực tế của máy chạy test.

---

## 4. Thứ tự commit dự kiến
1. `docs: add cancel guard implementation plan`
2. `test: cover cancellation of already cancelled bookings`
3. `feat: reject cancellation of already cancelled bookings`
4. `test: cover cancellation of started bookings`
5. `feat: reject cancellation of started bookings`

---

## 5. Danh sách Task theo thứ tự phụ thuộc

### Task 1: Vòng Red-Green 1 — Chặn hủy lịch đã `cancelled`
- **Mục tiêu:**
  - Bổ sung quy tắc từ chối khi hủy lịch đã có trạng thái `cancelled` trong `server/index.js` (cho cả `scope: 'single'` và `scope: 'following'`).
- **File dự kiến thay đổi:**
  - `server/index.js`
  - `tests/cancel-guard.test.js` (hoặc bổ sung vào `tests/booking-basics.test.js`)
- **Test cần viết hoặc chạy:**
  - **Red:** Viết test hủy một lịch đang ở trạng thái `cancelled` (bao gồm trường hợp lịch đơn và trường hợp `scope: 'following'` gọi trên buổi đã `cancelled`). Kỳ vọng API trả `409` và trạng thái giữ nguyên `cancelled`. Chạy `npm test` để xác nhận test mới **fail** (do code hiện tại vẫn trả `200`) và lưu kết quả chạy vào `docs/evidence/red-1.txt`.
  - **Green:** Cập nhật `server/index.js` kiểm tra `if (existing.status === 'cancelled')` trả `409` kèm thông báo lỗi tiếng Việt (ví dụ: `'Lịch này đã được hủy trước đó'`). Chạy `npm test` để xác nhận toàn bộ test **pass**, lưu kết quả vào `docs/evidence/green-1.txt`, đồng thời kiểm tra `git diff tests/` để xác minh test không bị sửa ngoài phạm vi cho phép.
- **Cách xác minh hoàn thành:**
  - Có đủ `docs/evidence/red-1.txt` (fail ở test mới) và `docs/evidence/green-1.txt` (pass toàn bộ suite), `git diff tests/` chỉ chứa thay đổi test trong phạm vi Task 1.

### Task 2: Vòng Red-Green 2 — Nguồn thời gian kiểm soát được & Chặn hủy lịch đã bắt đầu
- **Mục tiêu:**
  - Thêm cơ chế đọc thời gian kiểm soát được `getNowMs()` từ `MOCK_NOW` (ISO datetime có múi giờ rõ ràng, fallback `Date.now()`) trong `server/index.js`.
  - Truy vấn thêm `start_time AS startTime` khi đọc bản ghi lịch trong `server/index.js`.
  - Thống nhất quy đổi thời điểm bắt đầu từ `date` và `startTime` (với múi giờ tường minh) sang epoch ms để so sánh với `getNowMs()`, từ chối hủy nếu lịch đã bắt đầu.
  - Đảm bảo với `scope: 'following'`, nếu buổi được chọn đã bắt đầu thì từ chối toàn bộ yêu cầu; nếu buổi được chọn chưa bắt đầu thì chỉ hủy buổi đó và các buổi phía sau còn `booked`, giữ nguyên các buổi trước đó.
- **File dự kiến thay đổi:**
  - `server/index.js`
  - `tests/cancel-guard.test.js` (hoặc `tests/booking-basics.test.js`)
- **Test cần viết hoặc chạy:**
  - **Red:** Viết các test dùng `startTestServer({MOCK_NOW: ...})` với ISO datetime có múi giờ rõ ràng (ví dụ `2026-12-14T08:59:00+07:00`, `2026-12-14T09:00:00+07:00`, `2026-12-14T09:30:00+07:00`):
    1. Lịch chưa bắt đầu (`MOCK_NOW` trước `startTime` 1 phút) -> trả `200`, đổi sang `cancelled`.
    2. Lịch đúng giờ bắt đầu (`MOCK_NOW` bằng `startTime`) và sau giờ bắt đầu -> trả `409`, trạng thái vẫn là `booked`.
    3. Chuỗi lặp `scope: 'following'`: buổi chọn chưa bắt đầu -> hủy đúng buổi chọn và các buổi sau còn `booked`, buổi trước giữ nguyên `booked`; buổi chọn đã bắt đầu -> trả `409`, không buổi nào bị đổi trạng thái.
    Chạy `npm test` để xác nhận các test mới **fail** và lưu kết quả vào `docs/evidence/red-2.txt`.
  - **Green:** Cài đặt hàm chuyển đổi thống nhất `getBookingStartMs(date, startTime)` và kiểm tra `hasBookingStarted(existing, getNowMs())` trong `server/index.js`, trả `409` với thông báo lỗi rõ ràng (ví dụ: `'Không thể hủy lịch đã bắt đầu'`) nếu lịch đã bắt đầu. Chạy `npm test` để xác nhận toàn bộ test **pass**, lưu kết quả vào `docs/evidence/green-2.txt`, đồng thời kiểm tra `git diff tests/` để xác minh test không bị sửa ngoài phạm vi cho phép.
- **Cách xác minh hoàn thành:**
  - Có đủ `docs/evidence/red-2.txt` (fail ở test mới) và `docs/evidence/green-2.txt` (pass toàn bộ suite); `git diff tests/` xác nhận không sửa test ngoài phạm vi; `npm test` pass 100% độc lập với múi giờ và giờ thực tế của máy chạy test, phủ đủ 5 tiêu chí nghiệm thu.

### Task 3: Kiểm tra Mutation (Mutation Testing)
- **Mục tiêu:**
  - Xác minh bộ test tự động thực sự bắt được lỗi nếu một quy tắc từ chối bị thiếu hoặc bị xóa nhầm.
- **File dự kiến thay đổi:**
  - Tạm thời sửa `server/index.js` để thử nghiệm, sau đó khôi phục nguyên trạng.
- **Test cần viết hoặc chạy:**
  1. Cố tình bỏ (comment hoặc xóa) điều kiện từ chối lịch đã bắt đầu (hoặc điều kiện từ chối lịch đã `cancelled`) trong `server/index.js`.
  2. Chạy `npm test` và xác nhận các test tương ứng **thất bại** (fail).
  3. Khôi phục lại code chuẩn trong `server/index.js` và chạy lại `npm test` để xác nhận **pass** toàn bộ.
  4. Lưu toàn bộ kết quả chạy (gồm kết quả **fail** khi bỏ rule và **pass** sau khi khôi phục) vào `docs/evidence/mutation.txt`.
- **Cách xác minh hoàn thành:**
  - Có file `docs/evidence/mutation.txt` ghi nhận rõ kết quả fail khi bỏ rule và pass lại sau khi khôi phục; kiểm tra `git diff` đảm bảo không còn thay đổi thử nghiệm nào sót lại.

### Task 4: Kiểm thử thủ công trên trình duyệt
- **Mục tiêu:**
  - Xác minh hành vi end-to-end trên giao diện web (`Lịch của tôi`, `Phòng họp`), thông báo lỗi tiếng Việt và sự tuân thủ `AGENTS.md`.
- **File dự kiến thay đổi:**
  - Không thay đổi file code/test (chỉ kiểm tra thủ công và ghi kết quả vào `docs/evidence/manual-checklist.md`).
- **Test cần viết hoặc chạy:**
  1. Chạy ứng dụng (`npm run build` và `npm start`, hoặc `npm run server` cùng `npm run dev`) và mở trên trình duyệt.
  2. Kiểm tra hủy lịch `Đã đặt` chưa bắt đầu: bấm `Hủy lịch` -> xác nhận -> chuyển `Đã hủy`, tải lại trang vẫn giữ `Đã hủy`, khung giờ trên `Phòng họp` được mở lại.
  3. Kiểm tra hủy chuỗi lặp (`Hủy các buổi còn lại`): buổi chọn và các buổi sau chuyển `Đã hủy`, buổi trước đó giữ `Đã đặt`.
  4. Kiểm tra hủy lịch đã bắt đầu (dùng lịch có giờ trước thời điểm hiện tại hoặc chạy server với `MOCK_NOW` sau giờ bắt đầu): bấm `Hủy lịch` -> xác nhận -> giao diện hiển thị thông báo lỗi từ chối từ API, tải lại trang lịch vẫn là `Đã đặt`.
  5. Kiểm tra hủy lịch đã `Đã hủy` (ví dụ gửi lại request hủy từ tab cũ chưa reload hoặc qua DevTools): API từ chối, trạng thái vẫn là `Đã hủy`.
  6. Lưu checklist và kết quả kiểm thử từng kịch bản vào `docs/evidence/manual-checklist.md`.
- **Cách xác minh hoàn thành:**
  - Có file `docs/evidence/manual-checklist.md` ghi nhận toàn bộ 5 kịch bản trên trình duyệt đạt yêu cầu, định dạng ngày `DD/MM/YYYY`, không lỗi giao diện trên màn hình hẹp.
