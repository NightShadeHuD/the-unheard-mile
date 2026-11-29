import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  root: fileURLToPath(new URL("./src/renderer/", import.meta.url)),
  base: "./",
  build: {
    target: "chrome156",
    outDir: fileURLToPath(new URL("./dist/renderer/", import.meta.url)),
    emptyOutDir: true,
    modulePreload: false,
    rolldownOptions: {
      output: {
        entryFileNames: "chapter.js",
        assetFileNames: "chapter[extname]",
      },
    },
  },
});
