<script setup lang="ts">
import { ref, watch } from "vue"

const props = defineProps<{
  modelValue: string
  label: string
  placeholder?: string
}>()

const emit = defineEmits<{
  "update:modelValue": [value: string]
}>()

const draft = ref(props.modelValue)
const composing = ref(false)
let timer = 0

watch(
  () => props.modelValue,
  (value) => {
    if (!composing.value && value !== draft.value) draft.value = value
  },
)

function schedule() {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    if (!composing.value) emit("update:modelValue", draft.value.trim())
  }, 220)
}

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value
  if (!composing.value) schedule()
}

function onEnd(event: CompositionEvent) {
  composing.value = false
  draft.value = (event.target as HTMLInputElement).value
  schedule()
}
</script>

<template>
  <label class="field">
    <span>{{ label }}</span>
    <input
      :value="draft"
      type="search"
      :placeholder="placeholder"
      @input="onInput"
      @compositionstart="composing = true"
      @compositionend="onEnd"
    />
  </label>
</template>
