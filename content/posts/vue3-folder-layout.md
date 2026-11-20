---
title: "Vue 3 博客不必把所有逻辑塞进一个页面"
date: "2026-02-14"
summary: "路由、内容装载和展示组件分开之后，换一篇文章不用打开任何 .vue 文件。"
tags:
  - Vue
  - 工程结构
  - TypeScript
category: "前端"
featured: true
---

这个站点的 `.vue` 文件不保存文章正文。它们只决定一篇已经解析好的数据长什么样。真要换博客，停留在 `content/` 和 `config/` 即可。

## 目录各自负责一件事

`src/content` 读取 Markdown 和 JSON，输出文章、专题、标签和统计。`src/views` 是路由页面：首页、列表、正文、归档、专题、项目、友链、关于。`src/components` 是会重复用到的块，比如文章卡片、分页、搜索框。

解析函数故意不依赖 Vue。测试可以直接喂一段字符串，不必把组件挂到 DOM 上。组件反过来也不自己读磁盘，它们从 `src/content/data.ts` 拿已经整理好的目录。

## 组合式 API 放在 composable 里

主题、页头标题、代码块复制按钮，这些和某一篇文章无关的行为放在 `src/composables`。文章页只负责把当前 slug 交给 `findPost`，再把 HTML 交给模板。

```ts
const route = useRoute()
const post = computed(() => findPost(String(route.params.slug ?? "")))
```

slug 变了，计算属性会换一篇。草稿在生产构建里不会进入目录，所以线上路由找不到它，页面给出说明，而不是抛出空白异常。

## 什么时候才需要改 Vue

下面这些需求只靠配置做不到：

- 新增一种和文章无关的交互，例如评论
- 调整整站布局，而不只是文案
- 增加一种内容类型，例如相册

即使那时，也尽量新增视图，不要把解析规则写回组件。内容规则留在 `parse.ts`，校验才能在流水线里单独失败。
