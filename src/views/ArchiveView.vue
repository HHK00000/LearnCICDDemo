<script setup lang="ts">
import { RouterLink } from "vue-router"
import PageHeader from "@/components/PageHeader.vue"
import { catalog } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"
import { formatDate } from "@/lib/format"

usePageMeta({
  title: "归档",
  description: "按年份回看全部公开文章。",
})
</script>

<template>
  <div class="page">
    <PageHeader eyebrow="归档" title="按时间回看" lede="文章日期来自 Markdown frontmatter 的 date 字段，按年份倒序排列。" />
    <section v-for="group in catalog.years" :key="group.year" class="archive-year">
      <h2>{{ group.year }}<span>{{ group.posts.length }} 篇</span></h2>
      <ol>
        <li v-for="post in group.posts" :key="post.slug">
          <time :datetime="post.date">{{ formatDate(post.date) }}</time>
          <RouterLink :to="`/posts/${post.slug}`">{{ post.title }}</RouterLink>
          <span class="muted">{{ post.category }}</span>
        </li>
      </ol>
    </section>
  </div>
</template>
