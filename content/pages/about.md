---
title: "关于"
summary: "这个博客怎么换成你的：改 Markdown 和 JSON，然后推到 main。"
---

这里的人设、技能和链接来自 `config/profile.json`。你正在读的长文来自 `content/pages/about.md`。两边分开，是为了让首页卡片和关于页共用同一份简介，又不必把整篇文章塞进 JSON。

## 换成你的站点

1. 改 `config/site.json` 的站名、首页标题、导航和公告。正式发布前把 `url` 写成你的 Pages 地址，不要带末尾斜杠。
2. 改 `config/profile.json`、`projects.json`、`links.json`、`categories.json`。
3. 删掉或改写 `content/posts` 里的示例。新文件用小写英文和连字符命名，例如 `my-first-note.md`。
4. 重写本页。如果还想要一个状态页，可以新建 `content/pages/now.md`，地址就是 `/now`。
5. 本地先跑 `npm test`、`npm run dev`。确认没问题后推到 `main`。

草稿请在 frontmatter 里写 `draft: true`。这样只有本地预览看得到。

## 流水线会替你检查

推送之后，GitHub Actions 会安装依赖、跑测试、做类型检查并编译。Pull Request 不会部署。合并到 `main` 且 Pages 的 Source 已选 GitHub Actions 时，站点会更新。页脚里的提交号变成这次 SHA 的前 7 位，就说明线上已经是新的产物。

不需要为了换文章去改 `.github/workflows/cicd.yml`，也不需要把正文写进 Vue 组件。那些文件是给站点骨架用的。
