import type { Post } from "./parse"
import { stripMarkdown } from "../lib/text"

export function searchPosts(posts: Post[], query: string): Post[] {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!tokens.length) return []

  return posts
    .map((post) => {
      const fields = {
        title: post.title.toLowerCase(),
        summary: post.summary.toLowerCase(),
        tags: post.tags.join(" ").toLowerCase(),
        category: post.category.toLowerCase(),
        body: stripMarkdown(post.content).toLowerCase(),
      }
      const matched = tokens.every((token) => Object.values(fields).some((field) => field.includes(token)))
      if (!matched) return { post, score: 0 }
      const score = tokens.reduce((sum, token) => {
        return (
          sum +
          (fields.title.includes(token) ? 8 : 0) +
          (fields.tags.includes(token) ? 5 : 0) +
          (fields.category.includes(token) ? 3 : 0) +
          (fields.summary.includes(token) ? 3 : 0) +
          (fields.body.includes(token) ? 1 : 0)
        )
      }, 0)
      return { post, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
    .map((item) => item.post)
}
