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
# Testing Architecture & Engineering Standards

## 1. Testing Architecture

StoryVerse follows a Hybrid Testing Structure.

- `backend/tests/`: Backend-specific automated tests.
- `frontend/tests/`: Frontend-specific automated tests.
- `tests/e2e/`: System-level end-to-end tests.
- `tests/performance/`: Load, stress and performance tests.
- `tests/security/`: System-level security tests.
- `tests/ai-evaluation/`: AI evaluation and safety tests.
- `tests/smoke/`: Application smoke tests.
- `tests/reports/`: Test execution and QA reports.
- `docs/testing/`: Testing strategy, test plans and documentation.

Backend and frontend must maintain their own package-specific test configurations and npm scripts.

Create directories only when needed.

## 2. Agent Responsibilities

### Codex

- Backend testing.
- Backend testing infrastructure.
- API and business logic testing.
- Backend security and concurrency testing.
- Independent frontend test review.
- Final testing audit.
- CI/CD testing integration.

### Antigravity

- Frontend testing.
- Frontend testing infrastructure.
- Frontend quality assurance.
- Type checking, linting and build validation.
- Independent backend test review.

Agents must not overwrite each other's work.

## 3. Current Phase

Phase 1: Native Automated Testing.

During this phase:

- Do not introduce new dependencies.
- Do not install new testing tools.
- Do not run npm install or npx commands that download packages.
- Prefer node:test and node:assert/strict.
- Reuse existing installed dependencies.
- Use existing TypeScript, ESLint and Vite tooling.
- Use native HTTP and fetch capabilities where supported.
- Do not introduce Jest, Vitest, Supertest, Playwright, Cypress, Docker, Testcontainers or k6.

## 4. Test Naming Convention

- Unit: `*.unit.test.js` or `*.unit.test.ts`
- API: `*.api.test.js`
- Integration: `*.integration.test.js`
- Security: `*.security.test.js`
- Concurrency: `*.concurrency.test.js`
- Database: `*.database.test.js`
- Component: `*.component.test.tsx`
- E2E: `*.spec.ts`
- Fixtures: `*.fixture.js` or `*.fixture.ts`
- Mocks: `*.mock.js` or `*.mock.ts`
- Helpers: `*.helper.js` or `*.helper.ts`

Respect the actual module system and existing repository conventions when selecting file extensions.

## 5. Test Design Standards

Every test suite should consider:

- Happy Path.
- Negative Path.
- Edge Cases.
- Boundary Values.
- Invalid Input.
- Error Handling.
- Regression Scenarios.
- Security Implications.

Tests must:

- Follow Arrange–Act–Assert.
- Be deterministic.
- Be independent.
- Use meaningful assertions.
- Test actual production logic.
- Clean up resources.
- Avoid unnecessary mocking.
- Avoid test-order dependencies.

## 6. Prohibited Practices

- Never create fake or meaningless tests.
- Never duplicate production logic inside tests.
- Never weaken assertions just to make tests pass.
- Never hide failing tests.
- Never silently skip tests.
- Never fabricate coverage or execution results.
- Never access production databases during testing.
- Never perform real payment transactions.
- Never send real emails during automated tests.
- Never call external AI or storage services without approval.
- Never expose secrets or production credentials.
- Never change business requirements just to satisfy tests.
- Never commit, push or merge without approval.

## 7. Testability Refactoring

Minimal refactoring is allowed when necessary:

- Extract pure functions.
- Introduce dependency injection.
- Separate Express application creation from server startup.
- Isolate external service adapters.
- Separate validation and business logic.

All refactoring must preserve existing public behavior.

Document every production source change.

## 8. Reporting Standards

Reports must contain:

- Tests discovered.
- Tests executed.
- Passed tests.
- Failed tests.
- Skipped tests.
- Blocked test scenarios.
- Actual code coverage, if supported.
- Detected bugs.
- Security findings.
- Modified files.
- Execution commands.
- Known limitations.
- Recommendations.

Use severity levels:

- CRITICAL
- HIGH
- MEDIUM
- LOW
- INFO

Distinguish confirmed bugs from potential issues.

## 9. Quality Gates

Every new feature should include relevant automated tests.

Every confirmed bug fix should include a regression test.

Before completing a development task:

1. Run relevant tests.
2. Run applicable static checks.
3. Verify the git diff.
4. Report actual results.

Do not claim that the application is production-ready solely because tests pass.

## 10. Collaboration

Before starting any testing task, read this file and relevant existing test documentation.

Preserve existing tests and unrelated worktree changes.

Do not modify another agent's assigned scope unless explicitly authorized.

Shared configuration changes must be coordinated.