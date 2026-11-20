export function resolveBase(env: {
  VITE_BASE?: string
  GITHUB_ACTIONS?: string
  GITHUB_REPOSITORY?: string
}): string {
  const custom = env.VITE_BASE?.trim()
  if (custom) {
    const withLeading = custom.startsWith("/") ? custom : `/${custom}`
    return withLeading.endsWith("/") ? withLeading : `${withLeading}/`
  }

  if (env.GITHUB_ACTIONS) {
    const repo = env.GITHUB_REPOSITORY?.split("/")[1] ?? ""
    if (repo && !repo.endsWith(".github.io")) return `/${repo}/`
  }

  return "/"
}
