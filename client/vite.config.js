import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// AreaFix BD frontend build config.
// Dev server runs on port 5173 by default (Vite default) and proxies
// nothing special — the API base URL is controlled via VITE_API_URL in .env
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
