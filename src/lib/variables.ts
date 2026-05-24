const VAR_RE = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g

export function extractVariables(body: string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const m of body.matchAll(VAR_RE)) {
    const name = m[1]
    if (!seen.has(name)) {
      seen.add(name)
      out.push(name)
    }
  }
  return out
}

export function fillVariables(body: string, values: Record<string, string>): string {
  return body.replace(VAR_RE, (full, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? values[name] : full
  )
}
