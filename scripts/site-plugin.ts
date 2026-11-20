import fs from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"
import { renderRobots, renderRss, renderSitemap } from "../src/content/feed"
import { assertContent } from "./read-content"

function spaFallback(base: string): string {
  const keep = base === "/" ? 0 : base.split("/").filter(Boolean).length
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>跳转</title>
    <script>
      var pathSegmentsToKeep = ${keep};
      var l = window.location;
      l.replace(
        l.protocol + "//" + l.hostname + (l.port ? ":" + l.port : "") +
        l.pathname.split("/").slice(0, 1 + pathSegmentsToKeep).join("/") + "/?/" +
        l.pathname.slice(1).split("/").slice(pathSegmentsToKeep).join("/").replace(/&/g, "~and~") +
        (l.search ? "&" + l.search.slice(1).replace(/&/g, "~and~") : "") +
        l.hash
      );
    </script>
  </head>
  <body></body>
</html>
`
}

function generated(kind: "rss" | "sitemap" | "robots"): string {
  const content = assertContent()
  const extraPages = content.pages.filter((page) => page.slug !== "about").map((page) => `/${page.slug}`)
  if (kind === "rss") return renderRss(content.site, content.catalog.posts)
  if (kind === "sitemap") return renderSitemap(content.site, content.catalog.posts, extraPages)
  return renderRobots(content.site)
}

function matchKind(url: string | undefined): "rss" | "sitemap" | "robots" | null {
  const pathname = url?.split("?")[0] ?? ""
  if (pathname.endsWith("/rss.xml")) return "rss"
  if (pathname.endsWith("/sitemap.xml")) return "sitemap"
  if (pathname.endsWith("/robots.txt")) return "robots"
  return null
}

export function siteFilesPlugin(base: string): Plugin {
  let outDir = "dist"
  return {
    name: "site-files",
    configResolved(config) {
      outDir = config.build.outDir
    },
    buildStart() {
      assertContent()
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const kind = matchKind(req.url)
        if (!kind) {
          next()
          return
        }
        const type =
          kind === "rss" ? "application/rss+xml; charset=utf-8" : kind === "robots" ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8"
        res.setHeader("Content-Type", type)
        res.end(generated(kind))
      })
    },
    closeBundle() {
      fs.mkdirSync(outDir, { recursive: true })
      fs.writeFileSync(path.join(outDir, "rss.xml"), generated("rss"))
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), generated("sitemap"))
      fs.writeFileSync(path.join(outDir, "robots.txt"), generated("robots"))
      fs.writeFileSync(path.join(outDir, "404.html"), spaFallback(base))
    },
  }
}
