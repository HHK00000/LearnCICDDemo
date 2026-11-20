---
title: "GitHub Pages 上的前端路由为什么需要 404.html"
date: "2026-10-09"
summary: "刷新文章页时，Pages 并不认识 Vue Router 的路径。构建阶段会补一份回跳页面，把地址交还给前端。"
tags:
  - GitHub Pages
  - Vue Router
  - SEO
category: "持续交付"
featured: false
series: "把站点送上线"
seriesOrder: 3
---

本地 `npm run dev` 时，随便刷新 `/posts/某篇文章` 都正常，因为 Vite 会把未知路径交回 `index.html`。GitHub Pages 是静态文件服务器，它只认识真实存在的文件。文章页并没有一份对应的 `posts/xxx.html`，所以直接打开或刷新会落到平台的 404。

## 构建时多写的那个文件

`vite build` 结束时，除了 `index.html`、`rss.xml` 和 `sitemap.xml`，还会写一份很短的 `dist/404.html`。用户访问一个不存在的文件时，Pages 返回这份 404，但地址栏仍是原来的文章路径。

这段脚本做两件事：

1. 记住当前路径里仓库名之后的部分。
2. 跳回站点入口，并用查询参数把原路径带回去。

入口页 `<head>` 里还有一段更早执行的脚本，在 Vue 启动前用 `history.replaceState` 把地址还原。路由看到的就是 `/posts/某篇`，而不是一个查询串。

## 项目页和用户页的差别

仓库名不是 `*.github.io` 时，站点挂在 `/仓库名/` 下，回跳脚本要保留这第一段路径。仓库名本身是 `用户名.github.io` 时，站点在根路径，保留段数是 0。这个判断放在 `src/lib/base.ts`，编译时读取 `GITHUB_REPOSITORY`。

绑定自定义域名之后，项目页也会从根路径提供。这时在仓库的 Actions Variables 里把 `VITE_BASE` 设为 `/`，工作流会把它传给编译。

## 文章链接本身不用手写 HTML

你不需要为每篇文章建一个目录。Markdown 文件名就是 slug，路由是 `/posts/文件名`。只要 404 回跳还在，分享出去的链接刷新之后仍然进得去。
