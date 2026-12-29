# Đặt phòng họp (Meeting Room Booking)

> **Trạng thái triển khai:** Ứng dụng **chưa deploy** lên hosting công khai. Toàn bộ quá trình phát triển, kiểm thử tự động và kiểm thử thủ công được thực hiện ở môi trường local. Xem chi tiết tại [docs/deploy.md](docs/deploy.md).

Ứng dụng web **Đặt phòng họp** hỗ trợ xem danh sách phòng họp theo ngày, đặt lịch đơn lẻ hoặc đặt lịch lặp hằng tuần, và quản lý/hủy lịch trên màn hình `Lịch của tôi` (với quy tắc **Cancel Guard** chặn hủy lịch đã bắt đầu hoặc đã hủy).

## Công nghệ sử dụng

- **Runtime & Backend:** Node.js `>= 22.13.0`, HTTP server thuần (`node:http`)
- **Database:** SQLite tích hợp sẵn trong Node.js (`node:sqlite`)
- **Frontend:** React 19, Vite 7

## Cài đặt và chạy ứng dụng

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Chạy ở chế độ production local

Build frontend vào thư mục `dist/` và khởi chạy server backend phục vụ cả API lẫn giao diện:

```bash
npm run build
npm start
```

Mặc định ứng dụng lắng nghe tại cổng `5191` (có thể đổi qua biến môi trường `PORT`).

### 3. Chạy ở chế độ development

Chạy backend API và Vite dev server song song (ở 2 terminal):

```bash
npm run server
```

```bash
npm run dev
```

Vite dev server chạy mặc định tại cổng `5190`.

### 4. Chạy kiểm thử và build

```bash
npm test
npm run build
```

- `npm test`: chạy toàn bộ automated tests bằng `node --test`.
- `npm run build`: tạo production build trong thư mục `dist/`.

### 5. Cơ sở dữ liệu SQLite

- Mặc định SQLite được lưu tại `server/data.db` (đã được ignore trong `.gitignore`).
- Có thể chỉ định đường dẫn database khác thông qua biến môi trường `DB_PATH`.

## Tài liệu liên quan

- [Lịch sử thay đổi (CHANGELOG.md)](CHANGELOG.md)
- [Hướng dẫn chạy local & trạng thái deploy (docs/deploy.md)](docs/deploy.md)
- [Kế hoạch triển khai Cancel Guard (docs/plans/cancel-guard.md)](docs/plans/cancel-guard.md)
- [Đặc tả đặt lịch lặp hằng tuần (docs/specs/weekly-booking.md)](docs/specs/weekly-booking.md)
- Bằng chứng kiểm thử (`docs/evidence/`):
  - [red-1.txt](docs/evidence/red-1.txt), [green-1.txt](docs/evidence/green-1.txt)
  - [red-2.txt](docs/evidence/red-2.txt), [green-2.txt](docs/evidence/green-2.txt)
  - [mutation.txt](docs/evidence/mutation.txt)
  - [manual-checklist.md](docs/evidence/manual-checklist.md)
