import type { Post } from "./parse"
import type { SiteConfig } from "./config"
import { absoluteUrl } from "../lib/format"

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export function renderRss(site: SiteConfig, posts: Post[]): string {
  const items = posts
    .map((post) => {
      const link = absoluteUrl(site.url, `/posts/${post.slug}`)
      const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString()
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.summary)}</description>
    </item>`
    })
    .join("\n")

  const home = absoluteUrl(site.url, "/")
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${escapeXml(home)}</link>
    <description>${escapeXml(site.description)}</description>
    <language>${escapeXml(site.lang)}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`
}

export function renderSitemap(site: SiteConfig, posts: Post[], pagePaths: string[]): string {
  const paths = ["/", "/posts", "/archive", "/tags", "/categories", "/projects", "/links", "/about", ...pagePaths]
  const urls = [
    ...paths.map((pathname) => ({ loc: absoluteUrl(site.url, pathname), lastmod: "" })),
    ...posts.map((post) => ({
      loc: absoluteUrl(site.url, `/posts/${post.slug}`),
      lastmod: post.updated || post.date,
    })),
  ]
  const body = urls
    .map((item) => {
      const lastmod = item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : ""
      return `  <url>\n    <loc>${escapeXml(item.loc)}</loc>${lastmod}\n  </url>`
    })
    .join("\n")
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
}

export function renderRobots(site: SiteConfig): string {
  const sitemap = absoluteUrl(site.url, "/sitemap.xml")
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`
}
