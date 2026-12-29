# Triển khai & Chạy ứng dụng (Deploy Guide)

## Trạng thái triển khai

- **Trạng thái:** Chưa deploy lên hosting công khai.
- **Lý do:** Bài tập được hoàn thiện và kiểm thử ở môi trường local, không thực hiện hosting công khai.

## Hướng dẫn chạy ứng dụng ở môi trường local

### Yêu cầu môi trường

- Node.js `>= 22.13.0` (sử dụng `node:sqlite` tích hợp sẵn).

### Các bước chạy production local

1. Cài đặt dependencies:

   ```bash
   npm install
   ```

2. Build giao diện frontend (tạo thư mục `dist/`):

   ```bash
   npm run build
   ```

3. Khởi động server backend (đồng thời phục vụ static files từ `dist/`):

   ```bash
   npm start
   ```

   Server lắng nghe mặc định tại cổng `5191` (hoặc cổng được chỉ định qua biến môi trường `PORT`).

## Cấu hình cơ sở dữ liệu SQLite

- Mặc định file cơ sở dữ liệu SQLite được lưu tại `server/data.db`.
- Khi cần tách database cho môi trường hoặc phiên chạy khác, truyền đường dẫn qua biến môi trường `DB_PATH` trước khi chạy server:

  ```bash
  DB_PATH=./custom-data.db npm start
  ```

- Các file `server/*.db`, `dist/`, và `node_modules/` đã được liệt kê trong `.gitignore`.
