export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_>~#-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function excerpt(markdown: string, max = 140): string {
  const text = stripMarkdown(markdown)
  if (text.length <= max) return text
  return `${text.slice(0, max).trimEnd()}…`
}

export function countWords(text: string): number {
  const plain = stripMarkdown(text)
  const cjk = plain.match(/[\u4e00-\u9fff]/g)?.length ?? 0
  const words = plain.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9_]+/g)?.length ?? 0
  return cjk + words
}
