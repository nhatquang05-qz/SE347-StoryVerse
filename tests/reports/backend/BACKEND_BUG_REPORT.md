# Báo cáo lỗi backend — Phase 1.1

Ngày: 2026-12-01. Không sửa production logic. Các test BUG-* có assertion về hành vi
an toàn mong đợi và vẫn fail; không dùng skip/todo hoặc đổi expected cho pass.

## Lỗi đã tái hiện

| ID / mức độ | Bằng chứng và tái hiện | Kỳ vọng / thực tế | Hướng sửa đề xuất |
| --- | --- | --- | --- |
| BUG-ORDER-01 / CRITICAL | order.database.test.js, createOrderWithStockLock: 2 sản phẩm giá 100, totalAmount=1 | Không được lưu total thấp hơn tiền hàng; INSERT lưu 1 | Tính tổng server-side từ giá DB, xác minh voucher/shipping theo quy tắc được duyệt |
| BUG-ROLE-01 / HIGH | critical.api.test.js, member JWT gọi GET /api/reports/pending | 403; thực tế 200 với controller thật và DB giả | authenticateAdmin cho nhóm moderation; kiểm tra cả delete/ban/dismiss |
| BUG-IDOR-01 / HIGH | ownership.security.test.js, user 7 đọc complaint của user 99 | 403/404; thực tế 200 và nội dung complaint | Join/order owner constraint trước trả dữ liệu và trước tạo complaint |
| BUG-AUTH-01 / HIGH | auth.unit.test.js, đúng password nhưng isBanned=1 | Từ chối; thực tế cấp JWT | Kiểm tra trạng thái tài khoản trong login và quyết định chính sách thu hồi token |
| BUG-RACE-01 / HIGH | payment.concurrency.test.js, barrier cho hai callback cùng thấy chưa có transaction | Chỉ gọi credit 1 lần; thực tế 2 lần trước khi lần INSERT thứ hai bị ER_DUP_ENTRY | Một transaction gói idempotency record và balance update; kiểm chứng bằng MySQL riêng |
| BUG-PAY-01 / HIGH | payment.security.test.js, callback ký bằng secret test cho gói 20.000đ với amount=1đ | Không cộng xu; thực tế addExpService được gọi và trả success | Đối chiếu amount/currency/transaction intent với dữ liệu server trước ghi nhận |
| BUG-ROUTE-01 / HIGH | critical.api.test.js, POST /api/orders/create không token | 401; thực tế vào controller và trả 400 giỏ trống | Áp dụng auth cho alias hoặc bỏ alias sau khi kiểm tra client |
| BUG-SOCKET-01 / MEDIUM | socket.security.test.js, Engine.IO handshake rồi Socket.IO CONNECT không token | CONNECT_ERROR (44); thực tế CONNECT accepted (40 + sid) | Xác thực namespace và kiểm tra quyền phòng theo chính sách sản phẩm |
| BUG-DB-01 / MEDIUM | transaction.integration.test.js, fake driver ném lỗi beginTransaction | release luôn được gọi; thực tế chỉ beginTransaction | Đưa begin vào phạm vi cleanup, giữ nguyên nguyên nhân lỗi |
| BUG-CART-01 / MEDIUM | commerce.unit.test.js, updateQuantity(quantity=1.5) | 400 và không write; thực tế gọi model với 1.5, trả 200 | Dùng validation số nguyên cho update như add |

Tên file test nằm dưới [backend/tests](../../../backend/tests). Vị trí source:
[orderModel](../../../backend/src/models/orderModel.js),
[orderController](../../../backend/src/controllers/orderController.js),
[reportRoutes](../../../backend/src/routes/reportRoutes.js),
[complaintController](../../../backend/src/controllers/complaintController.js),
[authService](../../../backend/src/services/authService.js),
[paymentController](../../../backend/src/controllers/paymentController.js),
[orderRoutes](../../../backend/src/routes/orderRoutes.js),
[socket](../../../backend/src/utils/socket.js),
[connection](../../../backend/src/db/connection.js),
[cartController](../../../backend/src/controllers/cartController.js).

Giới hạn bằng chứng:

- BUG-RACE-01 xác nhận thiếu bảo vệ ở luồng controller qua lịch giả lập; chưa chứng minh
  kết quả số dư cuối hoặc isolation trên MySQL. Không gọi hai request mock là load test.
- BUG-PAY-01 dùng chữ ký hợp lệ tạo bằng secret giả. Không chứng minh kẻ ngoài có thể
  giả chữ ký thật; nó chứng minh callback thiếu đối chiếu giá trị giao dịch.
- BUG-ROUTE-01 xác nhận route đi vào nghiệp vụ khi chưa auth. Chưa khẳng định DB thật
  sẽ cho phép INSERT với userId thiếu; driver/constraint có thể từ chối sau đó.
- BUG-SOCKET-01 xác nhận namespace chấp nhận anonymous. Mức tác động dữ liệu tùy nội dung
  phòng; server.js còn join_room không kiểm tra quyền theo audit tĩnh, chưa test rò dữ liệu phòng.
- Các bug model/controller khác dùng dữ liệu giả và source thật; chưa chạy trên production.

## Rủi ro từ audit tĩnh, chưa tính vào 10 bug thực thi

| Mức độ | Nhận định cần điều tra | Giới hạn |
| --- | --- | --- |
| HIGH | createPaymentUrl PURCHASE nhận amount từ client; callback purchase không đối chiếu total/user của order trong SELECT khóa | Cần test toàn chuỗi purchase intent/callback |
| HIGH | Order voucher check và incrementUsage ngoài transaction, bỏ qua lỗi increment; thiếu đối chiếu active/start/minimum trong createOrder | Cần test quota đồng thời và consistency |
| HIGH | Unlock chapter và reward balance có nhiều bước rời; một số FOR UPDATE dùng connection singleton ngoài transaction | Cần MySQL test riêng để định lượng lost update/double spend |
| HIGH | contact routes đọc danh sách/reply không auth | Cần xác nhận endpoint có chủ ý public và test response/service mail giả |
| MEDIUM | Admin theo email hardcoded thay vì cột role; order status chuyển trực tiếp ngoài nhánh CANCELLED | Cần quy tắc role/transition chính thức và test bổ sung |
| MEDIUM | Login/getMe chỉ loại password; model SELECT * có reset token/OTP fields | Cần regression về whitelist response và dữ liệu thực tế |
| MEDIUM | Upload regex không neo đuôi/MIME, không kiểm magic bytes; post/comment thiếu validation nội dung | Metadata tests hiện tại chỉ phủ PNG và executable thông thường |
| MEDIUM | Hoàn stock quét Flash Sale đang hoạt động theo comic thay vì snapshot sale gốc | Cần test sale đổi giữa lúc mua và hủy |
| LOW | Pagination chưa chuẩn hóa nhất quán; ranking week bắt đầu khác nhau giữa service | Cần thống nhất contract trước sửa |

Không có khẳng định SQL injection toàn hệ thống đã được loại trừ. Test parameterization
chỉ chứng minh truy vấn voucher và ownership được kiểm tra. Không khẳng định ứng dụng production-ready.
