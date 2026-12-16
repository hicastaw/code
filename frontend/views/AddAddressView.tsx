// Design boundary class: frontend.views.AddAddressView
// Hộp thoại thêm địa chỉ giao hàng mới (inRecipientName, inPhone, inAddress, subSave).
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import TextField from "@mui/material/TextField";
import { ApiClient } from "../api/ApiClient";
import type { NewAddress, ShippingAddress } from "../api/types";
import { errMsg } from "../lib/state";

export interface AddAddressViewProps {
  open: boolean;
  onClose: () => void;
  onSaved: (address: ShippingAddress) => void;
}

export default function AddAddressView({ open, onClose, onSaved }: AddAddressViewProps) {
  const [f, setF] = useState<NewAddress>({ recipientName: "", phone: "", address: "", isDefault: false });
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setF({ recipientName: "", phone: "", address: "", isDefault: false });
      setTouched(false);
      setErr(null);
    }
  }, [open]);

  const e = {
    recipientName: f.recipientName.trim() ? "" : "Nhập họ tên người nhận.",
    phone: /^(0|\+84)\d{9}$/.test(f.phone.replace(/\s/g, "")) ? "" : "Số điện thoại gồm 10 chữ số, ví dụ 0903123456.",
    address: f.address.trim().length >= 10 ? "" : "Nhập địa chỉ đầy đủ: số nhà, đường, phường/xã, quận/huyện, tỉnh/thành.",
  };
  const bad = Object.values(e).some(Boolean);

  const save = async () => {
    setTouched(true);
    if (bad) return;
    setBusy(true);
    setErr(null);
    try {
      onSaved(await ApiClient.addAddress({ ...f, phone: f.phone.replace(/\s/g, ""), recipientName: f.recipientName.trim(), address: f.address.trim() }));
      onClose();
    } catch (x) {
      setErr(errMsg(x));
    } finally {
      setBusy(false);
    }
  };

  const field = (k: "recipientName" | "phone" | "address", label: string, attr: string, extra: object = {}) => (
    <TextField label={label} value={f[k]} onChange={(ev) => setF({ ...f, [k]: ev.target.value })} error={touched && !!e[k]} helperText={touched && e[k] ? e[k] : " "} slotProps={{ htmlInput: { "data-attr": attr } }} fullWidth {...extra} />
  );

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="add-address-title">
      <DialogTitle id="add-address-title">Thêm địa chỉ giao hàng</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 0.5, pt: "8px !important" }}>
        {err && <Alert severity="error" sx={{ mb: 1 }}>{err}</Alert>}
        {field("recipientName", "Họ tên người nhận", "inRecipientName")}
        {field("phone", "Số điện thoại", "inPhone", { type: "tel", autoComplete: "tel" })}
        {field("address", "Địa chỉ", "inAddress", { multiline: true, minRows: 2 })}
        <FormControlLabel control={<Checkbox checked={f.isDefault} onChange={(ev) => setF({ ...f, isDefault: ev.target.checked })} />} label="Đặt làm địa chỉ mặc định" />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="primary" disabled={busy}>Huỷ</Button>
        <Button data-attr="subSave" variant="contained" onClick={() => void save()} disabled={busy}>{busy ? "Đang lưu…" : "Lưu địa chỉ"}</Button>
      </DialogActions>
    </Dialog>
  );
}
