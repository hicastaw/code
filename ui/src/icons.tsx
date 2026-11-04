// Nova icon set: authored 24×24 line icons (stroke 1.9, round caps), drawn as a CSS mask on an MUI Box,
// so they take the current text colour and no raw SVG element appears in the page code.
import { Box, type SxProps, type Theme } from "@mui/material";

const c = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const p = (...d: string[]) => d.map((x) => `<path d="${x}"/>`).join("");

const SHAPES = {
  search: c(11, 11, 7.5) + p("m20.5 20.5-4.2-4.2"),
  mic: p("M12 2.5a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V5.5a3 3 0 0 0-3-3Z", "M18.5 10.5V12a6.5 6.5 0 0 1-13 0v-1.5", "M12 18.5v3"),
  camera: p("M14.5 4h-5L7.5 7H4.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z") + c(12, 13, 3.3),
  bag: p("M6 2.5 3.5 6v13.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V6L18 2.5Z", "M3.5 6h17", "M16 10a4 4 0 0 1-8 0"),
  logout: p("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "m16 17 5-5-5-5", "M21 12H9"),
  check: p("M20 6 9 17l-5-5"),
  x: p("M18 6 6 18", "m6 6 12 12"),
  arrowRight: p("M5 12h14", "m13 6 6 6-6 6"),
  arrowLeft: p("M19 12H5", "m11 18-6-6 6-6"),
  plus: p("M12 5v14", "M5 12h14"),
  minus: p("M5 12h14"),
  truck: p("M14 17.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10.5a1 1 0 0 0 1 1h1.5", "M15 17.5H9.5", "M19.5 17.5H21a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4a1 1 0 0 0-.8-.4H14") + c(17, 17.5, 2) + c(7, 17.5, 2),
  shield: p("M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1Z", "m9 12 2 2 4-4"),
  refresh: p("M3 12a9 9 0 0 1 15.7-6L21 8", "M21 3v5h-5", "M21 12a9 9 0 0 1-15.7 6L3 16", "M8 16H3v5"),
  box: p("M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z", "m3.3 7 8.7 5 8.7-5", "M12 22V12"),
  clipboard: p("M9 2.5h6a1 1 0 0 1 1 1v1.5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z", "M16 4.5h2a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2", "M12 11h4", "M12 16h4", "M8 11h.01", "M8 16h.01"),
  users: p("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M22 21v-2a4 4 0 0 0-3-3.9", "M16 3.1a4 4 0 0 1 0 7.8") + c(9, 7, 4),
  lock: p("M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z", "M7 11V7a5 5 0 0 1 10 0v4"),
  unlock: p("M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z", "M7 11V7a5 5 0 0 1 9.9-1"),
  upload: p("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m17 8-5-5-5 5", "M12 3v12"),
  sparkle: p("M12 3.5 13.9 8.6 19 10.5l-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9Z", "M19 2.5v4", "M21 4.5h-4"),
  pin: p("M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0") + c(12, 10, 3),
  card: p("M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z", "M2 10h20", "M6 15h4"),
  cash: p("M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z", "M6 12h.01", "M18 12h.01") + c(12, 12, 2.5),
  ticket: p("M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z", "M13 5v2", "M13 17v2", "M13 11v2"),
  home: p("M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8", "M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"),
  scale: p("m16 16 3-8 3 8c-.9.6-1.9 1-3 1s-2.1-.4-3-1Z", "m2 16 3-8 3 8c-.9.6-1.9 1-3 1s-2.1-.4-3-1Z", "M7 21h10", "M12 3v18", "M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"),
  pencil: p("M21.2 6.8a2.8 2.8 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5Z", "m15 5 4 4"),
  sliders: p("M21 4h-7", "M10 4H3", "M21 12h-9", "M8 12H3", "M21 20h-5", "M12 20H3", "M14 2v4", "M8 10v4", "M16 18v4"),
  image: p("M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z", "m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21") + c(9, 9, 2),
  inbox: p("M22 12h-6l-2 3h-4l-2-3H2", "M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1Z"),
  star: p("M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9Z"),
} as const;

export type IconName = keyof typeof SHAPES;

const url = (body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
  )}")`;
const MASKS = Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, url(v)])) as Record<IconName, string>;

export function Icon({ name, size = 18, sx }: { name: IconName; size?: number; sx?: SxProps<Theme> }) {
  return (
    <Box
      component="span" aria-hidden
      sx={[{
        display: "inline-block", flexShrink: 0, width: size, height: size, bgcolor: "currentColor", verticalAlign: "-0.15em",
        maskImage: MASKS[name], WebkitMaskImage: MASKS[name], maskSize: "contain", WebkitMaskSize: "contain",
        maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center",
      }, ...(Array.isArray(sx) ? sx : [sx])]}
    />
  );
}
