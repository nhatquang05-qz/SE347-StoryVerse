# StoryVerse Frontend Bug & Security Report — Phase 1.2

- **Date**: 2026-12-01
- **Scope**: Static code audit, native automated unit/API testing, TypeScript/ESLint/Vite checks, and security review of `frontend/`.
- **Note**: Findings clearly distinguish **Confirmed Bug / Confirmed Vulnerability** from **Potential Issue / Potential Vulnerability**, and note the detection method (**Static Review**, **Automated Test**, or **Static Tooling**).

---

## 1. Security Findings

### FE-SEC-001 — Unsanitized `dangerouslySetInnerHTML` & `innerHTML` XSS Sinks
- **Severity**: **HIGH**
- **Classification**: Confirmed Vulnerability (Static Review)
- **Locations**:
  - `frontend/src/components/Header.tsx:561` (`dangerouslySetInnerHTML={{ __html: notif.message }}`)
  - `frontend/src/components/chatbot/ChatbotUI.tsx:286` (`dangerouslySetInnerHTML={{ __html: msg.parts }}`)
  - `frontend/src/components/admin/NewsletterManagement.tsx:272` (`dangerouslySetInnerHTML={{ __html: content }}`)
  - `frontend/src/contexts/NotificationContext.tsx:159` (`tempDiv.innerHTML = newNotif.message;`)
- **Impact**: If any notification message, AI chatbot reply (e.g., via prompt injection), or newsletter body contains malicious HTML/JavaScript (`<img src=x onerror=...>`), arbitrary JS executes in the victim's browser. Because JWTs are stored in `localStorage` (`storyverse_token`), XSS leads directly to session hijacking and account takeover.
- **Recommendation**: Sanitize HTML with a strict allowlist sanitizer (e.g., DOMPurify) before rendering, or render structured text/Markdown safely without raw HTML injection. Replace `tempDiv.innerHTML` with `DOMParser` or pure text stripping.

### FE-SEC-002 — Hardcoded Admin Email Check & Role Mismatch
- **Severity**: **HIGH**
- **Classification**: Confirmed Bug & Security Design Flaw (Static Review)
- **Locations**:
  - `frontend/src/pages/AdminPage.tsx:75` (`const isAdmin = currentUser?.email === 'admin@123';`)
  - `frontend/src/pages/LoginPage.tsx:39` (`user.role === 'admin'`)
  - `frontend/src/types/userTypes.ts:10-23` (`User` interface omits `role`)
- **Impact**: Client-side authorization relies on a hardcoded email string (`admin@123`) rather than a role claim, conflicting with `LoginPage.tsx` which redirects any `user.role === 'admin'` to `/admin` (resulting in `Access Denied`).
- **Recommendation**: Add `role?: 'user' | 'admin'` to `User`, check `currentUser?.role === 'admin'` consistently across the frontend, and rely on backend RBAC enforcement for all admin APIs.

### FE-SEC-003 — Unvalidated External Payment Redirect (`window.location.href`)
- **Severity**: **MEDIUM**
- **Classification**: Confirmed Vulnerability (Static Review)
- **Locations**:
  - `frontend/src/pages/CheckoutPage.tsx:112` (`window.location.href = data.paymentUrl;`)
  - `frontend/src/pages/CoinRechargePage.tsx:120` (`window.location.href = data.paymentUrl;`)
- **Impact**: Redirects directly to `data.paymentUrl` without verifying `https:` protocol or allowlisted VNPay domain, exposing an open-redirect / `javascript:` URL vector if the API response is ever tampered with.
- **Recommendation**: Parse `new URL(data.paymentUrl)` and enforce `protocol === 'https:'` and trusted payment hostnames before redirecting.

### FE-SEC-004 — Client-Supplied Order Pricing in Checkout Payloads
- **Severity**: **MEDIUM**
- **Classification**: Potential Vulnerability (Static Review — depends on backend validation)
- **Locations**:
  - `frontend/src/pages/CheckoutPage.tsx:76-78`
  - `frontend/src/contexts/CartContext.tsx:307-318`
- **Impact**: Frontend sends `totalAmount`, `subTotal`, `discountAmount`, and per-item `price` to `POST /orders` and `POST /payment/create_payment_url`. If the backend trusts any of these client values, an attacker can tamper with prices.
- **Recommendation**: Confirm backend recalculates all prices, discounts, and totals authoritatively from DB records and only accept `comicId`, `quantity`, and `voucherCode` from the client.

### FE-SEC-005 — JWT Stored in `localStorage`
- **Severity**: **MEDIUM**
- **Classification**: Potential Vulnerability (Static Review)
- **Locations**: `AuthContext.tsx`, `bookmarkApi.ts`, `WishListContext.tsx`, `AdminPage.tsx`, `ComicDetailPage.tsx`, `ReaderPage.tsx`, `OrderSuccessPage.tsx` (`localStorage.getItem('storyverse_token')`)
- **Impact**: Any XSS vulnerability (see `FE-SEC-001`) can exfiltrate the JWT from `localStorage`.
- **Recommendation**: Migrate session tokens to `HttpOnly`, `Secure`, `SameSite=Lax` cookies in a future security phase, and fix all XSS sinks immediately.

### FE-SEC-006 — `window.open(..., '_blank')` Missing `noopener,noreferrer`
- **Severity**: **LOW**
- **Classification**: Confirmed Vulnerability (Static Review)
- **Locations**:
  - `frontend/src/components/admin/AvatarApprovalManagement.tsx:158`
  - `frontend/src/components/admin/EditChapterForm.tsx:78`
  - `frontend/src/components/admin/EditComicForm.tsx:89`
- **Recommendation**: Pass `'noopener,noreferrer'` as the 3rd argument to `window.open`.

---

## 2. Functional & Quality Bugs

### FE-BUG-001 — Hardcoded `http://localhost:3000/api` Breaks Production/Staging
- **Severity**: **HIGH**
- **Classification**: Confirmed Bug (Static Review)
- **Locations**:
  - `frontend/src/pages/RegisterPage.tsx:8` (`const API_URL = 'http://localhost:3000/api/auth';`)
  - `frontend/src/components/admin/FlashSaleManagement.tsx:10` (`const API = 'http://localhost:3000/api';`)
  - Also inconsistent env var name `VITE_API_URL` (instead of `VITE_API_BASE_URL`) in `frontend/src/pages/ProfilePage.tsx:49` and `frontend/src/pages/ResetPasswordPage.tsx:6`.
- **Impact**: User registration and admin Flash Sale management fail in any deployed environment where the backend is not on `localhost:3000`.
- **Recommendation**: Standardize all API modules to use `import.meta.env.VITE_API_BASE_URL`.

### FE-BUG-002 — Vietnamese Profanity Filter Fails Due to ASCII `\b` Word Boundaries
- **Severity**: **HIGH**
- **Classification**: Confirmed Bug (Static Review & Runtime Behavior)
- **Location**: `frontend/src/utils/profanityList.ts:47, 57` (`new RegExp(\`\\b${word}\\b\`, ...)`)
- **Impact**: JavaScript's `\b` only treats ASCII `[A-Za-z0-9_]` as word characters. Vietnamese accented words in `BadWords` (e.g., `đụ`, `cặc`, `lồn`, `chó`, `đĩ`, `cứt`) fail to match in `isProfane()` and `cleanText()`. Additionally, `'abc'` is left in `BadWords` (line 38), causing false positives on benign text.
- **Recommendation**: Replace `\b` with Unicode-aware boundary lookarounds (e.g., `(?<![\p{L}\p{N}_])...(?![\p{L}\p{N}_])` with the `/u` flag) and remove `'abc'` from `BadWords`.

### FE-BUG-003 — `filterComics()` Ignores `filters.mediaType`
- **Severity**: **MEDIUM**
- **Classification**: Confirmed Bug (Static Review)
- **Location**: `frontend/src/utils/filterComics.ts:4-115`
- **Impact**: `FilterState` defines `mediaType: 'all' | 'digital' | 'physical'`, but `filterComics()` never checks `filters.mediaType`, returning both digital and physical comics regardless of selection.
- **Recommendation**: Filter `result` by `c.isDigital` when `filters.mediaType === 'digital'` or `'physical'`.

### FE-BUG-004 — `AdminPage` Logout Leaves Stale `AuthContext` State
- **Severity**: **MEDIUM**
- **Classification**: Confirmed Bug (Static Review)
- **Location**: `frontend/src/pages/AdminPage.tsx:234-239`
- **Impact**: `handleLogout` removes `storyverse_token` from `localStorage` and navigates to `/login`, but never calls `AuthContext.logout()`, leaving `currentUser` and `token` populated in React state until a full page reload.
- **Recommendation**: Destructure `logout` from `useAuth()` and call `await logout()` before navigating.

### FE-BUG-005 — `OrdersPage` Infinite Loading Spinner When Unauthenticated
- **Severity**: **MEDIUM**
- **Classification**: Confirmed Bug (Static Review)
- **Location**: `frontend/src/pages/OrdersPage.tsx:50-66`
- **Impact**: When `!token`, `fetchOrders()` returns early before `finally { setLoading(false); }`, leaving the page permanently stuck on "Đang tải lịch sử đơn hàng...".
- **Recommendation**: Call `setLoading(false)` before returning when `!token` (or redirect unauthenticated users to `/login`).

### FE-BUG-006 — `CheckoutPage` Subtotal Does Not Exclude Digital Items Unlike `CartContext`
- **Severity**: **MEDIUM**
- **Classification**: Confirmed Bug (Static Review)
- **Locations**: `frontend/src/contexts/CartContext.tsx:108` vs `frontend/src/pages/CheckoutPage.tsx:20-26`
- **Impact**: `CartContext` filters `!item.isDigital` for `subtotal`, while `CheckoutPage` sums all `cartItems`, which can cause subtotal/voucher mismatch if a digital item ever enters `cartItems`.

### FE-BUG-007 — `FlashSaleCountdown` Truncates Hours >= 100
- **Severity**: **LOW**
- **Classification**: Confirmed Bug (Static Review)
- **Location**: `frontend/src/components/common/FlashSaleCountdown.tsx:40-50`
- **Impact**: `TimeBlock` only renders `strVal.charAt(0)` and `strVal.charAt(1)`, turning `120` hours into `12`.

### FE-BUG-008 — `parseGenres("")` Returns One Empty Genre Object
- **Severity**: **LOW**
- **Classification**: Confirmed Bug (Static Review)
- **Location**: `frontend/src/utils/comicCatalog.ts:8`
- **Impact**: Empty string `""` splits into `[{ id: 0, name: "" }]` instead of `[]`.

### FE-BUG-009 — Inconsistent Password Policy Between Registration and Reset Password
- **Severity**: **LOW**
- **Classification**: Confirmed Bug (Static Review)
- **Locations**: `frontend/src/pages/RegisterPage.tsx:74` (8+ chars, upper + lower) vs `frontend/src/pages/ResetPasswordPage.tsx:27` (`password.length < 6`).

### FE-BUG-010 — ESLint Failure & Hook Dependency Warnings
- **Severity**: **MEDIUM**
- **Classification**: Confirmed Bug (Static Tooling — `npm run lint`)
- **Locations**:
  - **1 Error**: `frontend/src/components/common/Loading/LoadingScreen.tsx:5:11` (`@typescript-eslint/no-empty-object-type`)
  - **22 Warnings**: `react-hooks/exhaustive-deps` across 21 files (including `CartContext.tsx`, `PaymentReturnPage.tsx`, `OrdersPage.tsx`, `AdminPage.tsx`, etc.).
- **Note**: `frontend/eslint.config.js` also disables `@typescript-eslint/no-explicit-any` and `@typescript-eslint/no-unused-vars`, reducing static safety.

### FE-BUG-011 — Defunct `via.placeholder.com` & Dev-Only Asset Paths
- **Severity**: **LOW**
- **Classification**: Confirmed Bug (Static Review & Build Output)
- **Locations**:
  - `frontend/src/utils/authUtils.ts:216`, `frontend/src/utils/shoppingUtils.ts:57`, `frontend/src/pages/OrdersPage.tsx:269` (`https://via.placeholder.com/...`)
  - `frontend/src/utils/authUtils.ts:239-245` (`icon: '/src/assets/images/coin.png'` — hardcoded dev path)
  - Vite build warning: `/cursors/Mikaela_Hyakuya_Cursor/link.cur` unresolved at build time.

### FE-BUG-012 — Backend Dependency `mysql2` Installed in Frontend `package.json`
- **Severity**: **INFO**
- **Classification**: Confirmed Issue (Static Review)
- **Location**: `frontend/package.json:21` (`"mysql2": "^3.15.3"`)
- **Impact**: Unnecessary server-only dependency in frontend package manifest.
