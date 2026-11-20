---
title: "把博客当成一组可替换的文件"
date: "2026-05-06"
summary: "文章是 Markdown，其余站点资料是 JSON。弄清每一类文件管什么，换皮换内容都不会改到流水线。"
tags:
  - Markdown
  - JSON
  - 内容模型
category: "工程实践"
featured: true
---

想把这个仓库换成自己的博客，不需要先学会全部 Vue 组件。先认这两组文件。

## Markdown 管正文

`content/posts` 里每个 `.md` 是一篇文章。文件名是网址，frontmatter 是卡片和归档要用的字段。最少要有：

```yaml
title: "一篇给自己的笔记"
date: "2026-05-06"
tags:
  - 笔记
category: "工程实践"
```

`summary` 可以不写，解析器会从正文截一段。建议还是自己写一句，列表里更好看。`featured: true` 会进首页精选，`draft: true` 只在本地开发出现，生产构建和 RSS 都会丢掉它。

`series` 和 `seriesOrder` 是可选的。同系列的文章会在正文下方列出来，这个系列页本身就是例子。

`content/pages/about.md` 是关于页。再丢一个 `now.md` 进去，就会多出 `/now`。关于页的人物信息仍来自 `config/profile.json`，Markdown 只写长文。

## JSON 管站点

- `site.json`：站名、简介、导航、首页文案、公告、分页大小、RSS 用的 url
- `profile.json`：名字、简介、技能、社交链接
- `categories.json`：专题说明、色相、排序
- `projects.json`：项目卡片
- `links.json`：友链

文章里的 `category` 如果在分类表里没有，页面仍会显示它，只是没有简介。分类表里有、文章里还没有的名字也会出现，计数是 0。

## 不要把密钥写进来

这些文件都会进公开的静态站。邮箱可以用 `mailto:`，不要把令牌、私钥或未公开的内网地址放进 JSON 或文章。流水线会把它们原样发布。
