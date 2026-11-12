// Place Order: CartView, CheckoutView, AddAddressView, PaymentResultView.
import type { ReactNode } from "react";
import {
  Badge as MuiBadge, Box, Card, Divider, FormControlLabel, Radio, RadioGroup, Stack, Step, StepLabel, Stepper, Typography,
} from "@mui/material";
import { money, useNova, useView, variantName, type E } from "../nova";
import { Badge, Btn, Empty, Facts, Field, FormError, Modal, Note, Sign, T, Thumb } from "../kit";
import { Icon, type IconName } from "../icons";
import { ShopShell } from "../shell";
import { C, ease, enter, mono, zoomIn } from "../theme";

function Steps({ at }: { at: 1 | 2 | 3 }) {
  return (
    <Stepper activeStep={at - 1} sx={{ mb: 3.5, maxWidth: 520, "& .MuiStepLabel-label": { fontWeight: 500 } }}>
      {["Giỏ hàng", "Thanh toán", "Hoàn tất"].map((s, i) => (
        <Step key={s} completed={i < at - 1 || at === 3}><StepLabel>{s}</StepLabel></Step>
      ))}
    </Stepper>
  );
}

/** A cart line: photo and name of the product (design note D1), variant, quantity, amount. */
function Line({ item, last }: { item: E; last?: boolean }) {
  const v = item.variant ?? {};
  const price = item.unitPrice ?? v.price ?? 0;
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "center", py: 2, borderBottom: last ? 0 : `1px solid ${C.line}` }}>
      <Thumb p={v.product} size={80} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography noWrap sx={{ fontWeight: 700 }}>{v.product?.name ?? v.sku}</Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {variantName(v)} · <Typography component="span" sx={{ fontFamily: mono, fontSize: 12 }}>{v.sku}</Typography>
        </Typography>
      </Box>
      <Typography sx={{ color: "text.secondary" }}>× {item.quantity}</Typography>
      <Box sx={{ minWidth: 120, textAlign: "right" }}>
        <Typography sx={{ fontWeight: 700, fontSize: 16 }}>{money(price * item.quantity)}</Typography>
        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{money(price)} mỗi sản phẩm</Typography>
      </Box>
    </Stack>
  );
}

function Row({ k, children, big }: { k: ReactNode; children: ReactNode; big?: boolean }) {
  return (
    <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", mt: big ? 0 : 1 }}>
      <Typography sx={{ color: big ? "text.primary" : "text.secondary", fontWeight: big ? 700 : 400 }}>{k}</Typography>
      {children}
    </Stack>
  );
}

export function CartView() {
  const v = useView();
  const items = v.rows("outItemList");
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return (
    <ShopShell crumb={["Trang chủ", "Giỏ hàng"]}>
      <Steps at={1} />
      <Typography variant="h3" component="h1" sx={{ mb: 2.5 }}>
        Giỏ hàng của bạn {count > 0 && <Typography component="span" sx={{ fontSize: 18, fontWeight: 600, color: "text.secondary" }}>· {count} sản phẩm</Typography>}
      </Typography>
      {items.length === 0 ? (
        <Empty icon="bag">
          <Typography sx={{ fontWeight: 700, color: "text.primary" }}>Giỏ hàng đang trống</Typography>
          <Typography variant="body2">Tìm sản phẩm bạn thích rồi thêm vào giỏ.</Typography>
        </Empty>
      ) : (
        <Box sx={{ display: "grid", gap: 3, alignItems: "start", gridTemplateColumns: { lg: "1fr 380px" } }}>
          <Card data-attr="outItemList" sx={{ px: 3, py: 1, borderRadius: 2 }}>
            <T n="outItemList" />
            {items.map((it, i) => <Line key={it.id} item={it} last={i === items.length - 1} />)}
          </Card>
          <Card sx={{ p: 3, borderRadius: 2, position: { lg: "sticky" }, top: { lg: 96 } }}>
            <Typography variant="h6">Tóm tắt đơn hàng</Typography>
            <Box sx={{ mt: 1 }}>
              <Row k="Tạm tính"><Typography data-attr="outSubtotal" sx={{ fontWeight: 700 }}>{v.text("outSubtotal")}<T n="outSubtotal" /></Typography></Row>
              <Row k="Phí giao hàng"><Typography>Miễn phí</Typography></Row>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Row k="Tổng" big><Typography sx={{ fontSize: 24, fontWeight: 700 }}>{v.text("outSubtotal")}</Typography></Row>
            <Btn attr="subCheckout" icon="arrowRight" fullWidth size="large" sx={{ mt: 2.5 }} onClick={() => v.act("subCheckout")}>Tiến hành thanh toán</Btn>
            <Stack direction="row" spacing={0.75} sx={{ mt: 1.5, alignItems: "center", color: "text.secondary" }}><Icon name="shield" size={16} /><Typography sx={{ fontSize: 13 }}>Trả tiền khi nhận hàng hoặc thanh toán qua VNPay.</Typography></Stack>
          </Card>
        </Box>
      )}
    </ShopShell>
  );
}

const METHODS = [
  { value: "cod", icon: "cash" as IconName, title: "Thanh toán khi nhận hàng (COD)", desc: "Trả tiền mặt cho nhân viên giao hàng." },
  { value: "vnpay", icon: "card" as IconName, title: "VNPay", desc: "Thẻ ATM, Visa, Mastercard, QR ngân hàng." },
];

const option = (on: boolean) => ({
  m: 0, p: 2, width: "100%", alignItems: "flex-start", borderRadius: 2, border: "1px solid", borderColor: on ? C.cobalt : C.line,
  bgcolor: on ? C.tint : C.white, boxShadow: on ? `inset 0 0 0 1px ${C.cobalt}` : "none", transition: `all .2s ${ease}`,
  "&:hover": { borderColor: on ? C.cobalt : C.edge },
  "& .MuiRadio-root.Mui-checked": { color: C.cobalt },
  "& .MuiRadio-root": { p: 0, mr: 1.5, mt: 0.25 },
  "& .MuiFormControlLabel-label": { flex: 1 },
});

function Section({ title, icon, attr, children }: { title: string; icon: IconName; attr?: string; children: ReactNode }) {
  return (
    <Card sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1.25 }}><Icon name={icon} size={20} sx={{ color: C.ink }} />{title}{attr && <T n={attr} />}</Typography>
      {children}
    </Card>
  );
}

export function CheckoutView() {
  const v = useView();
  const addresses = v.rows("outsubAddressList");
  const items = v.rows("outItemList");
  const sel = v.val("outsubAddressList__sel") === "" ? v.selected("outsubAddressList") : Number(v.val("outsubAddressList__sel"));
  const method = v.val("inPaymentMethod");
  const subtotal = items.reduce((s, it) => s + (it.variant?.price ?? 0) * it.quantity, 0);
  const discounted = !/^0\D*$/.test(v.text("outDiscount").trim());
  return (
    <ShopShell crumb={["Giỏ hàng", "Thanh toán"]} search={false}>
      <Steps at={2} />
      <Box sx={{ display: "grid", gap: 3, alignItems: "start", gridTemplateColumns: { lg: "1fr 400px" } }}>
        <Stack spacing={2}>
          <Section title="Địa chỉ giao hàng" icon="pin" attr="outsubAddressList">
            <RadioGroup data-attr="outsubAddressList" value={String(sel)} onChange={(e) => v.set("outsubAddressList__sel", e.target.value)} sx={{ gap: 1.25 }}>
              {addresses.length === 0 && <Typography sx={{ color: "text.secondary" }}>Bạn chưa có địa chỉ nào. Thêm một địa chỉ để Nova giao hàng cho bạn.</Typography>}
              {addresses.map((a, i) => (
                <FormControlLabel
                  key={a.id} value={String(i)} control={<Radio />} sx={option(sel === i)}
                  label={
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{a.recipientName} · {a.phone}</Typography>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>{a.address} {a.isDefault && <Badge tone="plain" sx={{ ml: 0.5 }}>Mặc định</Badge>}</Typography>
                    </Box>
                  }
                />
              ))}
            </RadioGroup>
            <Btn attr="subAddAddress" tone="ghost" size="small" sx={{ mt: 1.5 }} onClick={() => v.act("subAddAddress")} icon="plus">Thêm địa chỉ mới</Btn>
          </Section>
          <Section title="Phương thức thanh toán" icon="card" attr="inPaymentMethod">
            <RadioGroup data-attr="inPaymentMethod" value={method} onChange={(e) => v.set("inPaymentMethod", e.target.value)}
              sx={{ display: "grid", gap: 1.25, gridTemplateColumns: { sm: "1fr 1fr" } }}>
              {METHODS.map((m) => (
                <FormControlLabel
                  key={m.value} value={m.value} control={<Radio />} sx={option(method === m.value)}
                  label={
                    <Stack direction="row" spacing={1.5}>
                      <Sign icon={m.icon} size={40} tone="soft" />
                      <Box><Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>{m.title}</Typography><Typography sx={{ fontSize: 14, color: "text.secondary" }}>{m.desc}</Typography></Box>
                    </Stack>
                  }
                />
              ))}
            </RadioGroup>
          </Section>
          <Section title="Mã giảm giá" icon="ticket">
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start" }}>
              <Field attr="inVoucherCode" label="Mã giảm giá" placeholder="Nhập mã giảm giá của bạn" />
              <Btn attr="subApplyVoucher" tone="dark" sx={{ minHeight: 56 }} onClick={() => v.act("subApplyVoucher")}>Áp dụng</Btn>
            </Stack>
            <Typography sx={{ mt: 1, fontSize: 13, color: "text.secondary" }}>Mã NOVA500K giảm 500.000₫ cho đơn từ 10.000.000₫.</Typography>
          </Section>
        </Stack>

        <Card sx={{ p: 3, borderRadius: 2, position: { lg: "sticky" }, top: { lg: 96 } }}>
          <Typography variant="h6">Sản phẩm bạn mua<T n="outItemList" /></Typography>
          <Stack data-attr="outItemList" spacing={1.5} sx={{ mt: 1.5, maxHeight: 300, overflowY: "auto", pr: 0.5, pt: 1 }}>
            {items.map((it) => (
              <Stack key={it.id} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <MuiBadge badgeContent={it.quantity} color="primary" sx={{ "& .MuiBadge-badge": { color: C.white, fontWeight: 700 } }}>
                  <Thumb p={it.variant?.product} size={56} />
                </MuiBadge>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{it.variant?.product?.name}</Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>{variantName(it.variant)}</Typography>
                </Box>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{money(it.variant?.price * it.quantity)}</Typography>
              </Stack>
            ))}
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Row k="Tạm tính"><Typography sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{money(subtotal)}</Typography></Row>
          <Row k="Giảm giá"><Typography data-attr="outDiscount" sx={{ fontWeight: 700, color: discounted ? C.ok : "text.secondary", fontVariantNumeric: "tabular-nums" }}>{discounted ? "− " : ""}{v.text("outDiscount")}<T n="outDiscount" /></Typography></Row>
          <Row k="Phí giao hàng"><Typography>Miễn phí</Typography></Row>
          <Divider sx={{ my: 2 }} />
          <Row k="Tổng thanh toán" big>
            <Typography key={v.text("outTotal")} data-attr="outTotal" sx={{ fontSize: 24, fontWeight: 700, ...enter(0, zoomIn, 450) }}>
              {v.text("outTotal")}<T n="outTotal" />
            </Typography>
          </Row>
          <Stack spacing={1} sx={{ mt: 1.5 }}><Note text={v.text("outMessage")} /><FormError /></Stack>
          <Btn attr="subPay" icon={method === "vnpay" ? "card" : "check"} fullWidth size="large" sx={{ mt: 2 }} disabled={addresses.length === 0}
            onClick={() => v.act("subPay")}>{method === "vnpay" ? "Thanh toán qua VNPay" : "Đặt hàng"}</Btn>
          {addresses.length === 0 && <Typography sx={{ mt: 1, fontSize: 13, color: C.err }}>Thêm địa chỉ giao hàng để đặt hàng.</Typography>}
          <Typography sx={{ mt: 1.5, fontSize: 13, color: "text.secondary" }}>
            {method === "vnpay" ? "Bạn sẽ thanh toán trên trang VNPay, xong sẽ quay lại Nova." : "Bạn trả tiền mặt cho nhân viên giao hàng."}
          </Typography>
        </Card>
      </Box>
    </ShopShell>
  );
}

export function AddAddressView() {
  const v = useView();
  return (
    <ShopShell crumb={["Giỏ hàng", "Thanh toán", "Thêm địa chỉ"]} search={false}>
      <Box sx={{ opacity: 0.4, filter: "blur(2px)", pointerEvents: "none" }}>
        <Steps at={2} />
        <Card sx={{ height: 480, border: 0 }} />
      </Box>
      <Modal onClose={() => v.nav("back")}>
        <Typography variant="h5" component="h2" sx={{ mb: 3, fontSize: 24 }}>Thêm địa chỉ mới</Typography>
        <Stack spacing={2.5}>
          <Field attr="inRecipientName" label="Tên người nhận" placeholder="Nguyễn Văn A" autoFocus required />
          <Field attr="inPhone" label="Số điện thoại" placeholder="0912345678" required />
          <Field attr="inAddress" label="Địa chỉ" placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố" required />
          <FormError />
          <Btn attr="subSave" icon="check" fullWidth size="large" onClick={() => v.act("subSave")}>Lưu địa chỉ</Btn>
        </Stack>
      </Modal>
    </ShopShell>
  );
}

export function PaymentResultView() {
  const v = useView();
  const { nav } = useNova();
  const failed = /không thành công/.test(v.text("outPaymentStatus"));
  return (
    <ShopShell search={false} bare>
      <Stack sx={{ alignItems: "center" }}><Steps at={failed ? 2 : 3} /></Stack>
      <Card sx={{ mx: "auto", maxWidth: 560, p: { xs: 3.5, sm: 4.5 }, borderRadius: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, textAlign: "center", ...enter(0, zoomIn, 560) }}>
        <Sign icon={failed ? "x" : "check"} size={96} tone={failed ? "err" : "ok"} sx={{ borderRadius: "50%", ...enter(2, zoomIn, 600) }} />
        <Typography variant="h4" component="h1">{failed ? "Thanh toán chưa thành công" : "Cảm ơn bạn đã mua hàng"}</Typography>
        <Typography sx={{ color: "text.secondary" }} data-attr="outMessage">{v.text("outMessage")}<T n="outMessage" /></Typography>
        <Card data-attr="outOrderCode" sx={{ width: "100%", p: 2.5, border: 0, borderRadius: 2, bgcolor: C.ink, color: C.white, textAlign: "left", ...enter(3, zoomIn, 500) }}>
          <Typography sx={{ fontSize: 13, color: C.onDarkMuted }}>Mã đơn hàng<T n="outOrderCode" /></Typography>
          <Typography sx={{ fontFamily: mono, fontSize: 28, fontWeight: 700, letterSpacing: "0.06em", color: C.cobaltPale }}>{v.text("outOrderCode")}</Typography>
        </Card>
        <Facts sx={{ width: "100%" }} rows={[
          ["Thanh toán", <Box key="p" data-attr="outPaymentStatus">{v.text("outPaymentStatus")}<T n="outPaymentStatus" /></Box>],
        ]} />
        {!failed && (
          <Stepper activeStep={0} alternativeLabel sx={{ width: "100%", my: 1, "& .MuiStepLabel-label": { fontSize: 13 } }}>
            {["Nova xác nhận đơn", "Kho đóng gói", "GHN giao hàng"].map((s) => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
          </Stepper>
        )}
        {failed && <Btn attr="subRetryPayment" icon="card" fullWidth size="large" onClick={() => v.act("subRetryPayment")}>Thanh toán lại</Btn>}
        <Btn tone="outline" fullWidth onClick={() => nav("home")}>Tiếp tục mua sắm</Btn>
      </Card>
    </ShopShell>
  );
}

