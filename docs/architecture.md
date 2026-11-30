# Kiến trúc hệ thống

## Tổng quan

```mermaid
flowchart LR
    U["Trình duyệt"] -->|HTTPS| FE["Frontend<br/>React + Vite"]
    FE -->|REST /api/*| BE["Backend<br/>Express 5"]
    FE <-->|Socket.IO| BE
    BE --> DB[("MySQL")]
    BE --> CL["Cloudinary<br/>(ảnh)"]
    FE -->|upload trực tiếp| CL
    BE --> GQ["Groq<br/>(AI chatbot)"]
    BE --> VN["VNPay<br/>(thanh toán)"]
    BE --> ML["SMTP<br/>(email, OTP)"]
```

## Backend (`backend/`)

- Điểm vào: `server.js` → kết nối DB, tạo HTTP server, khởi tạo Socket.IO (`src/utils/socket.js`).
- `src/app.js`: middleware toàn cục — `helmet`, `compression`, `cors` (theo `CORS_ORIGIN`), giới hạn body 50 MB, lọc XSS toàn bộ input, rồi mount routes dưới `/api`.
- Phân lớp: `routes → controllers → services → models`. Chi tiết quy ước ở [backend/AGENTS.md](../backend/AGENTS.md).
- Xác thực: JWT trong header `Authorization: Bearer <token>`; `authenticateToken` gắn `req.userId`, `authenticateAdmin` kiểm tra quyền admin.

## Frontend (`frontend/`)

- Điểm vào: `src/main.tsx` → `src/App.tsx` (routes, các page được `lazy()` load).
- State toàn cục bằng React Context trong `src/contexts/` (Auth, Cart, WishList, Notification, Toast, Font, Snowfall).
- Theme sáng/tối qua `html[data-theme='night']` và biến CSS `--clr-*` trong `src/index.css`.
- Chi tiết quy ước ở [frontend/AGENTS.md](../frontend/AGENTS.md).

## Realtime

Socket.IO dùng cho chat cộng đồng và thông báo. Client gửi `join_room` / `leave_room` để vào/ra phòng.

## Biến môi trường

Xem `backend/.env.example` và `frontend/.env.example`. Biến frontend phải có tiền tố `VITE_`.
