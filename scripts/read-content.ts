import fs from "node:fs"
import path from "node:path"
import { buildCatalog } from "../src/content/catalog"
import {
  parseCategories,
  parseLinks,
  parseProfile,
  parseProjects,
  parseSiteConfig,
} from "../src/content/config"
import { parsePageFile, parsePostFile, type Post, type StaticPage } from "../src/content/parse"

function readJson(relativePath: string): unknown {
  const file = path.join(process.cwd(), relativePath)
  return JSON.parse(fs.readFileSync(file, "utf8")) as unknown
}

function readMarkdownDir(folder: string, parse: (filename: string, raw: string) => Post | StaticPage) {
  const dir = path.join(process.cwd(), folder)
  if (!fs.existsSync(dir)) throw new Error(`缺少 ${folder} 目录`)
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const raw = fs.readFileSync(path.join(dir, name), "utf8")
      try {
        return parse(name, raw)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        throw new Error(`${folder}/${name}: ${message}`)
      }
    })
}

export function assertContent() {
  const posts = readMarkdownDir("content/posts", parsePostFile) as Post[]
  const pages = readMarkdownDir("content/pages", parsePageFile) as StaticPage[]
  if (!pages.some((page) => page.slug === "about")) throw new Error("缺少 content/pages/about.md")
  const site = parseSiteConfig(readJson("config/site.json"))
  const profile = parseProfile(readJson("config/profile.json"))
  const projects = parseProjects(readJson("config/projects.json"))
  const links = parseLinks(readJson("config/links.json"))
  const categories = parseCategories(readJson("config/categories.json"))
  const catalog = buildCatalog(posts, false, categories)
  return { posts, pages, site, profile, projects, links, categories, catalog }
}
