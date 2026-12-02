import path from "node:path";
import { fileURLToPath } from "node:url";

import stylex from "@stylexjs/unplugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const srcDir = fileURLToPath(new URL("./src", import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Keep StyleX before @vitejs/plugin-react to preserve Fast Refresh
    stylex.vite({
      useCSSLayers: {
        before: ["reset"],
      },
      aliases: {
        "@/*": [path.join(srcDir, "*")],
      },
    }),
    react(),
  ],
  resolve: {
    alias: {
      "@": srcDir,
    },
  },
  base: process.env.VITE_BASE_PATH ?? "./",
});
