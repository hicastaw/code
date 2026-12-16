// Design boundary class: frontend.views.AddStaffView
// Hộp thoại tạo tài khoản nhân viên mới.
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { ApiClient } from "../api/ApiClient";
import type { Role, StaffInput } from "../api/types";
import { ErrorState } from "../lib/kit";
import { roleLabel } from "../lib/format";
import { errMsg, useToast } from "../lib/state";

const STAFF_ROLES: Exclude<Role, "customer">[] = ["sales_staff", "warehouse_staff", "administrator"];
const empty: StaffInput = { employeeCode: "", hireDate: "", username: "", fullName: "", email: "", phone: "", role: "sales_staff", password: "" };

export interface AddStaffViewProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function AddStaffView({ open, onClose, onSaved }: AddStaffViewProps) {
  const toast = useToast();
  const [f, setF] = useState<StaffInput>(empty);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setF(empty);
    setTouched(false);
    setErr(null);
  }, [open]);

  const e = {
    employeeCode: f.employeeCode.trim() ? "" : "Nhập mã nhân viên.",
    hireDate: /^\d{4}-\d{2}-\d{2}$/.test(f.hireDate) ? "" : "Chọn ngày vào làm.",
    username: /^[a-z0-9._]{3,}$/.test(f.username) ? "" : "Tối thiểu 3 ký tự: chữ thường, số, dấu chấm hoặc gạch dưới.",
    fullName: f.fullName.trim() ? "" : "Nhập họ tên.",
    email: /^\S+@\S+\.\S+$/.test(f.email) ? "" : "Email chưa đúng định dạng.",
    phone: /^(0|\+84)\d{9}$/.test(f.phone) ? "" : "Số điện thoại gồm 10 chữ số.",
    password: (f.password ?? "").length >= 6 ? "" : "Mật khẩu tối thiểu 6 ký tự.",
  };
  const bad = Object.values(e).some(Boolean);

  const save = async () => {
    setTouched(true);
    if (bad) return;
    setBusy(true);
    setErr(null);
    try {
      await ApiClient.createStaff(f);
      toast.show("Đã thêm nhân viên");
      onSaved();
      onClose();
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  const tf = (k: keyof StaffInput, label: string, extra: object = {}) => (
    <TextField label={label} value={f[k] ?? ""} onChange={(ev) => setF({ ...f, [k]: ev.target.value })} error={touched && !!e[k as keyof typeof e]} helperText={touched && e[k as keyof typeof e] ? e[k as keyof typeof e] : " "} fullWidth {...extra} />
  );

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Thêm nhân viên</DialogTitle>
      <DialogContent sx={{ pt: "8px !important" }}>
        {err && <Box sx={{ mb: 1.5 }}><ErrorState error={err} /></Box>}
        <Box sx={{ display: "grid", gap: 0.5, columnGap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
          {tf("employeeCode", "Mã nhân viên")}
          {tf("hireDate", "Ngày vào làm", { type: "date", slotProps: { inputLabel: { shrink: true } } })}
          {tf("fullName", "Họ tên", { sx: { gridColumn: { sm: "1 / -1" } } })}
          {tf("username", "Tên đăng nhập")}
          {tf("role", "Vai trò", { select: true, children: STAFF_ROLES.map((r) => <MenuItem key={r} value={r}>{roleLabel[r]}</MenuItem>) })}
          {tf("email", "Email", { type: "email" })}
          {tf("phone", "Số điện thoại", { type: "tel" })}
          {tf("password", "Mật khẩu ban đầu", { type: "password", autoComplete: "new-password" })}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="primary" onClick={onClose} disabled={busy}>Huỷ</Button>
        <Button variant="contained" onClick={() => void save()} disabled={busy}>{busy ? "Đang lưu…" : "Lưu"}</Button>
      </DialogActions>
    </Dialog>
  );
}
