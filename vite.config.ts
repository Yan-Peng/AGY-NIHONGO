import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import stylex from "@stylexjs/unplugin";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Keep StyleX before @vitejs/plugin-react to preserve Fast Refresh
    stylex.vite({
      useCSSLayers: {
        before: ["reset"],
      },
    }),
    react(),
  ],
  base: process.env.VITE_BASE_PATH ?? "./",
});
