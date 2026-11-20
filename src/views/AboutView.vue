<script setup lang="ts">
import { computed, ref } from "vue"
import EmptyState from "@/components/EmptyState.vue"
import { findPage, profile } from "@/content/data"
import { useEnhanceCode } from "@/composables/useEnhanceCode"
import { usePageMeta } from "@/composables/usePageMeta"

const page = findPage("about")
const articleRef = ref<HTMLElement | null>(null)

usePageMeta({
  title: page?.title ?? "关于",
  description: page?.summary,
})

useEnhanceCode(
  articleRef,
  computed(() => page?.html ?? ""),
)
</script>

<template>
  <EmptyState
    v-if="!page"
    code="404"
    title="还没有关于页"
    message="新增 content/pages/about.md，并写上 title。流水线会在编译前检查这个文件。"
    action="回首页"
    to="/"
  />
  <div v-else class="page about-page">
    <div class="about-grid">
      <aside class="profile-card">
        <div class="avatar" aria-hidden="true">{{ profile.avatarText }}</div>
        <h1>{{ profile.name }}</h1>
        <p class="role">{{ profile.role }}</p>
        <p>{{ profile.bio }}</p>
        <p class="location">{{ profile.location }}</p>
        <ul class="skill-list">
          <li v-for="skill in profile.skills" :key="skill">{{ skill }}</li>
        </ul>
        <div class="footer-side">
          <a v-for="item in profile.socials" :key="item.href" :href="item.href" target="_blank" rel="noopener noreferrer">
            {{ item.label }}
          </a>
        </div>
      </aside>
      <article ref="articleRef" class="markdown" v-html="page.html" />
    </div>
  </div>
</template>
