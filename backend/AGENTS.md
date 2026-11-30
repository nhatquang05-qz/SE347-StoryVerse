# Backend — Quy tắc cho AI Agent

Áp dụng cho mọi file trong `backend/`. Bổ sung cho `AGENTS.md` ở root.

## Kiến trúc phân lớp

Request đi theo một chiều, **không nhảy lớp**:

```
routes/  →  controllers/  →  services/  →  models/  →  MySQL
(URL +      (đọc req,        (nghiệp vụ,     (SQL thuần,
 middleware) trả res)         validate)       getConnection())
```

| Lớp            | Được làm                                               | Không được làm                    |
| -------------- | ------------------------------------------------------ | --------------------------------- |
| `routes/`      | Khai báo đường dẫn, gắn middleware auth                | Chứa logic                        |
| `controllers/` | Lấy dữ liệu từ `req`, gọi service, trả JSON            | Viết SQL                          |
| `services/`    | Validate, xử lý nghiệp vụ, `throw { status, error }`   | Đụng tới `req` / `res`            |
| `models/`      | Câu SQL qua `getConnection().execute(sql, params)`     | Chứa logic nghiệp vụ              |

## Quy ước

- **CommonJS**: `require` / `module.exports`. Không dùng `import`.
- **Đặt tên file**: `xxxRoutes.js`, `xxxController.js`, `xxxService.js`, `xxxModel.js`.
- **Route mới** phải được đăng ký trong `src/routes/index.js` (mount dưới `/api`).
- **Auth**: dùng `authenticateToken` (gắn `req.userId`) hoặc `authenticateAdmin` từ `src/middleware/authMiddleware.js`.
- **Lỗi**: service ném `throw { status: 4xx, error: 'Thông điệp' }`; controller bắt và trả:
  ```js
  const status = error.status || 500;
  res.status(status).json({ error: error.error || 'Failed to ...' });
  ```
- **Cấu hình**: đọc biến môi trường qua `src/config/appConfig.js`, không gọi `process.env` rải rác.

## Bảo mật (bắt buộc)

- **Luôn dùng prepared statement** với placeholder `?`. TUYỆT ĐỐI không nối chuỗi input người dùng vào SQL.
- Không trả về `password`, token hay dữ liệu nhạy cảm trong response.
- Mật khẩu hash bằng `bcryptjs`. Input đã được lọc XSS ở `app.js` — không tắt middleware này.
- Endpoint thanh toán (VNPay) phải xác minh chữ ký checksum.

## Xác minh

```bash
node --check src/path/to/changedFile.js
npm run dev   # khởi động không lỗi
```
