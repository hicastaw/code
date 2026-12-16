import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { ApiClient } from "../api/ApiClient";
import type { OrderStatus, OrderSummary } from "../api/types";
import { Container, EmptyState, ErrorState, PageTitle, RowCard, StatusChip, TableSkeleton } from "../lib/kit";
import { useAsync } from "../lib/useAsync";
import { dateTime, methodLabel, statusLabel, statusOrder, vnd } from "../lib/format";
import { tokens } from "../lib/theme";

export function MyOrders() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync<OrderSummary[]>(() => ApiClient.listMyOrders(), []);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const list = (data ?? []).filter((o) => filter === "all" || o.status === filter).sort((a, b) => b.orderDate.localeCompare(a.orderDate));
  return (
    <Container sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle sub={data ? <span className="num">{data.length} đơn hàng</span> : undefined}>Đơn hàng của tôi</PageTitle>
      <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", mb: 2.5 }} role="group" aria-label="Lọc theo trạng thái">
        {(["all", ...statusOrder] as const).map((s) => (
          <Chip key={s} clickable label={s === "all" ? "Tất cả" : statusLabel[s]} onClick={() => setFilter(s)} aria-pressed={filter === s} variant={filter === s ? "filled" : "outlined"}
            sx={{ height: 32, ...(filter === s ? { background: tokens.ink, color: tokens.white, "&:hover": { background: tokens.ink } } : { borderColor: tokens.line }) }} />
        ))}
      </Box>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <TableSkeleton rows={4} cols={5} /> : list.length === 0 ? (
        <EmptyState title={filter === "all" ? "Bạn chưa có đơn hàng" : "Không có đơn hàng ở trạng thái này"} text={filter === "all" ? "Khi đặt hàng, đơn sẽ xuất hiện ở đây để bạn theo dõi." : undefined}
          action={<Button component={RouterLink} to="/" variant="contained">Bắt đầu mua sắm</Button>} />
      ) : (
        <>
        <Box component="ul" aria-label="Danh sách đơn hàng" sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", gap: 1.5, m: 0, p: 0 }}>
          {list.map((o) => (
            <RowCard key={o.id} title={<RouterLink to={`/orders/${o.id}`}>{o.orderCode}</RouterLink>} status={<StatusChip status={o.status} />}
              rows={[["Ngày đặt", dateTime(o.orderDate)], ["Thanh toán", methodLabel[o.paymentMethod]], ["Tổng tiền", vnd(o.total)]]}
              actions={<Button size="small" variant="outlined" color="primary" onClick={() => navigate(`/orders/${o.id}`)}>Xem đơn hàng</Button>} />
          ))}
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" }, overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px" }}>
          <Table aria-label="Danh sách đơn hàng" sx={{ minWidth: 640 }}>
            <TableHead><TableRow><TableCell>Mã đơn</TableCell><TableCell>Ngày đặt</TableCell><TableCell>Thanh toán</TableCell><TableCell align="right">Tổng tiền</TableCell><TableCell>Trạng thái</TableCell></TableRow></TableHead>
            <TableBody>
              {list.map((o) => (
                <TableRow key={o.id} hover tabIndex={0} onClick={() => navigate(`/orders/${o.id}`)} onKeyDown={(e) => e.key === "Enter" && navigate(`/orders/${o.id}`)} sx={{ cursor: "pointer", "&:focus-visible": { outline: `2px solid ${tokens.electronics}`, outlineOffset: -2 } }}>
                  <TableCell className="num" sx={{ fontWeight: 700 }}><RouterLink to={`/orders/${o.id}`} onClick={(e) => e.stopPropagation()}>{o.orderCode}</RouterLink></TableCell>
                  <TableCell className="num">{dateTime(o.orderDate)}</TableCell>
                  <TableCell>{methodLabel[o.paymentMethod]}</TableCell>
                  <TableCell align="right" className="num" sx={{ fontWeight: 700 }}>{vnd(o.total)}</TableCell>
                  <TableCell><StatusChip status={o.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        </>
      )}
    </Container>
  );
}
