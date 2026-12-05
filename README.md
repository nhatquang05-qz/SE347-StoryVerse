<div align="center">
  <br />
  <img src="frontend/src/assets/images/textlogo.webp" alt="StoryVerse" width="320" />
  <br />
  <br />

  <h3>Nền tảng Đọc truyện số, Thương mại điện tử và Cộng đồng thời gian thực</h3>

  <p>
    Hợp nhất trải nghiệm thưởng thức truyện tranh trực tuyến, sưu tầm ấn phẩm vật lý,<br />
    giao lưu cộng đồng tức thì và trợ lý AI trong một hệ sinh thái duy nhất.
  </p>

  <br />

  <p>
    <img src="https://img.shields.io/badge/React-19-111827?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-111827?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-8-111827?style=flat-square&logo=vite&logoColor=A855F7" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Express-5-111827?style=flat-square&logo=express&logoColor=FFFFFF" alt="Express 5" />
    <img src="https://img.shields.io/badge/MySQL-8-111827?style=flat-square&logo=mysql&logoColor=4479A1" alt="MySQL" />
    <img src="https://img.shields.io/badge/Socket.IO-4.8-111827?style=flat-square&logo=socketdotio&logoColor=FFFFFF" alt="Socket.IO" />
  </p>

  <p>
    <a href="#tầm-nhìn-sản-phẩm">Tầm nhìn</a> &nbsp;·&nbsp;
    <a href="#hệ-sinh-thái-tính-năng">Tính năng</a> &nbsp;·&nbsp;
    <a href="#kiến-trúc-hệ-thống">Kiến trúc</a> &nbsp;·&nbsp;
    <a href="#ngăn-xếp-công-nghệ">Công nghệ</a> &nbsp;·&nbsp;
    <a href="#kiểm-thử--chất-lượng">Kiểm thử</a> &nbsp;·&nbsp;
    <a href="#khởi-chạy-nhanh">Khởi chạy</a> &nbsp;·&nbsp;
    <a href="#tài-liệu-dự-án">Tài liệu</a>
  </p>
</div>

---

## Tầm nhìn sản phẩm

Thay vì tách rời độc giả giữa các trang đọc truyện rời rạc, sàn thương mại điện tử và diễn đàn thảo luận, **StoryVerse** kết nối trọn vẹn hành trình của người yêu truyện tranh trên cùng một nền tảng:

> **Đọc** mượt mà trên trình đọc tùy biến — **Sưu tầm** bản in vật lý với thanh toán trực tuyến — **Kết nối** cùng cộng đồng theo từng chương truyện — **Khám phá** sâu hơn nhờ trợ lý AI tích hợp.

---

## Hệ sinh thái tính năng

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>01. Đọc truyện số (Digital Reader)</h3>
      <ul>
        <li>Trình đọc chương tối ưu tốc độ tải, hỗ trợ đánh dấu trang và lịch sử đọc.</li>
        <li>Cá nhân hóa trải nghiệm: giao diện <strong>Sáng / Tối</strong>, tùy chỉnh phông chữ và bộ con trỏ chuột theo chủ đề.</li>
        <li>Tủ truyện cá nhân, bảng xếp hạng theo lượt đọc, bộ lọc thể loại và tìm kiếm thông minh.</li>
        <li>Hệ thống <strong>Xu (Coin)</strong> linh hoạt để mở khóa chương trả phí và quản lý lịch sử giao dịch.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>02. Cửa hàng truyện giấy (E-Commerce)</h3>
      <ul>
        <li>Danh mục truyện giấy bản quyền tách biệt rõ ràng với thư viện số, theo dõi tồn kho tự động.</li>
        <li>Giỏ hàng, danh sách yêu thích (Wishlist), sổ địa chỉ giao hàng và theo dõi tiến độ đơn.</li>
        <li>Tích hợp cổng thanh toán trực tuyến <strong>VNPay</strong> kèm xử lý callback và đối soát trạng thái.</li>
        <li>Chiến dịch <strong>Flash Sale</strong> đếm ngược thời gian thực, mã giảm giá (Voucher) và Gift Code.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>03. Cộng đồng &amp; Gamification</h3>
      <ul>
        <li>Bảng tin cộng đồng hỗ trợ đăng bài, gắn <code>#hashtag</code>, bình luận và đánh giá tác phẩm.</li>
        <li>Phòng chat thời gian thực theo từng chương truyện và hệ thống thông báo tức thì qua <strong>Socket.IO</strong>.</li>
        <li>Điểm danh nhận thưởng hằng ngày, hệ thống cấp bậc thành viên (Level System).</li>
        <li>Sự kiện tương tác theo mùa (Minigame Giáng sinh, cây điều ước, hiệu ứng tuyết rơi).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>04. Trợ lý AI &amp; Quản trị hệ thống</h3>
      <ul>
        <li><strong>AI Chatbot</strong> vận hành bởi Groq &amp; Gemini giúp gợi ý truyện theo gu đọc và giải đáp nhanh.</li>
        <li><strong>Admin Dashboard</strong> trực quan hóa doanh thu, xu hướng thể loại bằng Chart.js.</li>
        <li>Quy trình kiểm duyệt khép kín: duyệt avatar, xử lý báo cáo vi phạm, khiếu nại và liên hệ.</li>
        <li>Quản lý tập trung sản phẩm, đơn hàng, gói nạp Xu, Flash Sale, Voucher và Newsletter.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Kiến trúc hệ thống

StoryVerse được thiết kế theo mô hình Client–Server phân lớp rõ ràng, kết hợp giao tiếp REST cho nghiệp vụ chuẩn hóa và WebSocket cho các luồng tương tác tức thì.

```mermaid
flowchart LR
    Client["Trình duyệt<br/>React 19 + Vite"] -->|HTTPS / REST| API["API Server<br/>Express 5"]
    Client <-->|WebSocket| Socket["Realtime Hub<br/>Socket.IO"]
    Client -->|Direct Upload| Media["Cloudinary<br/>Lưu trữ ảnh"]

    API --> Socket
    API --> DB[("MySQL 8<br/>Cơ sở dữ liệu")]
    API --> Media
    API --> AI["Groq & Gemini<br/>AI Chatbot"]
    API --> Pay["VNPay<br/>Thanh toán"]
    API --> Mail["SMTP / Nodemailer<br/>OTP & Thông báo"]
```

### Điểm nhấn kỹ thuật

| Lớp | Thiết kế & Nguyên tắc |
| --- | --- |
| **Backend Layering** | Tách biệt chặt chẽ theo luồng `routes → controllers → services → models`, đảm bảo nghiệp vụ độc lập và dễ kiểm thử. |
| **Bảo mật nhiều lớp** | Bảo vệ với `helmet`, lọc XSS toàn bộ đầu vào, `express-rate-limit`, mã hóa mật khẩu `bcryptjs`, xác thực `JWT` cùng đăng nhập `Google / Facebook OAuth` và `OTP Email`. |
| **Hiệu năng Frontend** | Tải lười (code-splitting) theo từng trang với `React.lazy()`, quản lý trạng thái bằng Context chuyên biệt, CSS biến chủ đề (`--clr-*`) nhẹ và không phụ thuộc nặng. |
| **Tối ưu API & Media** | Nén phản hồi bằng `compression`, bộ nhớ đệm phản hồi `apicache`, lưu trữ và phân phối hình ảnh qua CDN của Cloudinary. |

Chi tiết kiến trúc xem thêm tại [docs/architecture.md](docs/architecture.md).

---

## Ngăn xếp công nghệ

| Nhóm | Công nghệ sử dụng |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, React Router 7, Framer Motion, Chart.js, Lucide Icons |
| **Backend** | Node.js, Express 5, MySQL (`mysql2`), Socket.IO 4.8, JWT, Multer |
| **AI & Dịch vụ ngoài** | Groq SDK, Google Generative AI, Cloudinary, VNPay, Nodemailer, Google & Facebook OAuth |
| **Kiểm thử & Chất lượng** | Native `node:test`, TypeScript Compiler (`tsc`), ESLint 9, Prettier |

---

## Kiểm thử & Chất lượng

Dự án áp dụng **Hybrid Testing Architecture** sử dụng trực tiếp runner `node:test` tích hợp sẵn của Node.js (không cài thêm framework nặng), bao phủ cả Frontend và Backend:

| Phạm vi | Nhóm kiểm thử | Lệnh chạy |
| --- | --- | --- |
| **Frontend** | Unit, Validation, Utilities, Integration, Typecheck, Lint, Build | `cd frontend && npm run quality` |
| **Backend** | Unit, API, Integration, Security, Concurrency, Database | `cd backend && npm test` |

Xem chiến lược kiểm thử chi tiết tại [docs/testing/BACKEND_TEST_PLAN.md](docs/testing/BACKEND_TEST_PLAN.md) và [docs/testing/FRONTEND_TEST_PLAN.md](docs/testing/FRONTEND_TEST_PLAN.md).

---

## Khởi chạy nhanh

> Yêu cầu môi trường: **Node.js (LTS)** và **MySQL 8.x**. Hướng dẫn từng bước về import database, biến môi trường và xử lý lỗi xem chi tiết tại **[docs/setup-guide.md](docs/setup-guide.md)**.

<details>
<summary><strong>Xem nhanh các lệnh khởi chạy cục bộ</strong></summary>

<br />

```bash
# 1. Clone dự án
git clone https://github.com/nhatquang05-qz/StoryVerse.git
cd StoryVerse

# 2. Cài đặt dependencies
cd backend && npm install
cd ../frontend && npm install

# 3. Cấu hình biến môi trường (tham khảo backend/.env.example và frontend/.env.example)
# Sau đó kiểm tra hoặc chạy migration database
cd ../backend
npm run migrate:status
```

Chạy song song 2 terminal ở chế độ phát triển:

```bash
# Terminal 1 — Backend (http://localhost:3000)
cd backend && npm run dev

# Terminal 2 — Frontend (https://localhost:5173)
cd frontend && npm run dev
```

</details>

---

## Tài liệu dự án

| Tài liệu | Mô tả |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | Sơ đồ luồng xử lý, kiến trúc Backend/Frontend và Realtime |
| [docs/setup-guide.md](docs/setup-guide.md) | Hướng dẫn cài đặt môi trường, import MySQL và khắc phục sự cố |
| [docs/database/README.md](docs/database/README.md) | Quản lý schema và các bản migration SQL |
| [docs/decisions/README.md](docs/decisions/README.md) | Architecture Decision Records (ADR) — các quyết định kỹ thuật quan trọng |
| [docs/README.md](docs/README.md) | Mục lục tài liệu toàn dự án |

<details>
<summary><strong>Cấu trúc thư mục tổng quan</strong></summary>

<br />

```text
StoryVerse/
├── frontend/          # Ứng dụng React 19 + TypeScript + Vite
│   ├── src/           # Pages, Components, Contexts, Services, Assets
│   └── tests/         # Bộ kiểm thử tự động Frontend
├── backend/           # Máy chủ Express 5 + Socket.IO + MySQL
│   ├── src/           # Routes, Controllers, Services, Models, Middlewares, DB Migrations
│   └── tests/         # Bộ kiểm thử Unit, API, Integration, Security, Concurrency
├── docs/              # Tài liệu kiến trúc, cài đặt, database, ADR và test plan
└── tests/             # Kiểm thử mức hệ thống và báo cáo QA
```

</details>

---

<div align="center">
  <sub><strong>StoryVerse</strong> — Xây dựng bởi đội ngũ phát triển SE347</sub>
</div>
