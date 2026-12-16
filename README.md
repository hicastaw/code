# Nova — Hệ thống thương mại điện tử tích hợp AI

Mã nguồn của tiểu luận môn Phân tích và thiết kế hệ thống thông tin thương mại điện tử (PTTKHTTM).

Nova là cửa hàng trực tuyến bán ba nhóm sản phẩm: **Sách (Books)**, **Điện tử (Electronics)** và **Thời trang (Clothes)**.
Danh mục mẫu gồm **198 sản phẩm tiếng Việt** (60 sách, 78 điện tử, 60 quần áo) kèm ảnh và khoảng 290 đánh giá lấy từ **Tiki.vn** phục vụ mục đích học thuật.

Chỉ hỗ trợ giao diện trên **máy tính (desktop web, 1280--1600 px)**.

## Công nghệ

- **Backend:** Python 3, FastAPI, SQLite. Lược đồ CSDL do Visual Paradigm sinh ra (`db/nova.ddl`), bổ sung ràng buộc viết tay (`db/constraints_manual.sql`). Cấu trúc 7 gói lớp theo thiết kế ở Chương 4 (`backend/`).
- **Frontend:** React 19 + Vite + MUI (Material UI), viết bằng TypeScript (`frontend/`).
- **AI:**
  - **AI Search:** tìm kiếm từ khóa và TF-IDF (text), tìm kiếm bằng ảnh với MobileNetV2 1280 chiều hoặc fallback biểu đồ màu RGB 256 chiều (`colorhist-v1`), và tìm kiếm giọng nói phía trình duyệt (Web Speech API `vi-VN`).
  - **Chatbot:** trích xuất ngữ cảnh quy tắc kết hợp xếp hạng TF-IDF/đánh giá và sinh câu trả lời tiếng Việt qua LLM tương thích OpenAI (FPT AI Marketplace) dưới dạng luồng NDJSON (`POST /api/chat/stream`), tự động chuyển về câu trả lời mẫu khi thiếu khóa hoặc hết thời gian chờ.
- **Thanh toán và vận chuyển:** mô phỏng VNPay (ký HMAC-SHA512) và GHN ở chế độ sandbox.

## Cài đặt và chạy

Chạy các lệnh dưới đây trong thư mục `code/`. Cần Python 3 và Node.js 22.13 trở lên.

```bash
pip install -r requirements.txt
npm install
npm run ui:build                  # build giao diện React vào frontend/dist
uvicorn backend.app:app --port 8000
```

Mở <http://localhost:8000>. Backend phục vụ đồng thời REST API (`/api`), ảnh sản phẩm (`/images`) và giao diện đã build (`frontend/dist`). CSDL mẫu `db/nova.db` đã được dựng sẵn để chạy ngay.

Khi phát triển giao diện: `npm run ui:dev` (Vite tại <http://localhost:5173>, tự chuyển `/api` và `/images` sang cổng 8000).

Biến môi trường (`backend/util/Config.py` tự động nạp file `code/.env` nếu tồn tại; biến môi trường hệ thống vẫn được ưu tiên):

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NOVA_DB` | `db/nova.db` | Đường dẫn file SQLite |
| `NOVA_CATALOG` | `data/catalog/products.json` | File danh mục sản phẩm |
| `NOVA_IMAGES_DIR` | `data/catalog/images` | Thư mục ảnh sản phẩm |
| `NOVA_SECRET` | (giá trị dev) | Khóa ký token đăng nhập |
| `NOVA_VNPAY_TMN_CODE`, `NOVA_VNPAY_HASH_SECRET`, `NOVA_VNPAY_URL` | sandbox | Thông số cổng thanh toán VNPay |
| `NOVA_PUBLIC_URL`, `NOVA_FRONTEND_URL` | `http://localhost:8000` | Địa chỉ công khai, địa chỉ chuyển hướng |
| `NOVA_LLM_API_KEY`, `NOVA_LLM_PROVIDER`, `NOVA_LLM_BASE_URL`, `NOVA_LLM_MODEL`, `NOVA_LLM_TIMEOUT` | (không đặt) | Cấu hình LLM cho chatbot |
| `NOVA_EMBEDDING=histogram` | (không đặt) | Ép dùng biểu đồ màu thay cho MobileNetV2 |

## Tài khoản thử

| Vai trò | Tài khoản | Mật khẩu |
|---|---|---|
| Khách hàng | `an.nv` | `an123` |
| Nhân viên bán hàng (Sales Staff) | `dung.pt` | `dung123` |
| Nhân viên kho (Warehouse Staff) | `binh.tt` | `binh123` |
| Quản trị viên (Administrator) | `admin` | `admin123` |

## Kiểm thử kiểu TypeScript

```bash
npx tsc --noEmit -p frontend
```

## Cấu trúc thư mục

```text
backend/                 FastAPI backend (xem backend/HAND_WRITTEN.md)
  app.py                 ứng dụng FastAPI: mount /api, /images, giao diện frontend/dist
  controller/            10 FastAPI router + deps.py
  service/               Auth, Cart, Order, OrderProcessing, Fulfilment, Staff
  ai/                    SearchService, ChatbotService, EmbeddingEncoder
  integration/           PaymentGatewayClient, ShippingProviderClient, LLMClient
  dao/                   DAO (abstract) + 11 DAO nghiệp vụ
  model/                 20 lớp thực thể (User, Customer, Staff, Product, Book, Electronics, Clothes, ...)
  util/                  Config, Database, Schemas, Security, Text
frontend/                Giao diện React 19 + MUI (TypeScript), Vite
  views/                 25 màn hình *View.tsx khớp lớp biên thiết kế
  api/                   ApiClient.ts và types.ts
  lib/                   Thành phần dùng chung, state và theme
  dist/                  Bản build giao diện (sinh bởi npm run ui:build)
db/
  nova.ddl               Lược đồ DDL sinh từ Visual Paradigm
  constraints_manual.sql Ràng buộc bổ sung viết tay (CHECK, UNIQUE, INDEX)
  seed.sql               Dữ liệu khởi tạo tài khoản, voucher, địa chỉ
  nova.db                CSDL SQLite đã dựng sẵn để chạy demo
data/
  catalog/               products.json và images/ (198 sản phẩm Tiki.vn)
```
