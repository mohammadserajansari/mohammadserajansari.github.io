import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// export default defineConfig(({ mode }) => ({
//   base: mode === "production" ? "/ansariserajmd.github.io/" : "/",
//   plugins: [react()],
//   resolve: {
//     alias: {
//       "@": path.resolve(__dirname, "./src"),
//     },
//   },
// }));
// Browsers run only the site's own scripts and Cloudflare's spam check, and send form data only to the contact script.
// Google answers that script from googleusercontent.com. Added to builds only: the dev server needs inline scripts.
const CSP = [
  "default-src 'self'", "script-src 'self' https://challenges.cloudflare.com", "frame-src https://challenges.cloudflare.com",
  "img-src 'self' data: blob:", "connect-src 'self' https://script.google.com https://script.googleusercontent.com",
  "object-src 'none'", "base-uri 'none'", "form-action 'self'",
].join('; ');

export default defineConfig({
  base: "/", // 👈 CHANGE THIS
  plugins: [
    react(),
    {
      name: "content-security-policy",
      apply: "build",
      transformIndexHtml: () => [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" }],
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
