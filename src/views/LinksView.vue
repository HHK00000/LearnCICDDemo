<script setup lang="ts">
import PageHeader from "@/components/PageHeader.vue"
import EmptyState from "@/components/EmptyState.vue"
import { links } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"

usePageMeta({
  title: "友链",
  description: "友情链接来自 config/links.json。",
})
</script>

<template>
  <div class="page">
    <PageHeader eyebrow="友链" title="常去的地方" lede="链接、简介和缩写都在 config/links.json。站点不会请求这些地址，只是把它们展示出来。" />
    <EmptyState v-if="!links.length" title="还没有友链" message="把 config/links.json 写成数组后，这里会列出每一条。" />
    <div v-else class="link-grid">
      <a v-for="item in links" :key="item.url" class="link-card" :href="item.url" target="_blank" rel="noopener noreferrer">
        <span class="avatar">{{ item.avatarText }}</span>
        <span>
          <strong>{{ item.name }}</strong>
          <span>{{ item.description }}</span>
        </span>
      </a>
    </div>
  </div>
</template>
