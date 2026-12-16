// Design boundary class: frontend.views.StockView
// Màn hình quản lý tồn kho: tìm sản phẩm, nhập kho, xuất kho và điều chỉnh kiểm kê.
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Search from "@mui/icons-material/Search";
import { ApiClient } from "../api/ApiClient";
import type { StockAdjust, StockRow } from "../api/types";
import { EmptyState, ErrorState, PageTitle, TableSkeleton } from "../lib/kit";
import { ShelfDot } from "../lib/Product";
import { useAsync } from "../lib/useAsync";
import { vnd } from "../lib/format";
import { errMsg, useToast } from "../lib/state";
import { tokens } from "../lib/theme";

export default function StockView() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  useEffect(() => { const t = setTimeout(() => setDq(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const { data, loading, error, reload } = useAsync<StockRow[]>(() => ApiClient.warehouseStock(dq || undefined), [dq]);
  const [row, setRow] = useState<StockRow | null>(null);
  const [type, setType] = useState<StockAdjust["type"]>("receipt");
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const n = Number(qty);
  const okQty = type === "adjustment" ? Number.isInteger(n) && n !== 0 : Number.isInteger(n) && n > 0;
  const bad = !okQty || !reason.trim();

  const save = async () => {
    setTouched(true);
    if (bad || !row) return;
    setBusy(true);
    setErr(null);
    try {
      await ApiClient.warehouseAdjustStock({ productId: row.product.id, type, quantity: n, reason: reason.trim() });
      toast.show("Đã cập nhật tồn kho");
      setRow(null);
      reload();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <PageTitle sub="Nhập thêm hoặc xuất bớt hàng khi kiểm kho.">Tồn kho</PageTitle>
      <TextField value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc mã SKU" sx={{ width: { xs: "100%", sm: 340 }, mb: 2 }}
        slotProps={{ htmlInput: { "aria-label": "Tìm sản phẩm trong kho" }, input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> } }} />
      {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? <TableSkeleton rows={8} cols={6} /> : !data?.length ? <EmptyState title="Không tìm thấy sản phẩm" text="Thử tên hoặc mã SKU khác." /> : (
        <Box sx={{ overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px", opacity: loading ? 0.6 : 1 }}>
          <Table size="small" aria-label="Tồn kho" sx={{ minWidth: 760 }}>
            <TableHead><TableRow><TableCell>SKU</TableCell><TableCell>Sản phẩm</TableCell><TableCell align="right">Giá</TableCell><TableCell align="right">Tồn kho</TableCell><TableCell align="right">Đã giữ</TableCell><TableCell align="right">Có thể bán</TableCell><TableCell align="right">Thao tác</TableCell></TableRow></TableHead>
            <TableBody>
              {data.map((r) => (
                <TableRow key={r.product.id} hover>
                  <TableCell className="num"><ShelfDot type={r.product.type} /> <Box component="span" sx={{ ml: 0.5 }}>{r.product.sku}</Box></TableCell>
                  <TableCell sx={{ fontWeight: 600, maxWidth: 360 }}>{r.product.name}</TableCell>
                  <TableCell align="right" className="num">{vnd(r.product.price)}</TableCell>
                  <TableCell align="right" className="num">{r.stockQuantity}</TableCell>
                  <TableCell align="right" className="num">{r.reservedQuantity}</TableCell>
                  <TableCell align="right" className="num" sx={{ fontWeight: 700, color: r.available === 0 ? "error.main" : undefined }}>{r.available}</TableCell>
                  <TableCell align="right"><Button size="small" variant="outlined" color="primary" onClick={() => { setRow(r); setType("receipt"); setQty(""); setReason(""); setTouched(false); setErr(null); }}>Điều chỉnh</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
      <Dialog open={!!row} onClose={() => !busy && setRow(null)} fullWidth maxWidth="xs">
        <DialogTitle>Điều chỉnh tồn kho</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: "8px !important" }}>
          <Typography sx={{ fontWeight: 600 }}>{row?.product.name}</Typography>
          <Typography variant="body2" color="text.secondary" className="num">Tồn hiện tại {row?.stockQuantity}, có thể bán {row?.available}</Typography>
          {err && <ErrorState error={err} />}
          <TextField select label="Loại điều chỉnh" value={type} onChange={(e) => setType(e.target.value as StockAdjust["type"])}>
            <MenuItem value="receipt">Nhập kho (tăng)</MenuItem><MenuItem value="issue">Xuất kho (giảm)</MenuItem><MenuItem value="adjustment">Điều chỉnh kiểm kê (± chênh lệch)</MenuItem>
          </TextField>
          <TextField label="Số lượng" value={qty} onChange={(e) => setQty(e.target.value.replace(type === "adjustment" ? /[^\d-]/g : /\D/g, ""))} error={touched && !okQty} helperText={touched && !okQty ? (type === "adjustment" ? "Nhập số nguyên khác 0 (âm để giảm)." : "Nhập số nguyên lớn hơn 0.") : " "} slotProps={{ htmlInput: { inputMode: "numeric" } }} />
          <TextField label="Lý do" value={reason} onChange={(e) => setReason(e.target.value)} error={touched && !reason.trim()} helperText={touched && !reason.trim() ? "Nhập lý do điều chỉnh." : " "} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}><Button color="primary" onClick={() => setRow(null)} disabled={busy}>Huỷ</Button><Button variant="contained" onClick={() => void save()} disabled={busy}>{busy ? "Đang lưu…" : "Lưu"}</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
