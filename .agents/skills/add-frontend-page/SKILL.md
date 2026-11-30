---
name: add-frontend-page
description: >-
  Use this skill when the user asks to create a new page/screen/route in the
  StoryVerse frontend, or to add a new top-level section reachable by URL.
---

# Thêm trang mới cho frontend

## Các bước

1. **Tạo page** — `frontend/src/pages/<Name>Page.tsx`
   ```tsx
   import React from 'react';
   import '../assets/styles/<Name>Page.css';

   const <Name>Page: React.FC = () => {
   	return <div className="<name>-page-wrapper">...</div>;
   };

   export default <Name>Page;
   ```

2. **Tạo CSS** — `frontend/src/assets/styles/<Name>Page.css`. Mọi class bắt đầu bằng tiền tố `<name>-` để không đè style trang khác. Hỗ trợ dark mode qua `html[data-theme='night']`.

3. **Đăng ký route** trong `frontend/src/App.tsx`:
   - Thêm `const <Name>Page = lazy(() => import('./pages/<Name>Page'));` cạnh các lazy import khác.
   - Thêm `<Route path="/<path>" element={<<Name>Page />} />` vào khối routes. Nếu cần đăng nhập, bọc theo cách các route bảo vệ hiện có đang làm.

4. **Kiểu dữ liệu**: nếu trang nhận dữ liệu từ API, khai báo interface trong `src/types/` (tái dùng kiểu có sẵn nếu được).

5. **Gọi API**: dùng `import.meta.env.VITE_API_BASE_URL`, token từ `AuthContext` / `localStorage('storyverse_token')`, thông báo lỗi qua `ToastContext`.

6. **Điều hướng**: nếu cần link trong menu, thêm vào `components/Header.tsx` hoặc `components/Footer.tsx`.

## Xác minh

```bash
cd frontend
npm run build
npm run lint
```

Cả hai phải pass trước khi báo hoàn thành. Nêu rõ URL của trang mới cho người dùng.
