// Design boundary class: frontend.views.CancelOrderView
// Hộp thoại nhập lý do huỷ đơn, dùng chung cho khách hàng (OrderDetailView) và nhân viên bán hàng (SalesOrderDetailView).
import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";

export interface CancelOrderViewProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  title?: string;
}

export default function CancelOrderView({ open, onClose, onConfirm, title = "Huỷ đơn hàng" }: CancelOrderViewProps) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  const go = async () => {
    setTouched(true);
    if (!reason.trim()) return;
    setBusy(true);
    try { await onConfirm(reason.trim()); setReason(""); setTouched(false); onClose(); } catch { /* caller already showed the error */ } finally { setBusy(false); }
  };
  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>Hành động này không thể hoàn tác. Vui lòng ghi rõ lý do.</DialogContentText>
        <TextField autoFocus fullWidth multiline minRows={2} label="Lý do huỷ" value={reason} onChange={(e) => setReason(e.target.value)} error={touched && !reason.trim()} helperText={touched && !reason.trim() ? "Nhập lý do huỷ đơn." : " "} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="primary" onClick={onClose} disabled={busy}>Giữ đơn</Button>
        <Button variant="contained" color="error" onClick={() => void go()} disabled={busy}>{busy ? "Đang huỷ…" : "Xác nhận huỷ"}</Button>
      </DialogActions>
    </Dialog>
  );
}
