import { toValue, watchEffect, type MaybeRefOrGetter } from "vue"
import { site } from "@/content/data"

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement("meta")
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute("content", content)
}

export function usePageMeta(input: {
  title?: MaybeRefOrGetter<string | undefined>
  description?: MaybeRefOrGetter<string | undefined>
} = {}) {
  watchEffect(() => {
    const pageTitle = toValue(input.title)
    document.title = pageTitle ? `${pageTitle} · ${site.name}` : site.name
    const description = toValue(input.description) || site.description
    upsertMeta("name", "description", description)
    upsertMeta("property", "og:title", document.title)
    upsertMeta("property", "og:description", description)
    upsertMeta("property", "og:type", "website")
    document.documentElement.lang = site.lang
  })
}
