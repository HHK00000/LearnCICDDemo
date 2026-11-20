<script setup lang="ts">
import { RouterLink } from "vue-router"

defineProps<{
  code?: string
  title: string
  message: string
  action?: string
  to?: string
}>()
</script>

<template>
  <div class="empty-wrap">
    <p v-if="code" class="eyebrow">{{ code }}</p>
    <h1>{{ title }}</h1>
    <p class="lede">{{ message }}</p>
    <RouterLink v-if="to" class="button" :to="to">{{ action || "返回" }}</RouterLink>
  </div>
</template>
