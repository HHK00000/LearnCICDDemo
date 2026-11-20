import type { CategoryMeta } from "./catalog"

export interface NavItem {
  label: string
  to: string
}

export interface Announcement {
  text: string
  href: string
}

export interface HeroContent {
  eyebrow: string
  title: string
  lede: string
}

export interface SiteFeatures {
  search: boolean
  themeToggle: boolean
  showBuildMeta: boolean
}

export interface SiteConfig {
  name: string
  description: string
  url: string
  lang: string
  since: string
  pageSize: number
  hero: HeroContent
  nav: NavItem[]
  footerNote: string
  announcement: Announcement | null
  features: SiteFeatures
}

export interface SocialLink {
  label: string
  href: string
}

export interface Profile {
  name: string
  role: string
  bio: string
  location: string
  avatarText: string
  skills: string[]
  socials: SocialLink[]
}

export interface ProjectItem {
  name: string
  description: string
  tags: string[]
  href: string
  year: string
  status: string
}

export interface FriendLink {
  name: string
  url: string
  description: string
  avatarText: string
}

function fail(message: string): never {
  throw new Error(message)
}

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(message)
  return value as Record<string, unknown>
}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) fail(`${field} 需要是非空字符串`)
  return value.trim()
}

function asBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") fail(`${field} 需要是布尔值`)
  return value
}

function asStringArray(value: unknown, field: string, allowEmpty = false): string[] {
  if (!Array.isArray(value) || (!allowEmpty && value.length === 0)) {
    fail(`${field} 需要是字符串数组`)
  }
  return value.map((item, index) => asString(item, `${field}[${index}]`))
}

function asHref(value: unknown, field: string, allowRelative: boolean): string {
  const href = asString(value, field)
  const external = /^https?:\/\//i.test(href) || href.startsWith("mailto:")
  const relative = allowRelative && (href.startsWith("/") || href.startsWith("#"))
  if (!external && !relative) fail(`${field} 链接格式不正确`)
  return href
}

export function parseSiteConfig(input: unknown): SiteConfig {
  const data = asRecord(input, "site.json 必须是对象")
  const hero = asRecord(data.hero, "hero 必须是对象")
  const features = asRecord(data.features, "features 必须是对象")
  const pageSize = data.pageSize
  if (typeof pageSize !== "number" || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) {
    fail("pageSize 需要是 1 到 50 的整数")
  }
  const url = data.url == null ? "" : String(data.url).trim()
  if (url && !/^https?:\/\//i.test(url)) fail("url 需要是 http(s) 绝对地址，或留空")
  const since = asString(data.since, "since")
  if (!/^\d{4}$/.test(since)) fail("since 需要是四位年份")
  if (!Array.isArray(data.nav) || data.nav.length === 0) fail("nav 至少需要一项")
  const nav = data.nav.map((item, index) => {
    const record = asRecord(item, `nav[${index}] 必须是对象`)
    return {
      label: asString(record.label, `nav[${index}].label`),
      to: asHref(record.to, `nav[${index}].to`, true),
    }
  })
  const internal = nav.map((item) => item.to).filter((to) => to.startsWith("/"))
  if (new Set(internal).size !== internal.length) fail("nav 的站内地址不能重复")

  let announcement: Announcement | null = null
  if (data.announcement != null) {
    const record = asRecord(data.announcement, "announcement 必须是对象")
    const text = typeof record.text === "string" ? record.text.trim() : fail("announcement.text 需要是字符串")
    const href = typeof record.href === "string" ? record.href.trim() : ""
    if (text) {
      announcement = {
        text,
        href: href ? asHref(href, "announcement.href", true) : "",
      }
    }
  }

  return {
    name: asString(data.name, "name"),
    description: asString(data.description, "description"),
    url,
    lang: asString(data.lang, "lang"),
    since,
    pageSize,
    hero: {
      eyebrow: asString(hero.eyebrow, "hero.eyebrow"),
      title: asString(hero.title, "hero.title"),
      lede: asString(hero.lede, "hero.lede"),
    },
    nav,
    footerNote: asString(data.footerNote, "footerNote"),
    announcement,
    features: {
      search: asBoolean(features.search, "features.search"),
      themeToggle: asBoolean(features.themeToggle, "features.themeToggle"),
      showBuildMeta: asBoolean(features.showBuildMeta, "features.showBuildMeta"),
    },
  }
}

export function parseProfile(input: unknown): Profile {
  const data = asRecord(input, "profile.json 必须是对象")
  const socials = Array.isArray(data.socials) ? data.socials : fail("socials 需要是数组")
  return {
    name: asString(data.name, "name"),
    role: asString(data.role, "role"),
    bio: asString(data.bio, "bio"),
    location: asString(data.location, "location"),
    avatarText: asString(data.avatarText, "avatarText").slice(0, 4),
    skills: asStringArray(data.skills, "skills", true),
    socials: socials.map((item, index) => {
      const record = asRecord(item, `socials[${index}] 必须是对象`)
      return {
        label: asString(record.label, `socials[${index}].label`),
        href: asHref(record.href, `socials[${index}].href`, false),
      }
    }),
  }
}

export function parseProjects(input: unknown): ProjectItem[] {
  if (!Array.isArray(input)) fail("projects.json 必须是数组")
  return input.map((item, index) => {
    const record = asRecord(item, `projects[${index}] 必须是对象`)
    return {
      name: asString(record.name, `projects[${index}].name`),
      description: asString(record.description, `projects[${index}].description`),
      tags: asStringArray(record.tags, `projects[${index}].tags`, true),
      href: asHref(record.href, `projects[${index}].href`, true),
      year: asString(record.year, `projects[${index}].year`),
      status: asString(record.status, `projects[${index}].status`),
    }
  })
}

export function parseLinks(input: unknown): FriendLink[] {
  if (!Array.isArray(input)) fail("links.json 必须是数组")
  return input.map((item, index) => {
    const record = asRecord(item, `links[${index}] 必须是对象`)
    return {
      name: asString(record.name, `links[${index}].name`),
      url: asHref(record.url, `links[${index}].url`, false),
      description: asString(record.description, `links[${index}].description`),
      avatarText: asString(record.avatarText, `links[${index}].avatarText`).slice(0, 4),
    }
  })
}

export function parseCategories(input: unknown): CategoryMeta[] {
  if (!Array.isArray(input)) fail("categories.json 必须是数组")
  const categories = input.map((item, index) => {
    const record = asRecord(item, `categories[${index}] 必须是对象`)
    const hue = record.hue
    const order = record.order
    if (typeof hue !== "number" || hue < 0 || hue > 360) fail(`categories[${index}].hue 需要是 0 到 360`)
    if (typeof order !== "number" || !Number.isFinite(order)) fail(`categories[${index}].order 需要是数字`)
    return {
      name: asString(record.name, `categories[${index}].name`),
      description: asString(record.description, `categories[${index}].description`),
      hue,
      order,
    }
  })
  if (new Set(categories.map((item) => item.name)).size !== categories.length) fail("分类名称不能重复")
  return categories
}
