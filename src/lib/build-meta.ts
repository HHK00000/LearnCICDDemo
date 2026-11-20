export interface BuildMeta {
  version: string
  sha: string
  ref: string
  builtAt: string
}

export function formatBuildMeta(input: {
  version?: string
  sha?: string
  ref?: string
  builtAt?: string
}): BuildMeta {
  const ref = (input.ref || "local").replace(/^refs\/heads\//, "")
  return {
    version: input.version || "0.0.0",
    sha: (input.sha || "local").slice(0, 7),
    ref,
    builtAt: input.builtAt || "local-dev",
  }
}
