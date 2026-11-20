export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) return iso
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Shanghai",
  }).format(date)
}

export function copyrightRange(since: string, name: string, year = new Date().getFullYear()): string {
  const start = Number(since)
  const range = Number.isInteger(start) && start > 0 && start < year ? `${start}–${year}` : String(year)
  return `© ${range} ${name}`
}

export function absoluteUrl(siteUrl: string, pathname: string): string {
  const origin = siteUrl.replace(/\/+$/, "") || "http://localhost:4173"
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`
  return `${origin}${path}`
}
