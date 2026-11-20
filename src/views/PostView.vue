<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue"
import { RouterLink, useRoute } from "vue-router"
import EmptyState from "@/components/EmptyState.vue"
import PostCard from "@/components/PostCard.vue"
import { catalog, categoryStyle, findPost } from "@/content/data"
import { relatedPosts, seriesPosts } from "@/content/catalog"
import { useEnhanceCode } from "@/composables/useEnhanceCode"
import { usePageMeta } from "@/composables/usePageMeta"
import { formatDate } from "@/lib/format"

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ""))
const post = computed(() => findPost(slug.value))
const articleRef = ref<HTMLElement | null>(null)
const activeId = ref("")
let stopSpy = () => {}

usePageMeta({
  title: computed(() => post.value?.title ?? "未找到文章"),
  description: computed(() => post.value?.summary),
})

useEnhanceCode(
  articleRef,
  computed(() => post.value?.html ?? ""),
)

const index = computed(() => catalog.posts.findIndex((item) => item.slug === post.value?.slug))
const newer = computed(() => (index.value > 0 ? catalog.posts[index.value - 1] : undefined))
const older = computed(() => (index.value >= 0 ? catalog.posts[index.value + 1] : undefined))
const series = computed(() => (post.value ? seriesPosts(post.value, catalog.posts) : []))
const related = computed(() => (post.value ? relatedPosts(post.value, catalog.posts) : []))

async function spy() {
  stopSpy()
  activeId.value = ""
  await nextTick()
  const root = articleRef.value
  if (!root) return
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (visible?.target.id) activeId.value = visible.target.id
    },
    { rootMargin: "-88px 0px -55% 0px", threshold: [0, 1] },
  )
  root.querySelectorAll("h2, h3").forEach((heading) => observer.observe(heading))
  stopSpy = () => observer.disconnect()
}

onMounted(spy)
watch(slug, spy)
onBeforeUnmount(() => stopSpy())
</script>

<template>
  <EmptyState
    v-if="!post"
    code="404"
    title="没有这篇文章"
    message="链接可能写错了，或这篇 Markdown 还是草稿。公开文章需要把 draft 设为 false，或直接删掉这个字段。"
    action="回文章列表"
    to="/posts"
  />
  <article v-else class="page post">
    <p class="crumbs">
      <RouterLink to="/">首页</RouterLink>
      <span>/</span>
      <RouterLink to="/posts">文章</RouterLink>
      <span>/</span>
      <span>{{ post.title }}</span>
    </p>
    <header class="post-hero">
      <RouterLink class="chip" :style="categoryStyle(post.category)" :to="`/categories/${encodeURIComponent(post.category)}`">
        {{ post.category }}
      </RouterLink>
      <h1>{{ post.title }}</h1>
      <p class="lede">{{ post.summary }}</p>
      <p class="post-meta">
        <time :datetime="post.date">发布于 {{ formatDate(post.date) }}</time>
        <time v-if="post.updated && post.updated !== post.date" :datetime="post.updated">更新于 {{ formatDate(post.updated) }}</time>
        <span>{{ post.readingMinutes }} 分钟</span>
        <span>约 {{ post.words.toLocaleString("zh-CN") }} 字</span>
        <span v-if="post.draft" class="draft-flag">草稿</span>
      </p>
      <div class="tag-row">
        <RouterLink v-for="tag in post.tags" :key="tag" :to="`/tags/${encodeURIComponent(tag)}`">{{ tag }}</RouterLink>
      </div>
    </header>

    <div class="post-layout">
      <div ref="articleRef" class="markdown" v-html="post.html" />
      <aside class="toc-wrap">
        <details class="toc-mobile" :open="false">
          <summary>目录</summary>
          <nav aria-label="文章目录">
            <a
              v-for="item in post.toc"
              :key="item.id"
              :href="`#${item.id}`"
              :class="{ 'toc-h3': item.level === 3, 'is-current': activeId === item.id }"
            >
              {{ item.text }}
            </a>
          </nav>
        </details>
        <nav v-if="post.toc.length" class="toc" aria-label="文章目录">
          <p>目录</p>
          <a
            v-for="item in post.toc"
            :key="`desk-${item.id}`"
            :href="`#${item.id}`"
            :class="{ 'toc-h3': item.level === 3, 'is-current': activeId === item.id }"
          >
            {{ item.text }}
          </a>
        </nav>
      </aside>
    </div>

    <section v-if="series.length > 1" class="series">
      <h2>{{ post.series }}</h2>
      <ol>
        <li v-for="item in series" :key="item.slug" :class="{ 'is-current': item.slug === post.slug }">
          <RouterLink :to="`/posts/${item.slug}`">{{ item.title }}</RouterLink>
        </li>
      </ol>
    </section>

    <nav class="neighbors" aria-label="相邻文章">
      <RouterLink v-if="newer" :to="`/posts/${newer.slug}`">
        <span>较新</span>
        <strong>{{ newer.title }}</strong>
      </RouterLink>
      <span v-else />
      <RouterLink v-if="older" :to="`/posts/${older.slug}`">
        <span>较早</span>
        <strong>{{ older.title }}</strong>
      </RouterLink>
    </nav>

    <section v-if="related.length" class="related">
      <div class="section-head">
        <h2>相关文章</h2>
      </div>
      <div class="post-grid">
        <PostCard v-for="item in related" :key="item.slug" :post="item" />
      </div>
    </section>
  </article>
</template>
