import MarkdownIt from "markdown-it"
import hljs from "highlight.js/lib/core"
import bash from "highlight.js/lib/languages/bash"
import css from "highlight.js/lib/languages/css"
import json from "highlight.js/lib/languages/json"
import javascript from "highlight.js/lib/languages/javascript"
import typescript from "highlight.js/lib/languages/typescript"
import xml from "highlight.js/lib/languages/xml"
import yaml from "highlight.js/lib/languages/yaml"
import markdown from "highlight.js/lib/languages/markdown"

hljs.registerLanguage("bash", bash)
hljs.registerLanguage("sh", bash)
hljs.registerLanguage("shell", bash)
hljs.registerLanguage("css", css)
hljs.registerLanguage("json", json)
hljs.registerLanguage("javascript", javascript)
hljs.registerLanguage("js", javascript)
hljs.registerLanguage("typescript", typescript)
hljs.registerLanguage("ts", typescript)
hljs.registerLanguage("html", xml)
hljs.registerLanguage("xml", xml)
hljs.registerLanguage("vue", xml)
hljs.registerLanguage("yaml", yaml)
hljs.registerLanguage("yml", yaml)
hljs.registerLanguage("markdown", markdown)
hljs.registerLanguage("md", markdown)

export interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

const toc: TocItem[] = []
const seen = new Map<string, number>()
let publicBase = "/"

export function setMarkdownBase(base: string) {
  const trimmed = base.trim() || "/"
  publicBase = trimmed.endsWith("/") ? trimmed : `${trimmed}/`
}

function withBase(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//") || publicBase === "/") return href
  return `${publicBase.slice(0, -1)}${href}`
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export function slugify(text: string): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u4e00-\u9fff-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  return slug || "section"
}

function uniqueId(text: string): string {
  const base = slugify(text)
  const count = seen.get(base) ?? 0
  seen.set(base, count + 1)
  return count === 0 ? base : `${base}-${count}`
}

function highlight(code: string, lang: string): string {
  const language = lang.toLowerCase()
  if (language && hljs.getLanguage(language)) {
    return hljs.highlight(code, { language, ignoreIllegals: true }).value
  }
  return escapeHtml(code)
}

function isSafeHref(href: string): boolean {
  if (href.startsWith("#") || href.startsWith("/") || href.startsWith("./") || href.startsWith("../")) {
    return true
  }
  return /^(https?:|mailto:)/i.test(href)
}

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
})

md.renderer.rules.heading_open = (tokens, idx) => {
  const level = Number(tokens[idx].tag.slice(1))
  const inline = tokens[idx + 1]
  const text = inline?.content ?? ""
  const id = uniqueId(text)
  if (level === 2 || level === 3) toc.push({ id, text, level })
  return `<h${level} id="${escapeHtml(id)}">`
}

const defaultLinkOpen =
  md.renderer.rules.link_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  const href = token?.attrGet("href") ?? ""
  if (!isSafeHref(href)) token?.attrSet("href", "#")
  else token?.attrSet("href", withBase(href))
  if (/^https?:\/\//i.test(href)) {
    token?.attrSet("target", "_blank")
    token?.attrSet("rel", "noopener noreferrer")
  }
  return defaultLinkOpen(tokens, idx, options, env, self)
}

md.renderer.rules.fence = (tokens, idx) => {
  const token = tokens[idx]
  const info = (token?.info ?? "").trim().split(/\s+/)[0] ?? ""
  const body = highlight(token?.content ?? "", info)
  const label = info ? `<span class="code-lang">${escapeHtml(info)}</span>` : ""
  const klass = info ? ` language-${escapeHtml(info)}` : ""
  return `<pre class="code-block">${label}<code class="hljs${klass}">${body}</code></pre>\n`
}

export function renderMarkdown(source: string): { html: string; toc: TocItem[] } {
  toc.length = 0
  seen.clear()
  const html = md.render(source)
  return { html, toc: toc.slice() }
}
