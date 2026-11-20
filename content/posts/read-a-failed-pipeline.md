---
title: "从失败日志里读一次没有部署的构建"
date: "2026-09-15"
summary: "Actions 红了的时候，先分清是测试、内容校验还是 Pages 权限，再决定改哪一个文件。"
tags:
  - GitHub Actions
  - 排错
  - 持续交付
category: "持续交付"
featured: false
series: "把站点送上线"
seriesOrder: 2
---

站点没更新，通常不是 Pages「坏了」，而是前面的 Job 没让部署开始。打开这次运行，先看哪一步是红的。

## 测试失败

`npm test` 挂了，部署 Job 会被跳过。这个仓库的测试不绑定具体文章标题，它检查的是解析规则：日期是不是 `YYYY-MM-DD`、标签是不是数组、slug 是不是小写英文。日志里如果出现 `content/posts/某文件.md`，直接打开那个文件。

常见的几种：

- frontmatter 没有用 `---` 包起来
- `date: 2026-02-31` 这种不存在的日期
- `tags` 写成了一行普通字符串，而不是列表
- 文件名里有空格或大写字母

## 编译失败

类型检查或 `vite build` 失败时，优先看是不是手改了 `src/`。只替换 Markdown 和 JSON 时，构建失败多半是 JSON 不合法：多了一个逗号、`nav` 成了空数组、`url` 写成了不带协议的域名。

`url` 可以留空。要填的话必须是 `https://` 开头的绝对地址，而且不要在末尾加斜杠。RSS 和 sitemap 会用它拼文章链接。

## 部署被跳过

Job 显示 Skipped，先看这次是不是 Pull Request。PR 只做检查，不发布。另一个常见原因是 Pages 的 Source 还停在旧的分支模式，Actions 没有权限创建部署环境。把 Source 改成 GitHub Actions，再手动 Run workflow 一次。

## 绿了但页面还是旧的

页脚提交号如果已经变了，说明 HTML 是新的，多半是浏览器缓存。提交号如果还是上一次，说明你看的不是这次产物：分支没进 `main`，或者自定义域名还指着别的地方。

先对上提交号，再查域名。
