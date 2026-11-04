// Log In and Manage Staff Accounts: LoginView, AdminHomeView, StaffListView, AddStaffView, EditStaffView, LockStaffView.
import {
  Avatar, Box, Card, CardActionArea, CardMedia, Chip, Divider, Radio, Stack, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Typography,
} from "@mui/material";
import { useNova, useView, type E } from "../nova";
import { Badge, Btn, Empty, Facts, Field, Modal, PageHead, ROLE, SelectField, Sign, T } from "../kit";
import { Logo, OfficeShell } from "../shell";
import { C, enter, rise, slideLeft, zoomIn } from "../theme";
import { Tile } from "./staff";

// ------------------------------------------------------------------ LoginView
const DEMO = [["an.nv", "an", "Khách hàng"], ["dung.pt", "dung", "Sales Staff"], ["binh.tt", "binh", "Warehouse Staff"], ["admin", "admin", "Administrator"]];

export function LoginView() {
  const v = useView();
  return (
    <Box sx={{ display: "grid", minHeight: "100vh", gridTemplateColumns: { lg: "1.1fr 0.9fr" } }}>
      <Box sx={{ position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", bgcolor: C.moss, color: "#fff", p: { xs: 4, sm: 6 } }}>
        <Logo light />
        <Box sx={{ position: "relative", my: "auto", py: 6 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: 44, sm: 58 }, ...enter(1, rise, 700) }}>
            <Box component="span" sx={{ display: "block" }}>Thiết bị chính hãng,</Box>
            <Box component="span" sx={{ display: "block", color: C.lime }}>mua sắm thông minh.</Box>
          </Typography>
          <Typography sx={{ mt: 2.5, maxWidth: 460, color: "rgba(255,255,255,.75)", ...enter(2) }}>
            Tìm bằng từ khóa, hình ảnh hay giọng nói; đặt hàng và theo dõi đơn ở một nơi. Nhân viên Nova dùng chung trang đăng nhập này.
          </Typography>
          <Box sx={{ mt: 5, maxWidth: 520, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
            {["/products/amz/B07S764D9V.jpg", "/products/amz/B08GLRVD95.jpg", "/products/amz/B014TUZ92U.jpg"].map((src, i) => (
              <CardMedia key={src} image={src} sx={{ aspectRatio: "1 / 1", borderRadius: 5.5, ...enter(3 + i, rise, 700) }} />
            ))}
          </Box>
        </Box>
      </Box>
      <Stack sx={{ alignItems: "center", justifyContent: "center", p: { xs: 3, sm: 6 } }}>
        <Stack
          spacing={2.5} sx={{ width: "100%", maxWidth: 420, ...enter(1, slideLeft, 600) }}
          onKeyDown={(e) => e.key === "Enter" && v.act("subLogin")}
        >
          <Box>
            <Typography variant="h3" component="h2" sx={{ fontSize: 34 }}>Chào mừng trở lại</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.75 }}>Hệ thống mở trang chủ theo vai trò của bạn.</Typography>
          </Box>
          <Field attr="inUsername" label="Tên đăng nhập" placeholder="vd. an.nv" autoComplete="username" />
          <Field attr="inPassword" label="Mật khẩu" type="password" placeholder="••••••••" autoComplete="current-password" />
          <Btn attr="subLogin" icon="arrowRight" fullWidth size="large" onClick={() => v.act("subLogin")}>Đăng nhập</Btn>
          <Divider />
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>Tài khoản dùng thử — bấm để điền</Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
            {DEMO.map(([u, p, r], i) => (
              <Card key={u} sx={{ borderRadius: 4, transition: "border-color .2s", "&:hover": { borderColor: C.moss } }}>
                <CardActionArea onClick={() => { v.set("inUsername", u); v.set("inPassword", p); }} sx={{ px: 1.75, py: 1.25 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{u}</Typography>
                  <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{r}</Typography>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Stack>
      </Stack>
    </Box>
  );
}

// ------------------------------------------------------------------ Manage Staff Accounts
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
  return (
    <OfficeShell crumb={["Trang chủ", "Tài khoản nhân viên"]}>
      <PageHead
        title={<>Tài khoản nhân viên <Badge>{rows.length} tài khoản</Badge></>}
        right={<>
          <Btn attr="subLock" tone="outline" icon="lock" onClick={() => v.act("subLock")}>Khóa / mở khóa</Btn>
          <Btn attr="subAdd" icon="plus" onClick={() => v.act("subAdd")}>Thêm nhân viên</Btn>
        </>}
      />
      <Card sx={{ mb: 2, p: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }} onKeyDown={(e) => e.key === "Enter" && v.act("subSearch")}>
        <Box sx={{ flex: 1, minWidth: 220 }}><Field attr="inName" label="Họ tên" placeholder="Tìm theo tên" /></Box>
        <SelectField attr="inRole" label="Vai trò" options={v.options("inRole")} sx={{ width: 240 }} />
        <Btn attr="subSearch" icon="search" onClick={() => v.act("subSearch")}>Tìm</Btn>
      </Card>
      {rows.length ? (
        <TableContainer component={Card} data-attr="outsubStaffList" sx={{ borderRadius: 5.5 }}>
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
                  sx={{ cursor: "pointer", ...enter(i, rise, 380), "&.Mui-selected": { bgcolor: "#f3f6ee" } }}>
                  <TableCell padding="checkbox"><Radio checked={sel === i} size="small" /></TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Avatar sx={{ width: 36, height: 36, bgcolor: C.soft, color: C.moss, fontWeight: 800, fontSize: 15 }}>{initial(s.fullName)}</Avatar>
                      <Box><Typography sx={{ fontWeight: 700, fontSize: 14 }}>{s.fullName}</Typography><Typography sx={{ fontSize: 12, color: "text.secondary" }}>{s.username}</Typography></Box>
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
      <Typography sx={{ mt: 1.5, fontSize: 13, color: "text.secondary" }}>Chọn một dòng rồi bấm "Khóa / mở khóa"; bấm "Sửa" để sửa thông tin và vai trò.</Typography>
    </OfficeShell>
  );
}

const formCard = { p: 3.5, maxWidth: 860, display: "grid", columnGap: 2.5, rowGap: 3, gridTemplateColumns: { md: "1fr 1fr" } };

export function AddStaffView() {
  const v = useView();
  return (
    <OfficeShell crumb={["Trang chủ", "Tài khoản nhân viên", "Thêm nhân viên"]}>
      <PageHead title="Thêm nhân viên" sub="Nhân viên đổi mật khẩu tạm thời ở lần đăng nhập đầu tiên." />
      <Card sx={formCard}>
        <Field attr="inFullName" label="Họ tên" placeholder="Nguyễn Thị Hoa" />
        <Field attr="inUsername" label="Tên đăng nhập" placeholder="hoa.nt" />
        <Field attr="inEmail" label="Email" type="email" placeholder="hoa.nt@nova.vn" />
        <Field attr="inPhone" label="Số điện thoại" placeholder="0901000009" />
        <Field attr="inPassword" label="Mật khẩu tạm thời" type="password" placeholder="Tối thiểu 8 ký tự" />
        <SelectField attr="inRole" label="Vai trò" options={v.options("inRole")} />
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
          <Typography variant="h5" component="h2" sx={{ mt: 2, fontSize: 26 }}>{locked ? "Mở khóa" : "Khóa"} tài khoản?<T n="outStaffInfo" /></Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>{locked ? "Nhân viên sẽ đăng nhập lại được." : "Nhân viên không đăng nhập được cho đến khi được mở khóa."}</Typography>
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
