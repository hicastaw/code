// Builds data/nova-web.db for the web demo: the sample database of Chapter 4 (db/nova.db) plus the electronics
// products of the earlier demo (db/demo-products.json, photos in public/products), then computes the image vectors
// of AI-2. db/nova.db itself is never changed. Run: npm run setup  (the web server runs it when the file is missing).
import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

export const WEB_DB = "data/nova-web.db";

interface DemoProduct {
  name: string; description: string; category: string; brand: string; image: string;
  variants: { sku: string; color: string; storage: string | null; price: number; stock: number }[];
}

export async function setup(): Promise<void> {
  mkdirSync("data", { recursive: true });
  rmSync(WEB_DB, { force: true });
  copyFileSync("db/nova.db", WEB_DB);
  const db = new DatabaseSync(WEB_DB);
  db.exec("PRAGMA foreign_keys = ON");
  const products = JSON.parse(readFileSync("db/demo-products.json", "utf8")) as DemoProduct[];

  const id = (table: string, name: string) => {
    db.prepare(`INSERT OR IGNORE INTO ${table} (name) VALUES (?)`).run(name);
    return Number(db.prepare(`SELECT id FROM ${table} WHERE name = ?`).get(name)!.id);
  };
  const addProduct = db.prepare(
    "INSERT INTO tblProduct (name, description, specifications, status, tblCategoryid, tblBrandid) VALUES (?, ?, ?, 'visible', ?, ?)");
  const addImage = db.prepare("INSERT INTO tblProductImage (url, sortOrder, tblProductid) VALUES (?, 0, ?)");
  const addVariant = db.prepare(
    "INSERT INTO tblProductVariant (sku, color, storage, price, stockQuantity, tblProductid) VALUES (?, ?, ?, ?, ?, ?)");
  db.exec("BEGIN");
  for (const p of products) {
    const pid = Number(addProduct.run(p.name, p.description, null, id("tblCategory", p.category), id("tblBrand", p.brand)).lastInsertRowid);
    addImage.run(p.image, pid);
    for (const v of p.variants) addVariant.run(v.sku, v.color, v.storage, v.price, v.stock, pid);
  }
  // two more products of the Nova catalogue (photo placeholder drawn by the web server)
  const more: [string, string, string, string, [string, string, string | null, number, number][]][] = [
    ["MacBook Air M3 13 inch", "Laptop mỏng nhẹ chip Apple M3, màn hình Liquid Retina 13,6 inch, pin 18 giờ.", "Laptop", "Apple",
      [["MBA-M3-SLV-256", "Bạc", "8GB / 256GB", 26990000, 6], ["MBA-M3-MID-512", "Đêm xanh thẳm", "16GB / 512GB", 35990000, 4]]],
    ["Xiaomi Redmi Note 13", "Điện thoại màn hình AMOLED 120Hz, camera 108MP, sạc nhanh 33W.", "Điện thoại", "Xiaomi",
      [["RN13-BLK-128", "Đen", "128GB", 4890000, 15], ["RN13-GRN-256", "Xanh lá", "256GB", 5690000, 9]]],
  ];
  for (const [name, desc, category, brand, variants] of more) {
    const pid = Number(addProduct.run(name, desc, null, id("tblCategory", category), id("tblBrand", brand)).lastInsertRowid);
    addImage.run(`/img/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.svg`, pid);
    for (const [sku, color, storage, price, stock] of variants) addVariant.run(sku, color, storage, price, stock, pid);
  }
  // a delivered order of the sample customer with reviews, so product pages have reviews
  const variant = (sku: string) => Number(db.prepare("SELECT id FROM tblProductVariant WHERE sku = ?").get(sku)!.id);
  const order = Number(db.prepare(
    `INSERT INTO tblOrder (orderCode, orderDate, status, paymentMethod, subtotal, discount, total, recipientName, phone, address, tblCustomerid)
     VALUES ('NV10198', '2026-10-05 10:12:00', 'delivered', 'cod', 3480000, 0, 3480000, 'Nguyễn Văn An', '0912345678',
             '96A Trần Phú, Hà Đông, Hà Nội', 1)`).run().lastInsertRowid);
  const reviews: [string, number, string][] = [
    ["P001-BLK", 5, "Chống ồn tốt, pin dùng cả tuần mới sạc. Giao hàng nhanh."],
    ["P002-PNK", 4, "Máy nhỏ xinh, ảnh in ra đẹp, giấy in hơi đắt."],
  ];
  for (const [sku, rating, comment] of reviews) {
    const price = Number(db.prepare("SELECT price FROM tblProductVariant WHERE sku = ?").get(sku)?.price ?? 0);
    if (price === 0) continue;
    const item = Number(db.prepare("INSERT INTO tblOrderItem (quantity, unitPrice, tblOrderid, tblProductVariantid) VALUES (1, ?, ?, ?)")
      .run(price, order, variant(sku)).lastInsertRowid);
    db.prepare("INSERT INTO tblReview (rating, comment, createdAt, tblOrderItemid) VALUES (?, ?, '2026-10-09 20:30:00', ?)").run(rating, comment, item);
  }
  db.prepare("UPDATE tblCustomer SET dataConsent = 1 WHERE tblUserid = 1").run();
  db.exec("COMMIT");

  // AI-2: image vectors of every product photo, with the same model as the queries
  const { imageVector, MODEL_NAME } = await import("../src/service/ai/ImageEncoder.ts");
  db.exec("DELETE FROM tblProductEmbedding");             // the sample vectors of nova.db are placeholders
  const save = db.prepare(
    "INSERT INTO tblProductEmbedding (modality, vector, modelName, tblProductid, tblProductImageid) VALUES ('image', ?, ?, ?, ?)");
  const images = db.prepare("SELECT id, url, tblProductid FROM tblProductImage").all();
  for (const im of images) {
    const file = join("public", String(im.url));
    if (!existsSync(file) || !file.endsWith(".jpg")) continue;
    const v = await imageVector(new Blob([readFileSync(file)]));
    save.run(new Uint8Array(v.buffer), MODEL_NAME, Number(im.tblProductid), Number(im.id));
    process.stdout.write(".");
  }
  console.log(`\nnova-web.db ready: ${images.length} product images`);
  db.close();
}

if (process.argv[1]?.endsWith("setup.ts")) await setup();
