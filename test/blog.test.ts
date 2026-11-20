import { describe, expect, it } from "vitest"
import { buildCatalog, relatedPosts } from "../src/content/catalog"
import { parseSiteConfig } from "../src/content/config"
import { renderRss } from "../src/content/feed"
import { renderMarkdown, setMarkdownBase } from "../src/content/markdown"
import { parsePostFile, type Post } from "../src/content/parse"
import { searchPosts } from "../src/content/search"
import { resolveBase } from "../src/lib/base"
import { formatBuildMeta } from "../src/lib/build-meta"
import { paginate } from "../src/lib/paginate"
import { assertContent } from "../scripts/read-content"

function article(filename: string, body = "正文用来生成摘要，并且足够被搜索命中。", extra = ""): Post {
  return parsePostFile(
    filename,
    `---
title: "${filename.replace(".md", "")} 的标题"
date: "2026-01-02"
tags:
  - Vue
category: "前端"
${extra}
---
${body}
`,
  )
}

describe("发布元数据与站点路径", () => {
  it("把提交 SHA 缩短为 7 位，并去掉 refs/heads 前缀", () => {
    const meta = formatBuildMeta({
      version: "1.2.3",
      sha: "abcdef1234567890",
      builtAt: "2026-11-19T08:00:00.000Z",
      ref: "refs/heads/main",
    })
    expect(meta).toMatchObject({ version: "1.2.3", sha: "abcdef1", ref: "main" })
  })

  it("按仓库类型决定 GitHub Pages 的 base", () => {
    expect(resolveBase({})).toBe("/")
    expect(resolveBase({ VITE_BASE: "notes" })).toBe("/notes/")
    expect(resolveBase({ VITE_BASE: "" , GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "ant/notes" })).toBe("/notes/")
    expect(resolveBase({ GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "ant/ant.github.io" })).toBe("/")
  })
})

describe("文章解析", () => {
  it("保留 YAML 日期字符串，并在缺少摘要时截取正文", () => {
    const post = article("hello-world.md", "这是一段足够长的正文，用来确认摘要不是空的。")
    expect(post.date).toBe("2026-01-02")
    expect(post.slug).toBe("hello-world")
    expect(post.summary).toContain("足够长")
    expect(post.html).toContain("<p>")
  })

  it("拒绝空公告式的坏数据", () => {
    expect(() => parsePostFile("Bad.md", "没有头")).toThrow(/slug|frontmatter/)
    expect(() =>
      parsePostFile(
        "bad-date.md",
        `---
title: "日期不对"
date: "2026-02-31"
tags:
  - Vue
category: "前端"
---
正文
`,
      ),
    ).toThrow(/有效日期/)
    expect(() =>
      parsePostFile(
        "dup-tags.md",
        `---
title: "标签重复"
date: "2026-02-02"
tags:
  - Vue
  - Vue
category: "前端"
---
正文
`,
      ),
    ).toThrow(/不能重复/)
  })

  it("生成目录、复制代码所需的结构，并去掉 javascript 链接", () => {
    const rendered = renderMarkdown(`## 重复\n\n## 重复\n\n[坏链接](javascript:alert(1))\n\n\`\`\`ts\nconst n: number = 1\n\`\`\`\n`)
    expect(rendered.toc.map((item) => item.id)).toEqual(["重复", "重复-1"])
    expect(rendered.html).not.toMatch(/href\s*=\s*["']javascript:/i)
    expect(rendered.html).toContain("language-ts")
  })

  it("在项目页 base 下改写站内绝对链接", () => {
    setMarkdownBase("/notes/")
    const rendered = renderMarkdown("[文章](/posts/hello-world)")
    expect(rendered.html).toContain('href="/notes/posts/hello-world"')
    setMarkdownBase("/")
  })
})

describe("目录、搜索与订阅", () => {
  it("公开目录排除草稿并按日期倒序", () => {
    const older = article("older-note.md")
    const newer = parsePostFile(
      "newer-note.md",
      `---
title: "较新的一篇"
date: "2026-04-04"
tags:
  - Vue
category: "前端"
featured: true
---
较新的正文里写到流水线。
`,
    )
    const draft = article("hidden-note.md", "草稿正文", "draft: true\n")
    const catalog = buildCatalog([older, newer, draft], false)
    expect(catalog.posts.map((post) => post.slug)).toEqual(["newer-note", "older-note"])
    expect(catalog.featured).toHaveLength(1)
    expect(buildCatalog([older, draft], true).posts).toHaveLength(2)
  })

  it("标题命中排在正文命中前面", () => {
    const titled = parsePostFile(
      "title-hit.md",
      `---
title: "流水线怎么发布"
date: "2026-03-03"
tags:
  - 笔记
category: "工程实践"
---
正文没有那个关键词。
`,
    )
    const body = parsePostFile(
      "body-hit.md",
      `---
title: "另一篇"
date: "2026-03-04"
tags:
  - 笔记
category: "工程实践"
---
这里才出现流水线三个字。
`,
    )
    expect(searchPosts([body, titled], "流水线").map((post) => post.slug)).toEqual(["title-hit", "body-hit"])
    expect(relatedPosts(titled, [titled, body]).map((post) => post.slug)).toEqual(["body-hit"])
  })

  it("分页会把越界页码夹回最后一页", () => {
    expect(paginate([1, 2, 3, 4, 5], 9, 2)).toMatchObject({ page: 3, pages: 3, items: [5] })
  })

  it("RSS 使用站点绝对地址", () => {
    const post = article("feed-item.md")
    const site = parseSiteConfig({
      name: "工程笔记",
      description: "描述",
      url: "https://example.com/notes",
      lang: "zh-CN",
      since: "2024",
      pageSize: 5,
      hero: { eyebrow: "a", title: "b", lede: "c" },
      nav: [{ label: "首页", to: "/" }],
      footerNote: "脚注",
      announcement: { text: "", href: "" },
      features: { search: true, themeToggle: true, showBuildMeta: true },
    })
    const rss = renderRss(site, [post])
    expect(rss).toContain("https://example.com/notes/posts/feed-item")
    expect(rss).toContain(post.title)
  })
})

describe("仓库内容", () => {
  it("示例 Markdown 和 JSON 能通过发布前校验", () => {
    const content = assertContent()
    expect(content.catalog.posts.length).toBeGreaterThan(0)
    expect(content.pages.some((page) => page.slug === "about")).toBe(true)
    expect(content.catalog.posts.some((post) => post.draft)).toBe(false)
  })
})
