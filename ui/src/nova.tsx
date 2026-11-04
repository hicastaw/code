// Link between the UI and the interface object on the server (web/server.ts).
// A page reads the controls of its view by attribute name and presses its buttons with act("subPay").
import { Avatar, Stack, Typography } from "@mui/material";
import { C, pulse } from "./theme";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type E = Record<string, any>;
export interface Snap { view: string; seq: number; controls: Record<string, any>; user: E | null; flash: string; canBack: boolean }

interface Ctx {
  snap: Snap;
  busy: boolean;
  map: boolean;
  setMap: (on: boolean) => void;
  val: (name: string) => string;
  set: (name: string, v: string) => void;
  act: (action: string, extra?: Record<string, string | Blob>) => Promise<void>;
  nav: (to: string) => Promise<Snap | null>;
  search: (keyword: string, action?: string) => Promise<void>;
}
const NovaCtx = createContext<Ctx | null>(null);

export function useNova(): Ctx {
  const c = useContext(NovaCtx);
  if (c === null) throw new Error("useNova outside NovaProvider");
  return c;
}

/** Shortcut to the controls of the current view. */
export function useView() {
  const n = useNova();
  const c = n.snap.controls;
  return {
    ...n,
    text: (name: string): string => c[name]?.text ?? "",
    data: <T = E>(name: string): T | null => (c[name]?.data ?? null) as T | null,
    rows: <T = E>(name: string): T[] => (c[name]?.rows ?? []) as T[],
    selected: (name: string): number => c[name]?.selected ?? -1,
    options: (name: string): { value: string; label: string }[] =>
      (c[name]?.options ?? []).map((o: string, i: number) => ({ value: o, label: c[name]?.labels?.[i] ?? o })),
    has: (name: string): boolean => name in c,
  };
}

function initialValues(s: Snap): Record<string, string> {
  const v: Record<string, string> = {};
  for (const [k, c] of Object.entries(s.controls)) if (c.kind === "input" || c.kind === "select") v[k] = c.value;
  return v;
}

export function NovaProvider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<Snap | null>(null);
  const [busy, setBusy] = useState(false);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [map, setMapState] = useState<boolean>(() => {
    if (new URLSearchParams(location.search).has("map")) return true;
    try { return localStorage.getItem("nova-map") === "1"; } catch { return false; }
  });
  const valsRef = useRef(vals);
  valsRef.current = vals;

  const receive = useCallback((s: Snap) => {
    setSnap(s);
    setVals(initialValues(s));
  }, []);

  useEffect(() => {
    fetch("/api/state").then((r) => r.json()).then(receive);
  }, [receive]);

  const post = useCallback(async (url: string, body: BodyInit, json = true): Promise<Snap | null> => {
    setBusy(true);
    try {
      const r = await fetch(url, { method: "POST", body, headers: json ? { "Content-Type": "application/json" } : undefined });
      const data = await r.json();
      if (data.redirect) { window.location.href = data.redirect; return null; }
      receive(data as Snap);
      if ((data as Snap).seq !== snapSeq.current) window.scrollTo({ top: 0, behavior: "smooth" });
      snapSeq.current = (data as Snap).seq;
      return data as Snap;
    } finally {
      setBusy(false);
    }
  }, [receive]);
  const snapSeq = useRef(-1);

  const act = useCallback(async (action: string, extra: Record<string, string | Blob> = {}) => {
    const files = Object.values(extra).some((v) => v instanceof Blob);
    if (files) {
      const fd = new FormData();
      for (const [k, v] of Object.entries(valsRef.current)) fd.append(k, v);
      for (const [k, v] of Object.entries(extra)) fd.append(k, v);
      fd.append("act", action);
      await post("/api/act", fd, false);
    } else {
      await post("/api/act", JSON.stringify({ values: { ...valsRef.current, ...extra }, act: action }));
    }
  }, [post]);

  const nav = useCallback((to: string) => post("/api/nav", JSON.stringify({ to })), [post]);

  /** Header search of the shop layout (design note D3): it opens HomeView and uses its search controls. */
  const search = useCallback(async (keyword: string, action = "subSearch") => {
    const s = await nav("home");
    if (s?.view !== "HomeView") return;
    await post("/api/act", JSON.stringify({ values: { inKeyword: keyword }, act: action }));
  }, [nav, post]);

  const setMap = useCallback((on: boolean) => {
    setMapState(on);
    try { localStorage.setItem("nova-map", on ? "1" : "0"); } catch { /* storage unavailable */ }
  }, []);

  const value = useMemo<Ctx | null>(() => snap && {
    snap, busy, map, setMap, act, nav, search,
    val: (name) => vals[name] ?? "",
    set: (name, v) => setVals((o) => ({ ...o, [name]: v })),
  }, [snap, busy, map, setMap, act, nav, search, vals]);

  if (value === null) return <Splash />;
  return <NovaCtx.Provider value={value}>{children}</NovaCtx.Provider>;
}

function Splash() {
  return (
    <Stack sx={{ alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", animation: `${pulse} 1.6s ease-in-out infinite` }}>
        <Avatar sx={{ width: 44, height: 44, bgcolor: C.moss, color: C.lime, fontWeight: 800 }}>N</Avatar>
        <Typography variant="h5" sx={{ color: C.moss }}>NOVA.</Typography>
      </Stack>
    </Stack>
  );
}

// ------------------------------------------------------------------ formatting
export const money = (n: number | null | undefined) => (n ?? 0).toLocaleString("vi-VN") + "₫";
export const date = (s: string | null | undefined, time = true) => {
  if (!s) return "";
  const d = new Date(s);
  return time ? d.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : d.toLocaleDateString("vi-VN");
};
export const imgOf = (p: E | null | undefined) => p?.images?.[0]?.url || `/img/product-${p?.id ?? 0}.svg`;
export const minPrice = (p: E) => {
  const v = (p.variants ?? []).map((x: E) => x.price);
  return v.length ? Math.min(...v) : 0;
};
export const left = (v: E) => (v.stockQuantity ?? 0) - (v.reservedQuantity ?? 0);
export const inStock = (p: E) => (p.variants ?? []).some((v: E) => left(v) > 0);
export const variantName = (v: E | null | undefined) => [v?.color, v?.storage].filter(Boolean).join(" · ");
