import { build, defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { pathToFileURL } from "url";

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
  "style-src-attr 'unsafe-inline'", // colours that the ready-drawn page carries on its elements
  "object-src 'none'", "base-uri 'none'", "form-action 'self'",
].join('; ');

const alias = { "@": path.resolve(__dirname, "./src") };

/** Draws the page once while building, so that search engines and people without scripts get its text. */
async function drawPage(html: string) {
  const outDir = path.resolve(__dirname, "node_modules/.prerender");
  await build({ configFile: false, logLevel: "warn", publicDir: false, plugins: [react()], resolve: { alias }, build: { ssr: "src/prerender.tsx", outDir, emptyOutDir: true } });
  const { page, person } = await import(`${pathToFileURL(outDir)}/prerender.js?${Date.now()}`);
  return {
    html: html.replace('<div id="root"></div>', () => `<div id="root">${page()}</div>`),
    tags: [{ tag: "script", attrs: { type: "application/ld+json" }, children: person(), injectTo: "head" as const }],
  };
}

export default defineConfig({
  base: "/", // 👈 CHANGE THIS
  plugins: [
    react(),
    {
      name: "content-security-policy",
      apply: "build",
      transformIndexHtml: () => [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" }],
    },
    { name: "draw-page", apply: "build", transformIndexHtml: drawPage },
  ],
  resolve: {
    alias,
  },
});
