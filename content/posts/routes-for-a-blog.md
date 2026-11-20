---
title: "博客路由按内容类型拆，而不是按文章拆"
date: "2026-03-28"
summary: "列表、标签、专题、归档和正文各是一条路由。新文章自动出现，因为路由不认识具体标题。"
tags:
  - Vue Router
  - 信息架构
category: "前端"
featured: false
---

十二篇文章如果写成十二条路由，每换一个文件名就要发一版代码。这里的路由只认识类型。

## 固定的几条

- `/` 首页，读站点配置和目录统计
- `/posts` 全部文章，带搜索、排序和分页
- `/posts/:slug` 正文
- `/archive` 按年
- `/tags` 与 `/tags/:tag`
- `/categories` 与 `/categories/:name`
- `/projects`、`/links`、`/about`

slug 来自文件名。`ship-with-github-actions.md` 的地址就是 `/posts/ship-with-github-actions`。中文标题放在 frontmatter 的 `title`，不放进 URL，避免编码和空格把链接弄脏。

## 自定义单页

`content/pages/about.md` 交给关于页。其他单段路径，例如 `/now`，会到 `content/pages/now.md` 里找。文件名不能占用 `posts`、`archive`、`tags`、`categories`、`projects`、`links` 这些系统段。

导航不写死在组件里。`config/site.json` 的 `nav` 决定顶栏和页脚出现哪些入口。你可以删掉「项目」，或加一项指向 `/now`。地址要以 `/` 或 `http` 开头。

## 分页留在查询参数里

列表的页码、关键词和排序放在 query，不放进路径。这样「第二页」不会被误认为一篇文章，分享链接也能带着筛选条件。中文输入时，搜索框会等组词结束再更新地址，避免拼音把查询串打乱。
