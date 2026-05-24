import { describe, it, expect } from 'vitest'
import { newId } from '$lib/ids'

describe('newId', () => {
  it('returns a 26-character ULID', () => {
    const id = newId()
    expect(id).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/)
  })
  it('returns sortable monotonic IDs across calls', () => {
    const ids = Array.from({ length: 10 }, newId)
    const sorted = [...ids].sort()
    expect(sorted).toEqual(ids)
  })
})
