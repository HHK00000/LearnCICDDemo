<script setup lang="ts">
import { computed } from "vue"
import { RouterLink } from "vue-router"
import PageHeader from "@/components/PageHeader.vue"
import { catalog } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"

usePageMeta({
  title: "标签",
  description: "从文章 frontmatter 汇总出的标签。",
})

const max = computed(() => Math.max(...catalog.tags.map((tag) => tag.count), 1))
</script>

<template>
  <div class="page">
    <PageHeader eyebrow="标签" title="从文章里长出来的索引" lede="标签写在每篇文章的 tags 里。这里的大小对应该标签下的文章数量。" />
    <div class="tag-cloud">
      <RouterLink
        v-for="tag in catalog.tags"
        :key="tag.name"
        :to="`/tags/${encodeURIComponent(tag.name)}`"
        :style="{ fontSize: `${0.95 + (tag.count / max) * 1.15}rem` }"
      >
        {{ tag.name }}
        <span>{{ tag.count }}</span>
      </RouterLink>
    </div>
  </div>
</template>
