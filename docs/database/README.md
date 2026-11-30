# Database

- `schema.sql` — (nên bổ sung) dump cấu trúc bảng hiện tại: `mysqldump --no-data -u <user> -p <db_name> > docs/database/schema.sql`
- `migrations/` — mỗi thay đổi schema là một file SQL theo thứ tự:

```
migrations/
├── 2026-12-01-add-wishlist-table.sql
└── 2026-12-05-add-index-comics-title.sql
```

Quy tắc: migration đã chạy trên DB chung thì không sửa nữa, chỉ thêm file mới. AI agent chỉ được **viết** migration, không tự chạy lên DB.
