-- Hand-written rules (executed after the VP DDL). SQLite cannot ALTER TABLE to add CHECK / FK actions,
-- so UNIQUE rules are unique indexes and domain CHECKs are BEFORE INSERT/UPDATE triggers.
-- Composition deletes (Customer->ShippingAddress, Cart->CartItem, Order->OrderItem, Product->ProductEmbedding)
-- are implemented in DAO code (no ON DELETE CASCADE): see backend/HAND_WRITTEN.md.
CREATE UNIQUE INDEX IF NOT EXISTS ux_cart_customer ON Cart(CustomerUserID);
CREATE UNIQUE INDEX IF NOT EXISTS ux_user_username ON "User"(Username);
CREATE UNIQUE INDEX IF NOT EXISTS ux_user_email ON "User"(Email);
CREATE UNIQUE INDEX IF NOT EXISTS ux_product_sku ON Product(Sku);
CREATE UNIQUE INDEX IF NOT EXISTS ux_voucher_code ON Voucher(Code);
CREATE UNIQUE INDEX IF NOT EXISTS ux_order_code ON "Order"(OrderCode);
CREATE UNIQUE INDEX IF NOT EXISTS ux_review_orderitem ON Review(OrderItemID);
CREATE UNIQUE INDEX IF NOT EXISTS ux_shipment_order ON Shipment(OrderID);
CREATE INDEX IF NOT EXISTS ix_orderitem_order ON OrderItem(OrderID);
CREATE INDEX IF NOT EXISTS ix_embedding_product ON ProductEmbedding(ProductID, Modality);

-- Domain CHECKs (design-entity-v4 section 3)
CREATE TRIGGER IF NOT EXISTS ck_user_status_i BEFORE INSERT ON "User" WHEN NEW.Status NOT IN ('active','locked') BEGIN SELECT RAISE(ABORT,'User.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_user_status_u BEFORE UPDATE ON "User" WHEN NEW.Status NOT IN ('active','locked') BEGIN SELECT RAISE(ABORT,'User.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_staff_role_i BEFORE INSERT ON Staff WHEN NEW.Role NOT IN ('sales_staff','warehouse_staff','administrator') BEGIN SELECT RAISE(ABORT,'Staff.Role'); END;
CREATE TRIGGER IF NOT EXISTS ck_staff_role_u BEFORE UPDATE ON Staff WHEN NEW.Role NOT IN ('sales_staff','warehouse_staff','administrator') BEGIN SELECT RAISE(ABORT,'Staff.Role'); END;
CREATE TRIGGER IF NOT EXISTS ck_product_status_i BEFORE INSERT ON Product WHEN NEW.Status NOT IN ('visible','hidden') BEGIN SELECT RAISE(ABORT,'Product.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_product_status_u BEFORE UPDATE ON Product WHEN NEW.Status NOT IN ('visible','hidden') BEGIN SELECT RAISE(ABORT,'Product.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_product_stock_i BEFORE INSERT ON Product WHEN NEW.StockQuantity < 0 OR NEW.ReservedQuantity < 0 OR NEW.ReservedQuantity > NEW.StockQuantity BEGIN SELECT RAISE(ABORT,'Product.Stock'); END;
CREATE TRIGGER IF NOT EXISTS ck_product_stock_u BEFORE UPDATE ON Product WHEN NEW.StockQuantity < 0 OR NEW.ReservedQuantity < 0 OR NEW.ReservedQuantity > NEW.StockQuantity BEGIN SELECT RAISE(ABORT,'Product.Stock'); END;
CREATE TRIGGER IF NOT EXISTS ck_order_status_i BEFORE INSERT ON "Order" WHEN NEW.Status NOT IN ('pending_payment','pending_confirmation','confirmed','packed','handed_over','delivered','cancelled') OR NEW.PaymentMethod NOT IN ('vnpay','cod') BEGIN SELECT RAISE(ABORT,'Order.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_order_status_u BEFORE UPDATE ON "Order" WHEN NEW.Status NOT IN ('pending_payment','pending_confirmation','confirmed','packed','handed_over','delivered','cancelled') OR NEW.PaymentMethod NOT IN ('vnpay','cod') BEGIN SELECT RAISE(ABORT,'Order.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_payment_i BEFORE INSERT ON Payment WHEN NEW.Type NOT IN ('payment','refund') OR NEW.Status NOT IN ('pending','success','failed') BEGIN SELECT RAISE(ABORT,'Payment'); END;
CREATE TRIGGER IF NOT EXISTS ck_payment_u BEFORE UPDATE ON Payment WHEN NEW.Type NOT IN ('payment','refund') OR NEW.Status NOT IN ('pending','success','failed') BEGIN SELECT RAISE(ABORT,'Payment'); END;
CREATE TRIGGER IF NOT EXISTS ck_shipment_i BEFORE INSERT ON Shipment WHEN NEW.Status NOT IN ('created','handed_over','delivered','failed') BEGIN SELECT RAISE(ABORT,'Shipment.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_shipment_u BEFORE UPDATE ON Shipment WHEN NEW.Status NOT IN ('created','handed_over','delivered','failed') BEGIN SELECT RAISE(ABORT,'Shipment.Status'); END;
CREATE TRIGGER IF NOT EXISTS ck_stockrecord_i BEFORE INSERT ON StockRecord WHEN NEW.Type NOT IN ('receipt','issue','adjustment') BEGIN SELECT RAISE(ABORT,'StockRecord.Type'); END;
CREATE TRIGGER IF NOT EXISTS ck_embedding_i BEFORE INSERT ON ProductEmbedding WHEN NEW.Modality NOT IN ('text','image') BEGIN SELECT RAISE(ABORT,'ProductEmbedding.Modality'); END;
CREATE TRIGGER IF NOT EXISTS ck_customer_gender_i BEFORE INSERT ON Customer WHEN NEW.Gender IS NOT NULL AND NEW.Gender NOT IN ('male','female','unisex') BEGIN SELECT RAISE(ABORT,'Customer.Gender'); END;
CREATE TRIGGER IF NOT EXISTS ck_customer_gender_u BEFORE UPDATE ON Customer WHEN NEW.Gender IS NOT NULL AND NEW.Gender NOT IN ('male','female','unisex') BEGIN SELECT RAISE(ABORT,'Customer.Gender'); END;
CREATE TRIGGER IF NOT EXISTS ck_category_shelf_i BEFORE INSERT ON Category WHEN NEW.Shelf NOT IN ('book','electronics','clothes') BEGIN SELECT RAISE(ABORT,'Category.Shelf'); END;
CREATE TRIGGER IF NOT EXISTS ck_category_shelf_u BEFORE UPDATE ON Category WHEN NEW.Shelf NOT IN ('book','electronics','clothes') BEGIN SELECT RAISE(ABORT,'Category.Shelf'); END;
CREATE TRIGGER IF NOT EXISTS ck_clothes_gender_i BEFORE INSERT ON Clothes WHEN NEW.Gender IS NOT NULL AND NEW.Gender NOT IN ('male','female','unisex') BEGIN SELECT RAISE(ABORT,'Clothes.Gender'); END;
CREATE TRIGGER IF NOT EXISTS ck_review_rating_i BEFORE INSERT ON Review WHEN NEW.Rating NOT BETWEEN 1 AND 5 BEGIN SELECT RAISE(ABORT,'Review.Rating'); END;
CREATE TRIGGER IF NOT EXISTS ck_review_rating_u BEFORE UPDATE ON Review WHEN NEW.Rating NOT BETWEEN 1 AND 5 BEGIN SELECT RAISE(ABORT,'Review.Rating'); END;
CREATE TRIGGER IF NOT EXISTS ck_cartitem_qty_i BEFORE INSERT ON CartItem WHEN NEW.Quantity < 1 BEGIN SELECT RAISE(ABORT,'CartItem.Quantity'); END;
CREATE TRIGGER IF NOT EXISTS ck_cartitem_qty_u BEFORE UPDATE ON CartItem WHEN NEW.Quantity < 1 BEGIN SELECT RAISE(ABORT,'CartItem.Quantity'); END;
