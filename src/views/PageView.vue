<script setup lang="ts">
import { computed, ref } from "vue"
import { useRoute } from "vue-router"
import EmptyState from "@/components/EmptyState.vue"
import PageHeader from "@/components/PageHeader.vue"
import { findPage } from "@/content/data"
import { useEnhanceCode } from "@/composables/useEnhanceCode"
import { usePageMeta } from "@/composables/usePageMeta"

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ""))
const page = computed(() => findPage(slug.value))
const articleRef = ref<HTMLElement | null>(null)

usePageMeta({
  title: computed(() => page.value?.title ?? "页面不存在"),
  description: computed(() => page.value?.summary),
})

useEnhanceCode(
  articleRef,
  computed(() => page.value?.html ?? ""),
)
</script>

<template>
  <EmptyState
    v-if="!page"
    code="404"
    title="页面不存在"
    message="单段路径会到 content/pages 里找同名 Markdown。文件名需要是小写英文 slug，例如 now.md。"
    action="回首页"
    to="/"
  />
  <div v-else class="page">
    <PageHeader :title="page.title" :lede="page.summary" />
    <div class="post-layout">
      <article ref="articleRef" class="markdown" v-html="page.html" />
      <aside v-if="page.toc.length" class="toc-wrap">
        <nav class="toc" aria-label="页面目录">
          <p>目录</p>
          <a v-for="item in page.toc" :key="item.id" :href="`#${item.id}`" :class="{ 'toc-h3': item.level === 3 }">
            {{ item.text }}
          </a>
        </nav>
      </aside>
    </div>
  </div>
</template>
