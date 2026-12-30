import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default {
  base: "./",
  plugins: [
    tailwind(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "AptaFold Structure Editor",
        short_name: "AptaFold",
        theme_color: "#0068b4",
        // The mark carries its own dark field, so the splash screen behind it
        // is set to the same navy rather than the default white.
        background_color: "#01385c",
        icons: [
          { src: "aptamer-192.png", sizes: "192x192", type: "image/png" },
          { src: "aptamer-512.png", sizes: "512x512", type: "image/png" },
          { src: "aptamer.svg", sizes: "any", type: "image/svg+xml" },
          {
            src: "aptamer-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 4000000,
        // The ViennaRNA module is deliberately left out of the precache: it is
        // 5 MB and only the people who select that engine ever need it. The
        // runtime rule below keeps it available offline once fetched.
        globPatterns: ["**/*.{html,js,css,svg,png,woff2,txt}"],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith("fold.wasm"),
            handler: "CacheFirst",
            options: {
              cacheName: "viennarna-module",
              expiration: { maxEntries: 1 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: { license: { fileName: "notices.txt" } },
};
