import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// The UI is served by web/server.ts from ui/dist; in `npm run ui:dev` Vite forwards the server routes to it.
const server = "http://localhost:3000";
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react()],
  build: { outDir: "dist", emptyOutDir: true },
  server: {
    port: 5173,
    proxy: { "/api": server, "/products": server, "/img": server, "/vnpay-sandbox": server, "/payment-result": server },
  },
});
