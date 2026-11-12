// Log In and Manage Staff Accounts: LoginView, AdminHomeView, StaffListView, AddStaffView, EditStaffView, LockStaffView.
import {
  AppBar, Avatar, Box, Card, CardActionArea, Container, Divider, Paper, Toolbar, Radio, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Typography,
} from "@mui/material";
import { useNova, useView, type E } from "../nova";
import { Badge, Btn, Empty, Facts, Field, FormError, Modal, PageHead, ROLE, SelectField, Sign, T } from "../kit";
import { Logo, OfficeShell } from "../shell";
import { C, enter, rise } from "../theme";
import { Tile } from "./staff";

const DEMO = [["an.nv", "an", "Khách hàng"], ["dung.pt", "dung", "Nhân viên bán hàng"], ["binh.tt", "binh", "Nhân viên kho"], ["admin", "admin", "Quản trị viên"]];

export function LoginView() {
  const v = useView();
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: C.white }}>
      <AppBar position="static" elevation={0} color="inherit" sx={{ bgcolor: C.white, color: C.ink }}>
        <Container maxWidth="lg"><Toolbar disableGutters sx={{ minHeight: { xs: 60, md: 68 } }}><Logo /></Toolbar></Container>
      </AppBar>
      <Container maxWidth="lg" sx={{ display: "flex", justifyContent: "center", py: { xs: 3, md: 6 } }}>
        <Paper
          elevation={0} onKeyDown={(e) => e.key === "Enter" && v.act("subLogin")}
          sx={{ width: "100%", maxWidth: 440, p: { xs: 2.5, sm: 3.5 }, borderRadius: 2, border: `1px solid ${C.line}`, ...enter(0) }}
        >
          <Stack spacing={2.25}>
            <Box>
              <Typography variant="h3" component="h1" sx={{ fontSize: 24 }}>Đăng nhập</Typography>
              <Typography sx={{ color: "text.secondary", mt: 0.5, fontSize: 14 }}>Chào mừng bạn quay lại Nova.</Typography>
            </Box>
            <Field attr="inUsername" label="Tên đăng nhập" placeholder="Ví dụ an.nv" autoComplete="username" />
            <Field attr="inPassword" label="Mật khẩu" type="password" placeholder="••••••••" autoComplete="current-password" />
            <FormError />
            <Btn attr="subLogin" fullWidth size="large" onClick={() => v.act("subLogin")}>Đăng nhập</Btn>
            <Divider />
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>Tài khoản dùng thử, bấm để điền sẵn</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
              {DEMO.map(([u, p, r]) => (
                <CardActionArea key={u} onClick={() => { v.set("inUsername", u); v.set("inPassword", p); }}
                  sx={{ px: 1.5, py: 1, borderRadius: "4px", border: `1px solid ${C.line}`, transition: "border-color .15s", "&:hover": { borderColor: C.ink } }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{u}</Typography>
                  <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{r}</Typography>
                </CardActionArea>
              ))}
            </Box>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export function AdminHomeView() {
  const { snap } = useNova();
  return (
    <OfficeShell>
      <PageHead title="Quản trị hệ thống" sub={`Xin chào, ${snap.user?.fullName ?? ""}`} />
      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { md: "1fr 1fr" } }}>
        <Tile attr="subManageStaff" icon="users" title="Quản lý tài khoản nhân viên" text="Thêm, sửa, phân vai trò, khóa hoặc mở khóa tài khoản." />
      </Box>
    </OfficeShell>
  );
}

const initial = (name: unknown) => String(name ?? "").trim().split(" ").pop()?.[0] ?? "";

export function StaffListView() {
  const v = useView();
  const rows = v.rows("outsubStaffList");
  const sel = v.val("outsubStaffList__sel") === "" ? v.selected("outsubStaffList") : Number(v.val("outsubStaffList__sel"));
  const chosen = rows[sel] as E | undefined;
  return (
    <OfficeShell crumb={["Trang chủ", "Tài khoản nhân viên"]}>
      <PageHead
        title={<>Tài khoản nhân viên <Badge>{rows.length} tài khoản</Badge></>}
        right={<>
          <Btn attr="subLock" tone="outline" icon={chosen?.status === "locked" ? "unlock" : "lock"} disabled={!chosen} onClick={() => v.act("subLock")}>
            {!chosen ? "Chọn nhân viên để khóa" : chosen.status === "locked" ? `Mở khóa ${chosen.username}` : `Khóa ${chosen.username}`}
          </Btn>
          <Btn attr="subAdd" icon="plus" onClick={() => v.act("subAdd")}>Thêm nhân viên</Btn>
        </>}
      />
      <Card sx={{ mb: 2, p: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }} onKeyDown={(e) => e.key === "Enter" && v.act("subSearch")}>
        <Box sx={{ flex: 1, minWidth: 220 }}><Field attr="inName" label="Họ tên" placeholder="Tìm theo tên" /></Box>
        <SelectField attr="inRole" label="Vai trò" options={v.options("inRole")} sx={{ width: 240 }} />
        <Btn attr="subSearch" icon="search" onClick={() => v.act("subSearch")}>Tìm</Btn>
      </Card>
      {rows.length ? (
        <TableContainer component={Card} data-attr="outsubStaffList" sx={{ borderRadius: 2 }}>
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox"><T n="outsubStaffList" /></TableCell>
                <TableCell>Họ tên</TableCell><TableCell>Email</TableCell><TableCell>Điện thoại</TableCell>
                <TableCell>Vai trò</TableCell><TableCell>Trạng thái</TableCell><TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((s: E, i) => (
                <TableRow key={s.id} hover selected={sel === i} onClick={() => v.set("outsubStaffList__sel", String(i))}
                  sx={{ cursor: "pointer", ...enter(i, rise, 380), "&.Mui-selected": { bgcolor: C.tint } }}>
                  <TableCell padding="checkbox"><Radio checked={sel === i} size="small" onChange={() => v.set("outsubStaffList__sel", String(i))} slotProps={{ input: { "aria-label": `Chọn ${s.fullName}` } }} /></TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Avatar sx={{ width: 36, height: 36, bgcolor: C.soft, color: C.ink, fontWeight: 700, fontSize: 15 }}>{initial(s.fullName)}</Avatar>
                      <Box><Typography sx={{ fontWeight: 600, fontSize: 14 }}>{s.fullName}</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>{s.username}</Typography></Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>{s.phone}</TableCell>
                  <TableCell><Badge>{ROLE[s.role] ?? s.role}</Badge></TableCell>
                  <TableCell><Badge s={s.status} /></TableCell>
                  <TableCell sx={{ width: "1%" }}>
                    <Btn size="small" tone="ghost" icon="pencil" onClick={(e) => { e.stopPropagation(); v.act(`outsubStaffList:${i}`); }}>Sửa</Btn>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : <Empty icon="users">Không có tài khoản phù hợp.</Empty>}
      <Typography sx={{ mt: 1.5, fontSize: 13, color: "text.secondary" }}>Chọn một nhân viên để khóa hoặc mở khóa. Bấm "Sửa" để đổi thông tin hoặc vai trò.</Typography>
    </OfficeShell>
  );
}

const formCard = { p: 3.5, maxWidth: 860, display: "grid", columnGap: 2.5, rowGap: 3, gridTemplateColumns: { md: "1fr 1fr" } };

export function AddStaffView() {
  const v = useView();
  return (
    <OfficeShell crumb={["Trang chủ", "Tài khoản nhân viên", "Thêm nhân viên"]}>
      <PageHead title="Thêm nhân viên" sub="Nhân viên sẽ đổi mật khẩu tạm thời khi đăng nhập lần đầu." />
      <Card sx={formCard}>
        <Field attr="inFullName" label="Họ tên" placeholder="Nguyễn Thị Hoa" required />
        <Field attr="inUsername" label="Tên đăng nhập" placeholder="hoa.nt" required />
        <Field attr="inEmail" label="Email" type="email" placeholder="hoa.nt@nova.vn" required />
        <Field attr="inPhone" label="Số điện thoại" placeholder="0901000009" required />
        <Field attr="inPassword" label="Mật khẩu tạm thời" type="password" placeholder="Tối thiểu 8 ký tự" required />
        <SelectField attr="inRole" label="Vai trò" options={v.options("inRole")} />
        <Box sx={{ gridColumn: { md: "span 2" } }}><FormError /></Box>
        <Stack direction="row" sx={{ justifyContent: "flex-end", gridColumn: { md: "span 2" } }}>
          <Btn attr="subSave" icon="check" onClick={() => v.act("subSave")}>Tạo tài khoản</Btn>
        </Stack>
      </Card>
    </OfficeShell>
  );
}

export function EditStaffView() {
  const v = useView();
  const roles = Object.entries(ROLE).map(([value, label]) => ({ value, label }));
  return (
    <OfficeShell crumb={["Trang chủ", "Tài khoản nhân viên", "Sửa tài khoản"]}>
      <PageHead title="Sửa tài khoản" />
      <Card sx={formCard}>
        <Field attr="inoutFullName" label="Họ tên" />
        <Field attr="inoutEmail" label="Email" type="email" />
        <Field attr="inoutPhone" label="Số điện thoại" />
        <SelectField attr="inoutRole" label="Vai trò" options={roles} />
        <Box sx={{ gridColumn: { md: "span 2" } }}><FormError /></Box>
        <Stack direction="row" sx={{ justifyContent: "flex-end", gridColumn: { md: "span 2" } }}>
          <Btn attr="subSave" icon="check" onClick={() => v.act("subSave")}>Lưu thay đổi</Btn>
        </Stack>
      </Card>
    </OfficeShell>
  );
}

export function LockStaffView() {
  const v = useView();
  const s = v.data<E>("outStaffInfo") ?? {};
  const locked = s.status === "locked";
  return (
    <OfficeShell crumb={["Trang chủ", "Tài khoản nhân viên", locked ? "Mở khóa" : "Khóa"]}>
      <Card sx={{ height: 420, opacity: 0.4, filter: "blur(2px)", border: 0 }} />
      <Modal onClose={() => v.act("subCancel")}>
        <Stack data-attr="outStaffInfo" sx={{ alignItems: "center", textAlign: "center" }}>
          <Sign icon={locked ? "unlock" : "lock"} size={64} tone={locked ? "ok" : "err"} sx={{ borderRadius: "50%" }} />
          <Typography variant="h5" component="h2" sx={{ mt: 2, fontSize: 24 }}>{locked ? "Mở khóa" : "Khóa"} tài khoản?<T n="outStaffInfo" /></Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.75 }}>{locked ? "Nhân viên sẽ đăng nhập lại được ngay." : "Nhân viên sẽ không đăng nhập được cho đến khi được mở khóa."}</Typography>
          <Facts sx={{ my: 2.5, width: "100%" }} rows={[
            ["Họ tên", s.fullName], ["Tên đăng nhập", s.username], ["Vai trò", ROLE[s.role] ?? s.role], ["Trạng thái", <Badge key="s" s={s.status} />],
          ]} />
          <Stack direction="row" spacing={1.25} sx={{ width: "100%" }}>
            <Btn attr="subCancel" tone="ghost" sx={{ flex: 1 }} onClick={() => v.act("subCancel")}>Hủy</Btn>
            <Btn attr="subConfirm" tone={locked ? "primary" : "danger"} sx={{ flex: 1 }} onClick={() => v.act("subConfirm")}>{locked ? "Mở khóa" : "Khóa tài khoản"}</Btn>
          </Stack>
        </Stack>
      </Modal>
    </OfficeShell>
  );
}
