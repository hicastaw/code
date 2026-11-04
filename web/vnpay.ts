// Pages the server draws itself: the VNPay simulator (it plays VNPay when no merchant account is set)
// and the photo placeholder of products without a photo.
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n: number) => n.toLocaleString("vi-VN") + "₫";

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

/** Photo placeholder for products without a photo: a soft gradient, a device outline and the product name. */
export function placeholder(path: string): string {
  let h = 0;
  for (const c of path) h = (h * 31 + c.charCodeAt(0)) % 360;
  const slug = (path.split("/").pop() ?? "").replace(/\.[a-z]+$/, "");
  const name = slug.split("-").filter(Boolean).map((w) => (/^(iphone|airpods|macbook)$/.test(w) ? w.replace(/^(i|air|mac)/, (m) => m) : w))
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ").replace(/^Iphone/, "iPhone").replace(/^Airpods/, "AirPods").replace(/^Macbook/, "MacBook");
  const ink = "#26382B", lime = "#EEFF68";
  let shape: string;
  if (/macbook|laptop/.test(slug)) {
    shape = `<rect x="110" y="118" width="180" height="118" rx="10" fill="${ink}"/><rect x="120" y="128" width="160" height="98" rx="4" fill="${lime}"/><path d="M88 246h224l-16 16H104z" fill="${ink}"/>`;
  } else if (/airpods|tai-nghe|buds|headphone/.test(slug)) {
    shape = `<path d="M128 214v-34a72 72 0 0 1 144 0v34" stroke="${ink}" stroke-width="16" fill="none" stroke-linecap="round"/>`
      + `<rect x="106" y="196" width="48" height="76" rx="20" fill="${ink}"/><rect x="246" y="196" width="48" height="76" rx="20" fill="${ink}"/>`
      + `<rect x="116" y="208" width="28" height="52" rx="12" fill="${lime}"/><rect x="256" y="208" width="28" height="52" rx="12" fill="${lime}"/>`;
  } else {
    shape = `<rect x="152" y="96" width="96" height="182" rx="20" fill="${ink}"/><rect x="161" y="110" width="78" height="154" rx="11" fill="${lime}"/><rect x="186" y="102" width="28" height="5" rx="2.5" fill="${lime}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="hsl(${h},26%,91%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},28%,81%)"/></linearGradient></defs>
<rect width="400" height="400" fill="url(#g)"/><circle cx="200" cy="186" r="122" fill="#fff" opacity=".38"/>${shape}
<text x="200" y="350" text-anchor="middle" font-family="Be Vietnam Pro, Segoe UI, Arial, sans-serif" font-size="24" font-weight="700" fill="${ink}" opacity=".78">${esc(name)}</text></svg>`;
}
