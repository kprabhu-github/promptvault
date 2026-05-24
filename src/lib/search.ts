import Fuse from 'fuse.js'
import type { Prompt } from './storage'

const OPTIONS = {
  keys: [
    { name: 'title', weight: 0.6 },
    { name: 'body', weight: 0.3 },
    { name: 'tags', weight: 0.1 },
  ],
  threshold: 0.4,
  includeScore: true,
  ignoreLocation: true,
}

export function search(prompts: Prompt[], query: string): Prompt[] {
  if (!query.trim()) return prompts
  const fuse = new Fuse(prompts, OPTIONS)
  return fuse.search(query).map(r => r.item)
}
