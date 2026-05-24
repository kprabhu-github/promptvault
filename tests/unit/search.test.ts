import { describe, it, expect } from 'vitest'
import { search } from '$lib/search'
import type { Prompt } from '$lib/storage'

function p(over: Partial<Prompt>): Prompt {
  return {
    id: over.id ?? 'x',
    title: over.title ?? '',
    body: over.body ?? '',
    variables: [],
    folderId: null,
    tags: over.tags ?? [],
    createdAt: 0,
    updatedAt: 0,
    useCount: over.useCount ?? 0,
    lastUsedAt: null,
  }
}

describe('search', () => {
  const corpus = [
    p({ id: '1', title: 'Blog outline', body: 'Write a blog post outline about {{topic}}' }),
    p({ id: '2', title: 'Code review', body: 'Review the following code for bugs' }),
    p({ id: '3', title: 'Cold email', body: 'Write a cold outbound email to {{persona}}' }),
  ]

  it('returns all prompts when query is empty', () => {
    expect(search(corpus, '').map(r => r.id)).toEqual(['1', '2', '3'])
  })
  it('matches on title', () => {
    const ids = search(corpus, 'blog').map(r => r.id)
    expect(ids[0]).toBe('1')
  })
  it('matches on body', () => {
    const ids = search(corpus, 'persona').map(r => r.id)
    expect(ids[0]).toBe('3')
  })
  it('returns fuzzy matches (typos)', () => {
    const ids = search(corpus, 'reveiw').map(r => r.id)
    expect(ids[0]).toBe('2')
  })
})
