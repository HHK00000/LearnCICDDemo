import { buildCatalog } from "./catalog"
import { loadPages, loadPosts } from "./load"
import { categories, links, profile, projects, site } from "./settings"

export const allPosts = loadPosts()
export const pages = loadPages()
export const catalog = buildCatalog(allPosts, import.meta.env.DEV, categories)

export function findPost(slug: string) {
  return catalog.posts.find((post) => post.slug === slug)
}

export function findPage(slug: string) {
  return pages.find((page) => page.slug === slug)
}

export function categoryStyle(name: string): Record<string, string> {
  const found = catalog.categories.find((item) => item.name === name)
  return { "--chip-h": String(found?.hue ?? 168) }
}

export { categories, links, profile, projects, site }
