import stylex from "@stylexjs/unplugin";
import { defineConfig } from "vite";

export default defineConfig({
  define: { "import.meta.env.VITE_API_MODE": JSON.stringify("dev") },
  plugins: [stylex.vite({ useCSSLayers: true })],
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8787" },
  },
});
