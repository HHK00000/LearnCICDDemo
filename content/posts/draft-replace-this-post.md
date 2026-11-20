---
title: "这篇是草稿，线上不会出现"
date: "2026-11-18"
summary: "draft 为 true 的文章只在本地开发里可见，用来确认你还没写完的稿子不会被发布。"
tags:
  - Markdown
  - 草稿
category: "工程实践"
featured: false
draft: true
---

本地执行 `npm run dev` 时，这篇会出现在列表里，并带上草稿标记。执行 `npm run build` 或由 GitHub Actions 发布时，它会从目录、RSS 和 sitemap 里消失。

写完之后有两个选择：

1. 删掉 `draft: true`，或整段删掉这个字段，它就会成为公开文章。
2. 直接删除这个文件。仓库不要求保留任何一篇示例，包括这篇。

正文至少要有一段文字。只有 frontmatter、没有正文的文件会在测试和编译时失败，部署不会开始。
