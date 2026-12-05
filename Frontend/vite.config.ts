import { execSync } from "child_process";
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Tags each build for Pulse (index.html), so its charts can mark deploys.
// Netlify's own builds set COMMIT_REF; local builds ask git.
process.env.VITE_RELEASE ||= (() => {
  try {
    return (
      process.env.COMMIT_REF || execSync("git rev-parse HEAD").toString().trim()
    ).slice(0, 7);
  } catch {
    return "dev";
  }
})();

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    // Same-origin API calls in dev: /api -> backend
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: false,
      },
      // Live updates (Socket.io) go to the same backend.
      "/socket.io": {
        target: "http://localhost:8000",
        changeOrigin: false,
        ws: true,
      },
    },
  },
});
