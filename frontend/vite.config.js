import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // While developing, React runs on port 5173 and Flask on port 5000.
    // This "proxy" forwards any request starting with /api to Flask,
    // so the React code can simply call fetch("/api/jobs").
    proxy: {
      "/api": "http://127.0.0.1:5000",
    },
  },
});
