import Box from "@mui/material/Box";
import Step from "@mui/material/Step";
import StepContent from "@mui/material/StepContent";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router-dom";
import type { Order, OrderStatus } from "../api/types";
import { dateTime, methodLabel, statusLabel, vnd } from "./format";
import { tokens } from "./theme";
import { KV, StatusChip } from "./kit";
import { ProductStage } from "./Product";

const FLOW: OrderStatus[] = ["pending_confirmation", "confirmed", "packed", "handed_over", "delivered"];

export function Timeline({ order }: { order: Order }) {
  const hist = [...order.histories].sort((a, b) => a.changedAt.localeCompare(b.changedAt));
  const reached = new Map(hist.map((h) => [h.toStatus, h]));
  const cancelled = order.status === "cancelled";
  const steps: OrderStatus[] = cancelled
    ? hist.map((h) => h.toStatus)
    : [...(order.paymentMethod === "vnpay" ? (["pending_payment"] as OrderStatus[]) : []), ...FLOW];
  const active = cancelled ? steps.length - 1 : Math.max(0, steps.findIndex((s) => s === order.status));
  return (
    <Stepper orientation="vertical" activeStep={active} aria-label="Tiến trình đơn hàng" sx={{ "& .MuiStepConnector-line": { borderColor: tokens.hairline }, "& .MuiStepIcon-root.Mui-active, & .MuiStepIcon-root.Mui-completed": { color: tokens.ink } }}>
      {steps.map((s, i) => {
        const h = reached.get(s);
        const isCancel = s === "cancelled";
        return (
          <Step key={`${s}-${i}`} completed={!!h && !isCancel} expanded>
            <StepLabel error={isCancel} slotProps={{ label: { sx: { fontWeight: h ? 700 : 500, color: h ? tokens.ink : tokens.muted } } }}>
              {statusLabel[s]}
              {h && <Typography component="span" variant="caption" className="num" sx={{ ml: 1.5, color: tokens.muted, fontWeight: 400 }}>{dateTime(h.changedAt)}</Typography>}
            </StepLabel>
            <StepContent sx={{ borderColor: tokens.hairline }}>
              {h?.note ? <Typography variant="body2" color="text.secondary">{h.toStatus === "cancelled" ? "Lý do: " : "Ghi chú: "}{h.note}</Typography> : <span />}
            </StepContent>
          </Step>
        );
      })}
    </Stepper>
  );
}

export function ItemsTable({ order }: { order: Order }) {
  return (
    <>
    <Box component="ul" aria-label="Sản phẩm trong đơn" sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", m: 0, p: 0, border: `1px solid ${tokens.hairline}`, borderRadius: "6px" }}>
      {order.items.map((it, i) => (
        <Box component="li" key={i} sx={{ listStyle: "none", display: "flex", gap: 1.5, alignItems: "center", p: 1.5, borderTop: i ? `1px solid ${tokens.hairline}` : 0 }}>
          <ProductStage product={it.product} scale={0.22} sx={{ width: 52, height: 60, flex: "none", p: 0.5 }} />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography component={RouterLink} to={`/products/${it.product.id}`} variant="body2" sx={{ fontWeight: 600, textDecoration: "none", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{it.product.name}</Typography>
            <Typography variant="caption" color="text.secondary" className="num">{vnd(it.unitPrice)} × {it.quantity}</Typography>
          </Box>
          <Typography className="num" sx={{ fontWeight: 700 }}>{vnd(it.subtotal)}</Typography>
        </Box>
      ))}
    </Box>
    <Box sx={{ display: { xs: "none", md: "block" }, overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px" }}>
      <Table size="small" aria-label="Sản phẩm trong đơn">
        <TableHead><TableRow><TableCell>Sản phẩm</TableCell><TableCell align="right">Đơn giá</TableCell><TableCell align="right">SL</TableCell><TableCell align="right">Thành tiền</TableCell></TableRow></TableHead>
        <TableBody>
          {order.items.map((it, i) => (
            <TableRow key={i}>
              <TableCell>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", minWidth: 220 }}>
                  <ProductStage product={it.product} scale={0.22} sx={{ width: 44, height: 52, flex: "none", p: 0.5 }} />
                  <Typography component={RouterLink} to={`/products/${it.product.id}`} variant="body2" sx={{ fontWeight: 600, textDecoration: "none" }}>{it.product.name}</Typography>
                </Box>
              </TableCell>
              <TableCell align="right" className="num">{vnd(it.unitPrice)}</TableCell>
              <TableCell align="right" className="num">{it.quantity}</TableCell>
              <TableCell align="right" className="num" sx={{ fontWeight: 700 }}>{vnd(it.subtotal)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
    </>
  );
}

export function OrderInfo({ order }: { order: Order }) {
  const pay = order.payments[order.payments.length - 1];
  return (
    <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
      <Box>
        <Typography variant="subtitle2" component="h3" sx={{ mb: 0.5 }}>Giao tới</Typography>
        <Typography sx={{ fontWeight: 600 }}>{order.recipientName} <Box component="span" className="num" sx={{ fontWeight: 400, color: tokens.muted }}>· {order.phone}</Box></Typography>
        <Typography color="text.secondary">{order.address}</Typography>
        {order.shipment && (
          <Typography sx={{ mt: 1.5 }} variant="body2">
            Vận chuyển {order.shipment.carrier ?? "GHN"}{order.shipment.weight ? `, ${order.shipment.weight} kg` : ""}
            {order.shipment.trackingCode && <>, mã vận đơn <Box component="b" className="num">{order.shipment.trackingCode}</Box></>}
          </Typography>
        )}
      </Box>
      <Box>
        <Typography variant="subtitle2" component="h3" sx={{ mb: 0.5 }}>Thanh toán</Typography>
        <Typography sx={{ fontWeight: 600 }}>{methodLabel[order.paymentMethod]}</Typography>
        <Typography color="text.secondary" variant="body2">{pay ? `Giao dịch ${pay.status === "success" ? "thành công" : pay.status === "failed" ? "thất bại" : pay.status}${pay.transactionId ? `, mã ${pay.transactionId}` : ""}` : order.paymentMethod === "cod" ? "Thanh toán khi nhận hàng" : "Chưa có giao dịch"}</Typography>
      </Box>
    </Box>
  );
}

export function Totals({ order }: { order: Order }) {
  return (
    <Box sx={{ maxWidth: 360, ml: { md: "auto" } }}>
      <KV k="Tạm tính" v={vnd(order.subtotal)} />
      <KV k="Giảm giá" v={order.discount ? `-${vnd(order.discount)}` : vnd(0)} />
      <KV k="Tổng cộng" v={vnd(order.total)} strong />
    </Box>
  );
}

export function OrderHeadline({ order }: { order: Order }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
      <Typography className="num" sx={{ fontWeight: 800, fontSize: "1.25rem", letterSpacing: "-0.01em" }}>{order.orderCode}</Typography>
      <StatusChip status={order.status} />
      <Typography variant="body2" color="text.secondary" className="num">Đặt lúc {dateTime(order.orderDate)}</Typography>
    </Box>
  );
}
