<script setup lang="ts">
import EmptyState from "@/components/EmptyState.vue"
import { usePageMeta } from "@/composables/usePageMeta"

usePageMeta({
  title: "页面不存在",
  description: "这个地址没有对应的页面。",
})
</script>

<template>
  <EmptyState
    code="404"
    title="页面不存在"
    message="地址没有对应的路由。文章在 /posts/文件名，自定义单页则是 content/pages 里的文件名。"
    action="回首页"
    to="/"
  />
</template>
