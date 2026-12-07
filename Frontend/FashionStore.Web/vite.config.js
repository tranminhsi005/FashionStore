import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function inlineCssPlugin() {
  return {
    name: "inline-css",
    enforce: "post",
    apply: "build",
    transformIndexHtml(html, ctx) {
      if (!ctx?.bundle) return html;
      let out = html;

      for (const [fileName, chunk] of Object.entries(ctx.bundle)) {
        if (chunk.type === "asset" && fileName.endsWith(".css")) {
          const css =
            typeof chunk.source === "string"
              ? chunk.source
              : Buffer.from(chunk.source).toString("utf8");
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const linkPattern = new RegExp(
            `<link[^>]+href=["']/?${escaped}["'][^>]*>`,
          );
          if (linkPattern.test(out)) {
            out = out.replace(linkPattern, () => `<style>${css}</style>`);
            // Keep the CSS asset in dist/assets/ so Vite preload-helper resolves
            // __vite__mapDeps CSS dependencies in lazy chunks without hitting SPA HTML fallback.
          }
        }
      }

      return out;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), inlineCssPlugin()],

  server: {
    port: 5173,
    strictPort: true,
  },
});
