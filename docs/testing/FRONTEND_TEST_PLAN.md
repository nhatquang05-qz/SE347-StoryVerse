# StoryVerse Frontend Test Plan — Phase 1.2 (Native Automated Testing)

## 1. Executive Summary

This document defines the Frontend Testing Plan for **StoryVerse** (`frontend/`), established under Phase 1.2 (Native Automated Testing) without adding external testing dependencies.

- **Runtime Environment**: Node.js `v24.19.0`, npm `11.17.0`
- **Native Test Runner**: `node:test` + `node:assert/strict` (with Node 24 native TypeScript type-stripping and `--experimental-test-coverage`)
- **Frontend Stack**: React 19, TypeScript (`strict: true`, `erasableSyntaxOnly: true`), Vite 8, React Router 7, ESLint 9, Socket.IO client, Axios / Fetch
- **Scope**: Frontend audit, native unit & API service tests, static quality gates (`typecheck`, `lint`, `build`), frontend security review, UI/browser smoke checks (or documented `BLOCKED` status), and manual QA checklist.
- **Out of Scope**: Backend modifications, third-party test frameworks (Jest, Vitest, RTL, Playwright, Cypress), live external service calls, and real payment transactions.

---

## 2. Frontend Architecture & Audit Inventory

### 2.1 Codebase Summary

| Layer | Directory | Count | Key Responsibilities |
| --- | --- | --- | --- |
| Entry & Routing | `src/main.tsx`, `src/App.tsx` | 2 | 35 lazy-loaded routes, global click ripple, theme/cursor modes, global popups & Chatbot |
| Pages | `src/pages/` | 33 | Auth, Catalog, Reader, Cart/Checkout/Orders, Profile/Library/Wishlist, Community, Gamification, Admin |
| Contexts | `src/contexts/` | 7 | `AuthContext`, `CartContext`, `NotificationContext`, `WishListContext`, `ToastContext`, `FontContext`, `SnowfallContext` |
| Components | `src/components/` | 80+ | `admin/` (25), `common/` (28), `popups/` (11), `community/` (7), `minigame/` (7), `chatbot/` (2), `Global/` (1) |
| Utilities & Logic | `src/utils/`, `src/components/chatbot/ChatbotLogic.ts` | 11 | Catalog parsing/fetching, comic filtering/sorting, hashtags, bookmarks, chat ban, profanity filter, auth/level utils, newsletter templates, chatbot API |
| Types | `src/types/` | 5 | `comicTypes.ts`, `userTypes.ts`, `community.ts`, `adminTypes.ts`, `inventoryTypes.ts` |

### 2.2 Pure Functions & Testable Modules

| Module | Functions / Exports | Dependencies | Testability |
| --- | --- | --- | --- |
| `src/utils/comicCatalog.ts` | `parseGenres`, `fetchComicCatalog` | `fetch` (mockable) | High (pure + mockable API) |
| `src/utils/filterComics.ts` | `filterComics` | `parseGenres` | High (pure) |
| `src/utils/hashtagUtils.ts` | `normalizeHashtag`, `getActiveHashtagAtCursor`, `replaceActiveHashtag`, `splitContentWithHashtags` | None | High (pure) |
| `src/utils/bookmarkUtils.ts` | `calculateReadingProgress`, `buildReaderResumeUrl`, `formatRelativeReadTime` | None | High (pure, deterministic `nowMs`) |
| `src/utils/chatBanUtils.ts` | `getBanInfo`, `setBanInfo`, `calculateBanDurationMinutes`, `formatRemainingTime` | `localStorage`, `Date.now` | High (mockable storage/time) |
| `src/utils/bookmarkApi.ts` | `fetchUserBookmarks`, `fetchComicBookmark`, `saveReadingBookmark`, `removeReadingBookmark` | `fetch`, `localStorage`, `import.meta.env` | Medium (needs `import type` + `import.meta.env?.` guard) |
| `src/components/chatbot/ChatbotLogic.ts` | `getBotResponse` (and internal `stripHtml`) | `fetch`, `import.meta.env` | Medium (needs `import.meta.env?.` guard) |
| `src/utils/authUtils.tsx` | `LEVEL_SYSTEMS`, `LEVEL_COLORS`, `getLevelColor`, `getTextColorForBackground`, `getEquivalentLevelTitle`, `ensureUserDataTypes`, `dailyRewardsData` | None (zero JSX) | Medium (`.tsx` extension blocks Node native import) |
| `src/utils/profanityList.tsx` | `BadWords`, `isProfane`, `cleanText` | None (zero JSX) | Medium (`.tsx` extension blocks Node native import) |
| `src/utils/newsletterTemplates.ts` | `NEWSLETTER_TEMPLATES`, `STORYVERSE_EMAIL_LOGO_URL` | None | High (pure constants) |

### 2.3 DOM / Browser / Vite-Dependent Modules

- **Vite-specific imports**: `src/utils/stickerUtils.tsx` uses `import.meta.glob(...)`; `src/components/minigame/minigameConstants.ts` imports `.webp`/`.avif` assets directly; CSS imports inside `.tsx` components.
- **Browser storage**: `localStorage` keys: `storyverse_token`, `user_level_system`, `chat_ban_info`, `storyverse_font`, `storyverse_snowfall_enabled`, `storyverse_admin_theme`, cursor pack preference.
- **Browser APIs**: `window.location.href` (VNPay redirect), `window.open`, `window.confirm`, `document.body.classList`, `document.documentElement.setAttribute('data-theme', ...)`, `Socket.IO` WebSocket connection in `NotificationContext.tsx` and `ChatLog.tsx`.

### 2.4 Testability Issues Identified

1. **`.tsx` extension on pure utility files**: `authUtils.tsx` and `profanityList.tsx` contain no JSX, yet their `.tsx` extension prevents direct execution under Node.js 24 native TypeScript stripping.
2. **Unsafe `import.meta.env` access**: `bookmarkApi.ts` and `ChatbotLogic.ts` read `import.meta.env.VITE_API_BASE_URL` without optional chaining (`import.meta.env?.`), causing `TypeError` in Node.js where `import.meta.env` is `undefined`.
3. **Inline business logic inside React components**: Validation (email, password strength, OTP, Vietnamese phone, shipping info), cart subtotal/discount/total calculation, order status filtering/mapping, Flash Sale countdown calculation, notification toast mapping, and auth redirect/admin checks live inline inside `.tsx` components instead of reusable pure helpers.
4. **Inconsistent API base URL configuration**: `RegisterPage.tsx` and `FlashSaleManagement.tsx` hardcode `'http://localhost:3000/api'`; `ProfilePage.tsx` and `ResetPasswordPage.tsx` read `VITE_API_URL` instead of `VITE_API_BASE_URL`.
5. **Disabled ESLint rules & unused backend dependency**: `eslint.config.js` disables `@typescript-eslint/no-explicit-any` and `@typescript-eslint/no-unused-vars`; `frontend/package.json` includes `mysql2`.

### 2.5 Minimal Testability Refactoring Plan (Behavior-Preserving)

To test real production logic without duplicating it in tests and without changing any UI or runtime behavior:
- Guard `import.meta.env?.VITE_API_BASE_URL` and fix `import type` in `bookmarkApi.ts` and `ChatbotLogic.ts`.
- Keep `authUtils` and `profanityList` testable via pure `.ts` modules (re-exported or cleanly migrated with zero breaking imports).
- Extract pure business logic helpers used directly by production components:
  - `src/utils/validationUtils.ts` (used by `RegisterPage.tsx`, `CheckoutPage.tsx`)
  - `src/utils/shoppingUtils.ts` (used by `CartContext.tsx`, `CheckoutPage.tsx`, `OrdersPage.tsx`, `FlashSaleCountdown.tsx`)
  - `src/utils/authDecisionUtils.ts` (used by `LoginPage.tsx`, `AdminPage.tsx`, `NotificationContext.tsx`)

---

## 3. Risk-Based Prioritization Matrix

### P0 — Critical (Must Test & Gate Before Release)

| Area | Scope | Test Type |
| --- | --- | --- |
| Authentication & Authorization | Token handling, user data normalization (`ensureUserDataTypes`), post-login redirect decision, admin check consistency, logout state cleanup | Unit + Static Security Review |
| Shopping & Checkout | Cart subtotal/count (digital exclusion), voucher discount & non-negative total clamping, mixed/flash-sale item totals, checkout shipping & phone validation | Unit |
| API Services | `fetchComicCatalog` pagination/normalization, `bookmarkApi` auth headers & CRUD error handling, `ChatbotLogic.getBotResponse` request formatting & error fallback | API Service (Mocked `fetch`) |
| Static Quality Gates | `tsc -b --noEmit`, `eslint .`, `vite build` | Static Checks |
| Security Review | `dangerouslySetInnerHTML` / `innerHTML` XSS sinks, unvalidated `paymentUrl` redirects, hardcoded admin email & localhost URLs, `localStorage` token exposure | Static Security Review |

### P1 — High (Core User Flows)

| Area | Scope | Test Type |
| --- | --- | --- |
| Comic Catalog & Filtering | `parseGenres`, `filterComics` (search, price range + flashSalePrice, authors with Vietnamese locale, genres, rating ranges, multi-criteria sorting, tie-breaking) | Unit |
| Reader & Bookmarks | `calculateReadingProgress`, `buildReaderResumeUrl`, `formatRelativeReadTime` | Unit |
| Registration & Validation | Email regex, password policy, password strength score & label, OTP 6-digit validation, shipping address/phone validation | Unit |
| Order Status & Flash Sale | Order tab filtering (`ALL`, `PENDING`, `SHIPPING`, `COMPLETED`, `CANCELLED`), image URL normalization, Flash Sale countdown calculation | Unit |

### P2 — Medium (Community, Moderation & Gamification)

| Area | Scope | Test Type |
| --- | --- | --- |
| Community Hashtags | `normalizeHashtag`, `getActiveHashtagAtCursor`, `replaceActiveHashtag`, `splitContentWithHashtags` (Unicode/Vietnamese diacritics, max length 50) | Unit |
| Chat Moderation & Profanity | `getBanInfo`, `setBanInfo`, daily reset, expiry clearing, `calculateBanDurationMinutes`, `formatRemainingTime`, `isProfane`, `cleanText` | Unit |
| Gamification & Levels | `getLevelColor`, `getTextColorForBackground`, `getEquivalentLevelTitle` across all 6 level systems, `dailyRewardsData` integrity | Unit |
| Notifications | Toast type mapping by notification category | Unit |

### P3 — Low (Templates, Static Content & Deferred UI/E2E)

| Area | Scope | Test Type |
| --- | --- | --- |
| Newsletter Templates | Template structure, unique IDs, non-empty subject/content, valid icon enum | Unit |
| Interactive UI & Browser Smoke | 33 routes rendering, responsive layout, Socket.IO realtime chat, Google/Facebook OAuth, VNPay sandbox redirect | Browser Smoke (if available) / Manual QA Checklist |
| Component & E2E Automation | React component rendering tests, full browser E2E suite | Deferred to Phase 2 (requires React Testing Library / Playwright) |

---

## 4. Test Execution Strategy & Quality Gates

### 4.1 Directory Structure

```text
frontend/
├── tests/
│   ├── helpers/        # Deterministic mocks (fetch, localStorage, timers)
│   ├── fixtures/       # Reusable test data (comics, users, orders, bookmarks)
│   ├── unit/           # Domain unit tests (auth, comic, shopping, gamification, community, chatbot)
│   ├── validation/     # Input validation tests (email, password, phone, checkout, OTP)
│   ├── utilities/      # Pure utility tests (bookmarks, hashtags, chatBan, profanity, templates)
│   └── integration/    # API service tests (bookmarkApi, comicCatalog, ChatbotLogic)
├── tsconfig.test.json  # TypeScript check config covering tests/
└── package.json        # npm scripts: test, test:unit, test:coverage, typecheck, lint, build, quality
```

### 4.2 npm Scripts (`frontend/package.json`)

- `npm test`: Run all native tests in `tests/`
- `npm run test:unit`: Run unit, validation, and utilities test suites
- `npm run test:coverage`: Run all tests with Node's native `--experimental-test-coverage`
- `npm run typecheck`: Run `tsc -b --noEmit && tsc -p tsconfig.test.json --noEmit`
- `npm run lint`: Run `eslint .`
- `npm run build`: Run `tsc -b && vite build`
- `npm run quality`: Run `typecheck`, `test`, and `build` (plus `lint` reporting)

### 4.3 Determinism & Hygiene Rules

- Every test resets mocked globals (`globalThis.fetch`, `globalThis.localStorage`) in `beforeEach`/`afterEach`.
- No network calls to localhost or production; no `Date.now()` flakiness (inject timestamps or freeze clocks).
- Run the entire test suite at least **twice** consecutively to verify 100% deterministic results.
- Keep `dist/` and coverage outputs untracked; do not install new packages.
