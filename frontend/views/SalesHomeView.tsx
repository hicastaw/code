import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Search from "@mui/icons-material/Search";
import { ApiClient } from "../api/ApiClient";
import type { OrderStatus, OrderSummary } from "../api/types";
import { EmptyState, ErrorState, PageTitle, RowCard, StatusChip, TableSkeleton } from "../lib/kit";
import { useAsync } from "../lib/useAsync";
import { dateTime, statusLabel, statusOrder, vnd } from "../lib/format";
import { useToast } from "../lib/state";
import { tokens } from "../lib/theme";

export function SalesOrders() {
  const navigate = useNavigate();
  const toast = useToast();
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  useEffect(() => { const t = setTimeout(() => setDq(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const { data, loading, error, reload, setData } = useAsync<OrderSummary[]>(() => ApiClient.salesOrders(status || undefined, dq || undefined), [status, dq]);
  const [busy, setBusy] = useState<number | null>(null);

  const confirm = async (o: OrderSummary) => {
    setBusy(o.id);
    try { await ApiClient.salesConfirm(o.id); toast.show(`Đã xác nhận đơn ${o.orderCode}`); reload(); } catch (e) { toast.error(e); } finally { setBusy(null); }
  };
  void setData;
  return (
    <Box>
      <PageTitle sub="Xác nhận hoặc huỷ các đơn khách vừa đặt.">Đơn hàng</PageTitle>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center", mb: 2 }}>
        <TextField value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã đơn, tên, số điện thoại" sx={{ width: { xs: "100%", sm: 340 } }}
          slotProps={{ htmlInput: { "aria-label": "Tìm đơn hàng" }, input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> } }} />
        <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }} role="group" aria-label="Lọc theo trạng thái">
          {(["", ...statusOrder] as const).map((s) => (
            <Chip key={s || "all"} clickable label={s ? statusLabel[s] : "Tất cả"} onClick={() => setStatus(s)} aria-pressed={status === s} variant={status === s ? "filled" : "outlined"}
              sx={{ height: 30, ...(status === s ? { background: tokens.ink, color: tokens.white, "&:hover": { background: tokens.ink } } : { borderColor: tokens.line }) }} />
          ))}
        </Box>
      </Box>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? <TableSkeleton rows={7} cols={6} /> : !data?.length ? (
        <EmptyState title="Không có đơn hàng phù hợp" text="Đổi trạng thái hoặc từ khoá tìm kiếm để xem đơn khác." />
      ) : (
        <>
        <Box component="ul" aria-label="Danh sách đơn hàng" sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", gap: 1.5, m: 0, p: 0, opacity: loading ? 0.6 : 1 }}>
          {data.map((o) => (
            <RowCard key={o.id} title={<RouterLink to={`/staff/sales/orders/${o.id}`}>{o.orderCode}</RouterLink>} status={<StatusChip status={o.status} />}
              rows={[["Ngày đặt", dateTime(o.orderDate)], ["Người nhận", `${o.recipientName} · ${o.phone}`], ["Thanh toán", o.paymentMethod === "cod" ? "COD" : "VNPay"], ["Tổng tiền", vnd(o.total)]]}
              actions={<>
                <Button size="small" color="primary" variant="outlined" onClick={() => navigate(`/staff/sales/orders/${o.id}`)}>Xem</Button>
                {o.status === "pending_confirmation" && <Button size="small" variant="contained" disabled={busy === o.id} onClick={() => void confirm(o)}>Xác nhận</Button>}
              </>} />
          ))}
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" }, overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px", opacity: loading ? 0.6 : 1, transition: "opacity 120ms" }}>
          <Table size="small" aria-label="Danh sách đơn hàng" sx={{ minWidth: 820 }}>
            <TableHead>
              <TableRow><TableCell>Mã đơn</TableCell><TableCell>Ngày đặt</TableCell><TableCell>Người nhận</TableCell><TableCell>Thanh toán</TableCell><TableCell align="right">Tổng tiền</TableCell><TableCell>Trạng thái</TableCell><TableCell align="right">Thao tác</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {data.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell className="num" sx={{ fontWeight: 700 }}><RouterLink to={`/staff/sales/orders/${o.id}`}>{o.orderCode}</RouterLink></TableCell>
                  <TableCell className="num">{dateTime(o.orderDate)}</TableCell>
                  <TableCell>{o.recipientName}<Typography variant="caption" component="div" color="text.secondary" className="num">{o.phone}</Typography></TableCell>
                  <TableCell>{o.paymentMethod === "cod" ? "COD" : "VNPay"}</TableCell>
                  <TableCell align="right" className="num" sx={{ fontWeight: 700 }}>{vnd(o.total)}</TableCell>
                  <TableCell><StatusChip status={o.status} /></TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Button size="small" color="primary" onClick={() => navigate(`/staff/sales/orders/${o.id}`)}>Xem</Button>
                    {o.status === "pending_confirmation" && <Button size="small" variant="contained" disabled={busy === o.id} onClick={() => void confirm(o)} sx={{ ml: 0.5 }}>Xác nhận</Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        </>
      )}
    </Box>
  );
}
