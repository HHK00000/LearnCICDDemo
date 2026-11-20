# 工程笔记

这是一个用 **Vue 3 + TypeScript** 写的静态博客，用来练习「提交之后自动测试、编译、部署」。文章放在 Markdown 里，站名、导航、项目和友链放在 JSON 里。换成你自己的内容后，不必改页面组件。

```text
改 content 或 config
        ↓
git push main
        ↓
GitHub Actions
   ├─ npm test          内容不合法就停止
   ├─ npm run build     类型检查 + 生成 dist/
   └─ 部署 GitHub Pages
```

本地预览时，页脚提交号是 `local`。由 Actions 编译时，才会写成这次提交的前 7 位。用它确认线上是不是最新一次发布。

## 本地运行

需要 Node.js 20+。

```bash
npm install
npm test
npm run dev
```

开发地址是 http://localhost:5173 。`draft: true` 的文章只在开发模式出现。

按生产结果预览：

```bash
npm run build
npm start
```

浏览器打开 http://localhost:4173 。

## 换成你的博客

只改下面两类文件，然后推到 `main`。

| 文件 | 作用 |
| --- | --- |
| `content/posts/*.md` | 文章。文件名就是网址，例如 `my-note.md` → `/posts/my-note` |
| `content/pages/about.md` | 关于页正文 |
| `content/pages/其他.md` | 可选单页，`now.md` → `/now` |
| `config/site.json` | 站名、简介、导航、首页文案、公告、分页、站点 URL |
| `config/profile.json` | 作者名、简介、技能、社交链接 |
| `config/categories.json` | 专题说明、色相、排序 |
| `config/projects.json` | 项目列表。没有就写成 `[]` |
| `config/links.json` | 友链。没有就写成 `[]` |

`config/site.json` 的 `url` 在正式发布前改成你的 Pages 地址，不要带末尾斜杠，例如 `https://用户名.github.io/仓库名`。RSS 和 sitemap 会用它。留空时订阅链接指向本地预览地址。

不要把令牌、私钥或内网地址写进这些文件，它们会被原样发布。

### 文章头

```yaml
---
title: "一篇给自己的笔记"
date: "2026-05-06"
updated: "2026-05-20"
summary: "列表和搜索里显示的一句话。不写就从正文截取。"
tags:
  - Vue
  - 笔记
category: "前端"
featured: false
draft: false
series: "可选的系列名"
seriesOrder: 1
---
```

约束：

- 文件名只能是小写英文、数字和连字符。
- `date` / `updated` 必须是真实存在的 `YYYY-MM-DD`。
- `tags` 是 1 到 8 个字符串，不能包含 `/`，也不能重复。
- `category` 可以是 `categories.json` 里没有的新名字，页面仍会显示。
- `draft: true` 不会进入生产构建、RSS 和 sitemap。
- 同一 `series` 的文章会在正文下方互相链接。

至少保留一篇非草稿，以及 `content/pages/about.md`。测试和编译都会检查这件事。

## 页面里有什么

- 首页：公告、简介、精选、最近更新、专题和项目
- 文章列表：搜索、排序、分页；标签和专题从文章汇总
- 正文：目录、系列、相邻文章、相关文章、代码复制
- 归档、专题、项目、友链、关于
- 搜索框支持 `Ctrl K` 或 `⌘K`
- 浅色 / 深色主题记在浏览器本地
- `/rss.xml` 和 `/sitemap.xml` 在编译时生成

`content/pages` 里除 `about.md` 以外的文件会变成单页。系统路径 `posts`、`archive`、`tags`、`categories`、`projects`、`links` 不能用作页面文件名。

## 接到 GitHub 并打开自动部署

1. 在 GitHub 新建一个空仓库，不要勾选自动添加 README。
2. 在本目录执行：

```bash
git init
git add .
git commit -m "feat: 初始化可配置的 Vue 博客"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

3. 打开仓库 **Settings → Pages → Build and deployment → Source**，选 **GitHub Actions**。
4. 打开 **Actions**，能看到名为 `CI/CD` 的工作流。
5. 全部变绿后，站点一般是：

```text
https://<你的用户名>.github.io/<仓库名>/
```

仓库名如果是 `<用户名>.github.io`，站点在域名根路径。项目页会在编译时自动把资源前缀设为 `/仓库名/`。

自定义域名挂在根路径。到仓库 **Settings → Secrets and variables → Actions → Variables** 新增 `VITE_BASE`，值为 `/`，然后再跑一次工作流。

## 流水线怎么读

工作流文件：`.github/workflows/cicd.yml`

- `push` 到 `main`、指向 `main` 的 Pull Request，以及手动 Run workflow 都会触发。
- 「测试并编译」执行 `npm ci`、`npm test`、`npm run build`，并上传 `dist/`。
- 「部署到 GitHub Pages」只在非 Pull Request 时执行。
- 构建开始前会检查全部 Markdown 和 JSON。缺字段、坏日期或空正文都会让这一步失败，从而不会部署。

## 常见问题

**Actions 是绿的，但打不开网站**  
Pages 的 Source 还没改成 GitHub Actions。改完后在 Actions 里手动跑一次。

**页面能开，样式和脚本 404**  
资源前缀和真实访问路径不一致。项目页应带仓库名；用户页和自定义域名应为根路径。自定义域名请设置变量 `VITE_BASE=/`。

**部署 Job 被跳过**  
这次是 Pull Request。合并进 `main` 后才会发布。

**测试失败导致没有部署**  
先看日志里的文件名。多半是 frontmatter 没写全、日期不存在、JSON 多了逗号，或 `nav` 被清空了。

**刷新文章页出现平台 404**  
生产构建会生成 `404.html`，把地址交回 Vue Router。确认 Pages Source 是 GitHub Actions，并且这次部署包含该文件。

**本地有一篇文章，线上没有**  
它的 `draft` 是 `true`。开发模式会显示草稿，正式构建不会。
