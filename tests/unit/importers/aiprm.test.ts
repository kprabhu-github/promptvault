import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { parseAIPRM } from '$lib/importers/aiprm'

const csv = readFileSync(resolve(__dirname, '../../fixtures/aiprm-sample.csv'), 'utf8')

describe('parseAIPRM', () => {
  it('returns valid rows + errors for invalid ones', () => {
    const { prompts, errors } = parseAIPRM(csv)
    expect(prompts).toHaveLength(2)
    expect(errors).toHaveLength(1)
    expect(errors[0].row).toBe(4)
  })
  it('converts [PLACEHOLDER] tokens to {{placeholder}}', () => {
    const { prompts } = parseAIPRM(csv)
    expect(prompts[0].body).toBe('Write an outline for a blog about {{topic}}')
  })
  it('splits comma-separated tags', () => {
    const { prompts } = parseAIPRM(csv)
    expect(prompts[0].tags).toEqual(['seo', 'writing'])
  })
})
