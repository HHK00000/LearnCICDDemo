<script setup lang="ts">
import { RouterLink } from "vue-router"
import PageHeader from "@/components/PageHeader.vue"
import { catalog, categoryStyle } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"

usePageMeta({
  title: "专题",
  description: "专题说明来自 config/categories.json，文章计数来自 Markdown。",
})
</script>

<template>
  <div class="page">
    <PageHeader
      eyebrow="专题"
      title="把文章放进可替换的分类"
      lede="分类名写在文章的 category 字段。说明、色相和排序写在 config/categories.json。没有配置的分类也会出现，只是没有简介。"
    />
    <div class="category-grid">
      <RouterLink
        v-for="item in catalog.categories"
        :key="item.name"
        class="category-card"
        :to="`/categories/${encodeURIComponent(item.name)}`"
      >
        <span class="chip" :style="categoryStyle(item.name)">{{ item.name }}</span>
        <h2>{{ item.name }}</h2>
        <p>{{ item.description || "这个分类还没有简介。" }}</p>
        <strong>{{ item.count }} 篇</strong>
      </RouterLink>
    </div>
  </div>
</template>
