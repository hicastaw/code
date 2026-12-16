-- Seed data: demo accounts (contract section 4), vouchers, addresses. PBKDF2-SHA256 password hashes (fixed salts).
INSERT INTO "User" (ID,Username,Password,FullName,Email,Phone,Status) VALUES (1,'an.nv','pbkdf2$120000$01010101010101010101010101010101$0d88174e298cac696b928fef9af49c2b5a54a1e747541dc1bb8eb42d2f59ff97','Nguyễn Văn An','an.nv@example.com','0901234567','active');
INSERT INTO Customer (UserID,DateOfBirth,Gender,Avatar) VALUES (1,'1998-05-14','male','avatars/an.nv.png');
INSERT INTO "User" (ID,Username,Password,FullName,Email,Phone,Status) VALUES (2,'dung.pt','pbkdf2$120000$02020202020202020202020202020202$2aed1416bc00f952c018150522af1437fbca3dcd4654431e2c50572e24a18b9f','Phạm Tiến Dũng','dung.pt@nova.vn','0902222222','active');
INSERT INTO Staff (UserID,Role,EmployeeCode,HireDate) VALUES (2,'sales_staff','NV-S001','2024-03-01');
INSERT INTO "User" (ID,Username,Password,FullName,Email,Phone,Status) VALUES (3,'binh.tt','pbkdf2$120000$03030303030303030303030303030303$255d4506e921d012b330ace14ec01c9b5ede7789ca7f3a9b21921356fea9b169','Trần Thanh Bình','binh.tt@nova.vn','0903333333','active');
INSERT INTO Staff (UserID,Role,EmployeeCode,HireDate) VALUES (3,'warehouse_staff','NV-W001','2023-09-15');
INSERT INTO "User" (ID,Username,Password,FullName,Email,Phone,Status) VALUES (4,'admin','pbkdf2$120000$04040404040404040404040404040404$3032c1e088441c5665f8629219a3d926b2bd298b39b3f632eb7aae649a85998f','Quản trị viên Nova','admin@nova.vn','0904444444','active');
INSERT INTO Staff (UserID,Role,EmployeeCode,HireDate) VALUES (4,'administrator','NV-A001','2022-01-10');
INSERT INTO Cart (CustomerUserID,CreatedAt,UpdatedAt) VALUES (1,'2026-11-01T09:00:00','2026-11-17T09:00:00');
INSERT INTO ShippingAddress (CustomerUserID,RecipientName,Phone,Address,IsDefault) VALUES (1,'Nguyễn Văn An','0901234567','12 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',1);
INSERT INTO ShippingAddress (CustomerUserID,RecipientName,Phone,Address,IsDefault) VALUES (1,'Nguyễn Thị Lan','0912345678','45 Trần Phú, Phường Hải Châu 1, Quận Hải Châu, Đà Nẵng',0);
INSERT INTO Voucher (Code,DiscountValue,MinOrderValue,StartDate,EndDate,UsageLimit,UsedCount) VALUES ('NOVA50K',50000,300000,'2026-01-01T00:00:00','2030-12-31T23:59:59',100000,0);
INSERT INTO Voucher (Code,DiscountValue,MinOrderValue,StartDate,EndDate,UsageLimit,UsedCount) VALUES ('NOVA10',100000,1000000,'2026-01-01T00:00:00','2030-12-31T23:59:59',100000,0);
