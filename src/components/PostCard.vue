<script setup lang="ts">
import { RouterLink } from "vue-router"
import { categoryStyle } from "@/content/data"
import type { Post } from "@/content/parse"
import { formatDate } from "@/lib/format"

defineProps<{
  post: Post
  featured?: boolean
}>()
</script>

<template>
  <article class="post-card" :class="{ 'is-featured': featured, 'is-draft': post.draft }">
    <RouterLink :to="`/posts/${post.slug}`" class="post-card-link">
      <div class="post-card-top">
        <span class="chip" :style="categoryStyle(post.category)">{{ post.category }}</span>
        <time :datetime="post.date">{{ formatDate(post.date) }}</time>
      </div>
      <h2>{{ post.title }}</h2>
      <p>{{ post.summary }}</p>
      <div class="post-card-meta">
        <span>{{ post.readingMinutes }} 分钟阅读</span>
        <span v-if="post.featured">精选</span>
        <span v-if="post.draft" class="draft-flag">草稿</span>
      </div>
    </RouterLink>
  </article>
</template>
