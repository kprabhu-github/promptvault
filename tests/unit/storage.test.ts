import { describe, it, expect, beforeEach } from 'vitest'
import { db, createPrompt, listPrompts, updatePrompt, deletePrompt, createFolder, recordUse, getPrompt } from '$lib/storage'

beforeEach(async () => {
  await db.prompts.clear()
  await db.folders.clear()
})

describe('storage: prompts', () => {
  it('creates a prompt with extracted variables', async () => {
    const p = await createPrompt({ title: 'T', body: 'Hello {{name}}' })
    expect(p.id).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/)
    expect(p.variables).toEqual(['name'])
    expect(p.useCount).toBe(0)
  })
  it('lists prompts sorted by createdAt desc by default', async () => {
    const a = await createPrompt({ title: 'A', body: 'a' })
    await new Promise(r => setTimeout(r, 2))
    const b = await createPrompt({ title: 'B', body: 'b' })
    const list = await listPrompts()
    expect(list.map(p => p.id)).toEqual([b.id, a.id])
  })
  it('updates a prompt and bumps updatedAt', async () => {
    const p = await createPrompt({ title: 'T', body: 'x' })
    await new Promise(r => setTimeout(r, 2))
    const updated = await updatePrompt(p.id, { title: 'T2' })
    expect(updated.title).toBe('T2')
    expect(updated.updatedAt).toBeGreaterThan(p.updatedAt)
  })
  it('deletes a prompt', async () => {
    const p = await createPrompt({ title: 'T', body: 'x' })
    await deletePrompt(p.id)
    expect(await listPrompts()).toHaveLength(0)
  })
  it('updates a prompt body and re-extracts variables', async () => {
    const p = await createPrompt({ title: 'T', body: 'hi {{a}}' })
    const u = await updatePrompt(p.id, { body: 'hello {{x}} {{y}}' })
    expect(u.variables).toEqual(['x', 'y'])
  })
  it('throws when updating a non-existent prompt', async () => {
    await expect(updatePrompt('NONEXISTENT', { title: 'X' }))
      .rejects.toThrow(/Prompt not found/)
  })
  it('recordUse increments useCount and sets lastUsedAt', async () => {
    const p = await createPrompt({ title: 'T', body: 'b' })
    await recordUse(p.id)
    const after = await getPrompt(p.id)
    expect(after?.useCount).toBe(1)
    expect(after?.lastUsedAt).toBeGreaterThan(0)
  })
})

describe('storage: folders', () => {
  it('creates a folder', async () => {
    const f = await createFolder({ name: 'Work' })
    expect(f.name).toBe('Work')
    expect(f.parentId).toBeNull()
  })
})
