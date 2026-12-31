import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { DAVET } from "./src/davet.config";

// Sayfa başlığı ve WhatsApp önizlemesi de davet.config.ts'ten dolar.
export default defineConfig({
  base: "./",
  plugins: [react(), {
    name: "davet-bilgileri",
    transformIndexHtml: h => h.replaceAll("%GELIN%", DAVET.gelin).replaceAll("%DAMAT%", DAVET.damat).replaceAll("%SITE%", DAVET.siteAdresi ? DAVET.siteAdresi.replace(/\/*$/, "/") : "./"),
  }],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
