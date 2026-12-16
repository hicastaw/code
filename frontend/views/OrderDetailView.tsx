// Design boundary class: frontend.views.OrderDetailView
// Chi tiết một đơn hàng của khách: tiến trình, thông tin giao hàng, sản phẩm, tổng tiền và nút huỷ đơn.
import { useState } from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { ApiClient, ApiError } from "../api/ApiClient";
import type { Order } from "../api/types";
import { Container, EmptyState, ErrorState, TableSkeleton } from "../lib/kit";
import { ItemsTable, OrderHeadline, OrderInfo, Timeline, Totals } from "../lib/OrderParts";
import { useAsync } from "../lib/useAsync";
import { canCancelOwn } from "../lib/format";
import { errMsg, useToast } from "../lib/state";
import CancelOrderView from "./CancelOrderView";

export default function OrderDetailView() {
  const { id } = useParams();
  const toast = useToast();
  const { data: order, loading, error, reload, setData } = useAsync<Order>(() => ApiClient.getMyOrder(Number(id)), [id]);
  const [cancel, setCancel] = useState(false);
  if (error instanceof ApiError && error.status === 404) return <Container sx={{ py: 5 }}><EmptyState title="Không tìm thấy đơn hàng" action={<Button component={RouterLink} to="/orders" variant="contained">Về danh sách đơn hàng</Button>} /></Container>;
  if (error) return <Container sx={{ py: 4 }}><ErrorState error={error} onRetry={reload} /></Container>;
  if (loading || !order) return <Container sx={{ py: 4 }}><TableSkeleton rows={5} cols={3} /></Container>;
  return (
    <Container sx={{ py: { xs: 2.5, md: 4 } }}>
      <Button component={RouterLink} to="/orders" color="primary" size="small" startIcon={<ArrowBack fontSize="small" />} sx={{ mb: 1.5, ml: -1 }}>Đơn hàng của tôi</Button>
      <OrderHeadline order={order} />
      <Box sx={{ display: "grid", gap: { xs: 3, lg: 6 }, gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "320px minmax(0,1fr)" }, mt: 3, alignItems: "start" }}>
        <Box>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>Tiến trình</Typography>
          <Timeline order={order} />
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <OrderInfo order={order} />
          <ItemsTable order={order} />
          <Totals order={order} />
          {canCancelOwn(order.status) && (
            <Box><Button variant="outlined" color="error" onClick={() => setCancel(true)}>Huỷ đơn hàng</Button><Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>Chỉ huỷ được khi đơn chưa được xác nhận.</Typography></Box>
          )}
        </Box>
      </Box>
      <CancelOrderView open={cancel} onClose={() => setCancel(false)} onConfirm={async (reason) => {
        try { setData(await ApiClient.cancelMyOrder(order.id, reason)); toast.show("Đã huỷ đơn hàng"); } catch (e) { toast.show(errMsg(e), "error"); throw e; }
      }} />
    </Container>
  );
}
