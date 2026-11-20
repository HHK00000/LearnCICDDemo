<script setup lang="ts">
defineProps<{
  page: number
  pages: number
}>()

const emit = defineEmits<{
  page: [page: number]
}>()

function items(page: number, pages: number) {
  const start = Math.max(1, page - 2)
  const end = Math.min(pages, start + 4)
  const from = Math.max(1, end - 4)
  return Array.from({ length: end - from + 1 }, (_, index) => from + index)
}
</script>

<template>
  <nav v-if="pages > 1" class="pager" aria-label="分页">
    <button type="button" :disabled="page <= 1" @click="emit('page', page - 1)">上一页</button>
    <button
      v-for="item in items(page, pages)"
      :key="item"
      type="button"
      :class="{ 'is-current': item === page }"
      :aria-current="item === page ? 'page' : undefined"
      @click="emit('page', item)"
    >
      {{ item }}
    </button>
    <button type="button" :disabled="page >= pages" @click="emit('page', page + 1)">下一页</button>
  </nav>
</template>
