<script setup lang="ts">
import { computed, watch } from "vue"
import { RouterLink, useRoute, useRouter } from "vue-router"
import PageHeader from "@/components/PageHeader.vue"
import Pagination from "@/components/Pagination.vue"
import PostCard from "@/components/PostCard.vue"
import SearchField from "@/components/SearchField.vue"
import { catalog, categoryStyle, site } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"
import { paginate } from "@/lib/paginate"

const route = useRoute()
const router = useRouter()

const q = computed(() => (typeof route.query.q === "string" ? route.query.q : ""))
const page = computed(() => Number(route.query.page ?? 1) || 1)
const sort = computed(() => (route.query.sort === "oldest" ? "oldest" : "newest"))
const tag = computed(() => (route.name === "tag" ? String(route.params.tag ?? "") : ""))
const category = computed(() => (route.name === "category" ? String(route.params.name ?? "") : ""))

const heading = computed(() => {
  if (tag.value) return `标签 · ${tag.value}`
  if (category.value) return category.value
  return "全部文章"
})

const lede = computed(() => {
  if (tag.value) return `带有「${tag.value}」的文章。筛选来自每篇 Markdown 的 tags。`
  if (category.value) {
    const found = catalog.categories.find((item) => item.name === category.value)
    return found?.description || "这个专题下的文章。"
  }
  return "列表、搜索和分页都在本地完成。换文章只需要替换 content/posts 里的 Markdown。"
})

usePageMeta({
  title: heading,
  description: lede,
})

const filtered = computed(() => {
  const tokens = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const items = catalog.posts.filter((post) => {
    if (tag.value && !post.tags.includes(tag.value)) return false
    if (category.value && post.category !== category.value) return false
    if (!tokens.length) return true
    const blob = `${post.title} ${post.summary} ${post.tags.join(" ")} ${post.category}`.toLowerCase()
    return tokens.every((token) => blob.includes(token))
  })
  return [...items].sort((a, b) => (sort.value === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)))
})

const pager = computed(() => paginate(filtered.value, page.value, site.pageSize))

function update(partial: Record<string, string | number | undefined>) {
  const next: Record<string, string> = {}
  for (const [key, value] of Object.entries(route.query)) {
    if (typeof value === "string") next[key] = value
  }
  for (const [key, value] of Object.entries(partial)) {
    if (value == null || value === "" || (key === "page" && Number(value) <= 1) || (key === "sort" && value === "newest")) {
      delete next[key]
    } else {
      next[key] = String(value)
    }
  }
  void router.replace({ name: route.name ?? "posts", params: route.params, query: next })
}

watch(pager, (value) => {
  if (page.value !== value.page) update({ page: value.page })
})
</script>

<template>
  <div class="page">
    <PageHeader eyebrow="文章" :title="heading" :lede="lede" />
    <div class="layout-list">
      <aside class="sidebar">
        <SearchField :model-value="q" label="筛选" placeholder="标题、摘要或标签" @update:model-value="update({ q: $event, page: 1 })" />
        <label class="field">
          <span>排序</span>
          <select :value="sort" @change="update({ sort: ($event.target as HTMLSelectElement).value, page: 1 })">
            <option value="newest">最新发布</option>
            <option value="oldest">最早发布</option>
          </select>
        </label>
        <div>
          <p class="side-label">专题</p>
          <RouterLink to="/posts" :class="{ 'is-active': !category && !tag }">全部</RouterLink>
          <RouterLink
            v-for="item in catalog.categories.filter((entry) => entry.count > 0)"
            :key="item.name"
            :to="`/categories/${encodeURIComponent(item.name)}`"
            :class="{ 'is-active': category === item.name }"
          >
            <span class="chip" :style="categoryStyle(item.name)">{{ item.name }}</span>
            <span>{{ item.count }}</span>
          </RouterLink>
        </div>
        <div>
          <p class="side-label">标签</p>
          <div class="tag-row">
            <RouterLink
              v-for="item in catalog.tags"
              :key="item.name"
              :to="`/tags/${encodeURIComponent(item.name)}`"
              :class="{ 'is-active': tag === item.name }"
            >
              {{ item.name }}
            </RouterLink>
          </div>
        </div>
      </aside>

      <div>
        <p class="result-count">共 {{ pager.total }} 篇</p>
        <div v-if="pager.items.length" class="post-grid">
          <PostCard v-for="post in pager.items" :key="post.slug" :post="post" />
        </div>
        <p v-else class="empty-inline">没有符合条件的文章。</p>
        <Pagination :page="pager.page" :pages="pager.pages" @page="update({ page: $event })" />
      </div>
    </div>
  </div>
</template>
