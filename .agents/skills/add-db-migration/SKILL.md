---
name: add-db-migration
description: >-
  Use this skill whenever a task requires modifying the MySQL database schema
  (adding/altering tables, columns, indexes, constraints, or foreign keys) in
  StoryVerse.
---

# Tạo database migration mới

Toàn bộ thay đổi schema nằm trong `backend/src/db/migrations/` và được quản lý bởi `backend/src/db/migrate.js`.

## Các bước

1. **Đọc schema hiện tại** trong `backend/src/db/migrations/` (từ `0001_initial_schema.sql` và các file migration mới nhất) để nắm đúng tên bảng, kiểu cột, charset (`utf8mb4`), collation và khóa ngoại.

2. **Tạo file migration mới** (đánh số tăng dần 4 chữ số):
   ```bash
   cd backend
   npm run migrate:create -- <ten_ngan_gon_snake_case>
   ```
   Ví dụ: `0002_add_comic_slug.sql`, `0003_add_index_orders_status.sql`.

3. **Viết SQL an toàn**:
   - Không sửa file migration cũ đã áp dụng (runner có kiểm tra SHA-256 checksum).
   - Ưu tiên `CREATE TABLE IF NOT EXISTS`, chỉ định rõ `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`.
   - Không chèn dữ liệu nhạy cảm / mật khẩu thật.
   - Với bảng lớn trên production, cân nhắc ảnh hưởng lock khi dùng `ALTER TABLE`.

4. **Kiểm tra cú pháp & báo cho người dùng**:
   - Không tự ý chạy `npm run migrate` lên database thật khi người dùng chưa yêu cầu.
   - Báo rõ đường dẫn file migration đã tạo, tóm tắt các thay đổi SQL, và nhắc người dùng chạy:
     ```bash
     cd backend
     npm run migrate:status
     npm run migrate
     ```
