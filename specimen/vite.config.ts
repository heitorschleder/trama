import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  server: { port: 8431, strictPort: true },
  preview: { port: 8431, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true },
});
