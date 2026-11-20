<script setup lang="ts">
import { computed } from "vue"
import { RouterLink, useRoute } from "vue-router"

defineOptions({ inheritAttrs: false })

const props = defineProps<{ to: string }>()
const route = useRoute()
const internal = computed(() => props.to.startsWith("/"))
const active = computed(() => {
  if (props.to === "/") return route.path === "/"
  return route.path === props.to || route.path.startsWith(`${props.to}/`)
})
</script>

<template>
  <a v-if="!internal" v-bind="$attrs" :href="to" target="_blank" rel="noopener noreferrer">
    <slot />
  </a>
  <RouterLink v-else :to="to" custom v-slot="{ href, navigate }">
    <a v-bind="$attrs" :href="href" :class="{ 'is-active': active }" :aria-current="active ? 'page' : undefined" @click="navigate">
      <slot />
    </a>
  </RouterLink>
</template>
