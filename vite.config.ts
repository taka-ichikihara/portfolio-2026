import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import contentAdmin from "./vite-plugin-content-admin";

export default defineConfig({
  plugins: [react(), contentAdmin()],
  base: "/",
  build: {
    outDir: "dist"
  },
  server: {
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
