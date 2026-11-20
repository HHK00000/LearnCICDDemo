<script setup lang="ts">
import NavLink from "@/components/NavLink.vue"
import { profile, site } from "@/content/data"
import { buildMeta } from "@/lib/runtime-meta"
import { copyrightRange, formatDateTime } from "@/lib/format"

const copy = copyrightRange(site.since, profile.name)
const builtAt = formatDateTime(buildMeta.builtAt)
const rssHref = `${import.meta.env.BASE_URL}rss.xml`
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <strong>{{ site.name }}</strong>
        <p>{{ site.footerNote }}</p>
        <p>{{ copy }}</p>
      </div>
      <nav aria-label="页脚导航">
        <NavLink v-for="item in site.nav" :key="item.to" :to="item.to">{{ item.label }}</NavLink>
      </nav>
      <div class="footer-side">
        <a v-for="item in profile.socials" :key="item.href" :href="item.href" target="_blank" rel="noopener noreferrer">
          {{ item.label }}
        </a>
        <a :href="rssHref">RSS</a>
      </div>
    </div>
    <p v-if="site.features.showBuildMeta" class="build-meta">
      <span>版本 {{ buildMeta.version }}</span>
      <span>分支 {{ buildMeta.ref }}</span>
      <span>提交 <code>{{ buildMeta.sha }}</code></span>
      <span>编译 {{ builtAt }}</span>
    </p>
  </footer>
</template>
