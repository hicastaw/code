// Design boundary class: frontend.views.SalesOrderDetailView
// Chi tiết đơn hàng cho nhân viên bán hàng: xác nhận hoặc huỷ đơn.
import { useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { ApiClient } from "../api/ApiClient";
import type { Order } from "../api/types";
import { ErrorState, TableSkeleton } from "../lib/kit";
import { ItemsTable, OrderHeadline, OrderInfo, Timeline, Totals } from "../lib/OrderParts";
import { ShelfDot } from "../lib/Product";
import { useAsync } from "../lib/useAsync";
import { methodLabel, statusLabel } from "../lib/format";
import { errMsg, useToast } from "../lib/state";
import CancelOrderView from "./CancelOrderView";

export default function SalesOrderDetailView() {
  const { id } = useParams();
  const toast = useToast();
  const { data: order, loading, error, reload, setData } = useAsync<Order>(() => ApiClient.salesOrder(Number(id)), [id]);
  const [cancel, setCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !order) return <TableSkeleton rows={5} cols={3} />;
  const canConfirm = order.status === "pending_confirmation";
  const canCancel = ["pending_payment", "pending_confirmation", "confirmed"].includes(order.status);
  const confirm = async () => {
    setBusy(true);
    try { setData(await ApiClient.salesConfirm(order.id)); toast.show(`Đã xác nhận đơn ${order.orderCode}`); } catch (e) { toast.show(errMsg(e), "error"); } finally { setBusy(false); }
  };
  const shelves = [...new Set(order.items.map((i) => i.product.type))];
  return (
    <Box>
      <Button component={RouterLink} to="/staff/sales" color="primary" size="small" startIcon={<ArrowBack fontSize="small" />} sx={{ mb: 1.5, ml: -1 }}>Danh sách đơn hàng</Button>
      <OrderHeadline order={order} />
      <Box sx={{ display: "flex", gap: 1, alignItems: "center", mt: 1 }}>{shelves.map((t) => <Typography key={t} variant="caption" component="span"><ShelfDot type={t} label /></Typography>)}</Box>
      <Box sx={{ display: "flex", gap: 1.5, mt: 2.5, flexWrap: "wrap" }}>
        <Button variant="contained" disabled={!canConfirm || busy} onClick={() => void confirm()}>Xác nhận đơn</Button>
        <Button variant="outlined" color="error" disabled={!canCancel} onClick={() => setCancel(true)}>Huỷ đơn</Button>
        {!canConfirm && !canCancel && <Typography color="text.secondary" sx={{ alignSelf: "center" }}>Đơn ở trạng thái “{statusLabel[order.status]}” không còn thao tác nào cho bộ phận bán hàng.</Typography>}
      </Box>
      <Box sx={{ display: "grid", gap: { xs: 3, lg: 6 }, gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "minmax(0,1fr) 320px" }, mt: 3.5, alignItems: "start" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <OrderInfo order={order} />
          <ItemsTable order={order} />
          <Totals order={order} />
          <Typography variant="caption" color="text.secondary">{methodLabel[order.paymentMethod]}</Typography>
        </Box>
        <Box><Typography variant="h5" component="h2" sx={{ mb: 1 }}>Tiến trình</Typography><Timeline order={order} /></Box>
      </Box>
      <CancelOrderView open={cancel} title="Huỷ đơn hàng này" onClose={() => setCancel(false)} onConfirm={async (reason) => {
        try { setData(await ApiClient.salesCancel(order.id, reason)); toast.show("Đã huỷ đơn hàng"); } catch (e) { toast.show(errMsg(e), "error"); throw e; }
      }} />
    </Box>
  );
}
