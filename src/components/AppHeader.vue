<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue"
import { RouterLink, useRoute } from "vue-router"
import NavLink from "@/components/NavLink.vue"
import { site } from "@/content/data"
import { useSearch } from "@/composables/useSearch"
import { useTheme } from "@/composables/useTheme"

const route = useRoute()
const menuOpen = ref(false)
const { open, toggle } = useSearch()
const { theme, toggle: toggleTheme } = useTheme()

watch(
  () => route.path,
  () => {
    menuOpen.value = false
  },
)

function onKey(event: KeyboardEvent) {
  if (!site.features.search) return
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault()
    toggle()
  }
}

onMounted(() => document.addEventListener("keydown", onKey))
onBeforeUnmount(() => document.removeEventListener("keydown", onKey))
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <RouterLink to="/" class="brand">
        <span class="mark" aria-hidden="true">{{ site.name.slice(0, 1) }}</span>
        <span>{{ site.name }}</span>
      </RouterLink>

      <button class="menu-btn" type="button" :aria-expanded="menuOpen" aria-controls="site-nav" @click="menuOpen = !menuOpen">
        {{ menuOpen ? "关闭" : "菜单" }}
      </button>

      <nav id="site-nav" class="nav" :class="{ 'is-open': menuOpen }" aria-label="主导航">
        <NavLink v-for="item in site.nav" :key="item.to" :to="item.to" class="nav-link">
          {{ item.label }}
        </NavLink>
      </nav>

      <div class="header-actions">
        <button v-if="site.features.search" class="icon-btn" type="button" @click="open = true">
          搜索
          <kbd>Ctrl K</kbd>
        </button>
        <button v-if="site.features.themeToggle" class="icon-btn" type="button" @click="toggleTheme">
          {{ theme === "dark" ? "浅色" : "深色" }}
        </button>
      </div>
    </div>
  </header>
</template>
