import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Visibility from "@mui/icons-material/VisibilityOutlined";
import VisibilityOff from "@mui/icons-material/VisibilityOffOutlined";
import { ApiClient } from "../api/ApiClient";
import type { HomeData } from "../api/types";
import { Container } from "../lib/kit";
import { ProductStage } from "../lib/Product";
import { useAsync } from "../lib/useAsync";
import { errMsg, useAuth } from "../lib/state";
import { homeFor, roleLabel } from "../lib/format";
import { tokens } from "../lib/theme";
import type { Role } from "../api/types";

const demo: { u: string; p: string; role: Role }[] = [
  { u: "an.nv", p: "an123", role: "customer" },
  { u: "dung.pt", p: "dung123", role: "sales_staff" },
  { u: "binh.tt", p: "binh123", role: "warehouse_staff" },
  { u: "admin", p: "admin123", role: "administrator" },
];

// LoginView: inUsername, inPassword, subLogin
export default function Login() {
  const { user, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const next = params.get("next");
  const home = useAsync<HomeData>(() => ApiClient.getHome(), []);
  const collage = home.data ? [home.data.shelves.find((s) => s.type === "book")?.items[0], home.data.featured, home.data.shelves.find((s) => s.type === "clothes")?.items[0]].filter((p): p is NonNullable<typeof p> => !!p) : [];

  if (user) return <Navigate to={user.role === "customer" ? (next ?? "/") : homeFor(user.role)} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!username.trim() || !password) return;
    setBusy(true);
    setError(null);
    try {
      const u = await login(username.trim(), password);
      navigate(u.role === "customer" ? (next && next.startsWith("/") ? next : "/") : homeFor(u.role), { replace: true });
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Container sx={{ py: { xs: 2.5, md: 6 } }}>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0,1fr)", md: "minmax(0,1fr) minmax(0,1fr)" }, maxWidth: 1040, mx: "auto" }}>
        <Box sx={{ position: "relative", background: tokens.electronics, color: tokens.white, borderRadius: "6px", p: { xs: 3, md: 6 }, pt: { xs: 9, md: 11 }, minHeight: { md: 520 }, overflow: "hidden",
          "&::before": { content: '""', position: "absolute", top: 14, right: 40, width: 68, height: 22, borderRadius: "24px", background: tokens.white, boxShadow: "inset 0 2px 0 rgba(0,0,0,.18)" } }}>
          <Typography variant="h2" component="h2" sx={{ fontSize: { xs: "1.75rem", md: "2.5rem" }, textWrap: "balance" }}>Một tài khoản cho mọi vai trò.</Typography>
          <Typography sx={{ mt: 2, color: tokens.blueOnPanel, maxWidth: 380 }}>Khách hàng, nhân viên bán hàng, nhân viên kho và quản trị viên cùng đăng nhập tại đây. Nova tự đưa bạn tới đúng màn hình làm việc.</Typography>
          {collage.length > 0 && (
            <Box aria-hidden sx={{ mt: { xs: 3, md: 0 }, mx: { xs: -3, md: 0 }, mb: { xs: -3, md: 0 }, position: { md: "absolute" }, left: { md: 48 }, right: { md: 48 }, bottom: { md: 0 }, display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 1.5, alignItems: "end", px: { xs: 3, md: 0 } }}>
              {collage.map((p) => <ProductStage key={p.id} product={p} scale={0.8} tint sx={{ height: { xs: 130, md: 210 }, borderRadius: "6px 6px 0 0", p: 1 }} />)}
            </Box>
          )}
        </Box>
        <Box component="form" onSubmit={submit} noValidate sx={{ border: `1.5px solid ${tokens.ink}`, borderRadius: "6px", p: { xs: 3, md: 5 }, display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography variant="h3" component="h1" sx={{ fontSize: "1.75rem" }}>Đăng nhập</Typography>
          {params.get("expired") && <Alert severity="warning">Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại để tiếp tục.</Alert>}
          {params.get("need") === "cart" && !error && <Alert severity="info">Đăng nhập để thêm sản phẩm vào giỏ hàng.</Alert>}
          {error && <Alert severity="error" role="alert">{error}</Alert>}
          <TextField label="Tên đăng nhập" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus
            error={touched && !username.trim()} helperText={touched && !username.trim() ? "Nhập tên đăng nhập." : " "} slotProps={{ htmlInput: { "data-attr": "inUsername" } }} />
          <TextField label="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} type={show ? "text" : "password"} autoComplete="current-password"
            error={touched && !password} helperText={touched && !password ? "Nhập mật khẩu." : " "}
            slotProps={{ htmlInput: { "data-attr": "inPassword" }, input: { endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={() => setShow((s) => !s)} aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>{show ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}</IconButton></InputAdornment> } }} />
          <Button data-attr="subLogin" type="submit" variant="contained" size="large" disabled={busy}>{busy ? "Đang đăng nhập…" : "Đăng nhập"}</Button>
          <Box sx={{ mt: 1, pt: 2, borderTop: `1px solid ${tokens.hairline}` }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Tài khoản demo, bấm để điền sẵn</Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {demo.map((d) => (
                <Chip key={d.u} clickable variant="outlined" label={`${roleLabel[d.role]} · ${d.u}`} onClick={() => { setUsername(d.u); setPassword(d.p); setError(null); }}
                  sx={{ borderColor: tokens.line, height: 32 }} />
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
