// Place Order: CartView, CheckoutView, AddAddressView, PaymentResultView.
import type { ReactNode } from "react";
import {
  Badge as MuiBadge, Box, Card, Divider, FormControlLabel, Radio, RadioGroup, Stack, Step, StepLabel, Stepper, Typography,
} from "@mui/material";
import { money, useNova, useView, variantName, type E } from "../nova";
import { Badge, Btn, Empty, Facts, Field, Modal, Note, Sign, T, Thumb } from "../kit";
import { Icon, type IconName } from "../icons";
import { ShopShell } from "../shell";
import { C, ease, enter, mono, slideLeft, zoomIn } from "../theme";

export function Steps({ at }: { at: 1 | 2 | 3 }) {
  return (
    <Stepper activeStep={at - 1} sx={{ mb: 3.5, maxWidth: 520, "& .MuiStepLabel-label": { fontWeight: 650 } }}>
      {["Giỏ hàng", "Thanh toán", "Hoàn tất"].map((s, i) => (
        <Step key={s} completed={i < at - 1 || at === 3}><StepLabel>{s}</StepLabel></Step>
      ))}
    </Stepper>
  );
}

/** A cart or order line: photo and name of the product (design note D1), variant, quantity, amount. */
export function Line({ item, i = 0, last }: { item: E; i?: number; last?: boolean }) {
  const v = item.variant ?? {};
  const price = item.unitPrice ?? v.price ?? 0;
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "center", py: 2, borderBottom: last ? 0 : "1px solid #efeee8" }}>
      <Thumb p={v.product} size={80} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography noWrap sx={{ fontWeight: 700 }}>{v.product?.name ?? v.sku}</Typography>
        <Typography variant="body2" color="text.secondary">
          {variantName(v)} · <Typography component="span" sx={{ fontFamily: mono, fontSize: 12 }}>{v.sku}</Typography>
        </Typography>
      </Box>
      <Typography color="text.secondary">× {item.quantity}</Typography>
      <Box sx={{ minWidth: 120, textAlign: "right" }}>
        <Typography sx={{ fontWeight: 800, fontSize: 17 }}>{money(price * item.quantity)}</Typography>
        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{money(price)} / sp</Typography>
      </Box>
    </Stack>
  );
}

function Row({ k, children, big }: { k: ReactNode; children: ReactNode; big?: boolean }) {
  return (
    <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between", mt: big ? 0 : 1 }}>
      <Typography sx={{ color: big ? "text.primary" : "text.secondary", fontWeight: big ? 650 : 400 }}>{k}</Typography>
      {children}
    </Stack>
  );
}

// ------------------------------------------------------------------ CartView
export function CartView() {
  const v = useView();
  const items = v.rows("outItemList");
  const count = items.reduce((s, i) => s + i.quantity, 0);
  return (
    <ShopShell crumb={["Trang chủ", "Giỏ hàng"]}>
      <Steps at={1} />
      <Typography variant="h3" component="h1" sx={{ mb: 2.5, fontSize: 34 }}>
        Giỏ hàng của bạn {count > 0 && <Typography component="span" sx={{ fontSize: 18, fontWeight: 600, color: "text.secondary" }}>· {count} sản phẩm</Typography>}
      </Typography>
      {items.length === 0 ? (
        <Empty icon="bag">
          <Typography sx={{ fontWeight: 700, color: "text.primary" }}>Giỏ hàng đang trống</Typography>
          <Typography variant="body2">Tìm sản phẩm bạn thích rồi thêm vào giỏ.</Typography>
        </Empty>
      ) : (
        <Box sx={{ display: "grid", gap: 3, alignItems: "start", gridTemplateColumns: { lg: "1fr 380px" } }}>
          <Card data-attr="outItemList" sx={{ px: 3, py: 1, borderRadius: 6.5 }}>
            <T n="outItemList" />
            {items.map((it, i) => <Line key={it.id} item={it} i={i} last={i === items.length - 1} />)}
          </Card>
          <Card sx={{ p: 3, borderRadius: 6.5, position: { lg: "sticky" }, top: { lg: 96 } }}>
            <Typography variant="h6">Tóm tắt</Typography>
            <Box sx={{ mt: 1 }}>
              <Row k="Tạm tính"><Typography data-attr="outSubtotal" sx={{ fontWeight: 700 }}>{v.text("outSubtotal")}<T n="outSubtotal" /></Typography></Row>
              <Row k="Phí giao hàng"><Typography>Miễn phí</Typography></Row>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Row k="Tổng" big><Typography sx={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>{v.text("outSubtotal")}</Typography></Row>
            <Btn attr="subCheckout" icon="arrowRight" fullWidth size="large" sx={{ mt: 2.5 }} onClick={() => v.act("subCheckout")}>Tiến hành đặt hàng</Btn>
            <Stack direction="row" spacing={0.75} sx={{ mt: 1.5, alignItems: "center", color: "text.secondary" }}><Icon name="shield" size={16} /><Typography sx={{ fontSize: 13 }}>Thanh toán an toàn qua VNPay hoặc khi nhận hàng.</Typography></Stack>
          </Card>
        </Box>
      )}
    </ShopShell>
  );
}

// ------------------------------------------------------------------ CheckoutView
const METHODS = [
  { value: "cod", icon: "cash" as IconName, title: "Thanh toán khi nhận hàng (COD)", desc: "Trả tiền mặt cho nhân viên giao hàng." },
  { value: "vnpay", icon: "card" as IconName, title: "VNPay", desc: "Thẻ ATM, Visa, Mastercard, QR ngân hàng." },
];

const option = (on: boolean) => ({
  m: 0, p: 2, width: "100%", alignItems: "flex-start", borderRadius: 4.5, border: "1.5px solid", borderColor: on ? C.moss : C.line,
  bgcolor: on ? "#f6f8f1" : "#fff", boxShadow: on ? `inset 0 0 0 1px ${C.moss}` : "none", transition: `all .25s ${ease}`,
  "&:hover": { borderColor: on ? C.moss : "rgba(38,56,43,.5)" },
  "& .MuiRadio-root": { p: 0, mr: 1.5, mt: 0.25 },
  "& .MuiFormControlLabel-label": { flex: 1 },
});

function Section({ title, icon, attr, children }: { title: string; icon: IconName; attr?: string; children: ReactNode }) {
  return (
    <Card sx={{ p: 3, borderRadius: 6.5 }}>
      <Typography variant="h6" sx={{ mb: 2, fontSize: 17, display: "flex", alignItems: "center", gap: 1.25 }}><Icon name={icon} size={20} sx={{ color: C.moss }} />{title}{attr && <T n={attr} />}</Typography>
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
  return (
    <ShopShell crumb={["Giỏ hàng", "Thanh toán"]} search={false}>
      <Steps at={2} />
      <Box sx={{ display: "grid", gap: 3, alignItems: "start", gridTemplateColumns: { lg: "1fr 400px" } }}>
        <Stack spacing={2}>
          <Section title="Địa chỉ giao hàng" icon="pin" attr="outsubAddressList">
            <RadioGroup data-attr="outsubAddressList" value={String(sel)} onChange={(e) => v.set("outsubAddressList__sel", e.target.value)} sx={{ gap: 1.25 }}>
              {addresses.length === 0 && <Typography color="text.secondary">Bạn chưa có địa chỉ giao hàng.</Typography>}
              {addresses.map((a, i) => (
                <FormControlLabel
                  key={a.id} value={String(i)} control={<Radio />} sx={option(sel === i)}
                  label={
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{a.recipientName} · {a.phone}</Typography>
                      <Typography variant="body2" color="text.secondary">{a.address} {a.isDefault && <Badge tone="ok" sx={{ ml: 0.5 }}>Mặc định</Badge>}</Typography>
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
                      <Box><Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>{m.title}</Typography><Typography sx={{ fontSize: 13.5, color: "text.secondary" }}>{m.desc}</Typography></Box>
                    </Stack>
                  }
                />
              ))}
            </RadioGroup>
          </Section>
          <Section title="Mã giảm giá" icon="ticket">
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start" }}>
              <Field attr="inVoucherCode" placeholder="Nhập mã, vd. NOVA500K" />
              <Btn attr="subApplyVoucher" tone="dark" sx={{ minHeight: 56 }} onClick={() => v.act("subApplyVoucher")}>Áp dụng</Btn>
            </Stack>
            <Typography sx={{ mt: 1, fontSize: 13, color: "text.secondary" }}>NOVA500K: giảm 500.000₫ cho đơn từ 10 triệu.</Typography>
          </Section>
        </Stack>

        <Card sx={{ p: 3, borderRadius: 6.5, position: { lg: "sticky" }, top: { lg: 96 } }}>
          <Typography variant="h6">Đơn hàng<T n="outItemList" /></Typography>
          <Stack data-attr="outItemList" spacing={1.5} sx={{ mt: 1.5, maxHeight: 300, overflowY: "auto", pr: 0.5, pt: 1 }}>
            {items.map((it) => (
              <Stack key={it.id} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <MuiBadge badgeContent={it.quantity} color="primary" sx={{ "& .MuiBadge-badge": { color: C.lime, fontWeight: 800 } }}>
                  <Thumb p={it.variant?.product} size={56} />
                </MuiBadge>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography noWrap sx={{ fontWeight: 700, fontSize: 14 }}>{it.variant?.product?.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{variantName(it.variant)}</Typography>
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{money(it.variant?.price * it.quantity)}</Typography>
              </Stack>
            ))}
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Row k="Giảm giá"><Typography data-attr="outDiscount" sx={{ fontWeight: 700, color: C.ok }}>− {v.text("outDiscount")}<T n="outDiscount" /></Typography></Row>
          <Row k="Phí giao hàng"><Typography>Miễn phí</Typography></Row>
          <Divider sx={{ my: 2 }} />
          <Row k="Tổng thanh toán" big>
            <Typography key={v.text("outTotal")} data-attr="outTotal" sx={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", ...enter(0, zoomIn, 450) }}>
              {v.text("outTotal")}<T n="outTotal" />
            </Typography>
          </Row>
          <Box sx={{ mt: 1.5 }}><Note text={v.text("outMessage")} /></Box>
          <Btn attr="subPay" icon="check" fullWidth size="large" sx={{ mt: 2 }} onClick={() => v.act("subPay")}>Đặt hàng</Btn>
          <Typography sx={{ mt: 1.5, fontSize: 13, color: "text.secondary" }}>
            {method === "vnpay" ? "Bạn được chuyển sang cổng VNPay rồi quay lại trang kết quả." : "Bạn trả tiền khi nhận hàng."}
          </Typography>
        </Card>
      </Box>
    </ShopShell>
  );
}

// ------------------------------------------------------------------ AddAddressView (dialog over the checkout page)
export function AddAddressView() {
  const v = useView();
  return (
    <ShopShell crumb={["Giỏ hàng", "Thanh toán", "Thêm địa chỉ"]} search={false}>
      <Box sx={{ opacity: 0.4, filter: "blur(2px)", pointerEvents: "none" }}>
        <Steps at={2} />
        <Card sx={{ height: 480, border: 0 }} />
      </Box>
      <Modal onClose={() => v.nav("back")}>
        <Typography variant="h5" component="h2" sx={{ mb: 3, fontSize: 26 }}>Thêm địa chỉ mới</Typography>
        <Stack spacing={2.5}>
          <Field attr="inRecipientName" label="Tên người nhận" placeholder="Nguyễn Văn A" autoFocus />
          <Field attr="inPhone" label="Số điện thoại" placeholder="0912345678" />
          <Field attr="inAddress" label="Địa chỉ" placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" />
          <Btn attr="subSave" icon="check" fullWidth size="large" onClick={() => v.act("subSave")}>Lưu địa chỉ</Btn>
        </Stack>
      </Modal>
    </ShopShell>
  );
}

// ------------------------------------------------------------------ PaymentResultView
export function PaymentResultView() {
  const v = useView();
  const { nav } = useNova();
  const failed = /không thành công/.test(v.text("outPaymentStatus"));
  return (
    <ShopShell search={false} bare>
      <Stack sx={{ alignItems: "center" }}><Steps at={failed ? 2 : 3} /></Stack>
      <Card sx={{ mx: "auto", maxWidth: 560, p: { xs: 3.5, sm: 4.5 }, borderRadius: 7.5, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, textAlign: "center", ...enter(0, zoomIn, 560) }}>
        <Sign icon={failed ? "x" : "check"} size={96} tone={failed ? "err" : "ok"} sx={{ borderRadius: "50%", ...enter(2, zoomIn, 600) }} />
        <Typography variant="h4" component="h1" sx={{ fontSize: 30 }}>{failed ? "Thanh toán chưa thành công" : "Đặt hàng thành công!"}</Typography>
        <Typography color="text.secondary" data-attr="outMessage">{v.text("outMessage")}<T n="outMessage" /></Typography>
        <Facts sx={{ width: "100%" }} rows={[
          ["Mã đơn hàng", <Box key="c" data-attr="outOrderCode">{v.text("outOrderCode")}<T n="outOrderCode" /></Box>],
          ["Thanh toán", <Box key="p" data-attr="outPaymentStatus">{v.text("outPaymentStatus")}<T n="outPaymentStatus" /></Box>],
        ]} />
        {failed && <Btn attr="subRetryPayment" icon="card" fullWidth size="large" onClick={() => v.act("subRetryPayment")}>Thanh toán lại</Btn>}
        <Btn tone="ghost" fullWidth onClick={() => nav("home")}>Tiếp tục mua sắm</Btn>
      </Card>
    </ShopShell>
  );
}

