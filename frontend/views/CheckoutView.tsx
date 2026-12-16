import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddLocation from "@mui/icons-material/AddLocationAltOutlined";
import { ApiClient, ApiError } from "../api/ApiClient";
import type { Checkout as CheckoutData, PaymentMethod } from "../api/types";
import { Container, EmptyState, ErrorState, KV, PageTitle, TableSkeleton } from "../lib/kit";
import { ProductStage } from "../lib/Product";
import { errMsg, useCart, useToast } from "../lib/state";
import { vnd } from "../lib/format";
import { tokens } from "../lib/theme";
import AddAddressView from "./AddAddressView";

// CheckoutView: outsubAddressList, subAddAddress, inVoucherCode, subApplyVoucher, outDiscount, outTotal, inPaymentMethod, subPay, outMessage
export default function Checkout() {
  const navigate = useNavigate();
  const toast = useToast();
  const { refresh } = useCart();
  const [data, setData] = useState<CheckoutData | null>(null);
  const [loadErr, setLoadErr] = useState<unknown>(null);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [voucherErr, setVoucherErr] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "info"; text: string } | null>(null);

  const load = () => {
    setLoadErr(null);
    ApiClient.getCheckout().then((d) => { setData(d); setAddressId(d.defaultAddressId ?? d.addresses[0]?.id ?? null); }).catch(setLoadErr);
  };
  useEffect(load, []);

  if (loadErr instanceof ApiError && loadErr.code === "CART_EMPTY") {
    return <Container sx={{ py: 5 }}><EmptyState title="Giỏ hàng đang trống" text="Hãy thêm sản phẩm vào giỏ trước khi thanh toán." action={<Button component={RouterLink} to="/" variant="contained">Tiếp tục mua sắm</Button>} /></Container>;
  }
  if (loadErr) return <Container sx={{ py: 4 }}><ErrorState error={loadErr} onRetry={load} /></Container>;
  if (!data) return <Container sx={{ py: 4 }}><PageTitle>Thanh toán</PageTitle><TableSkeleton rows={4} cols={3} /></Container>;

  const subtotal = data.cart.subtotal;
  const discount = applied?.discount ?? 0;
  const total = Math.max(0, subtotal - discount);

  const apply = async () => {
    if (!code.trim()) { setVoucherErr("Nhập mã giảm giá."); return; }
    setApplying(true); setVoucherErr(null);
    try { const r = await ApiClient.applyVoucher(code.trim(), subtotal); setApplied({ code: r.voucher.code, discount: r.discount }); setCode(r.voucher.code); toast.show(`Đã áp dụng mã ${r.voucher.code}`); }
    catch (x) { setApplied(null); setVoucherErr(errMsg(x)); } finally { setApplying(false); }
  };
  const pay = async () => {
    setMessage(null);
    if (!addressId) { setMessage({ type: "error", text: "Vui lòng chọn hoặc thêm địa chỉ giao hàng." }); return; }
    setPlacing(true);
    try {
      const r = await ApiClient.placeOrder(addressId, method, applied?.code);
      await refresh();
      if (r.paymentUrl) { window.location.assign(r.paymentUrl); return; }
      navigate(`/payment-result?orderId=${r.order.id}&status=success`, { replace: true });
    } catch (x) { setMessage({ type: "error", text: errMsg(x) }); setPlacing(false); }
  };

  const section = (n: string, children: React.ReactNode) => (
    <Box component="section" sx={{ borderTop: `1px solid ${tokens.hairline}`, pt: { xs: 2.5, md: 3 }, pb: { xs: 0.5, md: 1 } }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>{n}</Typography>
      {children}
    </Box>
  );

  return (
    <Container sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle>Thanh toán</PageTitle>
      <Box sx={{ display: "grid", gap: { xs: 2.5, lg: 5 }, gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "minmax(0,1fr) 400px" }, alignItems: "start" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {section("Địa chỉ giao hàng", (
            <>
              {data.addresses.length === 0 ? (
                <Typography color="text.secondary" sx={{ mb: 1.5 }}>Bạn chưa có địa chỉ nào. Thêm địa chỉ để nhận hàng.</Typography>
              ) : (
                <RadioGroup data-attr="outsubAddressList" value={addressId ?? ""} onChange={(e) => setAddressId(Number(e.target.value))} aria-label="Chọn địa chỉ giao hàng" sx={{ gap: 0 }}>
                  {data.addresses.map((a) => (
                    <FormControlLabel key={a.id} value={a.id} control={<Radio />} sx={{ m: 0, alignItems: "flex-start", px: 0, py: 1, borderBottom: `1px solid ${tokens.hairline}`, "&:last-of-type": { borderBottom: 0 } }}
                      label={<Box sx={{ pt: 0.75 }}><Typography sx={{ fontWeight: 700 }}>{a.recipientName} <Box component="span" className="num" sx={{ fontWeight: 400, color: tokens.muted }}>· {a.phone}</Box>{a.isDefault && <Box component="span" sx={{ ml: 1, fontSize: 11, fontWeight: 700, background: tokens.stone, px: 1, py: 0.25, borderRadius: "24px", whiteSpace: "nowrap", display: "inline-block" }}>Mặc định</Box>}</Typography><Typography variant="body2" color="text.secondary">{a.address}</Typography></Box>} />
                  ))}
                </RadioGroup>
              )}
              <Button data-attr="subAddAddress" variant="outlined" color="primary" startIcon={<AddLocation />} onClick={() => setDialog(true)} sx={{ mt: 1.5 }}>Thêm địa chỉ mới</Button>
            </>
          ))}
          {section("Phương thức thanh toán", (
            <RadioGroup data-attr="inPaymentMethod" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} aria-label="Phương thức thanh toán" sx={{ gap: 0 }}>
              {data.paymentMethods.map((m) => (
                <FormControlLabel key={m} value={m} control={<Radio />} sx={{ m: 0, px: 0, py: 1, borderBottom: `1px solid ${tokens.hairline}`, "&:last-of-type": { borderBottom: 0 } }}
                  label={<Box><Typography sx={{ fontWeight: 700 }}>{m === "cod" ? "Thanh toán khi nhận hàng (COD)" : "VNPay"}</Typography><Typography variant="body2" color="text.secondary">{m === "cod" ? "Trả tiền mặt cho nhân viên giao hàng." : "Chuyển sang cổng VNPay để thanh toán, đơn được xác nhận sau khi thanh toán thành công."}</Typography></Box>} />
              ))}
            </RadioGroup>
          ))}
          {section("Mã giảm giá", (
            <>
              <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                <TextField value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setVoucherErr(null); }} placeholder="Nhập mã" error={!!voucherErr} helperText={voucherErr ?? " "} fullWidth
                  slotProps={{ htmlInput: { "data-attr": "inVoucherCode", "aria-label": "Mã giảm giá" } }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void apply(); } }} />
                <Button data-attr="subApplyVoucher" variant="outlined" color="primary" onClick={() => void apply()} disabled={applying} sx={{ mt: "1px", flex: "none" }}>{applying ? "Đang kiểm tra…" : "Áp dụng"}</Button>
              </Box>
              {applied && <Alert severity="success" sx={{ mt: 0.5 }} action={<Button color="inherit" size="small" onClick={() => { setApplied(null); setCode(""); }}>Bỏ mã</Button>}>Mã {applied.code}: giảm {vnd(applied.discount)}</Alert>}
            </>
          ))}
        </Box>

        <Box component="aside" aria-label="Tóm tắt đơn hàng" sx={{ border: `1.5px solid ${tokens.ink}`, borderRadius: "6px", p: 3, position: { lg: "sticky" }, top: { lg: 140 } }}>
          <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>Đơn hàng ({data.cart.itemCount} món)</Typography>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.5, maxHeight: 280, overflowY: "auto" }}>
            {data.cart.items.map((it) => (
              <Box component="li" key={it.id} sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                <ProductStage product={it.product} scale={0.24} sx={{ width: 52, height: 60, flex: "none", p: 0.5 }} />
                <Typography variant="body2" sx={{ flex: 1, minWidth: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", fontWeight: 600 }}>{it.product.name} <Box component="span" className="num" sx={{ color: tokens.muted, fontWeight: 400 }}>× {it.quantity}</Box></Typography>
                <Typography variant="body2" className="num" sx={{ fontWeight: 700 }}>{vnd(it.subtotal)}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={{ borderTop: `1px solid ${tokens.hairline}`, mt: 2, pt: 1.5 }}>
            <KV k="Tạm tính" v={vnd(subtotal)} />
            <KV k="Giảm giá" v={<span data-attr="outDiscount">{discount ? `-${vnd(discount)}` : vnd(0)}</span>} />
            <KV k="Tổng cộng" v={<span data-attr="outTotal">{vnd(total)}</span>} strong />
          </Box>
          <Box data-attr="outMessage" aria-live="polite" sx={{ mt: message ? 1.5 : 0 }}>{message && <Alert severity={message.type}>{message.text}</Alert>}</Box>
          <Button data-attr="subPay" fullWidth variant="contained" color="primary" size="large" sx={{ mt: 2 }} onClick={() => void pay()} disabled={placing}>
            {placing ? "Đang đặt hàng…" : method === "vnpay" ? "Đặt hàng và thanh toán VNPay" : "Đặt hàng"}
          </Button>
          <Button fullWidth component={RouterLink} to="/cart" color="primary" sx={{ mt: 1 }}>Quay lại giỏ hàng</Button>
        </Box>
      </Box>
      <AddAddressView open={dialog} onClose={() => setDialog(false)} onSaved={(a) => {
        setData((d) => d && { ...d, addresses: a.isDefault ? [...d.addresses.map((x) => ({ ...x, isDefault: false })), a] : [...d.addresses, a] });
        setAddressId(a.id); toast.show("Đã thêm địa chỉ giao hàng");
      }} />
    </Container>
  );
}
