// One React component per interface class of the design, picked by the name of the view the server holds.
import type { ComponentType } from "react";
import { Box, Typography } from "@mui/material";
import { useNova } from "./nova";
import { Flash, MapToggle, Progress } from "./shell";
import { fadeIn, ease } from "./theme";
import { HomeView, ImageSearchView, ProductDetailView, SearchResultView, VoiceSearchView } from "./pages/shop";
import { AddAddressView, CartView, CheckoutView, PaymentResultView } from "./pages/order";
import {
  CancelOrderView, HandoverView, OrderDetailView, OrderListView, PackingView, PrepareListView, SalesHomeView, WarehouseHomeView,
} from "./pages/staff";
import { AddStaffView, AdminHomeView, EditStaffView, LockStaffView, LoginView, StaffListView } from "./pages/admin";

const VIEWS: Record<string, ComponentType> = {
  LoginView, HomeView, ImageSearchView, VoiceSearchView, SearchResultView, ProductDetailView,
  CartView, CheckoutView, AddAddressView, PaymentResultView,
  SalesHomeView, OrderListView, OrderDetailView, CancelOrderView,
  WarehouseHomeView, PrepareListView, PackingView, HandoverView,
  AdminHomeView, StaffListView, AddStaffView, EditStaffView, LockStaffView,
};

export default function App() {
  const { snap } = useNova();
  const View = VIEWS[snap.view];
  return (
    <>
      <Progress />
      <Flash />
      {/* a new key on every server reply plays the page transition */}
      <Box key={`${snap.view}-${snap.seq}`} sx={{ animation: `${fadeIn} .4s ${ease} both` }}>
        {View ? <View /> : <Typography sx={{ p: 5 }}>Chưa có giao diện cho {snap.view}.</Typography>}
      </Box>
      <MapToggle />
    </>
  );
}
