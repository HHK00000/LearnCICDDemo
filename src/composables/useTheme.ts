import { onMounted, ref } from "vue"

export type ThemeName = "light" | "dark"

const theme = ref<ThemeName>("light")

function apply(next: ThemeName) {
  theme.value = next
  document.documentElement.dataset.theme = next
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#101311" : "#f3efe6")
  localStorage.setItem("blog-theme", next)
}

export function useTheme() {
  onMounted(() => {
    const current = document.documentElement.dataset.theme
    theme.value = current === "dark" ? "dark" : "light"
  })

  function toggle() {
    apply(theme.value === "dark" ? "light" : "dark")
  }

  return { theme, toggle }
}
