---
title: "类型收窄要发生在数据进组件之前"
date: "2025-04-12"
summary: "JSON 和 Markdown 进仓库时都是字符串。先在解析器里收成明确的结构，页面里就不必到处猜测。"
tags:
  - TypeScript
  - 数据校验
category: "工程实践"
featured: false
---

`config/site.json` 在编辑器里看起来像有类型，那只是因为示例刚好写对了。别人把 `pageSize` 写成 `"5"`，或者把 `nav` 写成 `null`，TypeScript 从 JSON 推断出的类型也会跟着变，却不能保护下一篇你自己的修改。

## 未知输入，明确输出

解析函数一律接收 `unknown`。`parseSiteConfig`、`parseProfile`、`parsePostFile` 要么返回写好的接口，要么抛出带字段名的错误。组件看到的 `site.pageSize` 一定是 1 到 50 的整数，`post.tags` 一定是字符串数组。

这比在模板里写 `post.tags?.join` 更合适。可选链会把错误吞进空白界面，流水线也发现不了。抛错会让测试和构建停下来，日志里能看到是哪一个文件。

## 收窄时顺便拒绝含糊值

几条规则比「是不是字符串」更有用：

- 日期必须能落在真实的公历日上，并且保持 `YYYY-MM-DD`，不经过本地时区。
- 布尔字段只接受 `true` 和 `false`。YAML 里写成 `yes` 会在 JSON schema 下失败，这是故意的，避免同一份配置出现两种写法。
- 标签最多 8 个，且不能含 `/`，否则标签路由和路径会缠在一起。

## 组件里的收窄仍然有用

路由参数在类型上是 `string | string[]`。文章页把它收成一个字符串再去 `findPost`。找不到就显示说明，而不是把 `undefined.title` 抛到控制台。解析器保证「文件是合法的」，视图保证「地址可能是不存在的」。两层都要有。
