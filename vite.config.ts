import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

const BASE_PATH = process.env.VITE_BASE_PATH || "/";

function githubPagesStaticPlugin(): Plugin {
  const outDir = path.resolve(import.meta.dirname, "dist/public");
  return {
    name: "github-pages-static",
    apply: "build",
    generateBundle(_options, bundle) {
      if (BASE_PATH === "/") return;
      const prefix = BASE_PATH.endsWith("/") ? BASE_PATH : `${BASE_PATH}/`;
      for (const item of Object.values(bundle)) {
        if (item.type === "chunk" && typeof item.code === "string") {
          item.code = item.code.replace(/(["'`])\/images\//g, `$1${prefix}images/`);
        }
      }
    },
    closeBundle() {
      if (BASE_PATH === "/") return;
      const indexHtml = path.join(outDir, "index.html");
      const notFoundHtml = path.join(outDir, "404.html");
      const noJekyll = path.join(outDir, ".nojekyll");
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, notFoundHtml);
      }
      fs.writeFileSync(noJekyll, "");
    },
  };
}

export default defineConfig({
  base: BASE_PATH,
  plugins: [react(), tailwindcss(), githubPagesStaticPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    allowedHosts: true,
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
