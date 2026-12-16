import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Add from "@mui/icons-material/Add";
import Search from "@mui/icons-material/Search";
import { ApiClient } from "../api/ApiClient";
import type { Role, Staff } from "../api/types";
import { EmptyState, ErrorState, PageTitle, RowCard, TableSkeleton } from "../lib/kit";
import { useAsync } from "../lib/useAsync";
import { dateOnly, roleLabel } from "../lib/format";
import { tokens } from "../lib/theme";
import AddStaffView from "./AddStaffView";
import EditStaffView from "./EditStaffView";
import LockStaffView from "./LockStaffView";

const STAFF_ROLES: Exclude<Role, "customer">[] = ["sales_staff", "warehouse_staff", "administrator"];

export default function AdminStaff() {
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [role, setRole] = useState<Role | "">("");
  useEffect(() => { const t = setTimeout(() => setDq(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  const { data, loading, error, reload } = useAsync<Staff[]>(() => ApiClient.listStaff(dq || undefined, role), [dq, role]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [lock, setLock] = useState<Staff | null>(null);

  return (
    <Box>
      <PageTitle sub="Tạo tài khoản, đổi vai trò và khoá hoặc mở khoá nhân viên." action={<Button variant="contained" startIcon={<Add />} onClick={() => setAdding(true)}>Thêm nhân viên</Button>}>Nhân viên</PageTitle>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 2 }}>
        <TextField value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã, tên, tên đăng nhập, email" sx={{ width: { xs: "100%", sm: 340 } }}
          slotProps={{ htmlInput: { "aria-label": "Tìm nhân viên" }, input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> } }} />
        <TextField select value={role} onChange={(e) => setRole(e.target.value as Role | "")} sx={{ minWidth: 220 }} slotProps={{ select: { displayEmpty: true }, htmlInput: { "aria-label": "Lọc theo vai trò" } }}>
          <MenuItem value="">Tất cả vai trò</MenuItem>
          {STAFF_ROLES.map((r) => <MenuItem key={r} value={r}>{roleLabel[r]}</MenuItem>)}
        </TextField>
      </Box>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? <TableSkeleton rows={6} cols={7} /> : !data?.length ? <EmptyState title="Không có nhân viên phù hợp" text="Đổi từ khoá hoặc vai trò, hoặc thêm nhân viên mới." /> : (
        <>
        <Box component="ul" aria-label="Danh sách nhân viên" sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", gap: 1.5, m: 0, p: 0, opacity: loading ? 0.6 : 1 }}>
          {data.map((s) => (
            <RowCard key={s.id} title={`${s.fullName} · ${s.employeeCode}`}
              status={<Chip size="small" label={s.status === "locked" ? "Đã khoá" : "Hoạt động"} sx={{ fontWeight: 700, background: s.status === "locked" ? tokens.statusDanger.bg : tokens.statusSuccess.bg, color: s.status === "locked" ? tokens.statusDanger.fg : tokens.statusSuccess.fg }} />}
              rows={[["Tên đăng nhập", s.username], ["Vai trò", roleLabel[s.role]], ["Ngày vào làm", dateOnly(s.hireDate)], ["Liên hệ", `${s.email} · ${s.phone}`]]}
              actions={<>
                <Button size="small" color="primary" variant="outlined" onClick={() => setEditing(s)}>Sửa</Button>
                <Button size="small" variant="outlined" color={s.status === "locked" ? "primary" : "error"} onClick={() => setLock(s)}>{s.status === "locked" ? "Mở khoá" : "Khoá"}</Button>
              </>} />
          ))}
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" }, overflowX: "auto", border: `1px solid ${tokens.hairline}`, borderRadius: "6px", opacity: loading ? 0.6 : 1 }}>
          <Table size="small" aria-label="Danh sách nhân viên" sx={{ minWidth: 900 }}>
            <TableHead><TableRow><TableCell>Mã NV</TableCell><TableCell>Họ tên</TableCell><TableCell>Tên đăng nhập</TableCell><TableCell>Vai trò</TableCell><TableCell>Ngày vào làm</TableCell><TableCell>Liên hệ</TableCell><TableCell>Trạng thái</TableCell><TableCell align="right">Thao tác</TableCell></TableRow></TableHead>
            <TableBody>
              {data.map((s) => (
                <TableRow key={s.id} hover sx={{ opacity: s.status === "locked" ? 0.7 : 1 }}>
                  <TableCell className="num" sx={{ fontWeight: 700 }}>{s.employeeCode}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{s.fullName}</TableCell>
                  <TableCell>{s.username}</TableCell>
                  <TableCell>{roleLabel[s.role]}</TableCell>
                  <TableCell className="num">{dateOnly(s.hireDate)}</TableCell>
                  <TableCell>{s.email}<Typography variant="caption" component="div" color="text.secondary" className="num">{s.phone}</Typography></TableCell>
                  <TableCell>
                    <Chip size="small" label={s.status === "locked" ? "Đã khoá" : "Hoạt động"} sx={{ fontWeight: 700, background: s.status === "locked" ? tokens.statusDanger.bg : tokens.statusSuccess.bg, color: s.status === "locked" ? tokens.statusDanger.fg : tokens.statusSuccess.fg }} />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Button size="small" color="primary" onClick={() => setEditing(s)}>Sửa</Button>
                    <Button size="small" color={s.status === "locked" ? "primary" : "error"} onClick={() => setLock(s)}>{s.status === "locked" ? "Mở khoá" : "Khoá"}</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        </>
      )}
      <AddStaffView open={adding} onClose={() => setAdding(false)} onSaved={reload} />
      <EditStaffView staff={editing} onClose={() => setEditing(null)} onSaved={reload} />
      <LockStaffView staff={lock} onClose={() => setLock(null)} onUpdated={reload} />
    </Box>
  );
}
