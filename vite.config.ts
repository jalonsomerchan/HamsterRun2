import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Hamster Run 2",
        short_name: "Hamster Run",
        display: "fullscreen",
        theme_color: "#38bde2",
        background_color: "#38bde2",
        icons: [192, 512].map((n) => ({
          src: "/icon" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: { globPatterns: ["**/*.{js,html,css,webp,woff2,mp3,png}"] },
    }),
  ],
});
