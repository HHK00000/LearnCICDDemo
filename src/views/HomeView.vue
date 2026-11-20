<script setup lang="ts">
import { computed } from "vue"
import { RouterLink } from "vue-router"
import PostCard from "@/components/PostCard.vue"
import { catalog, categoryStyle, profile, projects, site } from "@/content/data"
import { usePageMeta } from "@/composables/usePageMeta"
import { formatDate } from "@/lib/format"

usePageMeta()

const featured = computed(() => {
  const picked = catalog.featured.slice(0, 3)
  return picked.length ? picked : catalog.posts.slice(0, 3)
})

const latest = computed(() => {
  const used = new Set(featured.value.map((post) => post.slug))
  return catalog.posts.filter((post) => !used.has(post.slug)).slice(0, 5)
})

const previewProjects = computed(() => projects.slice(0, 3))
const internalAnnouncement = computed(() => site.announcement?.href.startsWith("/") ?? false)
</script>

<template>
  <div class="page home">
    <RouterLink
      v-if="site.announcement && internalAnnouncement"
      class="announce"
      :to="site.announcement.href"
    >
      <span>{{ site.announcement.text }}</span>
      <span aria-hidden="true">→</span>
    </RouterLink>
    <a
      v-else-if="site.announcement?.href"
      class="announce"
      :href="site.announcement.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span>{{ site.announcement.text }}</span>
      <span aria-hidden="true">→</span>
    </a>
    <p v-else-if="site.announcement" class="announce">{{ site.announcement.text }}</p>

    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">{{ site.hero.eyebrow }}</p>
        <h1>{{ site.hero.title }}</h1>
        <p class="lede">{{ site.hero.lede }}</p>
        <div class="hero-actions">
          <RouterLink class="button" to="/posts">开始阅读</RouterLink>
          <RouterLink class="button button-ghost" to="/about">关于作者</RouterLink>
        </div>
      </div>
      <aside class="profile-card">
        <div class="avatar" aria-hidden="true">{{ profile.avatarText }}</div>
        <h2>{{ profile.name }}</h2>
        <p class="role">{{ profile.role }}</p>
        <p>{{ profile.bio }}</p>
        <p class="location">{{ profile.location }}</p>
        <ul class="skill-list">
          <li v-for="skill in profile.skills" :key="skill">{{ skill }}</li>
        </ul>
      </aside>
    </section>

    <dl class="stats">
      <div><dt>文章</dt><dd>{{ catalog.stats.posts }}</dd></div>
      <div><dt>标签</dt><dd>{{ catalog.stats.tags }}</dd></div>
      <div><dt>专题</dt><dd>{{ catalog.stats.categories }}</dd></div>
      <div><dt>总字数</dt><dd>{{ catalog.stats.words.toLocaleString("zh-CN") }}</dd></div>
    </dl>

    <section>
      <div class="section-head">
        <h2>精选</h2>
        <RouterLink to="/posts">全部文章</RouterLink>
      </div>
      <div class="feature-grid">
        <PostCard v-for="(post, index) in featured" :key="post.slug" :post="post" :featured="index === 0" />
      </div>
    </section>

    <section class="split">
      <div>
        <div class="section-head">
          <h2>最近更新</h2>
        </div>
        <ol class="journal">
          <li v-for="post in latest" :key="post.slug">
            <time :datetime="post.date">{{ formatDate(post.date) }}</time>
            <div>
              <RouterLink :to="`/posts/${post.slug}`">{{ post.title }}</RouterLink>
              <p>{{ post.summary }}</p>
            </div>
          </li>
        </ol>
      </div>
      <div>
        <div class="section-head">
          <h2>专题</h2>
          <RouterLink to="/categories">查看全部</RouterLink>
        </div>
        <div class="stack">
          <RouterLink
            v-for="item in catalog.categories.filter((category) => category.count > 0)"
            :key="item.name"
            class="category-card"
            :to="`/categories/${encodeURIComponent(item.name)}`"
          >
            <span class="chip" :style="categoryStyle(item.name)">{{ item.name }}</span>
            <strong>{{ item.count }} 篇</strong>
            <p>{{ item.description }}</p>
          </RouterLink>
        </div>
      </div>
    </section>

    <section v-if="previewProjects.length">
      <div class="section-head">
        <h2>项目</h2>
        <RouterLink to="/projects">全部项目</RouterLink>
      </div>
      <div class="project-strip">
        <a
          v-for="item in previewProjects"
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
          <h3>{{ item.name }}</h3>
          <p>{{ item.description }}</p>
        </a>
      </div>
    </section>
  </div>
</template>
