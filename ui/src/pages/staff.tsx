// Process Order and Fulfil Order: the home views of Sales Staff and Warehouse Staff and their pages.
import { useState, type ReactNode } from "react";
import {
  AvatarGroup, Box, Card, CardActionArea, Checkbox, Divider, Radio, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Typography,
} from "@mui/material";
import { date, money, useNova, useView, variantName, type E } from "../nova";
import { Badge, Btn, Empty, Field, Modal, Note, PageHead, SelectField, Sign, T, Thumb } from "../kit";
import { OfficeShell } from "../shell";
import { Icon, type IconName } from "../icons";
import { C, ease, enter, lift, mono, rise, zoomIn } from "../theme";

export function Tile({ attr, icon, title, text, i = 0 }: { attr: string; icon: IconName; title: string; text: string; i?: number }) {
  const { act } = useNova();
  return (
    <Card
      data-attr={attr}
      sx={{
        borderRadius: 7, ...enter(i), transition: `transform .35s ${ease}, box-shadow .35s ${ease}`,
        "&:hover": { transform: "translateY(-5px)", boxShadow: lift },
        "&:hover .MuiAvatar-root": { transform: "rotate(-8deg)" }, "&:hover .nova-go": { transform: "translateX(4px)" },
      }}
    >
      <CardActionArea onClick={() => act(attr)} sx={{ p: 3.5, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1 }}>
        <Sign icon={icon} size={56} sx={{ transition: `transform .35s ${ease}` }} />
        <Typography sx={{ mt: 1.5, fontSize: 21, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}<T n={attr} /></Typography>
        <Typography color="text.secondary">{text}</Typography>
        <Typography sx={{ mt: 1.5, fontWeight: 700, color: C.moss }}>
          Mở <Box component="span" className="nova-go" sx={{ display: "inline-flex", ml: 0.5, verticalAlign: "middle", transition: `transform .3s ${ease}` }}><Icon name="arrowRight" size={16} /></Box>
        </Typography>
      </CardActionArea>
    </Card>
  );
}

function Hello({ title }: { title: string }) {
  const { snap } = useNova();
  return <PageHead title={title} sub={`Xin chào, ${snap.user?.fullName ?? ""} · ` + new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} />;
}

/** Product photos of an order row (design note D1). */
function Photos({ o }: { o: E }) {
  const items: E[] = o.items ?? [];
  return (
    <AvatarGroup max={4} sx={{ justifyContent: "flex-end", "& .MuiAvatar-root": { width: 40, height: 40, borderRadius: 2.5, border: "2px solid #fff", fontSize: 12, fontWeight: 800, bgcolor: C.soft, color: C.ink } }}>
      {items.map((it) => <Thumb key={it.id} p={it.variant?.product} size={40} />)}
    </AvatarGroup>
  );
}

const tableCard = { borderRadius: 5.5 };

function OrderTable({ attr, rows, label, pick }: { attr: string; rows: E[]; label?: string; pick?: boolean }) {
  const v = useView();
  const sel = v.val(`${attr}__sel`) === "" ? v.selected(attr) : Number(v.val(`${attr}__sel`));
  if (!rows.length) return <Empty icon="clipboard">Không có đơn hàng nào.</Empty>;
  return (
    <TableContainer component={Card} data-attr={attr} sx={tableCard}>
      <Table sx={{ minWidth: 760 }}>
        <TableHead>
          <TableRow>
            {pick && <TableCell padding="checkbox" />}
            <TableCell>Mã đơn</TableCell><TableCell>Đặt lúc</TableCell><TableCell>Người nhận</TableCell><TableCell>Sản phẩm</TableCell>
            <TableCell>Thanh toán</TableCell><TableCell align="right">Tổng</TableCell><TableCell>Trạng thái</TableCell>
            {label && <TableCell />}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((o, i) => (
            <TableRow
              key={o.id} hover selected={pick && sel === i} onClick={pick ? () => v.set(`${attr}__sel`, String(i)) : undefined}
              sx={{ cursor: pick ? "pointer" : "default", ...enter(i, rise, 380), "&.Mui-selected": { bgcolor: "#f3f6ee" } }}
            >
              {pick && <TableCell padding="checkbox"><Radio checked={sel === i} size="small" /></TableCell>}
              <TableCell sx={{ fontWeight: 800 }}>{o.orderCode}</TableCell>
              <TableCell sx={{ whiteSpace: "nowrap" }}>{date(o.orderDate)}</TableCell>
              <TableCell>{o.recipientName}<Typography sx={{ fontSize: 12, color: "text.secondary" }}>{o.phone}</Typography></TableCell>
              <TableCell><Photos o={o} /></TableCell>
              <TableCell sx={{ whiteSpace: "nowrap" }}>
                {o.paymentMethod === "cod" ? "COD" : "VNPay"}
                {o.payments?.some((p: E) => p.status === "success") && <Badge tone="ok" sx={{ ml: 0.75 }}>Đã trả</Badge>}
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 800 }}>{money(o.total)}</TableCell>
              <TableCell><Badge s={o.status} /></TableCell>
              {label && (
                <TableCell sx={{ width: "1%", whiteSpace: "nowrap" }}>
                  <Btn size="small" tone={label === "Xem" ? "ghost" : "primary"} onClick={(e) => { e.stopPropagation(); v.act(`${attr}:${i}`); }}>{label}</Btn>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// ------------------------------------------------------------------ Process Order
export function SalesHomeView() {
  return (
    <OfficeShell>
      <Hello title="Bảng điều khiển bán hàng" />
      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
        <Tile attr="subManageOrders" icon="clipboard" title="Quản lý đơn hàng" text="Xem đơn chờ xác nhận, tìm đơn theo mã hoặc khách, xác nhận hoặc hủy đơn." />
      </Box>
    </OfficeShell>
  );
}

export function OrderListView() {
  const v = useView();
  const rows = v.rows("outsubOrderList");
  return (
    <OfficeShell crumb={["Trang chủ", "Đơn hàng"]}>
      <PageHead title={<>Đơn hàng <Badge tone="warn">{rows.length} đơn</Badge></>} sub="Mặc định hiện các đơn chờ xác nhận, đơn cũ nhất lên đầu." />
      <Card sx={{ mb: 2, p: 1.5, display: "flex", gap: 1.25, alignItems: "center" }}>
        <Box sx={{ flex: 1 }} onKeyDown={(e) => e.key === "Enter" && v.act("subSearch")}>
          <Field attr="inKeyword" placeholder="Tìm theo mã đơn, tên hoặc số điện thoại người nhận" />
        </Box>
        <Btn attr="subSearch" icon="search" onClick={() => v.act("subSearch")}>Tìm</Btn>
      </Card>
      <OrderTable attr="outsubOrderList" rows={rows} label="Xem" />
      <T n="outsubOrderList" />
    </OfficeShell>
  );
}

function InfoCard({ title, icon, attr, children }: { title: string; icon: IconName; attr?: string; children: ReactNode }) {
  return (
    <Card data-attr={attr} sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}><Icon name={icon} sx={{ color: C.moss }} />{title}{attr && <T n={attr} />}</Typography>
      {children}
    </Card>
  );
}

export function OrderDetailView() {
  const v = useView();
  const o = v.data<E>("outOrderInfo");
  const pay = v.data<E>("outPaymentInfo");
  const items = v.rows("outItemList");
  if (!o) return <OfficeShell><Empty>{v.text("outMessage")}</Empty></OfficeShell>;
  const canCancel = ["pending_payment", "pending_confirmation", "confirmed"].includes(o.status);
  return (
    <OfficeShell crumb={["Trang chủ", "Đơn hàng", o.orderCode]}>
      <PageHead
        title={<>{o.orderCode}<T n="outOrderInfo" /><Badge s={o.status} /></>} sub={`Đặt lúc ${date(o.orderDate)}`}
        right={<>
          {canCancel && <Btn attr="subCancel" tone="danger" icon="x" onClick={() => v.act("subCancel")}>Hủy đơn</Btn>}
          {o.status === "pending_confirmation" && <Btn attr="subConfirm" icon="check" onClick={() => v.act("subConfirm")}>Xác nhận đơn</Btn>}
        </>}
      />
      <Box sx={{ mb: 2 }}><Note text={v.text("outMessage")} /></Box>
      <Box sx={{ mb: 2.5, display: "grid", gap: 2, gridTemplateColumns: { md: "repeat(3, 1fr)" } }}>
        <InfoCard title="Giao đến" icon="pin">
          <Typography sx={{ fontWeight: 700 }}>{o.recipientName}</Typography>
          <Typography>{o.phone}</Typography>
          <Typography color="text.secondary">{o.address}</Typography>
        </InfoCard>
        <InfoCard title="Thanh toán" icon="card" attr="outPaymentInfo">
          <Typography sx={{ fontWeight: 700 }}>{v.text("outPaymentInfo")}</Typography>
          {pay
            ? <Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, mt: 0.75 }}><Badge s={pay.status} />{pay.transactionId && <Typography sx={{ fontFamily: mono, fontSize: 12 }}>{pay.transactionId}</Typography>}</Stack>
            : <Typography color="text.secondary">Thu tiền khi giao hàng</Typography>}
        </InfoCard>
        <InfoCard title="Tổng tiền" icon="cash">
          <Typography color="text.secondary">Tạm tính {money(o.subtotal)}</Typography>
          <Typography color="text.secondary">Giảm giá {money(o.discount)}</Typography>
          <Typography sx={{ mt: 0.5, fontSize: 20, fontWeight: 800 }}>{money(o.total)}</Typography>
        </InfoCard>
      </Box>
      <TableContainer component={Card} data-attr="outItemList" sx={tableCard}>
        <Table sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell>Sản phẩm<T n="outItemList" /></TableCell><TableCell>Phiên bản</TableCell><TableCell align="right">SL</TableCell>
              <TableCell align="right">Đơn giá</TableCell><TableCell align="right">Thành tiền</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((it) => (
              <TableRow key={it.id} hover>
                <TableCell>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <Thumb p={it.variant?.product} />
                    <Box><Typography sx={{ fontWeight: 700, fontSize: 14 }}>{it.variant?.product?.name}</Typography><Typography sx={{ fontFamily: mono, fontSize: 12, color: "text.secondary" }}>{it.variant?.sku}</Typography></Box>
                  </Stack>
                </TableCell>
                <TableCell>{variantName(it.variant)}</TableCell>
                <TableCell align="right">{it.quantity}</TableCell>
                <TableCell align="right">{money(it.unitPrice)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>{money(it.unitPrice * it.quantity)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </OfficeShell>
  );
}

export function CancelOrderView() {
  const v = useView();
  const done = /^Đã hủy/.test(v.text("outMessage"));
  return (
    <OfficeShell crumb={["Trang chủ", "Đơn hàng", "Hủy đơn"]}>
      <Card sx={{ height: 420, opacity: 0.4, filter: "blur(2px)", border: 0 }} />
      <Modal onClose={() => v.nav(done ? "orders" : "back")}>
        <Sign icon="x" size={56} tone="err" />
        <Typography variant="h5" component="h2" sx={{ mt: 2, fontSize: 26 }}>
          Hủy đơn <Box component="span" data-attr="outOrderCode">{v.text("outOrderCode")}</Box>?<T n="outOrderCode" />
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>Hàng đang giữ được trả lại kho; đơn đã thanh toán VNPay được hoàn tiền tự động.</Typography>
        {!done && <SelectField attr="inCancelReason" label="Lý do hủy" options={v.options("inCancelReason")} />}
        <Box sx={{ mt: 2 }}><Note text={v.text("outMessage")} /></Box>
        {done
          ? <Btn fullWidth size="large" sx={{ mt: 2 }} onClick={() => v.nav("orders")}>Về danh sách đơn</Btn>
          : <Btn attr="subConfirmCancel" tone="danger" fullWidth size="large" sx={{ mt: 2 }} onClick={() => v.act("subConfirmCancel")}>Xác nhận hủy đơn</Btn>}
      </Modal>
    </OfficeShell>
  );
}

// ------------------------------------------------------------------ Fulfil Order
export function WarehouseHomeView() {
  return (
    <OfficeShell>
      <Hello title="Bảng điều khiển kho" />
      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
        <Tile attr="subPrepareOrders" icon="box" title="Chuẩn bị đơn hàng" text="Lấy hàng, đóng gói và cân các đơn đã được xác nhận." />
        <Tile attr="subHandOver" icon="truck" title="Bàn giao vận chuyển" text="Tạo vận đơn GHN cho các kiện đã đóng gói và bàn giao." i={1} />
      </Box>
    </OfficeShell>
  );
}

export function PrepareListView() {
  const v = useView();
  const rows = v.rows("outsubOrderList");
  return (
    <OfficeShell crumb={["Trang chủ", "Chuẩn bị đơn"]}>
      <PageHead title={<>Đơn cần chuẩn bị <Badge tone="info">{rows.length} đơn</Badge></>} sub="Các đơn đã xác nhận, đơn cũ nhất lên đầu." />
      <OrderTable attr="outsubOrderList" rows={rows} label="Đóng gói" />
      <T n="outsubOrderList" />
    </OfficeShell>
  );
}

export function PackingView() {
  const v = useView();
  const items = v.rows("outItemList");
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const done = items.filter((it) => picked[it.id]).length;
  return (
    <OfficeShell crumb={["Trang chủ", "Chuẩn bị đơn", "Đóng gói"]}>
      <PageHead title="Lấy hàng và đóng gói" sub="Đánh dấu từng món khi đã lấy, cân kiện rồi xác nhận." />
      <Box sx={{ mb: 2 }}><Note text={v.text("outMessage")} /></Box>
      <Box sx={{ display: "grid", gap: 2.5, alignItems: "start", gridTemplateColumns: { lg: "1fr 380px" } }}>
        <Card data-attr="outItemList" sx={{ p: 2.5 }}>
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="subtitle1">Danh sách lấy hàng<T n="outItemList" /></Typography>
            <Badge tone={done === items.length && items.length ? "ok" : "plain"}>{done}/{items.length} đã lấy</Badge>
          </Stack>
          {items.map((it, i) => {
            const on = Boolean(picked[it.id]);
            return (
              <Box key={it.id}>
                {i > 0 && <Divider />}
                <CardActionArea onClick={() => setPicked((p) => ({ ...p, [it.id]: !on }))} sx={{ display: "flex", alignItems: "center", gap: 2, py: 1.75, px: 0.5, borderRadius: 3 }}>
                  <Checkbox checked={on} tabIndex={-1} sx={{ p: 0.5 }} />
                  <Thumb p={it.variant?.product} size={56} sx={{ opacity: on ? 0.5 : 1, transition: "opacity .25s" }} />
                  <Box sx={{ flex: 1, textDecoration: on ? "line-through" : "none", color: on ? "text.secondary" : "text.primary", transition: "color .25s" }}>
                    <Typography sx={{ fontWeight: 700 }}>{it.variant?.product?.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{variantName(it.variant)} · <Typography component="span" sx={{ fontFamily: mono, fontSize: 12 }}>{it.variant?.sku}</Typography></Typography>
                  </Box>
                  <Typography sx={{ fontSize: 24, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>× {it.quantity}</Typography>
                </CardActionArea>
              </Box>
            );
          })}
        </Card>
        <Stack spacing={2}>
          <Card sx={{ p: 2.5 }}>
            <Field attr="inWeight" label="Khối lượng kiện (kg)" type="number" placeholder="vd. 0.6" />
            <Btn attr="subConfirmPacking" icon="scale" fullWidth sx={{ mt: 2 }} onClick={() => v.act("subConfirmPacking")}>Xác nhận đã đóng gói</Btn>
          </Card>
          <Card sx={{ p: 2.5 }}>
            <Field attr="inNote" label="Ghi chú cho đơn" placeholder="vd. Hộp móp nhẹ, đã chèn xốp" />
            <Btn attr="subSaveNote" tone="outline" fullWidth sx={{ mt: 2 }} onClick={() => v.act("subSaveNote")}>Lưu ghi chú</Btn>
          </Card>
        </Stack>
      </Box>
    </OfficeShell>
  );
}

export function HandoverView() {
  const v = useView();
  const rows = v.rows("outsubPackedList");
  const code = v.text("outTrackingCode");
  return (
    <OfficeShell crumb={["Trang chủ", "Bàn giao vận chuyển"]}>
      <PageHead
        title="Bàn giao cho GHN" sub="Chọn kiện đã đóng gói, Nova tạo vận đơn và nhận mã vận đơn từ GHN."
        right={<Btn attr="subHandOver" icon="truck" onClick={() => v.act("subHandOver")}>Bàn giao đơn đã chọn</Btn>}
      />
      {code && (
        <Card data-attr="outTrackingCode" sx={{ mb: 2, p: 3, border: 0, borderRadius: 6, bgcolor: C.moss, color: "#fff", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, ...enter(0, zoomIn, 500) }}>
          <Sign icon="check" />
          <Typography>Mã vận đơn GHN<T n="outTrackingCode" /></Typography>
          <Typography sx={{ ml: "auto", fontFamily: mono, fontSize: 26, fontWeight: 700, letterSpacing: "0.08em", color: C.lime }}>{code}</Typography>
        </Card>
      )}
      <Box sx={{ mb: 2 }}><Note text={v.text("outMessage")} /></Box>
      {rows.length ? <OrderTable attr="outsubPackedList" rows={rows} pick /> : <Empty icon="truck">Không có kiện nào chờ bàn giao.</Empty>}
      <T n="outsubPackedList" />
    </OfficeShell>
  );
}

