// HTML of the interface classes. Each page reads the controls of its view object (Input, Select, File, Label,
// Table, Button) and names its form fields and buttons after them, so the server can hand the values back.
// Colours follow the earlier demo (report/code-demo): moss green, lime accent, warm off-white.
import type { Input, Label, Select, Table } from "../src/view/common/controls.ts";
import type { User } from "../src/model/User.ts";
import type { Product } from "../src/model/Product.ts";
import type { Order } from "../src/model/Order.ts";
import type { Payment } from "../src/model/Payment.ts";
import type { Review } from "../src/model/Review.ts";
import { Staff } from "../src/model/Staff.ts";
import { LoginView } from "../src/view/common/LoginView.ts";
import { HomeView } from "../src/view/customer/HomeView.ts";
import { ImageSearchView } from "../src/view/customer/ImageSearchView.ts";
import { VoiceSearchView } from "../src/view/customer/VoiceSearchView.ts";
import { SearchResultView } from "../src/view/customer/SearchResultView.ts";
import { ProductDetailView } from "../src/view/customer/ProductDetailView.ts";
import { CartView } from "../src/view/customer/CartView.ts";
import { CheckoutView } from "../src/view/customer/CheckoutView.ts";
import { AddAddressView } from "../src/view/customer/AddAddressView.ts";
import { PaymentResultView } from "../src/view/customer/PaymentResultView.ts";
import { SalesHomeView } from "../src/view/staff/SalesHomeView.ts";
import { OrderListView } from "../src/view/staff/OrderListView.ts";
import { OrderDetailView } from "../src/view/staff/OrderDetailView.ts";
import { CancelOrderView } from "../src/view/staff/CancelOrderView.ts";
import { WarehouseHomeView } from "../src/view/staff/WarehouseHomeView.ts";
import { PrepareListView } from "../src/view/staff/PrepareListView.ts";
import { PackingView } from "../src/view/staff/PackingView.ts";
import { HandoverView } from "../src/view/staff/HandoverView.ts";
import { AdminHomeView } from "../src/view/admin/AdminHomeView.ts";
import { StaffListView } from "../src/view/admin/StaffListView.ts";
import { AddStaffView } from "../src/view/admin/AddStaffView.ts";
import { EditStaffView } from "../src/view/admin/EditStaffView.ts";
import { LockStaffView } from "../src/view/admin/LockStaffView.ts";

export interface Ctx { user: User | null; flash: string; canBack: boolean }

// ------------------------------------------------------------------ small helpers
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n: number) => n.toLocaleString("vi-VN") + "₫";
const date = (d: Date) => (d.getTime() > 0 ? d.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "");
const STATUS: Record<string, [string, string]> = {
  pending_payment: ["Chờ thanh toán", "amber"], pending_confirmation: ["Chờ xác nhận", "amber"],
  confirmed: ["Đã xác nhận", "blue"], packed: ["Đã đóng gói", "violet"], in_delivery: ["Đang giao", "blue"],
  delivered: ["Đã giao", "green"], cancelled: ["Đã hủy", "red"], active: ["Hoạt động", "green"], locked: ["Đã khóa", "red"],
  success: ["Thành công", "green"], pending: ["Đang chờ", "amber"], failed: ["Thất bại", "red"],
};
const ROLE: Record<string, string> = { sales_staff: "Sales Staff", warehouse_staff: "Warehouse Staff", administrator: "Administrator" };
const badge = (s: string) => { const [t, c] = STATUS[s] ?? [s, "gray"]; return `<span class="badge ${c}">${esc(t)}</span>`; };

const I: Record<string, string> = {
  search: '<path d="m21 21-4.3-4.3"/><circle cx="11" cy="11" r="7"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  back: '<path d="m15 18-6-6 6-6"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38A1 1 0 0 0 17.52 9H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', tag: '<path d="M12 2H2v10l9.3 9.3a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7" cy="7" r="1.5"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
};
const icon = (n: string, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n] ?? ""}</svg>`;

/** a button of a view: name = the Button attribute of the view class */
const btn = (act: string, text: string, cls = "primary", ic = "") =>
  `<button class="btn ${cls}" name="act" value="${esc(act)}">${ic ? icon(ic) : ""}<span>${text}</span></button>`;
const input = (name: string, c: Input, label: string, o: { type?: string; ph?: string; cls?: string } = {}) =>
  `<label class="field ${o.cls ?? ""}"><span>${label}</span><input type="${o.type ?? "text"}" name="${name}" value="${esc(c.value)}" placeholder="${esc(o.ph ?? "")}"></label>`;
const select = (name: string, c: Select, label: string, cls = "") =>
  `<label class="field ${cls}"><span>${label}</span><select name="${name}">${c.options.map((o, i) =>
    `<option value="${esc(o)}"${o === c.value ? " selected" : ""}>${esc(c.labels[i] ?? o)}</option>`).join("")}</select></label>`;
const note = (l: Label, kind = "info") => (l.text ? `<div class="note ${kind}">${icon(kind === "ok" ? "check" : "sparkle")}<span>${esc(l.text)}</span></div>` : "");
const okNote = (l: Label) => note(l, /^(Đã|Đặt hàng thành công)/.test(l.text) ? "ok" : "info");

const img = (p: Product) => p.getImages()[0]?.getUrl() || `/img/product-${p.getId()}.svg`;
const minPrice = (p: Product) => { const v = p.getVariants().map((x) => x.getPrice()); return v.length ? Math.min(...v) : 0; };
const inStock = (p: Product) => p.getVariants().some((v) => v.getStockQuantity() > v.getReservedQuantity());

function productCard(p: Product, act: string): string {
  return `<article class="card-p">
    <button class="thumb" name="act" value="${esc(act)}" aria-label="Xem ${esc(p.getName())}">
      <img src="${esc(img(p))}" alt="${esc(p.getName())}" loading="lazy">
      ${inStock(p) ? "" : '<span class="chip-out">Hết hàng</span>'}
      <span class="hover-cta">Xem chi tiết</span>
    </button>
    <p class="meta">${esc(p.getBrand()?.getName())} · ${esc(p.getCategory()?.getName())}</p>
    <button class="name" name="act" value="${esc(act)}">${esc(p.getName())}</button>
    <p class="price">${minPrice(p) ? (p.getVariants().length > 1 ? "Từ " : "") + money(minPrice(p)) : ""}</p>
  </article>`;
}

function table<T>(t: Table<T>, cols: [string, (r: T) => string, string?][], o: { open?: [string, string]; pick?: string; empty: string }): string {
  if (t.rows.length === 0) return `<div class="empty">${icon("clipboard")}<p>${o.empty}</p></div>`;
  const head = (o.pick ? "<th></th>" : "") + cols.map(([h, , c]) => `<th class="${c ?? ""}">${h}</th>`).join("") + (o.open ? "<th></th>" : "");
  const body = t.rows.map((r, i) => `<tr${t.selected === r ? ' class="sel"' : ""}>`
    + (o.pick ? `<td class="w"><input type="radio" name="${o.pick}__sel" value="${i}"${t.selected === r ? " checked" : ""}></td>` : "")
    + cols.map(([, f, c]) => `<td class="${c ?? ""}">${f(r)}</td>`).join("")
    + (o.open ? `<td class="w">${btn(`${o.open[0]}:${i}`, o.open[1], "ghost sm")}</td>` : "") + "</tr>").join("");
  return `<div class="tbl"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

// ------------------------------------------------------------------ page shell
function shell(view: object, ctx: Ctx, body: string, o: { title: string; staff?: boolean; enter?: string; bare?: boolean }): string {
  const u = ctx.user;
  const staff = u instanceof Staff;
  const nav = u === null ? "" : staff
    ? `<span class="role">${esc(ROLE[u.getRole()] ?? u.getRole())}</span>`
    : `<a class="nav" href="/go/home">${icon("search")}<span>Tìm kiếm</span></a><a class="nav cart" href="/go/cart">${icon("bag")}<span>Giỏ hàng</span></a>`;
  const who = u === null ? "" : `<span class="who"><span class="av">${esc((u.getFullName() || u.getUsername()).split(" ").pop()?.[0] ?? "N")}</span>${esc(u.getFullName())}</span>
     <a class="nav" href="/logout" title="Đăng xuất">${icon("logout")}</a>`;
  const back = ctx.canBack && !o.bare ? `<a class="back" href="/back">${icon("back")} Quay lại</a>` : "";
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)} · NOVA</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body class="${o.staff || staff ? "office" : "shop"}">
<header class="top"><div class="wrap bar"><a class="logo" href="/go/home"><span>N</span>NOVA.</a>${nav}<div class="sp"></div>${who}</div></header>
<main class="wrap">${back}
${ctx.flash ? `<div class="toast err">${icon("x")}<span>${esc(ctx.flash)}</span></div>` : ""}
<form method="post" enctype="multipart/form-data" class="page" data-view="${view.constructor.name}">
${o.enter ? `<button name="act" value="${o.enter}" hidden></button>` : ""}${body}</form>
<p class="cls">Lớp giao diện: <code>${view.constructor.name}</code></p></main>
<script>${SCRIPT}</script></body></html>`;
}

const head = (eyebrow: string, title: string, sub = "") =>
  `<div class="phead"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>`;
const tile = (act: string, ic: string, title: string, text: string) =>
  `<button class="tile" name="act" value="${act}"><span class="ti">${icon(ic)}</span><strong>${title}</strong><span>${text}</span><span class="go">Mở ${icon("back", "flip")}</span></button>`;

// ------------------------------------------------------------------ pages
export function renderPage(v: object, ctx: Ctx): string {
  // ---------- common
  if (v instanceof LoginView) {
    const acc = [["an.nv", "an", "Khách hàng"], ["dung.pt", "dung", "Sales Staff"], ["binh.tt", "binh", "Warehouse Staff"], ["admin", "admin", "Administrator"]];
    return shell(v, ctx, `<section class="login">
      <div class="login-art"><span class="pill">${icon("sparkle")} Tìm đúng món. Theo cách của bạn.</span>
        <h1>Thiết bị chính hãng,<br><em>mua sắm thông minh.</em></h1>
        <p>Gõ từ khóa, chụp ảnh hay nói điều bạn cần — Nova tìm sản phẩm phù hợp trong vài giây.</p>
        <div class="demo-acc"><p>Tài khoản dùng thử</p>${acc.map(([u, p, r]) =>
          `<button type="button" class="acc" data-u="${u}" data-p="${p}"><strong>${u}</strong><span>${r}</span></button>`).join("")}</div></div>
      <div class="login-form"><h2>Đăng nhập</h2><p class="sub">Dùng chung cho khách hàng và nhân viên Nova.</p>
        ${input("inUsername", v.inUsername, "Tên đăng nhập", { ph: "vd. an.nv" })}
        ${input("inPassword", v.inPassword, "Mật khẩu", { type: "password", ph: "••••••" })}
        ${btn("subLogin", "Đăng nhập", "primary block")}</div></section>`, { title: "Đăng nhập", enter: "subLogin", bare: true });
  }
  // ---------- Search Products
  if (v instanceof HomeView) {
    const chips = ["Tai nghe", "Điện thoại", "Máy ảnh", "Loa", "Bàn phím", "Đồng hồ"];
    return shell(v, ctx, `<section class="hero"><div class="hero-in">
        <span class="pill">${icon("sparkle")} Tìm kiếm đa phương thức bằng AI</span>
        <h1>Khám phá thiết bị<br><em>hợp với bạn.</em></h1>
        <p>Gõ từ khóa, nói điều bạn cần hoặc tải lên một bức ảnh — Nova tìm sản phẩm phù hợp chỉ trong vài giây.</p>
        <div class="searchbar">${icon("search")}<input name="inKeyword" value="${esc(v.inKeyword.value)}" placeholder="Bạn đang tìm gì? vd. tai nghe chống ồn" autofocus>
          <button class="tool" name="act" value="subSearchByVoice" title="Tìm bằng giọng nói">${icon("mic")}</button>
          <button class="tool" name="act" value="subSearchByImage" title="Tìm bằng hình ảnh">${icon("camera")}</button>
          <button class="btn lime" name="act" value="subSearch">Tìm kiếm</button></div>
        <div class="chips">${chips.map((c) => `<button type="button" class="chip" data-kw="${c}">${c}</button>`).join("")}</div>
      </div><div class="hero-art"><img src="/products/product-1.jpg" alt=""><img src="/products/product-23.jpg" alt=""><img src="/products/product-2.jpg" alt=""></div></section>
      <section class="ways">
        <div class="way"><span class="ti">${icon("search")}</span><h3>Gõ từ khóa</h3><p>Tìm theo tên, thương hiệu hay loại sản phẩm, rồi lọc theo giá và sắp xếp.</p></div>
        <div class="way"><span class="ti">${icon("camera")}</span><h3>Tìm bằng hình ảnh</h3><p>Tải ảnh một sản phẩm bạn thấy — AI tìm các sản phẩm có hình dáng tương tự.</p></div>
        <div class="way"><span class="ti">${icon("mic")}</span><h3>Nói điều bạn cần</h3><p>Bấm micro và nói tiếng Việt, Nova chuyển giọng nói thành câu tìm kiếm.</p></div>
      </section>`, { title: "Trang chủ", enter: "subSearch", bare: true });
  }
  if (v instanceof ImageSearchView) {
    return shell(v, ctx, `${head("Tìm kiếm bằng hình ảnh", "Tải ảnh, tìm sản phẩm tương tự", "Ảnh được phân tích bằng mạng MobileNet v2; chỉ hiện sản phẩm có độ tương đồng từ 65% trở lên.")}
      <div class="panel narrow"><label class="drop" id="drop">${icon("upload")}<strong>Kéo thả hoặc bấm để chọn ảnh</strong><span>JPG, PNG · tối đa 5 MB</span>
        <input type="file" name="inImage" accept="image/*" id="file"><img id="preview" alt="" hidden></label>
        ${okNote(v.outMessage)}${btn("subUpload", "Tìm sản phẩm tương tự", "primary block", "search")}
        <p class="hint">Mẹo: thử ảnh tai nghe, máy ảnh, loa hay đồng hồ thông minh.</p></div>`, { title: "Tìm bằng hình ảnh", enter: "subUpload" });
  }
  if (v instanceof VoiceSearchView) {
    return shell(v, ctx, `${head("Tìm kiếm bằng giọng nói", "Nói điều bạn cần", "Nhận dạng tiếng Việt bằng Web Speech API của trình duyệt (Chrome, Edge).")}
      <div class="panel narrow center voice"><button type="button" class="micbig" id="mic">${icon("mic")}</button>
        <p class="status" id="status">${esc(v.outListeningStatus.text)}</p>
        <label class="field"><span>Câu nhận dạng được</span><input name="outRecognizedText" id="said" value="${esc(v.outRecognizedText.text)}" placeholder="Câu bạn nói sẽ hiện ở đây (có thể sửa)"></label>
        ${okNote(v.outMessage)}${btn("subStop", "Dừng và tìm kiếm", "primary block", "search")}</div>`, { title: "Tìm bằng giọng nói", enter: "subStop" });
  }
  if (v instanceof SearchResultView) {
    const title = typeof v.outMessage.data === "string" ? v.outMessage.data : "Kết quả tìm kiếm";
    return shell(v, ctx, `${head("Tìm kiếm", esc(title), esc(v.outMessage.text))}
      <div class="filters">${select("inBrand", v.inBrand, "Thương hiệu")}${select("inPriceRange", v.inPriceRange, "Khoảng giá")}${select("inSortBy", v.inSortBy, "Sắp xếp")}
        ${btn("subFilter", "Lọc", "dark")}</div>
      ${v.outsubResultList.rows.length ? `<div class="grid">${v.outsubResultList.rows.map((p, i) => productCard(p, `outsubResultList:${i}`)).join("")}</div>`
        : `<div class="empty big">${icon("search")}<p>Không có sản phẩm phù hợp. Thử từ khóa khác hoặc bỏ bớt bộ lọc.</p><a class="btn ghost" href="/go/home">Về trang tìm kiếm</a></div>`}`,
    { title: "Kết quả tìm kiếm", enter: "subFilter" });
  }
  if (v instanceof ProductDetailView) {
    const p = v.outProductInfo.data as Product | null;
    if (p === null) return shell(v, ctx, `<div class="empty big">${icon("box")}<p>${esc(v.outMessage.text)}</p></div>`, { title: "Sản phẩm" });
    const reviews = v.outReviewList.rows as Review[];
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.getRating(), 0) / reviews.length : 0;
    const vs = v.outVariantList.rows;
    const pills = vs.map((x, i) => {
      const left = x.getStockQuantity() - x.getReservedQuantity();
      return `<label class="vpill${left <= 0 ? " off" : ""}"><input type="radio" name="inVariant" value="${x.getId()}" data-price="${money(x.getPrice())}"
        ${String(x.getId()) === v.inVariant.value ? "checked" : ""}${left <= 0 ? " disabled" : ""}><span><strong>${esc(v.inVariant.labels[i])}</strong>
        <em>${money(x.getPrice())} · ${left > 0 ? `còn ${left}` : "hết hàng"}</em></span></label>`;
    }).join("");
    const sel = vs.find((x) => String(x.getId()) === v.inVariant.value) ?? vs[0];
    return shell(v, ctx, `<section class="pd">
      <div class="pd-img"><img src="${esc(img(p))}" alt="${esc(p.getName())}"></div>
      <div class="pd-info"><p class="eyebrow">${esc(p.getBrand()?.getName())} · ${esc(p.getCategory()?.getName())}</p>
        <h1>${esc(p.getName())}</h1>
        <p class="rating">${reviews.length ? `${stars(avg)} <span>${avg.toFixed(1)} · ${reviews.length} đánh giá</span>` : '<span class="muted">Chưa có đánh giá</span>'}</p>
        <p class="pd-price" id="price">${sel ? money(sel.getPrice()) : ""}</p>
        <p class="desc">${esc(p.getDescription())}</p>
        <p class="lbl">Phiên bản</p><div class="vpills">${pills}</div>
        <div class="buy"><div class="qty"><button type="button" data-q="-1">−</button><input name="inQuantity" value="${esc(v.inQuantity.value)}" inputmode="numeric"><button type="button" data-q="1">+</button></div>
          ${btn("subAddToCart", "Thêm vào giỏ hàng", "primary grow", "bag")}</div>
        ${okNote(v.outMessage)}
        <div class="trust"><span>${icon("shield")} Hàng chính hãng</span><span>${icon("truck")} Giao nhanh toàn quốc</span><span>${icon("box")} Đổi trả 7 ngày</span></div>
      </div></section>
      <section class="block"><h2>Thông tin phiên bản</h2>${table(v.outVariantList, [
        ["SKU", (x) => `<code>${esc(x.getSku())}</code>`], ["Màu sắc", (x) => esc(x.getColor())], ["Cấu hình", (x) => esc(x.getStorage() || "—")],
        ["Giá", (x) => money(x.getPrice()), "r"], ["Còn hàng", (x) => String(x.getStockQuantity() - x.getReservedQuantity()), "r"]], { empty: "Chưa có phiên bản." })}</section>
      <section class="block"><h2>Đánh giá của khách hàng</h2>${reviews.length ? `<div class="reviews">${reviews.map((r) =>
        `<div class="review">${stars(r.getRating())}<p>${esc(r.getComment())}</p><span>${date(r.getCreatedAt())}</span></div>`).join("")}</div>`
        : `<div class="empty">${icon("star")}<p>Sản phẩm chưa có đánh giá.</p></div>`}</section>
      <section class="block"><p class="eyebrow">Gợi ý bởi AI</p><h2>Sản phẩm tương tự</h2>${v.outsubSimilarList.rows.length
        ? `<div class="grid">${v.outsubSimilarList.rows.map((x, i) => productCard(x, `outsubSimilarList:${i}`)).join("")}</div>`
        : `<div class="empty">${icon("sparkle")}<p>Chưa có gợi ý cho sản phẩm này.</p></div>`}</section>`, { title: p.getName(), enter: "subAddToCart" });
  }
  // ---------- Place Order
  if (v instanceof CartView) {
    const items = v.outItemList.rows;
    return shell(v, ctx, `${head("Giỏ hàng", "Giỏ hàng của bạn", items.length ? `${items.reduce((s, i) => s + i.getQuantity(), 0)} sản phẩm` : "")}
      ${items.length === 0 ? `<div class="empty big">${icon("bag")}<p>Giỏ hàng đang trống.</p><a class="btn primary" href="/go/home">Tiếp tục mua sắm</a></div>` : `
      <div class="two"><div class="panel lines">${items.map((i) => { const x = i.getVariant()!; return `<div class="line">
          <span class="lthumb">${icon("box")}</span><div class="lmain"><strong>${esc(x.getColor())}${x.getStorage() ? " · " + esc(x.getStorage()) : ""}</strong><code>${esc(x.getSku())}</code></div>
          <span class="lq">× ${i.getQuantity()}</span><span class="lp">${money(x.getPrice() * i.getQuantity())}<em>${money(x.getPrice())} / sp</em></span></div>`; }).join("")}</div>
        <aside class="panel sum"><h3>Tóm tắt</h3><div class="row"><span>Tạm tính</span><strong>${esc(v.outSubtotal.text)}</strong></div>
          <div class="row muted"><span>Phí giao hàng</span><span>Miễn phí</span></div><div class="row total"><span>Tổng</span><strong>${esc(v.outSubtotal.text)}</strong></div>
          ${btn("subCheckout", "Tiến hành đặt hàng", "primary block")}<p class="hint">${icon("shield")} Thanh toán an toàn qua VNPay hoặc khi nhận hàng.</p></aside></div>`}`,
    { title: "Giỏ hàng", enter: "subCheckout" });
  }
  if (v instanceof CheckoutView) {
    const pm = [["cod", "cash", "Thanh toán khi nhận hàng (COD)", "Trả tiền mặt cho nhân viên giao hàng."],
      ["vnpay", "card", "VNPay", "Thẻ ATM, Visa/Master, QR ngân hàng."]];
    return shell(v, ctx, `${head("Đặt hàng", "Thanh toán")}
      <div class="two"><div class="stack">
        <div class="panel"><h3>${icon("pin")} Địa chỉ giao hàng</h3>
          ${v.outsubAddressList.rows.length ? v.outsubAddressList.rows.map((a, i) => `<label class="opt"><input type="radio" name="outsubAddressList__sel" value="${i}"${v.outsubAddressList.selected === a ? " checked" : ""}>
            <span><strong>${esc(a.getRecipientName())} · ${esc(a.getPhone())}</strong><em>${esc(a.getAddress())}</em>${a.getIsDefault() ? '<i class="badge green">Mặc định</i>' : ""}</span></label>`).join("")
            : '<p class="muted">Bạn chưa có địa chỉ giao hàng.</p>'}
          ${btn("subAddAddress", "Thêm địa chỉ mới", "ghost sm", "plus")}</div>
        <div class="panel"><h3>${icon("card")} Phương thức thanh toán</h3>${pm.map(([val, ic, t, d]) =>
          `<label class="opt"><input type="radio" name="inPaymentMethod" value="${val}"${v.inPaymentMethod.value === val ? " checked" : ""}><span class="oi">${icon(ic)}</span><span><strong>${t}</strong><em>${d}</em></span></label>`).join("")}</div>
        <div class="panel"><h3>${icon("tag")} Mã giảm giá</h3><div class="inline">${input("inVoucherCode", v.inVoucherCode, "", { ph: "Nhập mã, vd. NOVA500K", cls: "grow" })}${btn("subApplyVoucher", "Áp dụng", "dark")}</div>
          <p class="hint">NOVA500K: giảm 500.000₫ cho đơn từ 10 triệu.</p></div></div>
        <aside class="panel sum"><h3>Đơn hàng</h3><div class="row"><span>Giảm giá</span><strong class="minus">− ${esc(v.outDiscount.text)}</strong></div>
          <div class="row muted"><span>Phí giao hàng</span><span>Miễn phí</span></div><div class="row total"><span>Tổng thanh toán</span><strong>${esc(v.outTotal.text)}</strong></div>
          ${okNote(v.outMessage)}${btn("subPay", "Đặt hàng", "primary block", "check")}<p class="hint">Bấm Đặt hàng là bạn đồng ý với điều khoản mua hàng của Nova.</p></aside></div>`,
    { title: "Thanh toán", enter: "subApplyVoucher" });
  }
  if (v instanceof AddAddressView) {
    return shell(v, ctx, `${head("Đặt hàng", "Thêm địa chỉ giao hàng")}<div class="panel narrow">
      ${input("inRecipientName", v.inRecipientName, "Tên người nhận", { ph: "Nguyễn Văn A" })}${input("inPhone", v.inPhone, "Số điện thoại", { ph: "0912345678" })}
      ${input("inAddress", v.inAddress, "Địa chỉ", { ph: "Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" })}${btn("subSave", "Lưu địa chỉ", "primary block", "check")}</div>`,
    { title: "Thêm địa chỉ", enter: "subSave" });
  }
  if (v instanceof PaymentResultView) {
    const failed = /không thành công/.test(v.outPaymentStatus.text);
    return shell(v, ctx, `<div class="panel narrow center result"><span class="big-ic ${failed ? "bad" : "good"}">${icon(failed ? "x" : "check")}</span>
      <h1>${failed ? "Thanh toán chưa thành công" : "Đặt hàng thành công!"}</h1><p class="sub">${esc(v.outMessage.text)}</p>
      <div class="kv"><span>Mã đơn hàng</span><strong>${esc(v.outOrderCode.text)}</strong><span>Thanh toán</span><strong>${esc(v.outPaymentStatus.text)}</strong></div>
      ${failed ? btn("subRetryPayment", "Thanh toán lại", "primary block", "card") : ""}<a class="btn ghost block" href="/go/home">Tiếp tục mua sắm</a></div>`,
    { title: "Kết quả đặt hàng", bare: true });
  }
  // ---------- Process Order / Fulfil Order (staff)
  const hello = (t: string) => `${head("Xin chào, " + esc(ctx.user?.getFullName()), t)}`;
  if (v instanceof SalesHomeView) {
    return shell(v, ctx, `${hello("Bảng điều khiển bán hàng")}<div class="tiles">${tile("subManageOrders", "clipboard", "Quản lý đơn hàng", "Xem đơn chờ xác nhận, tìm đơn, xác nhận hoặc hủy đơn.")}</div>`, { title: "Sales Staff", staff: true, bare: true });
  }
  if (v instanceof WarehouseHomeView) {
    return shell(v, ctx, `${hello("Bảng điều khiển kho")}<div class="tiles">${tile("subPrepareOrders", "box", "Chuẩn bị đơn hàng", "Lấy hàng, đóng gói và cân các đơn đã được xác nhận.")}
      ${tile("subHandOver", "truck", "Bàn giao vận chuyển", "Tạo vận đơn GHN và bàn giao các kiện đã đóng gói.")}</div>`, { title: "Warehouse Staff", staff: true, bare: true });
  }
  const orderCols: [string, (o: Order) => string, string?][] = [
    ["Mã đơn", (o) => `<strong>${esc(o.getOrderCode())}</strong>`], ["Ngày đặt", (o) => date(o.getOrderDate())],
    ["Người nhận", (o) => `${esc(o.getRecipientName())}<em class="sub2">${esc(o.getPhone())}</em>`],
    ["Thanh toán", (o) => (o.getPaymentMethod() === "cod" ? "COD" : "VNPay")], ["Tổng tiền", (o) => money(o.getTotal()), "r"], ["Trạng thái", (o) => badge(o.getStatus())]];
  if (v instanceof OrderListView) {
    return shell(v, ctx, `${head("Process Order", "Đơn hàng", "Mặc định hiện các đơn đang chờ xác nhận.")}
      <div class="inline searchrow">${input("inKeyword", v.inKeyword, "", { ph: "Tìm theo mã đơn, tên hoặc số điện thoại", cls: "grow" })}${btn("subSearch", "Tìm", "dark", "search")}</div>
      <div class="panel flush">${table(v.outsubOrderList, orderCols, { open: ["outsubOrderList", "Xem"], empty: "Không có đơn hàng nào." })}</div>`,
    { title: "Đơn hàng", staff: true, enter: "subSearch" });
  }
  if (v instanceof OrderDetailView) {
    const o = v.outOrderInfo.data as Order | null;
    if (o === null) return shell(v, ctx, `<div class="empty big"><p>${esc(v.outMessage.text)}</p></div>`, { title: "Đơn hàng", staff: true });
    const pay = v.outPaymentInfo.data as Payment | null;
    return shell(v, ctx, `<div class="phead row-h"><div><p class="eyebrow">Chi tiết đơn hàng</p><h1>${esc(o.getOrderCode())} ${badge(o.getStatus())}</h1></div>
        <div class="acts">${["pending_payment", "pending_confirmation", "confirmed"].includes(o.getStatus()) ? btn("subCancel", "Hủy đơn", "danger", "x") : ""}${o.getStatus() === "pending_confirmation" ? btn("subConfirm", "Xác nhận đơn", "primary", "check") : ""}</div></div>
      ${okNote(v.outMessage)}
      <div class="cards3"><div class="panel"><h3>${icon("pin")} Giao đến</h3><p><strong>${esc(o.getRecipientName())}</strong></p><p>${esc(o.getPhone())}</p><p class="muted">${esc(o.getAddress())}</p></div>
        <div class="panel"><h3>${icon("card")} Thanh toán</h3><p><strong>${esc(v.outPaymentInfo.text)}</strong></p>${pay ? `<p>${badge(pay.getStatus())} ${pay.getTransactionId() ? `<code>${esc(pay.getTransactionId())}</code>` : ""}</p>` : '<p class="muted">Thu tiền khi giao hàng</p>'}</div>
        <div class="panel"><h3>${icon("clipboard")} Đơn hàng</h3><p>Đặt lúc ${date(o.getOrderDate())}</p><p>Tạm tính ${money(o.getSubtotal())}</p><p>Giảm giá ${money(o.getDiscount())}</p><p class="totalline">Tổng ${money(o.getTotal())}</p></div></div>
      <div class="panel flush"><h3 class="pad">Sản phẩm</h3>${table(v.outItemList, [["SKU", (i) => `<code>${esc(i.getVariant()?.getSku())}</code>`],
        ["Phiên bản", (i) => `${esc(i.getVariant()?.getColor())} ${esc(i.getVariant()?.getStorage())}`], ["SL", (i) => String(i.getQuantity()), "r"],
        ["Đơn giá", (i) => money(i.getUnitPrice()), "r"], ["Thành tiền", (i) => money(i.getUnitPrice() * i.getQuantity()), "r"]], { empty: "Đơn không có sản phẩm." })}</div>`,
    { title: o.getOrderCode(), staff: true });
  }
  if (v instanceof CancelOrderView) {
    return shell(v, ctx, `${head("Process Order", "Hủy đơn " + esc(v.outOrderCode.text), "Hàng đã giữ được trả lại kho; đơn đã thanh toán VNPay được hoàn tiền.")}
      <div class="panel narrow">${select("inCancelReason", v.inCancelReason, "Lý do hủy")}${okNote(v.outMessage)}${btn("subConfirmCancel", "Xác nhận hủy đơn", "danger block", "x")}</div>`,
    { title: "Hủy đơn", staff: true });
  }
  if (v instanceof PrepareListView) {
    return shell(v, ctx, `${head("Fulfil Order", "Đơn cần chuẩn bị", "Các đơn đã xác nhận, xếp theo thời gian đặt.")}
      <div class="panel flush">${table(v.outsubOrderList, orderCols, { open: ["outsubOrderList", "Đóng gói"], empty: "Không có đơn nào cần chuẩn bị." })}</div>`, { title: "Chuẩn bị đơn", staff: true });
  }
  if (v instanceof PackingView) {
    return shell(v, ctx, `${head("Fulfil Order", "Lấy hàng và đóng gói")}${okNote(v.outMessage)}
      <div class="two"><div class="panel flush"><h3 class="pad">Danh sách lấy hàng</h3>${table(v.outItemList, [
        ["", () => '<input type="checkbox" class="pick">', "w"], ["SKU", (i) => `<code>${esc(i.getVariant()?.getSku())}</code>`],
        ["Phiên bản", (i) => `${esc(i.getVariant()?.getColor())} ${esc(i.getVariant()?.getStorage())}`], ["Số lượng", (i) => `<strong>${i.getQuantity()}</strong>`, "r"]], { empty: "Không có sản phẩm." })}</div>
      <aside class="stack"><div class="panel">${input("inWeight", v.inWeight, "Khối lượng kiện (kg)", { type: "number", ph: "0.5" })}${btn("subConfirmPacking", "Xác nhận đã đóng gói", "primary block", "box")}</div>
        <div class="panel">${input("inNote", v.inNote, "Ghi chú cho đơn", { ph: "vd. Hộp móp nhẹ, đã chèn xốp" })}${btn("subSaveNote", "Lưu ghi chú", "ghost block")}</div></aside></div>`,
    { title: "Đóng gói", staff: true, enter: "subConfirmPacking" });
  }
  if (v instanceof HandoverView) {
    return shell(v, ctx, `${head("Fulfil Order", "Bàn giao cho GHN", "Chọn kiện đã đóng gói, Nova tạo vận đơn và lấy mã vận đơn từ GHN.")}${okNote(v.outMessage)}
      ${v.outTrackingCode.text ? `<div class="panel tracking">${icon("truck")}<span>Mã vận đơn GHN</span><strong>${esc(v.outTrackingCode.text)}</strong></div>` : ""}
      <div class="panel flush">${table(v.outsubPackedList, [...orderCols.slice(0, 3), ["Khối lượng", (o) => (o.getShipment() ? `${o.getShipment()!.getWeight()} kg` : "—"), "r"],
        ["Thu hộ (COD)", (o) => money(o.getShipment()?.getCodAmount() ?? 0), "r"]], { pick: "outsubPackedList", empty: "Không có kiện nào chờ bàn giao." })}</div>
      <div class="acts end">${btn("subHandOver", "Bàn giao đơn đã chọn", "primary", "truck")}</div>`, { title: "Bàn giao", staff: true });
  }
  // ---------- Manage Staff Accounts
  if (v instanceof AdminHomeView) {
    return shell(v, ctx, `${hello("Quản trị hệ thống")}<div class="tiles">${tile("subManageStaff", "users", "Quản lý tài khoản nhân viên", "Thêm, sửa, phân vai trò, khóa hoặc mở khóa tài khoản.")}</div>`, { title: "Administrator", staff: true, bare: true });
  }
  if (v instanceof StaffListView) {
    return shell(v, ctx, `<div class="phead row-h"><div><p class="eyebrow">Manage Staff Accounts</p><h1>Tài khoản nhân viên</h1></div><div class="acts">${btn("subLock", "Khóa / mở khóa", "ghost", "lock")}${btn("subAdd", "Thêm nhân viên", "primary", "plus")}</div></div>
      <div class="filters">${input("inName", v.inName, "Họ tên", { ph: "Tìm theo tên" })}${select("inRole", v.inRole, "Vai trò")}${btn("subSearch", "Tìm", "dark", "search")}</div>
      <div class="panel flush">${table(v.outsubStaffList, [
        ["Họ tên", (s) => `<strong>${esc(s.getFullName())}</strong><em class="sub2">${esc(s.getUsername())}</em>`], ["Email", (s) => esc(s.getEmail())],
        ["Điện thoại", (s) => esc(s.getPhone())], ["Vai trò", (s) => `<span class="badge gray">${esc(ROLE[s.getRole()] ?? s.getRole())}</span>`], ["Trạng thái", (s) => badge(s.getStatus())]],
      { pick: "outsubStaffList", open: ["outsubStaffList", "Sửa"], empty: "Không có tài khoản phù hợp." })}</div>
      <p class="hint">Chọn một dòng rồi bấm "Khóa / mở khóa"; bấm "Sửa" để sửa thông tin và vai trò.</p>`, { title: "Nhân viên", staff: true, enter: "subSearch" });
  }
  if (v instanceof AddStaffView) {
    return shell(v, ctx, `${head("Manage Staff Accounts", "Thêm nhân viên", "Nhân viên phải đổi mật khẩu tạm thời ở lần đăng nhập đầu tiên.")}<div class="panel narrow grid2">
      ${input("inFullName", v.inFullName, "Họ tên")}${input("inUsername", v.inUsername, "Tên đăng nhập")}${input("inEmail", v.inEmail, "Email", { type: "email" })}
      ${input("inPhone", v.inPhone, "Số điện thoại")}${input("inPassword", v.inPassword, "Mật khẩu tạm thời", { type: "password", ph: "Tối thiểu 8 ký tự" })}${select("inRole", v.inRole, "Vai trò")}
      <div class="span2">${btn("subSave", "Tạo tài khoản", "primary block", "check")}</div></div>`, { title: "Thêm nhân viên", staff: true, enter: "subSave" });
  }
  if (v instanceof EditStaffView) {
    const roles = Object.entries(ROLE).map(([k, t]) => `<option value="${k}"${v.inoutRole.value === k ? " selected" : ""}>${t}</option>`).join("");
    return shell(v, ctx, `${head("Manage Staff Accounts", "Sửa tài khoản")}<div class="panel narrow">
      ${input("inoutFullName", v.inoutFullName, "Họ tên")}${input("inoutEmail", v.inoutEmail, "Email", { type: "email" })}${input("inoutPhone", v.inoutPhone, "Số điện thoại")}
      <label class="field"><span>Vai trò</span><select name="inoutRole">${roles}</select></label>${btn("subSave", "Lưu thay đổi", "primary block", "check")}</div>`,
    { title: "Sửa nhân viên", staff: true, enter: "subSave" });
  }
  if (v instanceof LockStaffView) {
    const s = v.outStaffInfo.data as Staff;
    const locked = s.getStatus() === "locked";
    return shell(v, ctx, `<div class="panel narrow center result"><span class="big-ic ${locked ? "good" : "bad"}">${icon("lock")}</span>
      <h1>${locked ? "Mở khóa" : "Khóa"} tài khoản?</h1><p class="sub">${locked ? "Nhân viên sẽ đăng nhập lại được." : "Nhân viên sẽ không đăng nhập được cho đến khi được mở khóa."}</p>
      <div class="kv"><span>Họ tên</span><strong>${esc(s.getFullName())}</strong><span>Tên đăng nhập</span><strong>${esc(s.getUsername())}</strong>
        <span>Vai trò</span><strong>${esc(ROLE[s.getRole()] ?? s.getRole())}</strong><span>Trạng thái</span><strong>${badge(s.getStatus())}</strong></div>
      <div class="acts">${btn("subCancel", "Hủy", "ghost")}${btn("subConfirm", locked ? "Mở khóa" : "Khóa tài khoản", locked ? "primary" : "danger")}</div></div>`,
    { title: "Khóa tài khoản", staff: true });
  }
  return shell(v, ctx, `<div class="empty big"><p>Trang ${esc(v.constructor.name)}</p></div>`, { title: v.constructor.name });
}

function stars(n: number): string {
  return `<span class="stars">${[1, 2, 3, 4, 5].map((i) => `<svg viewBox="0 0 24 24" class="${i <= Math.round(n) ? "on" : ""}"><path d="${I.star.match(/d="([^"]+)"/)![1]}"/></svg>`).join("")}</span>`;
}

// ------------------------------------------------------------------ VNPay simulator page
export function renderVnpay(q: URLSearchParams): string {
  const amount = Number(q.get("vnp_Amount") ?? 0) / 100;
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VNPAY · Cổng thanh toán (mô phỏng)</title>
<style>body{margin:0;font:15px system-ui,sans-serif;background:#eef3f8;color:#1b2b41}.top{background:#fff;border-bottom:3px solid #e2001a;padding:14px 24px;display:flex;align-items:center;gap:10px}
.top b{color:#005baa;font-size:22px;letter-spacing:-.5px}.top b i{color:#e2001a;font-style:normal}.sandbox{margin-left:auto;background:#fff4d6;color:#8a5a00;border-radius:99px;padding:5px 12px;font-size:12px;font-weight:600}
.box{max-width:880px;margin:28px auto;display:grid;grid-template-columns:1fr 1.2fr;gap:20px;padding:0 16px}.card{background:#fff;border-radius:14px;padding:22px;box-shadow:0 2px 12px #0001}
h2{margin:0 0 14px;font-size:16px;color:#005baa}.amt{font-size:30px;font-weight:800;color:#e2001a;margin:6px 0 16px}.kv{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;font-size:14px}.kv span{color:#6b7a90}
.banks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}.banks label{border:1.5px solid #d7e0ea;border-radius:10px;padding:10px;text-align:center;font-weight:700;cursor:pointer;font-size:13px}
.banks input{display:none}.banks label:has(input:checked){border-color:#005baa;background:#eef6ff;color:#005baa}input.t{width:100%;box-sizing:border-box;padding:10px;border:1.5px solid #d7e0ea;border-radius:8px;margin:4px 0 10px;font-size:14px}
.b{display:flex;gap:10px;margin-top:6px}.b button{flex:1;padding:12px;border-radius:10px;border:0;font-weight:700;font-size:15px;cursor:pointer}.pay{background:#005baa;color:#fff}.cancel{background:#f1f4f8;color:#40516a}
small{color:#6b7a90}@media(max-width:700px){.box{grid-template-columns:1fr}}</style></head><body>
<div class="top"><b>VN<i>PAY</i></b><span>Cổng thanh toán</span><span class="sandbox">Môi trường mô phỏng — chưa có mã merchant thật</span></div>
<form method="post" class="box"><input type="hidden" name="q" value="${esc(q.toString())}">
<div class="card"><h2>Thông tin đơn hàng</h2><small>Số tiền thanh toán</small><div class="amt">${money(amount)}</div>
<div class="kv"><span>Nhà cung cấp</span><strong>NOVA</strong><span>Mã đơn hàng</span><strong>${esc(q.get("vnp_TxnRef"))}</strong><span>Nội dung</span><strong>${esc(q.get("vnp_OrderInfo"))}</strong></div></div>
<div class="card"><h2>Thanh toán qua thẻ nội địa / ngân hàng</h2><div class="banks">${["NCB", "VCB", "BIDV", "TCB", "MB", "ACB"].map((b, i) =>
  `<label><input type="radio" name="bank" value="${b}"${i === 0 ? " checked" : ""}>${b}</label>`).join("")}</div>
<small>Số thẻ</small><input class="t" value="9704 1985 2619 1432 198"><small>Tên chủ thẻ</small><input class="t" value="NGUYEN VAN A"><small>Ngày phát hành</small><input class="t" value="07/15">
<div class="b"><button class="cancel" name="choice" value="cancel">Hủy giao dịch</button><button class="pay" name="choice" value="pay">Thanh toán</button></div></div></form></body></html>`;
}

/** Photo placeholder for products without a photo: a soft gradient with a device outline. */
export function placeholder(path: string): string {
  let h = 0;
  for (const c of path) h = (h * 31 + c.charCodeAt(0)) % 360;
  const laptop = /macbook|laptop/.test(path);
  const buds = /airpods|tai-nghe|buds/.test(path);
  const shape = buds
    ? '<rect x="118" y="150" width="164" height="120" rx="46" fill="#26382b"/><rect x="134" y="166" width="132" height="88" rx="34" fill="#eeff68" opacity=".85"/><path d="M150 166v-24a50 50 0 0 1 100 0v24" stroke="#26382b" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="200" cy="210" r="6" fill="#26382b"/>'
    : laptop
    ? '<rect x="110" y="120" width="180" height="120" rx="10" fill="#26382b"/><rect x="120" y="130" width="160" height="100" rx="4" fill="#eeff68" opacity=".85"/><path d="M90 250h220l-14 14H104z" fill="#26382b"/>'
    : '<rect x="150" y="90" width="100" height="190" rx="18" fill="#26382b"/><rect x="158" y="104" width="84" height="162" rx="10" fill="#eeff68" opacity=".85"/><circle cx="200" cy="97" r="3" fill="#eeff68"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="hsl(${h},28%,90%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},30%,80%)"/></linearGradient></defs>
<rect width="400" height="400" fill="url(#g)"/><circle cx="200" cy="190" r="130" fill="#fff" opacity=".35"/>${shape}</svg>`;
}

// ------------------------------------------------------------------ style and behaviour
const CSS = `
:root{--g:#26382b;--g2:#34503c;--lime:#eeff68;--bg:#f7f6f2;--ink:#242722;--mut:#696d66;--line:#e4e3dd;--card:#fff;--r:22px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 "Be Vietnam Pro",system-ui,sans-serif}
a{color:inherit}code{font:12.5px ui-monospace,Consolas,monospace;background:#f0efe9;padding:2px 6px;border-radius:6px}
.wrap{max-width:1280px;margin:0 auto;padding:0 24px}.ic{width:18px;height:18px;flex:none}.ic.flip{transform:rotate(180deg)}
.top{position:sticky;top:0;z-index:20;background:rgba(247,246,242,.88);backdrop-filter:blur(14px);border-bottom:1px solid #0000000d}
.office .top{background:var(--g);color:#fff;border:0}.bar{display:flex;align-items:center;gap:8px;height:68px}.sp{flex:1}
.logo{display:flex;align-items:center;gap:9px;font-weight:800;font-size:21px;letter-spacing:-.04em;text-decoration:none;margin-right:18px}
.logo span{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--g);color:var(--lime);font-size:17px}.office .logo span{background:var(--lime);color:var(--g)}
.nav{display:flex;align-items:center;gap:7px;padding:9px 14px;border-radius:99px;text-decoration:none;font-weight:600;font-size:14px}.nav:hover{background:#0000000d}.office .nav:hover{background:#ffffff1a}
.cart{background:var(--g);color:#fff}.cart:hover{background:var(--g2)!important}
.role{background:var(--lime);color:var(--g);font-weight:700;font-size:12px;padding:5px 11px;border-radius:99px}
.who{display:flex;align-items:center;gap:9px;font-weight:600;font-size:14px;margin-right:4px}.av{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--lime);color:var(--g);font-weight:800}
main{padding:22px 24px 40px}.back{display:inline-flex;align-items:center;gap:4px;color:var(--mut);text-decoration:none;font-weight:600;font-size:14px;margin:4px 0 10px}.back:hover{color:var(--ink)}
.cls{margin-top:40px;text-align:center;color:#a3a69f;font-size:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:99px;padding:12px 22px;font:600 14.5px "Be Vietnam Pro",system-ui;cursor:pointer;text-decoration:none;transition:.18s;white-space:nowrap}
.btn.primary{background:var(--g);color:#fff}.btn.primary:hover{background:var(--g2);transform:translateY(-1px);box-shadow:0 8px 20px #26382b33}
.btn.lime{background:var(--lime);color:var(--g);font-weight:700}.btn.lime:hover{filter:brightness(.96)}.btn.dark{background:var(--ink);color:#fff}.btn.ghost{background:#fff;border:1px solid var(--line);color:var(--ink)}.btn.ghost:hover{border-color:var(--g)}
.btn.danger{background:#fff0ef;color:#b42318;border:1px solid #f9d1cd}.btn.danger:hover{background:#b42318;color:#fff}.btn.block{width:100%;margin-top:12px}.btn.sm{padding:8px 14px;font-size:13px}.btn.grow{flex:1}
.field{display:flex;flex-direction:column;gap:6px;margin:0 0 14px;font-weight:600;font-size:13px;color:#4a4e47}.field span:empty{display:none}
.field input,.field select{font:500 15px "Be Vietnam Pro",system-ui;padding:12px 15px;border:1.5px solid var(--line);border-radius:14px;background:#fff;color:var(--ink);outline:0;transition:.15s;width:100%}
.field input:focus,.field select:focus{border-color:var(--g);box-shadow:0 0 0 4px #26382b14}
.eyebrow{margin:0;color:#58705b;font-size:11.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
.phead{margin:6px 0 22px}.phead h1 .badge{font-size:13px;letter-spacing:0;line-height:1.5}.hero-in .pill,.login-art .pill{align-self:flex-start}.phead h1{margin:6px 0 4px;font-size:34px;letter-spacing:-.04em;line-height:1.15;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.sub{color:var(--mut);margin:0}
.row-h{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}.acts{display:flex;gap:10px;flex-wrap:wrap}.acts.end{justify-content:flex-end;margin-top:16px}
.panel{background:var(--card);border:1px solid #0000000a;border-radius:var(--r);padding:22px;box-shadow:0 1px 2px #0000000a}.panel h3{display:flex;align-items:center;gap:8px;margin:0 0 14px;font-size:16px}
.panel.flush{padding:0;overflow:hidden}.panel .pad{padding:18px 22px 0}.narrow{max-width:520px;margin:0 auto}.center{text-align:center}
.toast{display:flex;align-items:center;gap:10px;padding:13px 16px;border-radius:14px;margin:0 0 16px;font-weight:600}.toast.err{background:#fff0ef;color:#b42318;border:1px solid #f9d1cd}
.note{display:flex;align-items:center;gap:9px;padding:12px 15px;border-radius:14px;margin:12px 0;font-weight:600;font-size:14px;text-align:left}.note.info{background:#f1f5ea;color:#3d5a2f}.note.ok{background:#ecfdf3;color:#067647}
.hint{color:var(--mut);font-size:13px;margin:12px 0 0;display:flex;align-items:center;gap:6px}.muted{color:var(--mut)}
.badge{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700;font-style:normal;white-space:nowrap}
.badge.amber{background:#fff6e0;color:#a15c07}.badge.blue{background:#eaf2ff;color:#1d4ed8}.badge.violet{background:#f3edff;color:#6d28d9}.badge.green{background:#e8f8ee;color:#067647}.badge.red{background:#fff0ef;color:#b42318}.badge.gray{background:#f0efe9;color:#4a4e47}
.empty{display:flex;flex-direction:column;align-items:center;gap:10px;padding:34px;color:var(--mut);text-align:center}.empty .ic{width:30px;height:30px;color:#b8bab3}.empty.big{padding:70px 20px}.empty p{margin:0}
/* login */
.login{display:grid;grid-template-columns:1.1fr .9fr;background:var(--card);border-radius:32px;overflow:hidden;box-shadow:0 20px 60px #26382b1f;max-width:1040px;margin:30px auto}
.login-art{background:radial-gradient(circle at 85% 15%,#eeff6833,transparent 40%),var(--g);color:#fff;padding:48px}.login-art h1{font-size:44px;line-height:1.02;letter-spacing:-.05em;margin:22px 0 14px}.login-art em,.hero em{font-style:normal;color:var(--lime)}
.login-art>p{color:#ffffffa8;max-width:420px}.pill{display:inline-flex;align-items:center;gap:7px;border:1px solid #ffffff33;background:#ffffff14;border-radius:99px;padding:6px 12px;font-size:12.5px}.pill .ic{color:var(--lime);width:15px}
.demo-acc{margin-top:34px;display:grid;grid-template-columns:1fr 1fr;gap:8px}.demo-acc p{grid-column:1/-1;margin:0 0 2px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#ffffff80;font-weight:700}
.acc{text-align:left;background:#ffffff12;border:1px solid #ffffff22;color:#fff;border-radius:14px;padding:10px 13px;cursor:pointer;font-family:inherit}.acc:hover{background:#ffffff24}.acc strong{display:block}.acc span{font-size:12px;color:#ffffffa0}
.login-form{padding:48px;display:flex;flex-direction:column;justify-content:center}.login-form h2{font-size:30px;margin:0;letter-spacing:-.03em}.login-form .sub{margin-bottom:24px}
/* home */
.hero{display:grid;grid-template-columns:1.15fr .85fr;background:radial-gradient(circle at 10% 110%,#eeff681f,transparent 45%),var(--g);color:#fff;border-radius:32px;overflow:hidden;min-height:470px}
.hero-in{padding:56px;display:flex;flex-direction:column;justify-content:center}.hero h1{font-size:60px;line-height:.98;letter-spacing:-.06em;margin:22px 0 16px}.hero-in>p{color:#ffffffa8;max-width:520px;margin:0 0 26px}
.searchbar{display:flex;align-items:center;gap:6px;background:#fff;border-radius:99px;padding:7px 7px 7px 18px;color:var(--ink);box-shadow:0 18px 40px #0003}
.searchbar>input{flex:1;border:0;outline:0;font:500 16px "Be Vietnam Pro",system-ui;min-width:0;padding:8px 4px}.searchbar>.ic{color:#9a9d96}
.tool{display:grid;place-items:center;width:42px;height:42px;border:0;border-radius:50%;background:#f2f1ec;color:var(--g);cursor:pointer;transition:.15s}.tool:hover{background:var(--lime)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.chip{border:1px solid #ffffff2e;background:#ffffff10;color:#fff;border-radius:99px;padding:7px 14px;font:600 13px "Be Vietnam Pro";cursor:pointer}.chip:hover{background:var(--lime);color:var(--g)}
.hero-art{position:relative;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;padding:22px 22px 22px 0}.hero-art img{width:100%;height:100%;object-fit:cover;border-radius:24px}.hero-art img:first-child{grid-row:1/3}
.ways{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:22px}.way{background:#fff;border-radius:var(--r);padding:24px}.way h3{margin:14px 0 6px}.way p{margin:0;color:var(--mut);font-size:14px}
.ti{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--lime);color:var(--g)}.ti .ic{width:22px;height:22px}
/* search, products */
.filters{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;background:#fff;border-radius:var(--r);padding:16px 18px 2px;margin-bottom:22px}.filters .field{min-width:190px}.filters .btn{margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:34px 22px}
.card-p .thumb{position:relative;display:block;width:100%;aspect-ratio:4/4.4;border:0;padding:0;border-radius:24px;overflow:hidden;background:#ecebe6;cursor:pointer}
.card-p .thumb img{width:100%;height:100%;object-fit:cover;transition:.5s}.card-p:hover .thumb img{transform:scale(1.05)}
.hover-cta{position:absolute;left:12px;right:12px;bottom:12px;background:var(--g);color:#fff;border-radius:99px;padding:11px;font-weight:700;font-size:13.5px;opacity:0;transform:translateY(10px);transition:.2s}
.card-p:hover .hover-cta{opacity:1;transform:none}.chip-out{position:absolute;left:12px;top:12px;background:#fff;border-radius:99px;padding:4px 10px;font-size:11.5px;font-weight:700}
.card-p .meta{margin:14px 0 2px;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:#00000073;font-weight:600}
.card-p .name{border:0;background:none;padding:0;font:700 16px "Be Vietnam Pro";text-align:left;cursor:pointer;color:var(--ink)}.card-p .price{margin:6px 0 0;font-weight:800}
.pd{display:grid;grid-template-columns:1fr 1fr;gap:44px;align-items:start}.pd-img{background:#ecebe6;border-radius:32px;overflow:hidden;aspect-ratio:1;position:sticky;top:90px}.pd-img img{width:100%;height:100%;object-fit:cover}
.pd-info h1{font-size:40px;letter-spacing:-.05em;line-height:1.06;margin:10px 0 8px}.rating{display:flex;align-items:center;gap:8px;margin:0;color:var(--mut);font-size:14px}
.pd-price{font-size:30px;font-weight:800;margin:16px 0 8px;letter-spacing:-.03em}.desc{color:#4a4e47}.lbl{font-weight:700;margin:22px 0 10px}
.vpills{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}.vpill input{display:none}.vpill>span{display:block;border:1.5px solid var(--line);border-radius:16px;padding:11px 14px;cursor:pointer;background:#fff;transition:.15s}
.vpill>span em{display:block;font-style:normal;font-size:12.5px;color:var(--mut)}.vpill input:checked+span{border-color:var(--g);background:#f3f6ee;box-shadow:inset 0 0 0 1px var(--g)}.vpill.off span{opacity:.45;cursor:not-allowed}
.buy{display:flex;gap:12px;margin-top:22px}.qty{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:99px;background:#fff;overflow:hidden}
.qty button{width:42px;height:46px;border:0;background:none;font-size:20px;cursor:pointer}.qty input{width:44px;border:0;text-align:center;font:700 16px "Be Vietnam Pro";outline:0}
.trust{display:flex;gap:18px;flex-wrap:wrap;margin-top:22px;padding-top:18px;border-top:1px solid var(--line);color:var(--mut);font-size:13px}.trust span{display:flex;align-items:center;gap:6px}
.block{margin-top:48px}.block h2{font-size:26px;letter-spacing:-.03em;margin:6px 0 16px}
.reviews{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}.review{background:#fff;border-radius:18px;padding:18px}.review p{margin:8px 0}.review span{font-size:12px;color:var(--mut)}
.stars{display:inline-flex;gap:2px}.stars svg{width:16px;height:16px;fill:#dedcd4}.stars svg.on{fill:#d9a82f}
.tbl{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:700;padding:13px 16px;border-bottom:1px solid var(--line);background:#fbfaf7}
td{padding:13px 16px;border-bottom:1px solid #f0efe9;vertical-align:middle}tr:last-child td{border-bottom:0}tbody tr:hover{background:#fbfaf6}tr.sel{background:#f3f6ee}.r{text-align:right}.w{width:1%;white-space:nowrap}
.sub2{display:block;font-style:normal;font-size:12.5px;color:var(--mut)}.panel>.tbl table{margin:0}.block .tbl{background:#fff;border-radius:var(--r)}
/* cart, checkout */
.two{display:grid;grid-template-columns:1fr 380px;gap:22px;align-items:start}.stack{display:flex;flex-direction:column;gap:16px}
.lines{padding:8px 22px}.line{display:flex;align-items:center;gap:14px;padding:16px 0;border-bottom:1px solid #f0efe9}.line:last-child{border:0}
.lthumb{display:grid;place-items:center;width:58px;height:58px;border-radius:16px;background:#ecebe6;color:var(--g)}.lmain{flex:1}.lmain strong{display:block}.lq{color:var(--mut);font-weight:600}
.lp{text-align:right;font-weight:800;min-width:130px}.lp em{display:block;font-style:normal;font-weight:500;font-size:12px;color:var(--mut)}
.sum{position:sticky;top:90px}.sum .row{display:flex;justify-content:space-between;padding:9px 0;font-size:14.5px}.sum .row.total{border-top:1px solid var(--line);margin-top:6px;padding-top:15px;font-size:17px}.sum .row.total strong{font-size:22px}.minus{color:#067647}
.opt{display:flex;align-items:flex-start;gap:12px;border:1.5px solid var(--line);border-radius:16px;padding:13px 15px;margin-bottom:10px;cursor:pointer;transition:.15s}
.opt:has(input:checked){border-color:var(--g);background:#f6f8f1}.opt input{margin-top:4px;accent-color:var(--g)}.opt strong{display:block}.opt em{display:block;font-style:normal;color:var(--mut);font-size:13.5px}.opt i{margin-top:6px}
.oi{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#f2f1ec;color:var(--g)}.inline{display:flex;gap:10px;align-items:flex-start}.inline .field{margin:0}.grow{flex:1}
.result{padding:40px}.result h1{font-size:30px;letter-spacing:-.03em;margin:16px 0 6px}.big-ic{display:inline-grid;place-items:center;width:76px;height:76px;border-radius:50%}.big-ic .ic{width:36px;height:36px}
.big-ic.good{background:#e8f8ee;color:#067647}.big-ic.bad{background:#fff0ef;color:#b42318}.kv{display:grid;grid-template-columns:auto 1fr;gap:10px 18px;text-align:left;background:#fbfaf7;border-radius:16px;padding:16px 18px;margin:22px 0 6px}.kv span{color:var(--mut)}
/* office */
.office main{padding-top:28px}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:18px}
.tile{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;border:0;background:#fff;border-radius:26px;padding:26px;cursor:pointer;font-family:inherit;transition:.2s;box-shadow:0 1px 2px #0000000a}
.tile:hover{transform:translateY(-3px);box-shadow:0 18px 40px #26382b1c}.tile strong{font-size:20px;margin-top:10px;color:var(--ink)}.tile>span:not(.ti):not(.go){color:var(--mut);font-size:14px}.go{display:flex;align-items:center;gap:4px;margin-top:8px;font-weight:700;color:var(--g)}
.searchrow{margin-bottom:16px}.cards3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:18px}.cards3 p{margin:3px 0}.totalline{font-weight:800;font-size:17px;margin-top:8px!important}
.tracking{display:flex;align-items:center;gap:12px;margin-bottom:16px;background:var(--g);color:#fff}.tracking strong{font-size:22px;letter-spacing:.06em;color:var(--lime);margin-left:auto}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;max-width:760px}.span2{grid-column:1/-1}
/* image, voice */
.drop{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:240px;border:2px dashed #cfd2c8;border-radius:20px;background:#fbfaf7;cursor:pointer;text-align:center;overflow:hidden;color:var(--mut)}
.drop .ic{width:34px;height:34px;color:var(--g)}.drop strong{color:var(--ink)}.drop input{position:absolute;inset:0;opacity:0;cursor:pointer}.drop img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fbfaf7}
.drop.over{border-color:var(--g);background:#f3f6ee}.voice{padding:36px}.micbig{width:110px;height:110px;border-radius:50%;border:0;background:var(--g);color:var(--lime);cursor:pointer;display:grid;place-items:center;margin:0 auto;box-shadow:0 0 0 0 #26382b55}
.micbig .ic{width:40px;height:40px}.micbig.on{animation:pulse 1.4s infinite}@keyframes pulse{0%{box-shadow:0 0 0 0 #26382b55}70%{box-shadow:0 0 0 26px #26382b00}100%{box-shadow:0 0 0 0 #26382b00}}.status{font-weight:600;margin:18px 0}
@media(max-width:980px){.hero,.login,.pd,.two{grid-template-columns:1fr}.hero-art{display:none}.hero-in,.login-art,.login-form{padding:32px}.hero h1{font-size:42px}.ways,.cards3{grid-template-columns:1fr}.pd-img,.sum{position:static}.who span:not(.av){display:none}}
@media(max-width:640px){.wrap,main{padding-left:16px;padding-right:16px}.nav span{display:none}.grid{grid-template-columns:1fr 1fr;gap:22px 12px}.grid2{grid-template-columns:1fr}.phead h1{font-size:28px}}
`;

const SCRIPT = `
document.querySelectorAll('.acc').forEach(b=>b.onclick=()=>{document.querySelector('[name=inUsername]').value=b.dataset.u;document.querySelector('[name=inPassword]').value=b.dataset.p;});
document.querySelectorAll('.chip[data-kw]').forEach(b=>b.onclick=()=>{const f=b.closest('form');f.inKeyword.value=b.dataset.kw;f.querySelector('[value=subSearch]').click();});
document.querySelectorAll('.qty button').forEach(b=>b.onclick=()=>{const i=b.parentNode.querySelector('input');i.value=Math.max(1,(+i.value||1)+(+b.dataset.q));});
document.querySelectorAll('.vpill input').forEach(r=>r.onchange=()=>{const p=document.getElementById('price');if(p)p.textContent=r.dataset.price;});
const file=document.getElementById('file'),prev=document.getElementById('preview'),drop=document.getElementById('drop');
if(file){file.onchange=()=>{const f=file.files[0];if(f){prev.src=URL.createObjectURL(f);prev.hidden=false;}};
 ['dragover','dragenter'].forEach(e=>drop.addEventListener(e,ev=>{ev.preventDefault();drop.classList.add('over');}));
 ['dragleave','drop'].forEach(e=>drop.addEventListener(e,()=>drop.classList.remove('over')));
 drop.addEventListener('drop',ev=>{ev.preventDefault();file.files=ev.dataTransfer.files;file.onchange();});}
const mic=document.getElementById('mic');
if(mic){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,st=document.getElementById('status'),said=document.getElementById('said');
 if(!SR){st.textContent='Trình duyệt không hỗ trợ nhận dạng giọng nói — hãy gõ câu cần tìm vào ô bên dưới.';}
 else{const rec=new SR();rec.lang='vi-VN';rec.interimResults=true;let final='';
  rec.onresult=e=>{let t='';for(const r of e.results){t+=r[0].transcript;}said.value=t;if(e.results[e.results.length-1].isFinal)final=t;};
  rec.onstart=()=>{mic.classList.add('on');st.textContent='Đang nghe... Hãy nói tên sản phẩm bạn cần.';};
  rec.onerror=e=>{st.textContent=e.error==='not-allowed'?'Bạn chưa cho phép dùng micro.':'Không nghe rõ, bấm micro để thử lại.';};
  rec.onend=()=>{mic.classList.remove('on');if(final){st.textContent='Đang tìm "'+final+'"...';said.form.querySelector('[value=subStop]').click();}};
  mic.onclick=()=>{final='';try{rec.start();}catch(e){}};setTimeout(()=>mic.click(),300);}}
`;
