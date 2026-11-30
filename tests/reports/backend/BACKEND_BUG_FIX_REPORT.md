# StoryVerse — Backend Bug Fixing & Regression Report (Phase 1 Handoff)

- **Date**: 2026-12-01
- **Runtime**: Node.js `v24.19.0`, Windows PowerShell
- **Scope**: Continuation of Codex's Backend Bug Fixing & Regression Testing under Phase 1 Native Automated Testing (`node:test` + `node:assert/strict`, zero new dependencies, zero frontend changes, zero production DB/external calls).

---

## 1. Codex Existing Work (Verified)

Recovered from git worktree diffs and verified against live test execution:

- **Bugs Fixed & Verified (11 items)**:
  1. `BUG-ORDER-01` (**CRITICAL**): Server-side subtotal & voucher calculation (`orderPricing.js`) + `FOR UPDATE` voucher check/increment inside `createOrderWithStockLock` (`orderModel.js`, `orderController.js`), rejecting tampered `totalAmount` (`409`) and digital items in physical orders (`400`).
  2. `BUG-ROLE-01` (**HIGH**): Replaced `authenticateToken` with `authenticateAdmin` on moderation routes in `reportRoutes.js`.
  3. `BUG-IDOR-01` (**HIGH**): Enforced order ownership (`isOrderOwner`) on complaint creation and `userId` ownership check on complaint reads (`complaintController.js`, `complaintModel.js`).
  4. `BUG-AUTH-01` (**HIGH**): Blocked banned accounts (`isBanned === 1` → `403`) across email, Google, and Facebook login (`authService.js`).
  5. `BUG-RACE-01` (**HIGH**): Extracted transactional `paymentService.processRecharge` (`withTransaction` + `lockRechargeUser` `FOR UPDATE` + idempotency check + atomic balance/EXP update).
  6. `BUG-PAY-01` (**HIGH**): Added `crypto.timingSafeEqual` HMAC verification, strict integer `vnp_Amount` validation, server-side `findPurchaseOrder` in `createPaymentUrl`, and `lockPurchaseOrder` verification in `vnpayReturn` (`paymentController.js`, `paymentModel.js`).
  7. `BUG-ROUTE-01` (**HIGH**): Added `authenticateToken` to `POST /api/orders/create` (`orderRoutes.js`).
  8. `BUG-SOCKET-01` (**MEDIUM**): Added Socket.IO JWT handshake middleware and strict room allowlist (`global`, `chapter_*`, own `user_<id>`) in `socket.js`; removed unrestricted `join_room` in `server.js`.
  9. `BUG-DB-01` (**MEDIUM**): Moved `beginTransaction()` inside `try/finally` with `started` guard before `rollback()` so pooled connections are always released (`connection.js`).
  10. `BUG-CART-01` (**MEDIUM**): Added `Number.isSafeInteger` validation for `comicId` and `quantity` in `cartController.updateQuantity`.
  11. `AUDIT-MED-04` (**MEDIUM**): Stripped `password`, `resetPasswordToken`, `resetPasswordExpires`, `otpCode`, `otpExpires` in `ensureUserDataTypes.js` and `authService.js`.
- **Tests Created/Updated by Codex**:
  - Added `backend/tests/integration/payment.integration.test.js` and `backend/tests/mocks/paymentDatabase.mock.js`.
  - Updated `critical.api.test.js`, `payment.concurrency.test.js`, `order.database.test.js`, `payment.security.test.js`, `socket.security.test.js`.
- **Temporary TAP Artifacts Left by Codex** (preserved): `tests/reports/backend/fix-before.tap`, `tests/reports/backend/fix-progress.tap`.

---

## 2. Antigravity Continuation

- **Bugs Fixed & Verified Red → Green (3 items)**:
  1. `AUDIT-HIGH-02` (**HIGH**) — **Non-atomic chapter unlock & wrong check order**:
     - *Root Cause*: `comicService.unlockChapterService` ran `findUserById(userId, false)` without a transaction or row lock, checked `coinBalance < chapterPrice` before `findUnlockedChapter`, and wrote unlock + balance updates on separate singleton calls.
     - *Fix*: Added optional `connection = getConnection()` parameter to `comicModel` (`findChapterForUnlock`, `findUnlockedChapter`, `insertUnlockedChapter`) and `userModel` (`findUserById`, `updateUserBalanceAndExpRaw`). Wrapped `unlockChapterService` in `withTransaction`, locked user with `FOR UPDATE`, checked `existingUnlock` before balance, and executed both writes on the same transaction connection.
     - *Regression Tests*: Added 3 tests in `backend/tests/integration/unlockChapter.integration.test.js` (confirmed failing before fix, passing after) and updated `library.unit.test.js` mock override.
  2. `AUDIT-MED-01` (**MEDIUM**) — **Unvalidated order status & terminal-state transitions in `adminUpdateStatus`**:
     - *Root Cause*: `orderController.adminUpdateStatus` accepted arbitrary `status` values and allowed mutating `CANCELLED`, `PAYMENT_FAILED`, or `COMPLETED` orders back to active statuses (risking stock/payment inconsistency).
     - *Fix*: Enforced `ALLOWED_ADMIN_ORDER_STATUSES` allowlist and blocked transitions out of `TERMINAL_ORDER_STATUSES` (`CANCELLED`, `PAYMENT_FAILED`, `COMPLETED`) with `400`.
     - *Regression Tests*: Added 3 tests in `backend/tests/integration/orderStatus.integration.test.js` (confirmed failing before fix, passing after).
  3. `AUDIT-MED-02` (**MEDIUM**) — **Unanchored regex in `uploadRoutes.js` file filter**:
     - *Root Cause*: `/jpeg|jpg|png|gif|webp/` matched substring MIME types (`text/html;png`) and compound extensions (`evil.png_exe`).
     - *Fix*: Replaced with exact `Set` allowlists (`ALLOWED_MIME_TYPES`, `ALLOWED_EXTENSIONS`).
     - *Regression Tests*: Added `AUDIT-MED-02` test in `backend/tests/security/upload.security.test.js` (confirmed failing before fix, passing after).
- **Items Deferred (`NEEDS APPROVAL` / `BLOCKED`)**:
  - `AUDIT-HIGH-01` (`contactRoutes.js` missing `authenticateAdmin`): **NEEDS APPROVAL** — requires synchronized frontend update in `ContactManagement.tsx` (frontend currently sends no `Authorization` header; frontend edits prohibited in this handoff).
  - `AUDIT-MED-03` (`authMiddleware.js` hardcoded `admin@123` email): **NEEDS APPROVAL** — requires DB `users.role` verification and contract alignment.
  - Real MySQL concurrency/locking/isolation & DDL migrations: **BLOCKED** (no isolated test MySQL database).
  - External service contracts (VNPay E2E, SMTP, Groq, Cloudinary, OAuth): **BLOCKED** (external calls prohibited).

---

## 3. Final Execution Results

| Suite / Command (in `backend/`) | Discovered | Executed | Passed | Failed | Skipped | Exit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `npm test` — Run 1 | 138 | 138 | **138** | **0** | 0 | `0` |
| `npm test` — Run 2 (Determinism) | 138 | 138 | **138** | **0** | 0 | `0` |
| `npm run test:unit` | 80 | 80 | **80** | **0** | 0 | `0` |
| `npm run test:api` | 11 | 11 | **11** | **0** | 0 | `0` |
| `npm run test:integration` | 19 | 19 | **19** | **0** | 0 | `0` |
| `npm run test:security` | 16 | 16 | **16** | **0** | 0 | `0` |
| `npm run test:concurrency` | 1 | 1 | **1** | **0** | 0 | `0` |
| `npm run test:database` | 11 | 11 | **11** | **0** | 0 | `0` |
| `npm run test:coverage` | 138 | 138 | **138** | **0** | 0 | `0` |
| `node --check` (all 140 backend JS files) | 140 | 140 | **140** | **0** | 0 | `0` |

### Actual Native V8 Code Coverage (`src/**/*.js`)
- **Lines**: **40.96%** | **Branches**: **69.79%** | **Functions**: **28.48%**
- Key verified modules: `paymentService.js` (100% lines), `uploadRoutes.js` (100% lines), `experience.js` (100% lines), `socket.js` (89.29% lines), `ensureUserDataTypes.js` (88.37% lines), `authMiddleware.js` (85.96% lines), `connection.js` (82.67% lines), `orderModel.js` (63.28% lines).

---

## 4. Modified & Added Files (Combined Uncommitted Backend Worktree)

- **Codex Production Changes**: `backend/server.js`, `backend/src/controllers/{cartController,complaintController,orderController,paymentController}.js`, `backend/src/db/connection.js`, `backend/src/models/{complaintModel,orderModel,paymentModel}.js`, `backend/src/routes/{orderRoutes,reportRoutes}.js`, `backend/src/services/{authService,paymentService}.js`, `backend/src/utils/{ensureUserDataTypes,orderPricing,socket}.js`.
- **Antigravity Continuation Production Changes**: `backend/src/routes/uploadRoutes.js`, `backend/src/controllers/orderController.js`, `backend/src/services/comicService.js`, `backend/src/models/{comicModel,userModel}.js`.
- **Tests Added/Updated**: `backend/tests/integration/{payment,orderStatus,unlockChapter}.integration.test.js`, `backend/tests/mocks/paymentDatabase.mock.js`, `backend/tests/security/{payment,socket,upload}.security.test.js`, `backend/tests/unit/library.unit.test.js`, `backend/tests/api/critical.api.test.js`, `backend/tests/concurrency/payment.concurrency.test.js`, `backend/tests/database/order.database.test.js`.
- **Dependency & Scope Check**: `backend/package.json` unchanged (`0` new dependencies); `frontend/` untouched (`0` changes).

---

## 5. Known Limitations & Remaining Risks

1. **Mock-Based Concurrency Limits**: `BUG-RACE-01` and `AUDIT-HIGH-02` transactional fixes are verified with deterministic mock connections, **not** against a real MySQL server. Real lock contention, deadlocks, and `UNIQUE` constraint enforcement remain `BLOCKED` until a dedicated test MySQL instance is provided.
2. **Unauthenticated Contact Admin Routes (`AUDIT-HIGH-01`)**: `GET /api/contact` and `POST /api/contact/reply` remain publicly accessible until synchronized with frontend `ContactManagement.tsx`.
3. **Upload Content Inspection**: `uploadRoutes.js` validates MIME and extension strictly now, but does not inspect binary magic bytes.
