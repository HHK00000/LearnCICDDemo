import type { Post } from "./parse"

export interface TagItem {
  name: string
  count: number
}

export interface CategoryMeta {
  name: string
  description: string
  hue: number
  order: number
}

export interface CategoryItem extends CategoryMeta {
  count: number
}

export interface CatalogStats {
  posts: number
  tags: number
  categories: number
  words: number
}

export interface YearGroup {
  year: string
  posts: Post[]
}

export interface Catalog {
  posts: Post[]
  featured: Post[]
  tags: TagItem[]
  categories: CategoryItem[]
  years: YearGroup[]
  stats: CatalogStats
}

export function hashHue(text: string): number {
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash % 360
}

export function buildCatalog(posts: Post[], includeDrafts: boolean, metas: CategoryMeta[] = []): Catalog {
  const slugs = posts.map((post) => post.slug)
  if (new Set(slugs).size !== slugs.length) throw new Error("文章 slug 重复")

  const visible = posts
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))

  if (!visible.length) throw new Error("至少需要一篇 draft 不为 true 的文章")

  const tags = collectTags(visible)
  const categories = collectCategories(visible, metas)
  const years = groupByYear(visible)
  return {
    posts: visible,
    featured: visible.filter((post) => post.featured),
    tags,
    categories,
    years,
    stats: {
      posts: visible.length,
      tags: tags.length,
      categories: categories.filter((item) => item.count > 0).length,
      words: visible.reduce((sum, post) => sum + post.words, 0),
    },
  }
}

export function collectTags(posts: Post[]): TagItem[] {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh"))
}

export function collectCategories(posts: Post[], metas: CategoryMeta[]): CategoryItem[] {
  const counts = new Map<string, number>()
  for (const post of posts) counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
  const metaMap = new Map(metas.map((meta) => [meta.name, meta]))
  const names = new Set<string>([...metas.map((meta) => meta.name), ...counts.keys()])
  return [...names]
    .map((name) => {
      const meta = metaMap.get(name)
      return {
        name,
        description: meta?.description ?? "",
        hue: meta?.hue ?? hashHue(name),
        order: meta?.order ?? 100,
        count: counts.get(name) ?? 0,
      }
    })
    .sort((a, b) => a.order - b.order || b.count - a.count || a.name.localeCompare(b.name, "zh"))
}

export function groupByYear(posts: Post[]): YearGroup[] {
  const groups = new Map<string, Post[]>()
  for (const post of posts) {
    const year = post.date.slice(0, 4)
    const list = groups.get(year) ?? []
    list.push(post)
    groups.set(year, list)
  }
  return [...groups.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, items]) => ({ year, posts: items }))
}

export function relatedPosts(post: Post, posts: Post[], limit = 3): Post[] {
  return posts
    .filter((item) => item.slug !== post.slug)
    .map((item) => ({
      item,
      score:
        item.tags.filter((tag) => post.tags.includes(tag)).length +
        (item.category === post.category ? 0.5 : 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
    .slice(0, limit)
    .map((item) => item.item)
}

export function seriesPosts(post: Post, posts: Post[]): Post[] {
  if (!post.series) return []
  return posts
    .filter((item) => item.series === post.series)
    .sort((a, b) => (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0) || a.date.localeCompare(b.date))
}
