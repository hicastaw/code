import { useState } from "react";
import { Link as RouterLink, useParams, useSearchParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Check from "@mui/icons-material/Check";
import Close from "@mui/icons-material/Close";
import { ApiClient } from "../api/ApiClient";
import type { PaymentResult as PR } from "../api/types";
import { Container, ErrorState, KV, TableSkeleton } from "../lib/kit";
import { useAsync } from "../lib/useAsync";
import { dateTime, methodLabel, vnd } from "../lib/format";
import { errMsg, useToast } from "../lib/state";
import { tokens } from "../lib/theme";

// PaymentResultView: outOrderCode, outPaymentStatus, outMessage, subRetryPayment
export default function PaymentResult() {
  const [params] = useSearchParams();
  const orderId = Number(params.get("orderId"));
  const { data, loading, error, reload } = useAsync<PR>(() => ApiClient.getPaymentResult(orderId), [orderId]);
  const [retrying, setRetrying] = useState(false);
  const toast = useToast();
  useParams();

  if (loading) return <Container max={720} sx={{ py: 5 }}><TableSkeleton rows={4} cols={2} /></Container>;
  if (error || !data) return <Container max={720} sx={{ py: 5 }}><ErrorState error={error ?? new Error("Không tải được kết quả thanh toán.")} onRetry={reload} /></Container>;

  const { order, payment, success } = data;
  const status = success ? (order.paymentMethod === "cod" ? "Đặt hàng thành công, thanh toán khi nhận hàng" : "Thanh toán thành công") : "Thanh toán chưa thành công";
  const message = success
    ? order.paymentMethod === "cod" ? "Nova đã nhận đơn. Bạn sẽ trả tiền mặt cho nhân viên giao hàng, đơn đang chờ nhân viên xác nhận." : "Nova đã nhận được tiền. Đơn hàng đang chờ nhân viên xác nhận."
    : "Giao dịch chưa hoàn tất nên đơn hàng chưa được xác nhận. Bạn có thể thử thanh toán lại hoặc huỷ đơn trong mục Đơn hàng của tôi.";
  const retry = async () => {
    setRetrying(true);
    try { const r = await ApiClient.retryPayment(order.id); window.location.assign(r.paymentUrl); } catch (e) { toast.show(errMsg(e), "error"); setRetrying(false); }
  };
  const color = success ? tokens.ink : tokens.error;

  return (
    <Container max={720} sx={{ py: { xs: 3, md: 6 } }}>
      <Box sx={{ position: "relative", background: color, color: tokens.white, borderRadius: "6px 6px 0 0", px: { xs: 3, md: 5 }, pt: 9, pb: 4,
        "&::before": { content: '""', position: "absolute", top: 14, left: "50%", ml: "-34px", width: 68, height: 22, borderRadius: "24px", background: tokens.white, boxShadow: "inset 0 2px 0 rgba(0,0,0,.18)" } }}>
        <Box sx={{ width: 48, height: 48, borderRadius: "50%", background: tokens.white, color, display: "flex", alignItems: "center", justifyContent: "center", mb: 2 }}>{success ? <Check /> : <Close />}</Box>
        <Typography variant="h3" component="h1" data-attr="outPaymentStatus" role="status" sx={{ fontSize: { xs: "1.5rem", md: "2rem" } }}>{status}</Typography>
        <Typography data-attr="outMessage" sx={{ mt: 1, maxWidth: 520, color: tokens.white }}>{message}</Typography>
      </Box>
      <Box sx={{ border: `1.5px solid ${tokens.ink}`, borderTop: 0, borderRadius: "0 0 6px 6px", p: { xs: 2.5, md: 4 } }}>
        <KV k="Mã đơn hàng" v={<span data-attr="outOrderCode">{order.orderCode}</span>} strong />
        <KV k="Ngày đặt" v={dateTime(order.orderDate)} />
        <KV k="Hình thức" v={methodLabel[order.paymentMethod]} />
        {payment?.transactionId && <KV k="Mã giao dịch" v={payment.transactionId} />}
        <KV k="Số tiền" v={vnd(order.total)} strong />
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mt: 3 }}>
          {!success && order.paymentMethod === "vnpay" && order.status === "pending_payment" && (
            <Button data-attr="subRetryPayment" variant="contained" onClick={() => void retry()} disabled={retrying}>{retrying ? "Đang chuyển tới VNPay…" : "Thanh toán lại"}</Button>
          )}
          <Button component={RouterLink} to={`/orders/${order.id}`} variant={success ? "contained" : "outlined"} color="primary">Xem đơn hàng</Button>
          <Button component={RouterLink} to="/" color="primary">Tiếp tục mua sắm</Button>
        </Box>
      </Box>
    </Container>
  );
}
