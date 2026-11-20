<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue"
import { useRouter } from "vue-router"
import { catalog } from "@/content/data"
import type { Post } from "@/content/parse"
import { searchPosts } from "@/content/search"
import { useSearch } from "@/composables/useSearch"
import { formatDate } from "@/lib/format"

const router = useRouter()
const { open, hide } = useSearch()
const query = ref("")
const active = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const results = computed(() => {
  if (!query.value.trim()) return catalog.posts.slice(0, 5)
  return searchPosts(catalog.posts, query.value).slice(0, 8)
})

watch(open, async (value) => {
  document.documentElement.classList.toggle("lock-scroll", value)
  if (!value) return
  query.value = ""
  active.value = 0
  await nextTick()
  inputRef.value?.focus()
})

watch(query, () => {
  active.value = 0
})

async function go(post: Post) {
  await router.push(`/posts/${post.slug}`)
  hide()
}

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") hide()
  if (!results.value.length) return
  if (event.key === "ArrowDown") {
    event.preventDefault()
    active.value = Math.min(active.value + 1, results.value.length - 1)
  }
  if (event.key === "ArrowUp") {
    event.preventDefault()
    active.value = Math.max(active.value - 1, 0)
  }
  if (event.key === "Enter") {
    const post = results.value[active.value]
    if (post) void go(post)
  }
}
</script>

<template>
  <div v-if="open" class="search-backdrop" @click.self="hide" @keydown="onKey">
    <div class="search-panel" role="dialog" aria-modal="true" aria-label="搜索文章">
      <input ref="inputRef" v-model="query" type="search" placeholder="搜索标题、标签或正文" />
      <p class="search-label">{{ query.trim() ? `找到 ${results.length} 篇` : "最近文章" }}</p>
      <ul>
        <li v-for="(post, index) in results" :key="post.slug">
          <button type="button" :class="{ 'is-active': index === active }" @click="go(post)" @mouseenter="active = index">
            <strong>{{ post.title }}</strong>
            <span>{{ post.category }} · {{ formatDate(post.date) }}</span>
          </button>
        </li>
      </ul>
      <p v-if="query.trim() && !results.length" class="search-empty">没有匹配的文章。换个词，或直接改 content/posts。</p>
    </div>
  </div>
</template>
