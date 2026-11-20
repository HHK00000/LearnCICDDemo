import { JSON_SCHEMA, load } from "js-yaml"
import { renderMarkdown, type TocItem } from "./markdown"
import { countWords, excerpt } from "../lib/text"

export interface Post {
  slug: string
  title: string
  date: string
  updated?: string
  summary: string
  tags: string[]
  category: string
  featured: boolean
  draft: boolean
  series?: string
  seriesOrder?: number
  content: string
  html: string
  toc: TocItem[]
  readingMinutes: number
  words: number
}

export interface StaticPage {
  slug: string
  title: string
  summary: string
  html: string
  toc: TocItem[]
}

const RESERVED_PAGE_SLUGS = new Set(["posts", "archive", "tags", "categories", "projects", "links", "assets"])
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

export function assertSlug(slug: string, filename = slug): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`文件名 ${filename} 需要是小写英文 slug，例如 hello-world.md`)
  }
}

function fail(message: string): never {
  throw new Error(message)
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail("frontmatter 必须是键值映射")
  return value as Record<string, unknown>
}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) fail(`${field} 需要是非空字符串`)
  return value.trim()
}

function asOptionalString(value: unknown, field: string): string | undefined {
  if (value == null || value === "") return undefined
  return asString(value, field)
}

function asBoolean(value: unknown, field: string, fallback: boolean): boolean {
  if (value == null) return fallback
  if (typeof value !== "boolean") fail(`${field} 需要是布尔值`)
  return value
}

function asOptionalNumber(value: unknown, field: string): number | undefined {
  if (value == null || value === "") return undefined
  if (typeof value !== "number" || !Number.isFinite(value)) fail(`${field} 需要是数字`)
  return value
}

function asDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fail(`${field} 需要是 YYYY-MM-DD`)
  }
  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    fail(`${field} 不是有效日期`)
  }
  return value
}

function asTags(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 8) {
    fail("tags 需要是 1 到 8 个字符串")
  }
  const tags = value.map((item, index) => asString(item, `tags[${index}]`))
  if (tags.some((tag) => tag.includes("/"))) fail("tags 不能包含 /")
  if (new Set(tags).size !== tags.length) fail("tags 不能重复")
  return tags
}

export function splitFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const normalized = raw.replace(/^\uFEFF/, "")
  const match = FRONTMATTER.exec(normalized)
  if (!match) fail("缺少 frontmatter，文件需要以 --- 开头")
  let parsed: unknown
  try {
    parsed = load(match[1] ?? "", { schema: JSON_SCHEMA })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    fail(`frontmatter 无法解析：${message}`)
  }
  return { data: asRecord(parsed), body: match[2] ?? "" }
}

function renderBody(body: string): { content: string; html: string; toc: TocItem[]; words: number; minutes: number } {
  const content = body.trim()
  if (!content) fail("正文不能为空")
  const rendered = renderMarkdown(content)
  const words = countWords(content)
  return {
    content,
    html: rendered.html,
    toc: rendered.toc,
    words,
    minutes: Math.max(1, Math.round(words / 380)),
  }
}

export function parsePostFile(filename: string, raw: string): Post {
  const slug = filename.replace(/\.md$/i, "")
  assertSlug(slug, filename)
  const { data, body } = splitFrontmatter(raw)
  const title = asString(data.title, "title")
  if (title.length > 120) fail("title 不能超过 120 个字符")
  const rendered = renderBody(body)
  const summary = asOptionalString(data.summary, "summary") || excerpt(rendered.content)
  if (!summary) fail("缺少 summary，且正文无法生成摘要")
  const updated = data.updated == null ? undefined : asDate(data.updated, "updated")
  return {
    slug,
    title,
    date: asDate(data.date, "date"),
    updated,
    summary,
    tags: asTags(data.tags),
    category: asString(data.category, "category"),
    featured: asBoolean(data.featured, "featured", false),
    draft: asBoolean(data.draft, "draft", false),
    series: asOptionalString(data.series, "series"),
    seriesOrder: asOptionalNumber(data.seriesOrder, "seriesOrder"),
    content: rendered.content,
    html: rendered.html,
    toc: rendered.toc,
    readingMinutes: rendered.minutes,
    words: rendered.words,
  }
}

export function parsePageFile(filename: string, raw: string): StaticPage {
  const slug = filename.replace(/\.md$/i, "")
  assertSlug(slug, filename)
  if (RESERVED_PAGE_SLUGS.has(slug)) fail(`页面 slug「${slug}」与系统路由冲突`)
  const { data, body } = splitFrontmatter(raw)
  const title = asString(data.title, "title")
  const rendered = renderBody(body)
  return {
    slug,
    title,
    summary: asOptionalString(data.summary, "summary") || excerpt(rendered.content) || title,
    html: rendered.html,
    toc: rendered.toc,
  }
}
