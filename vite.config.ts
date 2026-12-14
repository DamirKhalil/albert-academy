import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

/** GitHub Pages project site: https://damirkhalil.github.io/albert-academy/ */
const base = "/albert-academy/";

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      scope: base,
      includeAssets: [
        "favicon.svg",
        "apple-touch-icon.png",
        "icon-192.png",
        "icon-512.png",
      ],
      manifest: {
        name: "Альберт. Искусство понимать людей",
        short_name: "Альберт",
        description:
          "Академия жизненных навыков: эмоции, дружба, границы и самостоятельность.",
        lang: "ru",
        dir: "ltr",
        display: "standalone",
        orientation: "portrait",
        background_color: "#FBF6EE",
        theme_color: "#0F6E62",
        start_url: base,
        scope: base,
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2,webmanifest,ico}"],
        // Relative to the service worker at /albert-academy/sw.js.
        // An absolute "/index.html" would fall outside that scope.
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
});
