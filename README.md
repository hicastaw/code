# Nova — Hệ thống thương mại điện tử tích hợp AI

Mã nguồn của tiểu luận môn Phân tích và thiết kế hệ thống thương mại điện tử (PTTKHTTM).
Nova là cửa hàng bán lẻ thiết bị điện tử trực tuyến, có hai thành phần AI:

- **AI-1 Recommendation:** gợi ý sản phẩm tương tự, còn hàng, theo lịch sử tương tác của khách; mô hình lọc cộng tác theo sản phẩm,
  huấn luyện trên lượt mua thật (xem "Dữ liệu thật và AI-1").
- **AI-2 Multimodal Search:** tìm sản phẩm bằng từ khóa, bằng hình ảnh (MobileNet v2) và bằng giọng nói (Web Speech API).

Các lớp trong `src/` được sinh từ thiết kế ở Chương 4: biểu đồ lớp thiết kế, biểu đồ lớp của 5 module, biểu đồ gói.
Tên lớp, thuộc tính và phương thức giống hệt trong các biểu đồ.

## Chạy thử

Cần **Node.js 22.13 trở lên**; khuyên dùng Node 24.

```bash
npm install
npm run web          # build giao diện React rồi chạy server; lần đầu tạo data/nova-web.db (khoảng 2 phút)
```

Mở <http://localhost:3000>. Trên trang đăng nhập có sẵn các tài khoản thử, bấm vào để điền:

| Vai trò | Tài khoản | Mật khẩu |
|---|---|---|
| Khách hàng | `an.nv` | `an` |
| Sales Staff | `dung.pt` | `dung` |
| Warehouse Staff | `binh.tt` | `binh` |
| Administrator | `admin` | `admin` |

Các lệnh khác:

| Lệnh | Việc làm |
|---|---|
| `npm run check` | Kiểm tra kiểu toàn bộ mã bằng TypeScript (strict) |
| `npm test` | Chạy luồng Place Order, AI-2 và chữ ký VNPay trên bản sao của `db/nova.db` |
| `npm run setup` | Tạo lại `data/nova-web.db` từ đầu, xóa mọi đơn hàng tạo khi chạy thử |
| `npm run server` + `npm run ui:dev` | Chạy khi sửa giao diện: Vite tự nạp lại tại <http://localhost:5173> |

## Các module

| Module | Vai trò | Luồng chính |
|---|---|---|
| Search Products | Khách hàng | Tìm theo từ khóa, ảnh, giọng nói → lọc, sắp xếp → chi tiết sản phẩm, sản phẩm tương tự → thêm vào giỏ |
| Place Order | Khách hàng | Giỏ hàng → địa chỉ, mã giảm giá → thanh toán COD hoặc VNPay → kết quả |
| Process Order | Sales Staff | Đơn chờ xác nhận → xác nhận hoặc hủy (trả hàng về kho, hoàn tiền VNPay) |
| Fulfil Order | Warehouse Staff | Lấy hàng, đóng gói, cân → bàn giao GHN, lấy mã vận đơn |
| Manage Staff Accounts | Administrator | Tìm, lọc theo vai trò, thêm, sửa, khóa và mở khóa tài khoản nhân viên |

## Cấu trúc thư mục

```
src/
  model/        22 lớp thực thể (private + get/set)
  dao/          lớp trừu tượng DAO (giữ kết nối) và 17 lớp DAO, mapper.ts
  service/
    ai/         MultimodalSearchService, RecommendationService, ImageEncoder (MobileNet v2)
    integration/PaymentGatewayClient (VNPay), ShippingProviderClient (GHN)
  view/
    customer/ staff/ admin/ common/   23 lớp giao diện; common/controls.ts là các điều khiển
ui/             giao diện React: mỗi lớp View một component cùng tên, chỉ dùng thành phần MUI (Material UI)
web/            server: giữ đối tượng View đang mở, trả trạng thái dạng JSON, trang mô phỏng VNPay
db/             schema.sql, seed.sql, nova.db (dữ liệu mẫu Chương 4), amazon-*.json (dữ liệu thật và mô hình AI-1)
public/products/amz  ảnh của 300 sản phẩm thật (Amazon Reviews 2023)
tools/amazon/   script lấy dữ liệu thật và huấn luyện AI-1 (Python)
test/           kiểm thử luồng chính
```

Giao diện (`ui/`) và server (`web/`) không chứa nghiệp vụ. Server gửi cho React trạng thái của lớp View đang mở
(giá trị các điều khiển `Input`, `Select`, `Label`, `Table`...); khi người dùng bấm nút, server chép giá trị vào
các điều khiển rồi gọi hàm xử lý của chính lớp View đó. Mọi xử lý nằm trong `src/`. Nút "Ánh xạ thiết kế" ở góc
dưới hiện tên thuộc tính của lớp View cạnh từng thành phần.

## Dữ liệu thật và AI-1

`npm run setup` tạo `data/nova-web.db` từ `db/nova.db` (nhân viên, tài khoản thử, mã giảm giá) cộng dữ liệu thật của bộ
**Amazon Reviews 2023** (McAuley Lab, UC San Diego): 300 sản phẩm thuộc 10 danh mục, 49.232 khách hàng và 111.072 lượt mua
có chấm sao. Bốn sản phẩm mẫu của `nova.db` bị ẩn. Cách lấy dữ liệu, phần nào là thật và phần nào không có trong bộ dữ liệu
(tồn kho ban đầu, tỷ giá, thông tin giao hàng của đơn cũ): xem `tools/amazon/README.md`.

AI-1 (`tools/amazon/train_recommender.py`) dùng lọc cộng tác theo sản phẩm: hai sản phẩm giống nhau khi nhiều khách cùng
mua cả hai (cosine). Vector của mỗi sản phẩm lưu trong `tblProductEmbedding` với `modality = 'behavior'`; trọng số lượt mua
học trên giai đoạn valid; kết quả đo trên giai đoạn gần nhất (5.013 khách):

| | Precision@10 | Recall@10 | NDCG@10 |
|---|---|---|---|
| Sản phẩm phổ biến (baseline) | 0,0156 | 0,146 | 0,0708 |
| AI-1 | **0,0209** | **0,193** | **0,0898** |

Mô hình thắng baseline nên được lưu với trạng thái `active` trong `tblRecommendationModel`.

## Dịch vụ bên ngoài

Không cần cấu hình gì vẫn chạy được đủ các luồng:

- **VNPay:** khi chưa có mã merchant, trang `/vnpay-sandbox` đóng vai VNPay và ký kết quả bằng HMAC-SHA512 như VNPay thật.
- **GHN:** khi chưa có token, mã vận đơn được tạo ở chế độ sandbox.
- **Tìm bằng câu:** khi chưa có máy chủ nhúng văn bản, hệ thống tìm theo từ khóa.

Muốn dùng tài khoản thật thì chép `.env.example` thành `.env` rồi điền khóa.

## Công nghệ

TypeScript chạy trực tiếp trên Node.js, SQLite qua `node:sqlite`, giao diện React 19 + Vite + MUI (Material UI, Emotion),
TensorFlow.js với MobileNet v2 và `sharp` để trích đặc trưng ảnh.
