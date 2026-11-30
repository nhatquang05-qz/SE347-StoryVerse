---
name: add-backend-endpoint
description: >-
  Use this skill when the user asks to add, create, or extend a backend REST API
  endpoint in StoryVerse (new route, new feature API, new CRUD for a table).
  Walks through the routes → controllers → services → models layering.
---

# Thêm API endpoint cho backend

Ví dụ mẫu trong repo: chuỗi `address*` (`routes/addressRoutes.js` → `controllers/addressController.js` → `services/addressService.js` → `models/addressModel.js`). Đọc chúng trước nếu chưa quen.

## Các bước

1. **Model** — `backend/src/models/<feature>Model.js`
   ```js
   const { getConnection } = require('../db/connection');

   const findById = async (id) => {
   	const connection = getConnection();
   	const [rows] = await connection.execute('SELECT * FROM <table> WHERE id = ?', [id]);
   	return rows[0] || null;
   };

   module.exports = { findById };
   ```
   Chỉ dùng placeholder `?`. Không nối chuỗi.

2. **Service** — `backend/src/services/<feature>Service.js`
   - Validate input, xử lý nghiệp vụ.
   - Lỗi: `throw { status: 400 | 403 | 404, error: 'Mô tả lỗi' }`.

3. **Controller** — `backend/src/controllers/<feature>Controller.js`
   ```js
   const handler = async (req, res) => {
   	try {
   		const data = await featureService.doSomething(req.userId, req.body);
   		res.json(data);
   	} catch (error) {
   		const status = error.status || 500;
   		console.error('<Feature> error:', error);
   		res.status(status).json({ error: error.error || 'Failed to <action>' });
   	}
   };
   ```

4. **Route** — `backend/src/routes/<feature>Routes.js`, gắn `authenticateToken` / `authenticateAdmin` nếu cần đăng nhập.

5. **Đăng ký** route trong `backend/src/routes/index.js`.

6. **Biến môi trường mới** (nếu có): thêm vào `appConfig.js` và `backend/.env.example` (kèm comment tiếng Việt).

7. **Thay đổi DB** (nếu có): tạo migration SQL trong `backend/src/db/migrations/` (theo skill `add-db-migration`) và báo người dùng chạy `npm run migrate` — không tự chạy lên DB thật.

## Xác minh

```bash
cd backend
node --check src/models/<feature>Model.js
node --check src/services/<feature>Service.js
node --check src/controllers/<feature>Controller.js
node --check src/routes/<feature>Routes.js
```

Báo cho người dùng: method + URL đầy đủ (`/api/...`), yêu cầu auth, body mẫu và response mẫu.
