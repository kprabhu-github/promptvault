import { describe, it, expect } from 'vitest'
import { exportJson, parseJson } from '$lib/importers/json'
import type { Prompt, Folder } from '$lib/storage'

const samplePrompts: Prompt[] = [{
  id: '01H', title: 'T', body: 'b', variables: [], folderId: null,
  tags: ['x'], createdAt: 1, updatedAt: 1, useCount: 0, lastUsedAt: null,
}]
const sampleFolders: Folder[] = [{ id: '01F', name: 'Work', parentId: null, color: null }]

describe('exportJson', () => {
  it('produces versioned export', () => {
    const json = exportJson(samplePrompts, sampleFolders)
    const parsed = JSON.parse(json)
    expect(parsed.version).toBe(1)
    expect(parsed.prompts).toHaveLength(1)
    expect(parsed.folders).toHaveLength(1)
    expect(parsed.exportedAt).toBeGreaterThan(0)
  })
})

describe('parseJson', () => {
  it('round-trips export/import', () => {
    const json = exportJson(samplePrompts, sampleFolders)
    const { prompts, folders, errors } = parseJson(json)
    expect(errors).toHaveLength(0)
    expect(prompts).toEqual(samplePrompts)
    expect(folders).toEqual(sampleFolders)
  })
  it('reports error on malformed JSON', () => {
    const { errors } = parseJson('not json')
    expect(errors[0].message).toMatch(/parse/i)
  })
  it('reports error on unknown version', () => {
    const json = JSON.stringify({ version: 99, prompts: [], folders: [] })
    const { errors } = parseJson(json)
    expect(errors[0].message).toMatch(/version/i)
  })
})
