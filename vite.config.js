import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server proxies /api to your local Spring Boot app so you can develop
// without CORS headaches. Adjust the target to match your backend port.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});
