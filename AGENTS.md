# StoryVerse — Quy tắc chung cho AI Agent

> File này được AI agent tự động đọc ở **mọi** cuộc trò chuyện trong repo.
> Giữ ngắn gọn, chỉ ghi những điều agent KHÔNG thể tự suy ra từ code.
> Quy tắc riêng cho từng phần nằm ở `frontend/AGENTS.md` và `backend/AGENTS.md`.

## Dự án

StoryVerse: nền tảng đọc truyện tranh + thương mại điện tử + cộng đồng (chat realtime, AI chatbot, admin dashboard).

| Phần       | Stack                                                                 |
| ---------- | --------------------------------------------------------------------- |
| `frontend/` | React 19 + TypeScript + Vite, framer-motion, lucide-react, CSS thuần |
| `backend/`  | Node.js + Express 5 (CommonJS), MySQL (`mysql2`), Socket.IO           |
| Dịch vụ    | Cloudinary (ảnh), Groq (chatbot), VNPay (thanh toán), Nodemailer      |

Tài liệu kiến trúc chi tiết: [docs/architecture.md](docs/architecture.md).

## Lệnh thường dùng

| Mục đích           | Lệnh (chạy trong thư mục tương ứng)        |
| ------------------ | ------------------------------------------ |
| Chạy frontend      | `cd frontend && npm run dev`               |
| Build + type-check | `cd frontend && npm run build`             |
| Lint frontend      | `cd frontend && npm run lint`              |
| Test frontend      | `cd frontend && node --test tests/`        |
| Chạy backend       | `cd backend && npm run dev` (nodemon)      |

## Quy tắc bắt buộc

1. **Ngôn ngữ**: Giao diện người dùng và nội dung hiển thị bằng **tiếng Việt có dấu**. Tên biến, hàm, file, commit message bằng **tiếng Anh**.
2. **Định dạng**: Tuân theo `.prettierrc` ở root — tab (width 4), single quote, có dấu chấm phẩy, `printWidth: 100`, trailing comma.
3. **Bí mật**: KHÔNG BAO GIỜ đọc, in ra hay commit nội dung file `.env`. Khi thêm biến môi trường mới, cập nhật `.env.example` kèm comment tiếng Việt giải thích.
4. **Phạm vi thay đổi**: Chỉ sửa những gì được yêu cầu. Không tự ý refactor, đổi tên, hay format lại file không liên quan.
5. **Không thêm dependency** khi chưa hỏi người dùng. Ưu tiên dùng thư viện đã có (xem `package.json`).
6. **Xác minh trước khi báo xong**: sửa frontend → chạy `npm run build` trong `frontend/`. Sửa backend → ít nhất `node --check <file>` cho file đã sửa.
7. **Encoding**: Mọi file lưu dạng UTF-8 để tiếng Việt không bị lỗi font.

## Tài liệu & skill

- `docs/` — tài liệu cho người và AI: kiến trúc, quy ước, quyết định kỹ thuật (ADR).
- `.agents/skills/` — quy trình từng bước mà agent tự nạp khi cần (thêm API, thêm trang, kiểm tra thay đổi...).
- Hướng dẫn sử dụng bộ cấu hình AI này: [docs/ai-setup.md](docs/ai-setup.md).
