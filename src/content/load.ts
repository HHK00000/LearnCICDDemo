import { setMarkdownBase } from "./markdown"
import { parsePageFile, parsePostFile, type StaticPage, type Post } from "./parse"

setMarkdownBase(import.meta.env.BASE_URL)

function basename(filePath: string): string {
  const parts = filePath.split(/[/\\]/)
  return parts[parts.length - 1] || filePath
}

const postModules = import.meta.glob("../../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>

const pageModules = import.meta.glob("../../content/pages/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>

function loadMarkdown<T>(modules: Record<string, string>, folder: string, parse: (filename: string, raw: string) => T): T[] {
  return Object.entries(modules).map(([filePath, raw]) => {
    const filename = basename(filePath)
    try {
      return parse(filename, raw)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      throw new Error(`${folder}/${filename}: ${message}`)
    }
  })
}

export function loadPosts(): Post[] {
  return loadMarkdown(postModules, "content/posts", parsePostFile)
}

export function loadPages(): StaticPage[] {
  const pages = loadMarkdown(pageModules, "content/pages", parsePageFile)
  if (!pages.some((page) => page.slug === "about")) {
    throw new Error("缺少 content/pages/about.md")
  }
  return pages
}
