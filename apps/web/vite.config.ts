import stylex from "@stylexjs/unplugin";
import { defineConfig } from "vite";

export default defineConfig({
  define: { "import.meta.env.VITE_API_MODE": JSON.stringify("dev") },
  plugins: [
    {
      name: "vendor-js-to-ts",
      enforce: "pre",
      resolveId(source, importer) {
        if (
          importer?.includes("/src/vendor/effect-ui/") &&
          source.startsWith(".") &&
          source.endsWith(".js")
        ) {
          return this.resolve(source.replace(/\.js$/u, ".ts"), importer, {
            skipSelf: true,
          });
        }
        return null;
      },
    },
    stylex.vite({ useCSSLayers: true }),
  ],
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8787" },
  },
});
