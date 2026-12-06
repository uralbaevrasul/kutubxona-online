import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// * ✅ [TALAB 3] React (5173) -> Express (5000): "/api" so'rovlari backendga proksi qilinadi.
//   React bazaga BEVOSITA ulanmaydi, faqat backend API orqali ishlaydi.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:5000" },
  },
});
