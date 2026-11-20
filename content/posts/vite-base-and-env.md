---
title: "Vite 的 base 决定了资源路径，不决定文章内容"
date: "2026-06-19"
summary: "项目页、用户页和自定义域名要的是不同的公共路径。配错时页面能开，样式和脚本会 404。"
tags:
  - Vite
  - GitHub Pages
  - 环境变量
category: "持续交付"
featured: false
series: "把站点送上线"
seriesOrder: 4
---

博客内容来自 Markdown，站点皮肤来自 Vue。两者最后都要变成带正确前缀的静态文件。前缀就是 Vite 的 `base`。

## 三种地址

- 项目页 `用户名.github.io/仓库名/`：base 是 `/仓库名/`。
- 用户页 `用户名.github.io`：base 是 `/`。
- 自定义域名：站点在域名根上，base 也是 `/`。

本地 `npm run dev` 和 `npm start` 默认是 `/`。推到 Actions 之后，如果没有设置 `VITE_BASE`，项目页会自动加上仓库名。这样 `assets/` 里的 JS 和 CSS 才会从 `/仓库名/assets/...` 加载。

## 什么时候页面是白的

HTML 能打开，控制台里脚本 404，几乎都是 base 和真实访问路径不一致。例如自定义域名已经挂在根上，构建却仍然使用 `/仓库名/`。把 Actions Variable `VITE_BASE` 设成 `/` 再跑一次工作流。

反过来，项目页忘了仓库前缀时，首页偶尔还能靠相对路径碰到资源，深层路由刷新后就会全部丢失。不要在文章里手写 `/assets/...`。组件里需要公共文件时，用 `import.meta.env.BASE_URL`。

## 和 site.url 不是同一个字段

`config/site.json` 的 `url` 是站点对外的绝对地址，RSS 和 sitemap 用它。它可以留空，留空时订阅链接会指向本地预览地址，正式使用前改成你的 Pages 地址，不要带末尾斜杠：

```text
https://你的用户名.github.io/仓库名
```

`url` 写错不会让页面样式丢失，但会让订阅源和站点地图里的链接指向错误的地方。base 写错则会让页面本身加载失败。两件事分开检查。
