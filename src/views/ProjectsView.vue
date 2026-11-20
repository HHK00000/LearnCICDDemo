<script setup lang="ts">
import PageHeader from "@/components/PageHeader.vue"
import EmptyState from "@/components/EmptyState.vue"
import { projects } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"

usePageMeta({
  title: "项目",
  description: "项目列表来自 config/projects.json。",
})
</script>

<template>
  <div class="page">
    <PageHeader eyebrow="项目" title="正在做和做过的东西" lede="这一页不读 Markdown。增删项目只改 config/projects.json。" />
    <EmptyState
      v-if="!projects.length"
      title="还没有项目"
      message="在 config/projects.json 里放一个数组即可。留空数组时会显示这段说明。"
    />
    <div v-else class="project-list">
      <a
        v-for="item in projects"
        :key="item.name"
        class="project-card"
        :href="item.href"
        :target="item.href.startsWith('http') ? '_blank' : undefined"
        :rel="item.href.startsWith('http') ? 'noopener noreferrer' : undefined"
      >
        <div class="post-card-top">
          <span>{{ item.year }}</span>
          <span>{{ item.status }}</span>
        </div>
        <h2>{{ item.name }}</h2>
        <p>{{ item.description }}</p>
        <div class="tag-row">
          <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
        </div>
      </a>
    </div>
  </div>
</template>
