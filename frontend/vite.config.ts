import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// FastAPI backend (see notes/api-contract-v4.md). In dev, Vite forwards /api and /images to it.
const backend = "http://localhost:8000";
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react()],
  build: { outDir: "dist", emptyOutDir: true, chunkSizeWarningLimit: 900 },
  server: { port: 5173, proxy: { "/api": backend, "/images": backend } },
});
