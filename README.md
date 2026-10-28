# Nova — Hệ thống thương mại điện tử tích hợp AI

Mã nguồn của tiểu luận môn Phân tích và thiết kế hệ thống thương mại điện tử (PTTKHTTM).
Nova là cửa hàng bán lẻ thiết bị điện tử trực tuyến, có hai thành phần AI:

- **AI-1 Recommendation:** gợi ý sản phẩm tương tự, còn hàng, theo lịch sử tương tác của khách.
- **AI-2 Multimodal Search:** tìm sản phẩm bằng từ khóa, bằng hình ảnh (MobileNet v2) và bằng giọng nói (Web Speech API).

Các lớp trong `src/` được sinh từ thiết kế ở Chương 4: biểu đồ lớp thiết kế, biểu đồ lớp của 5 module, biểu đồ gói.
Tên lớp, thuộc tính và phương thức giống hệt trong các biểu đồ.

## Chạy thử

Cần **Node.js 22.13 trở lên**; khuyên dùng Node 24.

```bash
npm install
npm run web          # lần đầu tạo data/nova-web.db và tính vector ảnh sản phẩm (khoảng 30 giây)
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
web/            lớp hiển thị: vẽ mỗi đối tượng giao diện thành trang HTML, trang mô phỏng VNPay
db/             schema.sql, seed.sql, nova.db (dữ liệu mẫu Chương 4), demo-products.json
public/products ảnh sản phẩm (nguồn và giấy phép trong CREDITS.json)
test/           kiểm thử luồng chính
```

Lớp web (`web/`) không chứa nghiệp vụ. Nó chép giá trị người dùng nhập vào các điều khiển của lớp giao diện
(`Input`, `Select`, `Table`...), rồi gọi hàm xử lý của chính lớp đó. Mọi xử lý nằm trong `src/`.

## Dịch vụ bên ngoài

Không cần cấu hình gì vẫn chạy được đủ các luồng:

- **VNPay:** khi chưa có mã merchant, trang `/vnpay-sandbox` đóng vai VNPay và ký kết quả bằng HMAC-SHA512 như VNPay thật.
- **GHN:** khi chưa có token, mã vận đơn được tạo ở chế độ sandbox.
- **Tìm bằng câu:** khi chưa có máy chủ nhúng văn bản, hệ thống tìm theo từ khóa.

Muốn dùng tài khoản thật thì chép `.env.example` thành `.env` rồi điền khóa.

## Công nghệ

TypeScript chạy trực tiếp trên Node.js (không cần build), SQLite qua `node:sqlite`,
TensorFlow.js với MobileNet v2 và `sharp` để trích đặc trưng ảnh.
