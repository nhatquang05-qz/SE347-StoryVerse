# Hướng dẫn bộ cấu hình AI của StoryVerse

Tài liệu này giải thích các file/thư mục giúp AI agent (Antigravity, và các công cụ khác có đọc `AGENTS.md` như Cursor, Codex, Claude Code...) hiểu dự án và làm việc đúng chuẩn.

## Cấu trúc

```text
se347_storyverse/
├── AGENTS.md                  ← Rule chung, luôn được nạp
├── frontend/AGENTS.md         ← Rule riêng frontend (nạp khi làm việc trong frontend/)
├── backend/AGENTS.md          ← Rule riêng backend
├── .agents/
│   └── skills/                ← Quy trình từng bước, chỉ nạp khi cần
│       ├── add-backend-endpoint/SKILL.md
│       ├── add-frontend-page/SKILL.md
│       └── verify-changes/SKILL.md
└── docs/                      ← Tài liệu cho cả người và AI
    ├── architecture.md
    ├── decisions/             ← ADR
    └── database/              ← Schema + migration
```

## 3 khái niệm chính

### 1. Rules — `AGENTS.md`

**"Luật luôn phải tuân theo."** Agent tự đọc file này ở mọi cuộc trò chuyện.

- Đặt ở thư mục nào thì áp dụng cho thư mục đó và mọi thư mục con. Agent đi từ thư mục đang làm việc lên tới root repo và nạp tất cả `AGENTS.md` gặp được.
- Chỉ ghi điều **agent không tự suy ra được từ code**: quy ước nhóm, lệnh build, điều cấm.
- Giữ **ngắn** — rule chiếm context ở mọi lượt chat. Giới hạn ~24 KB/file.

### 2. Skills — `.agents/skills/<tên>/SKILL.md`

**"Sổ tay quy trình, mở ra khi cần."** Ban đầu agent chỉ thấy `name` + `description` trong phần frontmatter; khi yêu cầu của bạn khớp với description, agent mới đọc toàn bộ nội dung.

- Dùng cho công việc **nhiều bước, lặp lại**: thêm API, thêm trang, deploy, kiểm tra trước khi bàn giao.
- `description` là phần quan trọng nhất — mô tả rõ **khi nào** dùng skill.
- Có thể kèm `scripts/`, `references/`, `examples/` trong thư mục skill.

### 3. Docs — `docs/`

**"Kiến thức nền."** Không tự động nạp; agent đọc khi được rule/skill trỏ tới hoặc khi cần tìm hiểu. Phù hợp cho kiến trúc, lý do các quyết định (ADR), schema DB.

## Khi nào dùng cái nào?

| Bạn muốn...                                         | Đặt vào                      |
| --------------------------------------------------- | ---------------------------- |
| "Luôn luôn dùng tab, text UI bằng tiếng Việt"       | `AGENTS.md`                  |
| "Chỉ trong backend: SQL phải dùng `?`"              | `backend/AGENTS.md`          |
| "Các bước để thêm 1 API mới"                        | Skill                        |
| "Vì sao chọn MySQL / cách hệ thống thanh toán chạy" | `docs/`                      |

## Mở rộng thêm (khi cần)

- **Skill mới**: tạo `.agents/skills/<ten-skill>/SKILL.md` với frontmatter `name` + `description`. Gợi ý: `add-db-migration`, `deploy`, `write-unit-test`.
- **Rule cho thư mục con**: ví dụ `frontend/src/components/admin/AGENTS.md` cho quy ước riêng của trang admin.
- **Rule cá nhân** (không commit): đặt ở `~/.gemini/config/` để áp dụng cho mọi dự án trên máy bạn.

## Mẹo

- Khi AI làm sai một quy ước lặp lại nhiều lần → thêm 1 dòng vào `AGENTS.md` phù hợp.
- Khi bạn phải giải thích một quy trình lần thứ 2 → biến nó thành skill.
- Commit các file này vào Git để cả nhóm dùng chung một chuẩn.
