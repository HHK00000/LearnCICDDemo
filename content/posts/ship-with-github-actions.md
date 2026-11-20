---
title: "提交之后，让流水线把站点送到 Pages"
date: "2026-11-16"
updated: "2026-11-18"
summary: "一次 push 如何串起测试、编译和 GitHub Pages，以及为什么 Pull Request 不能直接发布。"
tags:
  - GitHub Actions
  - GitHub Pages
  - 持续交付
category: "持续交付"
featured: true
series: "把站点送上线"
seriesOrder: 1
---

这个仓库的发布路径写在 `.github/workflows/cicd.yml`。你把 `main` 上的提交推上去，Actions 先装依赖、跑测试，再做类型检查和 `vite build`，最后把 `dist/` 交给 GitHub Pages。

## 工作流里实际有两个 Job

第一个叫「测试并编译」。它必须成功，第二个 Job 才会开始。顺序是有意的：文章 frontmatter 写错、JSON 缺字段、单元测试失败，都不应该出现在线上。

第二个叫「部署到 GitHub Pages」。它有一个条件：`github.event_name != 'pull_request'`。也就是说，开 PR 时流水线会编译，但不会把未合并的改动发到站点。合并进 `main` 之后才会部署。

## 部署前要在仓库里点一次

Actions 变绿不等于网站已经打开。还需要到仓库的 **Settings → Pages → Build and deployment**，把 Source 选成 **GitHub Actions**。只需要做一次。之后每次推送都会沿用这个来源。

权限也写在工作流顶部：`contents: read` 用来拉代码，`pages: write` 和 `id-token: write` 用来向 Pages 证明这次部署是这个仓库发起的。

## 怎么确认线上是这次提交

编译时会把 `GITHUB_SHA` 截成 7 位，和编译时间一起打进页面。打开站点，滚到页脚，能看到版本、分支、提交和编译时间。本地 `npm run dev` 时提交号是 `local`，只有 Actions 里才会变成真实 SHA。

改一篇文章或一句公告，推上去，等页脚的提交号变掉，这次发布就算亲眼看见了。

## 换内容时不要改工作流

日常更新博客，动这些位置就够了：

- `content/posts/*.md`：文章
- `content/pages/*.md`：关于页，以及你自己加的单页
- `config/*.json`：站名、导航、简介、项目、友链

流水线不关心你写了什么题目，它只关心这些文件还能通过校验、测试还能过、`dist/` 还能生成。
