import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router-dom";
import { imageUrl } from "../api/ApiClient";
import { Container, KV, PageTitle } from "./kit";
import { useAuth } from "./state";
import { dateOnly, genderLabel, roleLabel } from "./format";
import { tokens } from "./theme";

// Customer profile (contract 17/11: dateOfBirth, gender, avatar). Read-only; editing is optional.
export default function Account() {
  const { user } = useAuth();
  if (!user) return null;
  const av = imageUrl(user.avatar);
  return (
    <Container max={760} sx={{ py: { xs: 2.5, md: 4 } }}>
      <PageTitle>Tài khoản của tôi</PageTitle>
      <Box sx={{ border: `1.5px solid ${tokens.ink}`, borderRadius: "6px", p: { xs: 2.5, md: 4 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, mb: 2 }}>
          <Avatar src={av ?? undefined} alt="" sx={{ width: 72, height: 72, bgcolor: tokens.ink, fontWeight: 800, fontSize: 28 }}>{user.fullName.trim().split(/\s+/).pop()?.[0]}</Avatar>
          <Box><Typography variant="h4" component="h2">{user.fullName}</Typography><Typography color="text.secondary">{roleLabel[user.role]}</Typography></Box>
        </Box>
        <KV k="Tên đăng nhập" v={user.username} />
        <KV k="Email" v={user.email ?? "Chưa cập nhật"} />
        <KV k="Số điện thoại" v={user.phone ?? "Chưa cập nhật"} />
        <KV k="Ngày sinh" v={user.dateOfBirth ? dateOnly(user.dateOfBirth) : "Chưa cập nhật"} />
        <KV k="Giới tính" v={genderLabel(user.gender)} />
        <Box sx={{ mt: 2.5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button component={RouterLink} to="/orders" variant="contained">Đơn hàng của tôi</Button>
        </Box>
      </Box>
    </Container>
  );
}
