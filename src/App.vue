<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue"
import { RouterView } from "vue-router"
import AppFooter from "@/components/AppFooter.vue"
import AppHeader from "@/components/AppHeader.vue"
import ReadingProgress from "@/components/ReadingProgress.vue"
import SearchDialog from "@/components/SearchDialog.vue"
import { site } from "@/content/data"

const showTop = ref(false)

function onScroll() {
  showTop.value = window.scrollY > 700
}

function scrollTop() {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  window.scrollTo({ top: 0, behavior })
}

onMounted(() => window.addEventListener("scroll", onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener("scroll", onScroll))
</script>

<template>
  <div class="shell">
    <a class="skip-link" href="#main">跳到内容</a>
    <ReadingProgress />
    <AppHeader />
    <main id="main">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
    <SearchDialog v-if="site.features.search" />
    <button v-show="showTop" class="to-top" type="button" @click="scrollTop">顶部</button>
  </div>
</template>
