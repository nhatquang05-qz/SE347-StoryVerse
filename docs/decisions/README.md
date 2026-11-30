# Architecture Decision Records (ADR)

Mỗi quyết định kỹ thuật quan trọng (chọn thư viện, đổi kiến trúc, quy ước mới) được ghi thành một file:

```
NNNN-ten-quyet-dinh.md     ví dụ: 0001-dung-mysql-thay-mongodb.md
```

Copy [0000-template.md](0000-template.md) để bắt đầu. ADR đã chấp nhận thì **không sửa** — nếu đổi ý, tạo ADR mới và đánh dấu ADR cũ là `Superseded`.

Lợi ích khi dùng AI: agent đọc ADR sẽ hiểu *tại sao* code được viết như vậy, tránh đề xuất lại phương án đã bị loại.
