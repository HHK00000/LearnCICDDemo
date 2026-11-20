import { nextTick, onBeforeUnmount, onMounted, watch, type ComputedRef, type Ref } from "vue"

export function useEnhanceCode(root: Ref<HTMLElement | null>, source: Ref<string> | ComputedRef<string>) {
  let cleanup = () => {}

  async function run() {
    cleanup()
    await nextTick()
    const element = root.value
    if (!element) return
    const buttons: HTMLButtonElement[] = []
    element.querySelectorAll("pre").forEach((pre) => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "code-copy"
      button.textContent = "复制"
      button.addEventListener("click", async () => {
        const code = pre.querySelector("code")?.textContent ?? ""
        try {
          await navigator.clipboard.writeText(code)
          button.textContent = "已复制"
        } catch {
          button.textContent = "复制失败"
        }
        window.setTimeout(() => {
          button.textContent = "复制"
        }, 1200)
      })
      pre.appendChild(button)
      buttons.push(button)
    })
    cleanup = () => {
      buttons.forEach((button) => button.remove())
    }
  }

  onMounted(run)
  watch(source, run)
  onBeforeUnmount(() => cleanup())
}
