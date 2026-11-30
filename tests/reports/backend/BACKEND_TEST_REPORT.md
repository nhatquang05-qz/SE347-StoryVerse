# Báo cáo thực thi backend — Phase 1.1

Ngày: 2026-12-01. Node.js v24.19.0. Không dùng MySQL thật, email/payment/AI/storage thật.

## Kết quả

126 test được phát hiện và thực thi trong mỗi lần chạy toàn bộ: **116 pass, 10 fail,
0 skipped, 0 cancelled, 0 todo**. Hai lần chạy liên tiếp cho cùng danh sách kết quả.
10 fail là regression chứng minh bug hiện có, không phải lỗi cài đặt hay lỗi harness.
Không đánh dấu bộ test xanh; npm trả exit code 1 đúng với kết quả thất bại.

| Suite / lệnh trong backend | Discovered | Executed | Passed | Failed | Skipped | Exit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| npm test — lần 1 | 126 | 126 | 116 | 10 | 0 | 1 |
| npm test — lần 2 | 126 | 126 | 116 | 10 | 0 | 1 |
| npm run test:unit | 80 | 80 | 78 | 2 | 0 | 1 |
| npm run test:api | 11 | 11 | 9 | 2 | 0 | 1 |
| npm run test:integration | 10 | 10 | 9 | 1 | 0 | 1 |
| npm run test:security | 13 | 13 | 10 | 3 | 0 | 1 |
| npm run test:concurrency | 1 | 1 | 0 | 1 | 0 | 1 |
| npm run test:database | 11 | 11 | 10 | 1 | 0 | 1 |
| npm run test:coverage | 126 | 126 | 116 | 10 | 0 | 1 |

Suite trong bảng là nhóm thư mục; TAP ghi suites=0 vì dùng top-level test thay vì describe.
Không cộng các lần chạy lặp thành số test độc lập. Log gốc:
[all-1](all-1.tap), [all-2](all-2.tap), [unit](unit.tap), [api](api.tap),
[integration](integration.tap), [security](security.tap), [concurrency](concurrency.tap),
[database](database.tap), [coverage](coverage.tap).

## Coverage thực tế

Native V8 coverage, lọc src/**/*.js: **40.67% lines, 67.71% branches, 26.30% functions**.
Đây là coverage của source được nạp trong lần chạy, không phải toàn bộ repository.
Source chưa nạp không tự động xuất hiện với 0%; module chỉ khai báo nhưng chưa gọi hàm
có thể có line/branch coverage cao. Ví dụ model có 100% branch nhưng 0% functions không
có nghĩa là SQL đã được kiểm thử. Không đặt ngưỡng hoặc làm tròn thành kết luận chất lượng.

| Source đáng chú ý | Lines | Branches | Functions |
| --- | ---: | ---: | ---: |
| experience | 100.00% | 100.00% | 100.00% |
| authMiddleware | 85.96% | 78.95% | 100.00% |
| connection | 82.67% | 66.67% | 80.00% |
| orderModel | 63.83% | 68.42% | 22.22% |
| paymentController | 44.38% | 46.43% | 75.00% |
| inventoryService | 29.78% | 54.55% | 37.50% |
| chatbotService | 68.20% | 71.43% | 62.50% |

## Phạm vi chứng minh

- API dùng Express route/controller/auth thật với database giả; không phải integration MySQL.
- Database suite là SQL contract: validation, bound params, thứ tự lời gọi, conditional update,
  snapshot/ledger. Integration suite kiểm tra transaction lifecycle bằng fake driver.
- Payment chữ ký được so với oracle native crypto/URLSearchParams độc lập với hàm production.
- Concurrency dùng barrier Promise deterministic để tái hiện hai callback cùng qua existence check.
- Socket.IO kiểm tra protocol thật với native fetch, không cài socket client mới.
- XSS kiểm tra middleware thật của app với router echo test; không phải toàn bộ app E2E.
- Upload gọi callback metadata thật; chưa kiểm multipart/magic bytes/Cloudinary.
- Native clock mock dùng cho daily reward; không có test phụ thuộc sleep ngẫu nhiên.

## Phân tích failures và security

Chi tiết từng lỗi, mức độ, expected/actual và giới hạn trong
[BACKEND_BUG_REPORT.md](BACKEND_BUG_REPORT.md): total tampering, moderation role,
complaint IDOR, banned login, recharge race, callback amount, order auth alias,
Socket.IO anonymous, connection release và fractional cart update.

Log có console.error của production khi cố ý đưa input sai và console.log
“Connected to MySQL database!” của connection module được chạy với driver giả.
Các dòng đó không phải kết nối MySQL thật. Không ẩn log hoặc đổi assertion để test pass.

## BLOCKED và phần chưa phủ

BLOCKED vì không có MySQL test riêng: last-stock/Flash Sale quota/voucher quota races,
duplicate order/payment/unlock/giftcode/bookmark/likes với constraint thật, rollback data,
deadlock/isolation, migration apply/reapply/schema integrity. Không tạo test skip đại diện
cho các việc chưa chạy; số BLOCKED không nằm trong 126 test.

BLOCKED vì phạm vi không cho phép external calls: provider contract OAuth/Groq, SMTP,
Cloudinary, VNPay end-to-end. Timeout chatbot đã test bằng SDK rejection, không đo thời
gian timeout/retry của provider thật.

Chưa phủ đầy đủ nhưng không bị môi trường chặn: OTP full flow, order transitions,
purchase callback full lifecycle, CRUD/community/rating/search/pagination/ranking,
newsletter/contact/admin/profile/minigame, full-app route composition. Đây là backlog
minh bạch, không ghi nhầm thành BLOCKED hoặc đã pass. Xem
[kế hoạch](../../../docs/testing/BACKEND_TEST_PLAN.md).

## Static checks, cleanup và thay đổi

- node --check cho toàn bộ JavaScript backend/src, backend/tests và backend/server.js: pass.
- Backend không có lint script/config riêng; không cài ESLint hoặc công cụ mới.
- Prettier có sẵn được chạy trực tiếp để format test và package; không dùng npx/install.
- git diff --check: pass tại thời điểm kiểm tra. Dependency/devDependency không đổi,
  không sửa lockfile, không sửa production source, frontend hoặc migration.
- Test process kết thúc tự nhiên; không dùng --test-force-exit. HTTP server và connection
  được đóng ở t.after; Socket.IO close đóng server/timer; fake DB end có teardown.
  Không có timeout/cancelled trong ba lần all/coverage. Đây không phải memory-leak profiling.
- Công cụ Problems của editor không khả dụng (“No client available”); dùng node --check.
- Worktree có thay đổi root instructions và frontend từ trước/được tác vụ khác cập nhật
  trong lúc chạy; không ghi đè hoặc nhận những thay đổi đó là của task này.

File thay đổi bởi task:

- [backend/package.json](../../../backend/package.json): thay placeholder test, thêm 7 script suite/coverage.
- [backend/tests](../../../backend/tests): 24 JavaScript gồm runner, fixtures, helpers, SQL mock và 17 file test.
- [BACKEND_TEST_PLAN.md](../../../docs/testing/BACKEND_TEST_PLAN.md).
- Báo cáo này, [BACKEND_BUG_REPORT.md](BACKEND_BUG_REPORT.md) và 9 log TAP cùng thư mục.

Không có production source change cần mô tả refactor. Không commit/push/merge.

## Khuyến nghị phase tiếp

1. Duyệt sửa các bug CRITICAL/HIGH, giữ nguyên regression và chạy lại đến khi pass.
2. Cấp MySQL test database trống, credentials riêng, guard tên DB/host và reset fixture;
   kiểm tra migration/constraints/isolation/locking bằng nhiều connection độc lập.
3. Mở rộng các nhánh chưa phủ theo P0/P1 trong kế hoạch; tách app/bootstrap và adapter
   bằng DI chuẩn nếu muốn giảm phụ thuộc Module._compile (API nội bộ Node của harness).
4. Đưa npm test và coverage lên CI khi có chính sách xử lý known failures. Không dùng
   continue-on-error để che bug và không coi coverage hiện tại là production readiness.

---

## Cập nhật sau Handoff Bug Fixing (2026-12-01 — Codex + Antigravity)

Sau khi Codex sửa 10 bug thực thi ban đầu (+ `AUDIT-MED-04`) và Antigravity tiếp quản sửa thêm 3 bug từ static audit (`AUDIT-HIGH-02`, `AUDIT-MED-01`, `AUDIT-MED-02`):

- **Tổng kết thực thi**: **138/138 PASS, 0 fail, 0 skipped** trên cả 2 lần chạy liên tiếp (`npm test` exit `0`).
  - `test:unit`: 80/80 | `test:api`: 11/11 | `test:integration`: 19/19 | `test:security`: 16/16 | `test:concurrency`: 1/1 | `test:database`: 11/11.
- **Native V8 Coverage (`src/**/*.js`)**: **40.96% lines, 69.79% branches, 28.48% functions**.
- **Syntax check (`node --check`)**: **140/140 file JS pass**.
- Chi tiết bàn giao và bằng chứng từng bug xem tại [BACKEND_HANDOFF_REPORT.md](BACKEND_HANDOFF_REPORT.md) và [BACKEND_BUG_FIX_REPORT.md](BACKEND_BUG_FIX_REPORT.md).
