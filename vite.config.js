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
        theme_color: "#087f74",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml" },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 15000000,
        globPatterns: ["**/*.{html,js,css,wasm,svg,png,woff2,txt}"],
      },
    }),
  ],
  build: { license: { fileName: "notices.txt" } },
};
