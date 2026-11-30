# Database & Migrations

Toàn bộ thay đổi cấu trúc cơ sở dữ liệu (`storyverse_db`, MySQL 8) được quản lý bằng migration đặt tại `backend/src/db/migrations/` và theo dõi tự động qua bảng `schema_migrations`.

## Cấu trúc

```text
backend/src/db/
├── migrate.js                     # CLI chạy & theo dõi migration (không cần cài thêm package)
└── migrations/
    ├── 0001_initial_schema.sql    # Baseline toàn bộ 36 bảng ban đầu
    ├── 0002_...sql                # Các thay đổi schema tiếp theo
    └── ...
```

## Lệnh sử dụng (chạy trong thư mục `backend/`)

| Lệnh | Mục đích |
| --- | --- |
| `npm run migrate:baseline` | **Chạy 1 lần duy nhất** trên DB đã có sẵn dữ liệu: đánh dấu `0001_initial_schema.sql` đã áp dụng mà không chạy lại SQL |
| `npm run migrate` | Chạy toàn bộ file migration mới chưa áp dụng theo thứ tự `0001`, `0002`... |
| `npm run migrate:status` | Xem migration nào đã `APPLIED`, `PENDING`, hay bị `MODIFIED` |
| `npm run migrate:create -- <ten>` | Tạo file migration mới đúng đánh số, ví dụ: `npm run migrate:create -- add_comic_slug` |

## 2 kịch bản khởi tạo

### 1. Trên máy đã có sẵn database `storyverse_db` (máy hiện tại của bạn)

```bash
cd backend
npm run migrate:baseline
npm run migrate:status
```

Từ lúc này, khi có migration mới (`0002_...`, `0003_...`), bạn chỉ cần chạy `npm run migrate`.

### 2. Trên máy mới / server production trống

Tạo database trống `storyverse_db` trong MySQL, cấu hình `backend/.env`, rồi chạy:

```bash
cd backend
npm run migrate
```

Hệ thống sẽ tự tạo đủ 36 bảng từ `0001_initial_schema.sql` và áp dụng lần lượt các migration tiếp theo.

## Quy tắc bắt buộc

1. **Không bao giờ sửa file migration đã chạy** — `migrate.js` kiểm tra SHA-256 checksum và sẽ báo lỗi nếu file cũ bị sửa. Muốn đổi schema, luôn tạo file mới (`0002_...`).
2. **Không commit dữ liệu người dùng / mật khẩu hash** vào migration.
3. **AI agent chỉ được viết file migration**, không tự ý chạy migration lên DB khi chưa được yêu cầu.
