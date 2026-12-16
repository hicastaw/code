import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { ApiClient } from "../api/ApiClient";
import type { Order } from "../api/types";
import { EmptyState, ErrorState, PageTitle, TableSkeleton } from "../lib/kit";
import { ShelfDot } from "../lib/Product";
import { useAsync } from "../lib/useAsync";
import { dateTime } from "../lib/format";
import { tokens } from "../lib/theme";
import PackingView from "./PackingView";
import HandoverView from "./HandoverView";

export function OrderLines({ o }: { o: Order }) {
  return (
    <Box>
      {o.items.map((i, k) => (
        <Typography key={k} variant="body2" sx={{ display: "flex", gap: 1, alignItems: "center", maxWidth: 460 }}>
          <ShelfDot type={i.product.type} /> <Box component="span" title={i.product.name} sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>{i.product.name}</Box> <Box component="span" className="num" sx={{ color: tokens.muted, flex: "none", whiteSpace: "nowrap" }}>× {i.quantity}</Box>
        </Typography>
      ))}
    </Box>
  );
}

export function WarehouseOrders() {
  const [tab, setTab] = useState<"to_prepare" | "packed" | "handed_over">("to_prepare");
  const { data, loading, error, reload } = useAsync<Order[]>(() => ApiClient.warehouseOrders(tab), [tab]);
  const [packing, setPacking] = useState<Order | null>(null);

  return (
    <Box>
      <PageTitle sub="Đóng gói đơn đã xác nhận, rồi bàn giao cho đơn vị vận chuyển.">Chuẩn bị hàng</PageTitle>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: `1px solid ${tokens.hairline}` }}>
        <Tab value="to_prepare" label="Cần chuẩn bị" /><Tab value="packed" label="Đã đóng gói, chờ bàn giao" /><Tab value="handed_over" label="Đang giao" />
      </Tabs>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <TableSkeleton rows={4} cols={5} /> : !data?.length ? (
        <EmptyState title={tab === "to_prepare" ? "Không có đơn cần chuẩn bị" : tab === "packed" ? "Không có đơn chờ bàn giao" : "Không có đơn đang giao"} text={tab === "to_prepare" ? "Đơn mới được nhân viên bán hàng xác nhận sẽ xuất hiện ở đây." : tab === "packed" ? "Đơn đã đóng gói sẽ xuất hiện ở đây để bàn giao." : "Đơn đã bàn giao cho GHN sẽ xuất hiện ở đây để xác nhận đã giao."} />
      ) : tab === "to_prepare" ? (
        <Box sx={{ overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px" }}>
          <Table size="small" aria-label="Danh sách đơn kho" sx={{ minWidth: 760 }}>
            <TableHead><TableRow><TableCell>Mã đơn</TableCell><TableCell>Hàng cần lấy</TableCell><TableCell>Người nhận</TableCell><TableCell>Ngày đặt</TableCell><TableCell align="right">Thao tác</TableCell></TableRow></TableHead>
            <TableBody>
              {data.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell className="num" sx={{ fontWeight: 700 }}>{o.orderCode}</TableCell>
                  <TableCell><OrderLines o={o} /></TableCell>
                  <TableCell>{o.recipientName}<Typography variant="caption" component="div" color="text.secondary">{o.address}</Typography></TableCell>
                  <TableCell className="num">{dateTime(o.orderDate)}</TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="contained" sx={{ whiteSpace: "nowrap" }} onClick={() => setPacking(o)}>Đóng gói</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : (
        <HandoverView mode={tab} orders={data} onUpdated={reload} />
      )}
      <PackingView order={packing} onClose={() => setPacking(null)} onPacked={reload} />
    </Box>
  );
}
