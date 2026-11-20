import { fileURLToPath, URL } from "node:url"
import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vitest/config"
import pkg from "./package.json"
import { resolveBase } from "./src/lib/base"
import { formatBuildMeta } from "./src/lib/build-meta"
import { siteFilesPlugin } from "./scripts/site-plugin"

const base = resolveBase(process.env)

export default defineConfig({
  base,
  plugins: [vue(), siteFilesPlugin(base)],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  define: {
    __BUILD_META__: JSON.stringify(
      formatBuildMeta({
        version: pkg.version,
        sha: process.env.GITHUB_SHA || "local",
        ref: process.env.GITHUB_REF || "local",
        builtAt: new Date().toISOString(),
      }),
    ),
  },
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
  },
})
