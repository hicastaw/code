// Design boundary class: frontend.views.EditStaffView
// Hộp thoại cập nhật thông tin và vai trò nhân viên.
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
import type { Role, Staff, StaffInput } from "../api/types";
import { ErrorState } from "../lib/kit";
import { roleLabel } from "../lib/format";
import { errMsg, useToast } from "../lib/state";

const STAFF_ROLES: Exclude<Role, "customer">[] = ["sales_staff", "warehouse_staff", "administrator"];
const empty: StaffInput = { employeeCode: "", hireDate: "", username: "", fullName: "", email: "", phone: "", role: "sales_staff", password: "" };

export interface EditStaffViewProps {
  staff: Staff | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditStaffView({ staff, onClose, onSaved }: EditStaffViewProps) {
  const toast = useToast();
  const [f, setF] = useState<StaffInput>(empty);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!staff) return;
    setF({
      employeeCode: staff.employeeCode,
      hireDate: staff.hireDate.slice(0, 10),
      username: staff.username,
      fullName: staff.fullName,
      email: staff.email,
      phone: staff.phone,
      role: staff.role,
      password: "",
    });
    setTouched(false);
    setErr(null);
  }, [staff]);

  const e = {
    employeeCode: f.employeeCode.trim() ? "" : "Nhập mã nhân viên.",
    hireDate: /^\d{4}-\d{2}-\d{2}$/.test(f.hireDate) ? "" : "Chọn ngày vào làm.",
    fullName: f.fullName.trim() ? "" : "Nhập họ tên.",
    email: /^\S+@\S+\.\S+$/.test(f.email) ? "" : "Email chưa đúng định dạng.",
    phone: /^(0|\+84)\d{9}$/.test(f.phone) ? "" : "Số điện thoại gồm 10 chữ số.",
  };
  const bad = Object.values(e).some(Boolean);

  const save = async () => {
    setTouched(true);
    if (bad || !staff) return;
    setBusy(true);
    setErr(null);
    try {
      const { username: _u, password: _p, ...rest } = f;
      await ApiClient.updateStaff(staff.id, rest);
      toast.show("Đã cập nhật nhân viên");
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
    <Dialog open={!!staff} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Sửa nhân viên</DialogTitle>
      <DialogContent sx={{ pt: "8px !important" }}>
        {err && <Box sx={{ mb: 1.5 }}><ErrorState error={err} /></Box>}
        <Box sx={{ display: "grid", gap: 0.5, columnGap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
          {tf("employeeCode", "Mã nhân viên")}
          {tf("hireDate", "Ngày vào làm", { type: "date", slotProps: { inputLabel: { shrink: true } } })}
          {tf("fullName", "Họ tên", { sx: { gridColumn: { sm: "1 / -1" } } })}
          {tf("username", "Tên đăng nhập", { disabled: true })}
          {tf("role", "Vai trò", { select: true, children: STAFF_ROLES.map((r) => <MenuItem key={r} value={r}>{roleLabel[r]}</MenuItem>) })}
          {tf("email", "Email", { type: "email" })}
          {tf("phone", "Số điện thoại", { type: "tel" })}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="primary" onClick={onClose} disabled={busy}>Huỷ</Button>
        <Button variant="contained" onClick={() => void save()} disabled={busy}>{busy ? "Đang lưu…" : "Lưu"}</Button>
      </DialogActions>
    </Dialog>
  );
}
