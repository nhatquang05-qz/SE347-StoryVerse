---
name: verify-changes
description: >-
  Use this skill before reporting a task as done, or when the user asks to
  check / test / verify / review changes in StoryVerse. Runs the right build,
  lint and test commands depending on which parts of the repo changed.
---

# Kiểm tra thay đổi trước khi bàn giao

## 1. Xác định phần đã thay đổi

```bash
git status --short
git diff --stat
```

## 2. Chạy kiểm tra tương ứng

| Thay đổi ở          | Lệnh (trong thư mục đó)                     | Yêu cầu         |
| ------------------- | ------------------------------------------- | --------------- |
| `frontend/src/**`   | `npm run build`                             | Bắt buộc pass   |
| `frontend/src/**`   | `npm run lint`                              | Không lỗi mới   |
| `frontend/src/utils/**` | `node --test tests/`                    | Bắt buộc pass   |
| `backend/src/**`    | `node --check <từng file đã sửa>`           | Bắt buộc pass   |

## 3. Tự review diff

Đọc lại `git diff` và kiểm tra:

- [ ] Không có `console.log` debug sót lại (giữ `console.error` trong catch).
- [ ] Không có `any` mới trong TypeScript.
- [ ] SQL dùng placeholder `?`, không nối chuỗi.
- [ ] Không lộ secret, không đụng tới file `.env`.
- [ ] Text hiển thị cho người dùng là tiếng Việt có dấu.
- [ ] Không sửa file ngoài phạm vi yêu cầu.

## 4. Báo cáo

Liệt kê lệnh đã chạy + kết quả. Nếu có lỗi có sẵn từ trước (không do thay đổi này), ghi rõ là lỗi cũ.
