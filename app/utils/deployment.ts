// Keep the same GitHub Pages path convention as planearby.
export function githubPagesTarget(remote: string) {
  const match = /github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?$/.exec(String(remote).trim())
  if (!match) return null
  const owner = match[1]!
  const repository = match[2]!
  const base =
    repository.toLowerCase() === `${owner.toLowerCase()}.github.io` ? '/' : `/${repository}/`
  return { base, url: `https://${owner.toLowerCase()}.github.io${base}` }
}
