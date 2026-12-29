import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { cpSync } from "node:fs";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "preserve-legacy-asset-urls",
      apply: "build",
      writeBundle(options) {
        // Keep the original public asset paths available alongside Vite's bundles.
        cpSync(resolve("assets"), resolve(options.dir || "dist", "assets"), {
          recursive: true,
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        ["index", "gallery", "poomsae", "other", "videos", "admin", "student"].map((page) => [
          page,
          resolve(process.cwd(), page + ".html"),
        ]),
      ),
    },
  },
});
