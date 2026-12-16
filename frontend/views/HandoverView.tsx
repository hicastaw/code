// Design boundary class: frontend.views.HandoverView
// Bảng bàn giao đơn đã đóng gói cho GHN và xác nhận đã giao hàng.
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { ApiClient } from "../api/ApiClient";
import type { Order } from "../api/types";
import { dateTime } from "../lib/format";
import { useToast } from "../lib/state";
import { tokens } from "../lib/theme";
import { OrderLines } from "./PrepareListView";

export interface HandoverViewProps {
  mode: "packed" | "handed_over";
  orders: Order[];
  onUpdated: () => void;
}

export default function HandoverView({ mode, orders, onUpdated }: HandoverViewProps) {
  const toast = useToast();
  const [busy, setBusy] = useState<number | null>(null);
  const [tracking, setTracking] = useState<Record<number, string>>({});

  const handover = async (o: Order) => {
    setBusy(o.id);
    try {
      const r = await ApiClient.warehouseHandover(o.id);
      const code = r.shipment?.trackingCode ?? "";
      setTracking((t) => ({ ...t, [o.id]: code }));
      toast.show(`Đã bàn giao cho GHN. Mã vận đơn ${code}`);
      onUpdated();
    } catch (e) {
      toast.error(e);
    } finally {
      setBusy(null);
    }
  };

  const delivered = async (o: Order) => {
    setBusy(o.id);
    try {
      await ApiClient.warehouseDelivered(o.id);
      toast.show(`Đã xác nhận giao đơn ${o.orderCode}`);
      onUpdated();
    } catch (e) {
      toast.error(e);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Box sx={{ overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px" }}>
      <Table size="small" aria-label="Danh sách đơn bàn giao và đang giao" sx={{ minWidth: 760 }}>
        <TableHead><TableRow><TableCell>Mã đơn</TableCell><TableCell>Hàng cần lấy</TableCell><TableCell>Người nhận</TableCell><TableCell>Ngày đặt</TableCell><TableCell align="right">Thao tác</TableCell></TableRow></TableHead>
        <TableBody>
          {orders.map((o) => (
            <TableRow key={o.id} hover>
              <TableCell className="num" sx={{ fontWeight: 700 }}>{o.orderCode}</TableCell>
              <TableCell><OrderLines o={o} /></TableCell>
              <TableCell>{o.recipientName}<Typography variant="caption" component="div" color="text.secondary">{o.address}</Typography></TableCell>
              <TableCell className="num">{dateTime(o.orderDate)}</TableCell>
              <TableCell align="right">
                {mode === "packed"
                  ? <Button size="small" variant="contained" sx={{ whiteSpace: "nowrap" }} disabled={busy === o.id} onClick={() => void handover(o)}>Bàn giao GHN</Button>
                  : <Button size="small" variant="contained" sx={{ whiteSpace: "nowrap" }} disabled={busy === o.id} onClick={() => void delivered(o)}>Xác nhận đã giao</Button>}
                {(o.shipment?.trackingCode || tracking[o.id]) && <Typography variant="caption" className="num" component="div">Vận đơn {o.shipment?.trackingCode || tracking[o.id]}</Typography>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
