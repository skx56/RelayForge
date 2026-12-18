import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  envDir: "..",
  plugins: [tailwindcss()],
  server: {
    proxy: { "^/(auth|chat|agent|billing)/": "http://127.0.0.1:8000" },
  },
});
