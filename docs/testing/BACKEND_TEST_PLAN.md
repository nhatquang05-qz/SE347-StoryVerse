# Kế hoạch kiểm thử backend — Phase 1.1

Ngày thực hiện: 2026-12-01. Runtime thực tế: Node.js v24.19.0, Windows PowerShell.

## Phạm vi và tài liệu đầu vào

Đã đọc quy tắc root/backend, README root/backend, cấu hình package, kiến trúc và
[tài liệu migration](../database/README.md). Khi bắt đầu chưa có test backend hoặc
tài liệu trong thư mục testing. Frontend và các thay đổi đang có của người khác không thuộc phạm vi.

Audit bao gồm inventory cấu trúc, dependency, route, SQL/transaction trên toàn bộ
116 file trong backend/src (109 JavaScript, 7 SQL) và server.js; phân tích sâu ưu tiên
auth, order, payment, inventory, chapter, voucher, giftcode, reward, chatbot và quyền truy cập.
Đây không phải chứng nhận mọi nhánh của mọi module đã được kiểm thử.

## Kết quả audit và khả năng kiểm thử

| Nhóm | Hiện trạng và coupling | Phương án |
| --- | --- | --- |
| 30 file routes | Route thật Express; auth rải theo từng route, có alias thiếu bảo vệ | Mount route thật, HTTP cổng động, JWT thật |
| 29 controllers | Nhiều controller tự viết SQL/nghiệp vụ; order/payment không có service riêng | Gọi controller thật; thay model hoặc connection tại ranh giới |
| 14 services | Phần lớn import singleton model/connection; Groq và SMTP khởi tạo lúc import | Loader CommonJS với cache riêng cho mỗi kịch bản |
| 22 models | SQL dùng execute/query, một số limit nội suy sau chuyển số; phụ thuộc MySQL | SQL contract tests, không gọi đây là MySQL integration |
| Auth | bcrypt/JWT thật; OTP Map trong controller; admin theo email admin@123 thay vì role; chưa kiểm tra isBanned khi login | Validation, hash, token expiry/signature, route guards, banned regression |
| Comic/chapter | Validation và entitlement trong comicService; model thống kê view; unlock nhiều bước không transaction | Free/paid/full purchase/unlock, deny không tăng view; race thật BLOCKED |
| Cart/order | Cart có mixed-sale subtotal; model gộp sản phẩm và khóa theo ID; totalAmount từ client | Quantity, subtotal, stock, giá thay đổi, ghi ledger, tampered total |
| Payment | HMAC SHA512; recharge cộng thưởng trước insert transaction; purchase dùng transaction; callback không đối chiếu đủ amount | Oracle chữ ký độc lập, tamper, replay, lịch callback đồng thời giả lập |
| Voucher | Validate thời hạn/quota/minimum/cap; increment usage riêng transaction tạo order | Các nhánh validation/calculation; quota đồng thời cần MySQL |
| Flash Sale | validate nhận now; mutate dùng connection riêng, GET_LOCK, FOR UPDATE; model legacy còn tồn tại | Boundary validator; mutation/lock thực tế BLOCKED |
| Inventory | Weighted average cost, conditional UPDATE, ledger, release stockReserved | Validation, tính giá vốn, release idempotent, SQL contract |
| Library | Bookmark clamp và upsert; wishlist check-then-write | Owner/chapter mapping, clamping, wishlist; unique constraint thật BLOCKED |
| Gamification | experience là pure function; reward dùng connection singleton; giftcode có transaction riêng; Christmas dùng random và nhiều write rời | EXP, rate cutoff, daily duplicate với clock cố định, giftcode lifecycle |
| Community | Post/comment/like và notification SQL trong controller; ownership ở delete; complaint đọc theo orderId | Chat validation/format, hashtag Unicode, notification scope, complaint IDOR |
| Chatbot | Groq import-time; lọc input/history, escape output, fallback khi rỗng; lỗi SDK được chuyển thành HTTP status | Fake SDK response/error; không gọi AI thật; chưa có deadline riêng ngoài SDK |
| Upload | Multer memoryStorage, 10 MB, regex metadata; Cloudinary adapter | Gọi fileFilter thật; không khẳng định xác minh magic bytes |
| Socket.IO | init không JWT middleware; server.js cho join_room tùy ý | Handshake/CONNECT thật qua HTTP polling native, cleanup socket/server |
| Cấu hình/utilities | appConfig tự gọi dotenv; config Cloudinary; EXP, normalize user, email templates, transaction code | Thay config trước import; pure tests; không đọc file môi trường |
| Startup/migrations | server.js tự connect/listen; migrate.js tự main và đọc môi trường | Không chạy hai entrypoint với hạ tầng thật |

Các nhóm còn lại đã rà cấu trúc/dependency: address, ranking, dashboard, pack,
newsletter, contact, report, minigame, review, user profile/admin, hashtag. Chưa có
coverage hành vi đầy đủ cho CRUD/admin, newsletter/contact, ranking và minigame.
Các validator nằm trong service/controller, không có thư mục validator độc lập.

## Migration và consistency

7 migration: baseline schema; collation/foreign keys; scale indexes; bookmark pages;
inventory và stock reservation; newsletter; community hashtags. CLI có checksum,
baseline và migration theo thứ tự; chưa thực thi DDL. Schema có unique transactionCode,
user-voucher, user-giftcode, post/comment likes và CHECK rating. Không suy ra rằng các
constraint này đã tồn tại hoặc hoạt động trên database triển khai chỉ từ file SQL.

withTransaction dùng pool connection riêng, commit/rollback/release. beginTransaction
nằm ngoài try/finally, có test chứng minh thiếu release khi begin thất bại. Các nghiệp vụ
reward/report vẫn dùng connection singleton nên cần kiểm tra isolation riêng.

## Ma trận ưu tiên

| Ưu tiên | Kịch bản | Trạng thái Phase 1.1 |
| --- | --- | --- |
| P0 | JWT thiếu/sai/hết hạn, member truy cập admin, tài khoản bị cấm | Có test; bug được giữ fail |
| P0 | Tổng tiền sửa từ client, số lượng sai, hết kho, stale price | Có unit/SQL contract |
| P0 | Chữ ký callback sai, amount sai, duplicate callback | Có security/concurrency giả lập |
| P0 | Chapter trả phí, ownership order/complaint | Có service/API/security |
| P0 | Transaction commit/rollback/release và begin failure | Có integration với driver giả |
| P0 | Hai người mua cuốn cuối/quota Flash Sale cuối, quota voucher cuối | BLOCKED: thiếu MySQL test riêng |
| P0 | Duplicate callback/unlock/giftcode với constraint và isolation thật | BLOCKED: thiếu MySQL test riêng |
| P1 | Registration/login/password hashing/reset token, HTTP lỗi/404 | Có test; OTP happy path chưa phủ |
| P1 | Voucher thời hạn, inactive, quota, minimum, fixed/percent/cap | Có test |
| P1 | Flash Sale thời gian, duplicate item, giá/quantity sai | Có validator tests |
| P1 | Weighted cost, audit ledger, release đã xử lý | Có test; full expiry worker chưa phủ |
| P1 | Giftcode inactive/expiry/quota/redeemed/success, rollback/end | Có integration giả lập |
| P1 | Socket authorization, upload metadata, nested body XSS | Có test; socket fail |
| P1 | Order status transitions, duplicate create request, purchase callback đầy đủ | Chưa phủ đầy đủ; cần test tiếp và duyệt sửa nghiệp vụ |
| P2 | EXP/level/rate cutoff/overflow, reward, bookmark, wishlist | Có test |
| P2 | Chatbot prompt/history/HTML/error/fallback | Có test SDK giả; timeout là rejection giả lập |
| P2 | Community chat/hashtag/notification và post/comment validation | Có một phần; CRUD/post/comment còn thiếu |
| P2 | Search/pagination/filter/sorting/rating, address/profile | Audit; chưa phủ đầy đủ |
| P2 | Duplicate bookmark/like/wishlist trên database | BLOCKED: constraint/concurrency thật |
| P3 | Migration apply/reapply/checksum/schema drift trên DB trống | BLOCKED: MySQL test riêng |
| P3 | OAuth/SMTP/Cloudinary/Groq/VNPay contract thực tế | BLOCKED: không được phép gọi dịch vụ thật |
| P3 | Load/end-to-end/multi-process/CI matrix | Phase sau; không thêm tooling |

Không bổ sung nghiệp vụ shipping fee, order discount engine hoặc conversation riêng
khi backend chưa có logic tương ứng để kiểm thử. Client đang cung cấp totalAmount;
đây là điểm thiếu kiểm soát, không phải công thức được sao chép vào test.

## Foundation và cách chạy

Trong backend, chạy npm test hoặc npm run test:unit / test:api / test:integration /
test:security / test:concurrency / test:database / test:coverage. Tất cả script thực thi
suite có thật. Exit code khác 0 được giữ nguyên khi có bug regression fail.

- node:test + node:assert/strict; Node 24 là baseline đã xác minh (không khẳng định hỗ trợ Node 18).
- Không dependency mới. Native fetch/HTTP, bcrypt/JWT/Express/Socket.IO đang cài sẵn.
- Runner bỏ credentials và NODE_OPTIONS kế thừa, đặt NODE_ENV=test và TZ=UTC.
- Loader chặn database mặc định, dotenv và network SDK; config test chỉ dùng giá trị giả.
- Network guard chặn TCP ngoài cổng loopback test đang mở và chặn TLS.
- Mỗi test có module cache riêng; không sửa production hoặc require.cache toàn cục.
- Server bind 127.0.0.1:0, request timeout 3 giây, test timeout 10 giây, runner timeout 120 giây.
- Teardown đóng HTTP connection/server, Socket.IO, fake DB; clock mock do node:test tự khôi phục.
- Barrier Promise điều khiển lịch concurrency, không dùng sleep/race timing ngẫu nhiên.
- SQL mock fail với truy vấn ngoài dự kiến và kiểm tra đủ các bước.

Để thêm test: đặt đúng suite và hậu tố; dùng loader thay model/driver cần thiết;
assert output và side effect; dùng serve(t, app) cho HTTP. Không require trực tiếp
server.js, migrate.js hoặc appConfig thật. Không dùng skip/todo để che lỗi.

## Quality gates

Chạy toàn bộ hai lần, từng suite, native coverage, node --check cho JavaScript backend
và test, format bằng Prettier đã cài sẵn, kiểm tra diff/dependency. Backend không có
script lint. Không chạy npm run dev vì nó connect database và không cần cho native tests.
Coverage chỉ tính source thực sự được nạp, không coi 100% route declaration là 100%
endpoint behavior. Chi tiết số liệu và bằng chứng nằm trong báo cáo thực thi.
