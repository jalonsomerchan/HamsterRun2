import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
const base = (process.env.PAGES_BASE_PATH || "").replace(/\/+$/, "") + "/";
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      manifest: {
        start_url: base,
        lang: "es",
        scope: base,
        name: "Hamster Run 2",
        short_name: "Hamster Run",
        display: "fullscreen",
        theme_color: "#38bde2",
        background_color: "#38bde2",
        icons: [192, 512].map((n) => ({
          src: base + "icon" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: { cleanupOutdatedCaches: true, skipWaiting: true, clientsClaim: true, globPatterns: ["**/*.{js,html,css,webp,woff2,mp3,png}"] },
    }),
  ],
});
