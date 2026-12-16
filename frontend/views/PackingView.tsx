// Design boundary class: frontend.views.PackingView
// Hộp thoại đóng gói đơn hàng: đối chiếu sản phẩm và nhập khối lượng kiện hàng (kg).
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { ApiClient } from "../api/ApiClient";
import type { Order } from "../api/types";
import { errMsg, useToast } from "../lib/state";
import { OrderLines } from "./PrepareListView";

export interface PackingViewProps {
  order: Order | null;
  onClose: () => void;
  onPacked: () => void;
}

export default function PackingView({ order, onClose, onPacked }: PackingViewProps) {
  const toast = useToast();
  const [weight, setWeight] = useState("");
  const [werr, setWerr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (order) {
      setWeight("");
      setWerr(null);
    }
  }, [order]);

  const pack = async () => {
    if (!order) return;
    const w = Number(weight.replace(",", "."));
    if (!(w > 0)) {
      setWerr("Nhập khối lượng lớn hơn 0 (kg).");
      return;
    }
    setBusy(true);
    try {
      await ApiClient.warehousePack(order.id, w);
      toast.show(`Đã đóng gói đơn ${order.orderCode}`);
      onClose();
      onPacked();
    } catch (e) {
      setWerr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!order} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Đóng gói đơn {order?.orderCode}</DialogTitle>
      <DialogContent sx={{ pt: "8px !important" }}>
        {order && <Box sx={{ mb: 2 }}><OrderLines o={order} /></Box>}
        <TextField autoFocus fullWidth label="Khối lượng kiện hàng" value={weight} onChange={(e) => { setWeight(e.target.value); setWerr(null); }} error={!!werr} helperText={werr ?? "Cân cả kiện đã đóng gói, đơn vị kilogram."}
          slotProps={{ htmlInput: { inputMode: "decimal" }, input: { endAdornment: <InputAdornment position="end">kg</InputAdornment> } }} onKeyDown={(e) => e.key === "Enter" && void pack()} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="primary" onClick={onClose} disabled={busy}>Huỷ</Button>
        <Button variant="contained" disabled={busy} onClick={() => void pack()}>Xác nhận đóng gói</Button>
      </DialogActions>
    </Dialog>
  );
}
