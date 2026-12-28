import { readFileSync } from "node:fs";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// ViennaRNA is kept for cross-checks and for RNA while developing, but its
// licence forbids redistribution for a fee, so the module is served from dev/
// by the dev server alone and never copied into a build.
const viennaForDev = {
  name: "vienna-dev-only",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const name = (req.url ?? "").split("?")[0].replace(/^.*\//, "");
      if (name !== "fold.wasm" && name !== "ViennaRNA-LICENSE.txt")
        return next();
      try {
        res.setHeader(
          "Content-Type",
          name.endsWith(".wasm") ? "application/wasm" : "text/plain",
        );
        res.end(readFileSync(new URL("dev/" + name, import.meta.url)));
      } catch {
        next();
      }
    });
  },
};

export default {
  base: "./",
  plugins: [
    tailwind(),
    viennaForDev,
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "AptaFold Structure Editor",
        short_name: "AptaFold",
        theme_color: "#0068b4",
        icons: [
          { src: "aptamer-192.png", sizes: "192x192", type: "image/png" },
          { src: "aptamer-512.png", sizes: "512x512", type: "image/png" },
          { src: "aptamer.svg", sizes: "any", type: "image/svg+xml" },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 4000000,
        globPatterns: ["**/*.{html,js,css,svg,png,woff2,txt}"],
      },
    }),
  ],
  build: { license: { fileName: "notices.txt" } },
};
