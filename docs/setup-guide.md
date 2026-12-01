# Hướng dẫn cài đặt môi trường phát triển (StoryVerse)

Tài liệu này hướng dẫn từng bước để cài đặt và chạy dự án **StoryVerse** trên máy cá nhân khi đã được gửi sẵn file **SQL dump (Structure + Data)** và **`.env`**.

---

## 1. Chuẩn bị trước khi bắt đầu

### Phần mềm cần cài đặt
- **Git**
- **Node.js** (khuyến nghị bản LTS, ví dụ v20 hoặc v22)
- **MySQL Server** (khuyến nghị bản 8.x) và **MySQL Workbench** (hoặc XAMPP/Laragon có MySQL)

### Các file cần nhận riêng từ trưởng nhóm (không có trên Git)
1. File database dump `.sql` *(đã export dạng **Structure and Data**)*.
2. File `backend/.env`
3. File `frontend/.env`

> **Lưu ý bảo mật:** Tuyệt đối **không commit** file `.env` hay file `.sql` chứa dữ liệu thật lên Git.

---

## 2. Clone dự án và cài đặt thư viện

```bash
git clone <link-repo>
cd se347_storyverse
```

Cài đặt dependencies cho cả `backend` và `frontend`:

```bash
cd backend
npm install

cd ../frontend
npm install
```

---

## 3. Cấu hình file môi trường (`.env`)

1. Copy 2 file `.env` đã nhận vào đúng vị trí:
   - `backend/.env` (tham khảo danh sách biến tại `backend/.env.example`)
   - `frontend/.env` (tham khảo danh sách biến tại `frontend/.env.example`)
2. Mở `backend/.env` và chỉnh lại thông tin kết nối MySQL cho khớp với máy của bạn:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=mat_khau_mysql_may_ban
   DB_NAME=storyverse_db
   ```
   *(Nếu dùng XAMPP mặc định không có mật khẩu thì để trống `DB_PASSWORD=`.)*

---

## 4. Import Database vào MySQL

### Bước 4.1: Tạo database trống
Mở **MySQL Workbench**, kết nối vào MySQL Server trên máy bạn và chạy câu lệnh SQL sau:

```sql
CREATE DATABASE IF NOT EXISTS storyverse_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### Bước 4.2: Import file `.sql` (Structure and Data)

**Cách A — Dùng MySQL Workbench (khuyên dùng):**
1. Trên thanh menu chọn **Server** → **Data Import**.
2. Chọn **Import from Self-Contained File** → bấm `...` chọn file `.sql` đã nhận.
3. Ở mục **Default Target Schema**, chọn `storyverse_db`.
4. Nhấn **Start Import** và đợi hoàn tất (`Import has finished`).

**Cách B — Dùng dòng lệnh (nếu đã thêm `mysql` vào PATH):**
```bash
mysql -u root -p storyverse_db < duong_dan_toi_file_dump.sql
```

### Bước 4.3: Kiểm tra trạng thái Migration
Chạy lệnh sau trong thư mục `backend/`:

```bash
cd backend
npm run migrate:status
```

- Nếu tất cả các file migration đều hiện `[APPLIED]` là database đã đồng bộ hoàn chỉnh — **không cần** chạy `npm run migrate`.
- Nếu thấy có migration mới ở trạng thái `[PENDING]` (ví dụ sau khi `git pull` code mới), chạy:
  ```bash
  npm run migrate
  ```

---

## 5. Khởi chạy dự án

Mở **2 cửa sổ terminal** song song:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```
Backend chạy mặc định tại: `http://localhost:3000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Frontend chạy mặc định tại: `https://localhost:5173`

> **Lưu ý về HTTPS ở Frontend:** Dự án dùng `vite-plugin-mkcert` để bật HTTPS trên localhost. Lần đầu chạy `npm run dev`, máy có thể hiện hộp thoại xin quyền cài chứng chỉ local (CA) — hãy bấm đồng ý để trình duyệt không báo lỗi chứng chỉ.

---

## 6. Các lệnh hữu ích khi phát triển

| Mục đích | Lệnh |
| --- | --- |
| Chạy backend (tự reload) | `cd backend && npm run dev` |
| Chạy frontend | `cd frontend && npm run dev` |
| Kiểm tra build & TypeScript frontend | `cd frontend && npm run build` |
| Kiểm tra lint frontend | `cd frontend && npm run lint` |
| Chạy test frontend | `cd frontend && npm test` |
| Chạy test backend | `cd backend && npm test` |
| Xem trạng thái migration DB | `cd backend && npm run migrate:status` |
| Chạy migration DB mới sau khi `git pull` | `cd backend && npm run migrate` |

---

## 7. Xử lý nhanh lỗi thường gặp

- **`Access denied for user` khi chạy backend / migrate:** Kiểm tra lại `DB_USER` và `DB_PASSWORD` trong `backend/.env` đã khớp MySQL trên máy bạn chưa.
- **`Unknown database 'storyverse_db'`:** Chưa tạo database ở Bước 4.1 hoặc `DB_NAME` trong `backend/.env` không trùng tên database vừa tạo.
- **`EADDRINUSE: address already in use :::3000`:** Cổng `3000` đang bị chương trình khác chiếm. Tắt tiến trình đang giữ cổng `3000` hoặc đổi `PORT` trong `backend/.env` (nhớ cập nhật tương ứng trong `frontend/.env` và `frontend/vite.config.ts` nếu đổi).
- **Chữ tiếng Việt trong DB bị lỗi font:** Đảm bảo database được tạo với `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci` trước khi import.
- **Không tải được ảnh truyện / avatar:** Ảnh được lưu trên Cloudinary nên chỉ cần kết nối internet và đúng thông số `CLOUDINARY_*` trong `backend/.env`, không cần copy thư mục ảnh local.
