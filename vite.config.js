import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { lessonIndexPlugin } from "./build/lessonIndexPlugin.js";
import { precompressPlugin } from "./build/precompressPlugin.js";

export default defineConfig({
  plugins: [react(), tailwindcss(), lessonIndexPlugin(), precompressPlugin()],
  optimizeDeps: {
    exclude: ["pyodide"],
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.js"],
  },
});
