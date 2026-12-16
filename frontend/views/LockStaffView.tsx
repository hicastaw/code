// Design boundary class: frontend.views.LockStaffView
// Hộp thoại xác nhận khoá hoặc mở khoá tài khoản nhân viên.
import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { ApiClient } from "../api/ApiClient";
import type { Staff } from "../api/types";
import { useToast } from "../lib/state";

export interface LockStaffViewProps {
  staff: Staff | null;
  onClose: () => void;
  onUpdated: () => void;
}

export default function LockStaffView({ staff, onClose, onUpdated }: LockStaffViewProps) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!staff) return;
    setBusy(true);
    try {
      if (staff.status === "locked") await ApiClient.unlockStaff(staff.id);
      else await ApiClient.lockStaff(staff.id);
      toast.show(staff.status === "locked" ? "Đã mở khoá tài khoản" : "Đã khoá tài khoản");
      onClose();
      onUpdated();
    } catch (e) {
      toast.error(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!staff} onClose={() => !busy && onClose()} maxWidth="xs" fullWidth>
      <DialogTitle>{staff?.status === "locked" ? "Mở khoá tài khoản?" : "Khoá tài khoản?"}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {staff?.status === "locked"
            ? `${staff?.fullName} sẽ đăng nhập lại được.`
            : `${staff?.fullName} sẽ không đăng nhập được cho đến khi được mở khoá.`}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="primary" onClick={onClose} disabled={busy}>Huỷ</Button>
        <Button variant="contained" color={staff?.status === "locked" ? "primary" : "error"} onClick={() => void toggle()} disabled={busy}>
          {staff?.status === "locked" ? "Mở khoá" : "Khoá"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
