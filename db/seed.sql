-- Sample data taken from the scenarios of the report (Chapter 2): customer Nguyễn Văn An,
-- order NV10234 (iPhone 15 + AirPods Pro 2 = 25.980.000đ, VNPay), staff accounts, vouchers.
PRAGMA foreign_keys = ON;

INSERT INTO tblUser (id, username, password, fullName, email, phone, status) VALUES
 (1, 'an.nv',    'hash$an',    'Nguyễn Văn An',  'an.nv@gmail.com',   '0912345678', 'active'),
 (2, 'admin',    'hash$admin', 'Hoàng Minh Đức', 'duc.hm@nova.vn',    '0901000001', 'active'),
 (3, 'dung.pt',  'hash$dung',  'Phạm Thị Dung',  'dung.pt@nova.vn',   '0901000002', 'active'),
 (4, 'binh.tt',  'hash$binh',  'Trần Thị Bình',  'binh.tt@nova.vn',   '0901000003', 'active'),
 (5, 'cuong.lv', 'hash$cuong', 'Lê Văn Cường',   'cuong.lv@nova.vn',  '0901000004', 'locked');

INSERT INTO tblCustomer (tblUserid, dataConsent) VALUES (1, 1);
INSERT INTO tblStaff (tblUserid, role, mustChangePassword) VALUES
 (2, 'administrator', 0), (3, 'sales_staff', 0), (4, 'warehouse_staff', 1), (5, 'sales_staff', 0);

INSERT INTO tblShippingAddress (recipientName, phone, address, isDefault, tblCustomerid) VALUES
 ('Nguyễn Văn An', '0912345678', '96A Trần Phú, Hà Đông, Hà Nội', 1, 1);

INSERT INTO tblCategory (id, name, description) VALUES
 (1, 'Điện thoại', 'Smartphones'), (2, 'Tai nghe', 'Headphones and earbuds'), (3, 'Laptop', NULL);
INSERT INTO tblBrand (id, name) VALUES (1, 'Apple'), (2, 'Samsung'), (3, 'Xiaomi');

INSERT INTO tblProduct (id, name, description, specifications, status, tblCategoryid, tblBrandid) VALUES
 (1, 'iPhone 15',          'Điện thoại Apple, camera 48MP',  '{"screen":"6.1 inch","chip":"A16"}', 'visible', 1, 1),
 (2, 'AirPods Pro 2',      'Tai nghe chống ồn chủ động',      '{"anc":true}',                       'visible', 2, 1),
 (3, 'Samsung Galaxy A55', 'Điện thoại tầm trung chụp ảnh đẹp','{"screen":"6.6 inch"}',             'visible', 1, 2),
 (4, 'Samsung Galaxy A35', 'Điện thoại tầm trung',            '{"screen":"6.6 inch"}',             'visible', 1, 2);

INSERT INTO tblProductImage (id, url, sortOrder, tblProductid) VALUES
 (1, '/img/iphone15-black.jpg', 0, 1), (2, '/img/airpods-pro-2.jpg', 0, 2),
 (3, '/img/galaxy-a55-blue.jpg', 0, 3), (4, '/img/galaxy-a35.jpg', 0, 4);

INSERT INTO tblProductVariant (id, sku, color, storage, price, stockQuantity, reservedQuantity, tblProductid) VALUES
 (1, 'IP15-BLK-128', 'Đen',   '128GB', 19990000, 20, 0, 1),
 (2, 'APP2-WHT',     'Trắng', NULL,     5990000, 15, 0, 2),
 (3, 'A55-BLU-256',  'Xanh',  '256GB',  9490000, 10, 0, 3),
 (4, 'A35-BLK-128',  'Đen',   '128GB',  7290000,  8, 0, 4);

INSERT INTO tblStockRecord (type, quantity, reason, tblStaffid, tblProductVariantid) VALUES
 ('receipt', 20, 'Nhập lô tháng 10', 4, 1), ('receipt', 15, 'Nhập lô tháng 10', 4, 2);

INSERT INTO tblVoucher (code, discountValue, minOrderValue, startDate, endDate, usageLimit, usedCount) VALUES
 ('NOVA500K', 500000, 10000000, '2026-10-01', '2026-12-31', 1000, 0);

INSERT INTO tblCart (id, tblCustomerid) VALUES (1, 1);

-- order NV10234: created pending payment, paid by VNPay, confirmed, packed, handed over (Chapter 2 scenarios)
INSERT INTO tblOrder (id, orderCode, orderDate, status, paymentMethod, subtotal, discount, total,
                      recipientName, phone, address, tblCustomerid, tblVoucherid) VALUES
 (1, 'NV10234', '2026-10-20 09:15:00', 'in_delivery', 'vnpay', 25980000, 0, 25980000,
  'Nguyễn Văn An', '0912345678', '96A Trần Phú, Hà Đông, Hà Nội', 1, NULL);
INSERT INTO tblOrderItem (quantity, unitPrice, tblOrderid, tblProductVariantid) VALUES
 (1, 19990000, 1, 1), (1, 5990000, 1, 2);
INSERT INTO tblPayment (type, amount, transactionId, status, tblOrderid) VALUES
 ('payment', 25980000, 'VNP14523687', 'success', 1);
INSERT INTO tblOrderHistory (fromStatus, toStatus, note, changedAt, tblOrderid, tblStaffid) VALUES
 (NULL,                   'pending_payment',      'Đơn được tạo',          '2026-10-20 09:15:00', 1, NULL),
 ('pending_payment',      'pending_confirmation', 'VNPay thành công',      '2026-10-20 09:16:30', 1, NULL),
 ('pending_confirmation', 'confirmed',            NULL,                    '2026-10-20 10:02:00', 1, 3),
 ('confirmed',            'packed',               'Kiện 0,8 kg',           '2026-10-20 14:40:00', 1, 4),
 ('packed',               'in_delivery',          'Bàn giao GHN',          '2026-10-20 16:05:00', 1, 4);
INSERT INTO tblShipment (trackingCode, weight, codAmount, status, handedOverAt, tblOrderid) VALUES
 ('GHN123456789', 0.8, 0, 'handed_over', '2026-10-20 16:05:00', 1);
-- stock after packing: quantities of the order were deducted
UPDATE tblProductVariant SET stockQuantity = stockQuantity - 1 WHERE id IN (1, 2);

INSERT INTO tblInteractionEvent (type, content, sessionId, createdAt, tblCustomerid, tblProductid) VALUES
 ('search', 'điện thoại chụp ảnh đẹp dưới 15 triệu', 's-001', '2026-10-19 20:01:00', 1, NULL),
 ('view',   NULL,                                   's-001', '2026-10-19 20:02:10', 1, 3),
 ('purchase', NULL,                                 's-002', '2026-10-20 09:15:00', 1, 1);

-- embeddings: 4-dimensional float32 vectors for illustration (real vectors have hundreds of dimensions)
INSERT INTO tblProductEmbedding (modality, vector, modelName, tblProductid, tblProductImageid) VALUES
 ('text',  X'0000803F000000000000003F0000803E', 'text-encoder-v1', 3, NULL),
 ('image', X'0000403F0000803E000000000000003F', 'mobilenet-v2',    2, 2);

INSERT INTO tblRecommendationModel (version, trainedAt, precisionAt10, ndcgAt10, status) VALUES
 ('rec-2026.10.1', '2026-10-15 02:00:00', 0.18, 0.24, 'retired'),
 ('rec-2026.10.2', '2026-10-22 02:00:00', 0.21, 0.27, 'active');
