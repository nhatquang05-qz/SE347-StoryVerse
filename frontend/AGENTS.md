# Frontend — Quy tắc cho AI Agent

Áp dụng cho mọi file trong `frontend/`. Bổ sung cho `AGENTS.md` ở root.

## Cấu trúc `src/`

| Thư mục           | Nội dung                                                              |
| ----------------- | --------------------------------------------------------------------- |
| `pages/`          | Mỗi route một file `XxxPage.tsx`, được `lazy()` import trong `App.tsx` |
| `components/`     | Component dùng lại, chia theo domain (`admin/`, `community/`, `common/`...) |
| `contexts/`       | React Context cho state toàn cục (Auth, Cart, Toast, Notification...) |
| `types/`          | Kiểu TypeScript dùng chung (`comicTypes.ts`, `userTypes.ts`...)       |
| `utils/`          | Hàm thuần, không phụ thuộc React — có thể viết test                   |
| `assets/styles/`  | CSS theo trang/component: `XxxPage.css` đi kèm `XxxPage.tsx`          |

## Quy ước code

- **TypeScript strict**: không dùng `any`; khai báo kiểu cho props và response API. Kiểu dùng chung đặt trong `src/types/`.
- **Component**: function component + hooks, kiểu `React.FC<Props>`. Không dùng class component.
- **Styling**: CSS thuần trong `src/assets/styles/`, import trực tiếp vào component. Đặt class có tiền tố theo trang/khối (ví dụ `.values-showcase-panel`) để tránh đè style trang khác. Dùng đơn vị `rem`.
- **Icon**: ưu tiên `lucide-react`. **Animation**: dùng `framer-motion`, easing chuẩn của dự án là `[0.22, 1, 0.36, 1]`.
- **Ảnh**: định dạng `.avif` / `.webp`, đặt trong `src/assets/images/`.

## Gọi API

- Base URL: `const API_URL = import.meta.env.VITE_API_BASE_URL;` — không hard-code `localhost`.
- Token đăng nhập lưu ở `localStorage` key `storyverse_token`, gửi qua header `Authorization: Bearer <token>`.
- Thông tin user/đăng nhập lấy từ `AuthContext`, không tự đọc token rải rác nếu context đã cung cấp.
- Thông báo cho người dùng dùng `ToastContext`, không dùng `alert()`.

## Theme

- Hỗ trợ sáng/tối qua thuộc tính `html[data-theme='night']` và các biến CSS `--clr-*` trong `src/index.css`. Màu mới nên dùng biến thay vì mã màu cứng khi có thể.

## Xác minh

```bash
npm run build   # tsc -b && vite build — phải pass
npm run lint
```
