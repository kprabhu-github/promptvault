import Dexie, { type Table } from 'dexie'
import { newId } from './ids'
import { extractVariables } from './variables'

export interface Prompt {
  id: string
  title: string
  body: string
  variables: string[]
  folderId: string | null
  tags: string[]
  createdAt: number
  updatedAt: number
  useCount: number
  lastUsedAt: number | null
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  color: string | null
}

export interface Settings {
  id: 'singleton'
  theme: 'auto' | 'light' | 'dark'
  defaultSortOrder: 'recent' | 'frequent' | 'alphabetical' | 'created'
  paletteWidth: number
}

class PromptVaultDB extends Dexie {
  prompts!: Table<Prompt, string>
  folders!: Table<Folder, string>
  settings!: Table<Settings, string>

  constructor() {
    super('promptvault')
    this.version(1).stores({
      prompts: 'id, folderId, createdAt, updatedAt, useCount, lastUsedAt, *tags',
      folders: 'id, parentId, name',
      settings: 'id',
    })
  }
}

export const db = new PromptVaultDB()

export type NewPrompt = Partial<Prompt> & { title: string; body: string }

export async function createPrompt(input: NewPrompt): Promise<Prompt> {
  const now = Date.now()
  const p: Prompt = {
    id: newId(),
    title: input.title,
    body: input.body,
    variables: extractVariables(input.body),
    folderId: input.folderId ?? null,
    tags: input.tags ?? [],
    createdAt: now,
    updatedAt: now,
    useCount: 0,
    lastUsedAt: null,
  }
  await db.prompts.add(p)
  return p
}

export async function listPrompts(opts: { folderId?: string | null } = {}): Promise<Prompt[]> {
  let coll = db.prompts.orderBy('createdAt').reverse()
  if (opts.folderId !== undefined) {
    coll = coll.filter(p => p.folderId === opts.folderId)
  }
  return coll.toArray()
}

export async function getPrompt(id: string): Promise<Prompt | undefined> {
  return db.prompts.get(id)
}

export async function updatePrompt(id: string, patch: Partial<Prompt>): Promise<Prompt> {
  const next: Partial<Prompt> = { ...patch, updatedAt: Date.now() }
  if (patch.body !== undefined) next.variables = extractVariables(patch.body)
  const updated = await db.prompts.update(id, next)
  if (updated === 0) throw new Error(`Prompt not found: ${id}`)
  const p = await db.prompts.get(id)
  if (!p) throw new Error(`Prompt not found: ${id}`)
  return p
}

export async function deletePrompt(id: string): Promise<void> {
  await db.prompts.delete(id)
}

export async function recordUse(id: string): Promise<void> {
  await db.prompts.where('id').equals(id).modify(p => {
    p.useCount = (p.useCount ?? 0) + 1
    p.lastUsedAt = Date.now()
  })
}

export async function createFolder(input: { name: string; parentId?: string | null; color?: string | null }): Promise<Folder> {
  const f: Folder = {
    id: newId(),
    name: input.name,
    parentId: input.parentId ?? null,
    color: input.color ?? null,
  }
  await db.folders.add(f)
  return f
}

export async function listFolders(): Promise<Folder[]> {
  return db.folders.orderBy('name').toArray()
}

const DEFAULT_SETTINGS: Settings = {
  id: 'singleton',
  theme: 'auto',
  defaultSortOrder: 'recent',
  paletteWidth: 600,
}

export async function getSettings(): Promise<Settings> {
  const s = await db.settings.get('singleton')
  if (s) return s
  await db.settings.put(DEFAULT_SETTINGS)
  return DEFAULT_SETTINGS
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const cur = await getSettings()
  const next = { ...cur, ...patch, id: 'singleton' as const }
  await db.settings.put(next)
  return next
}

import type { ParsedPrompt } from './importers/aiprm'

export async function bulkInsertPrompts(items: ParsedPrompt[]): Promise<number> {
  const now = Date.now()
  const records: Prompt[] = items.map(it => ({
    id: newId(),
    title: it.title,
    body: it.body,
    variables: extractVariables(it.body),
    folderId: null,
    tags: it.tags,
    createdAt: now,
    updatedAt: now,
    useCount: 0,
    lastUsedAt: null,
  }))
  await db.transaction('rw', db.prompts, async () => {
    await db.prompts.bulkAdd(records)
  })
  return records.length
}

export async function exportAll(): Promise<{ prompts: Prompt[]; folders: Folder[] }> {
  return { prompts: await db.prompts.toArray(), folders: await db.folders.toArray() }
}

export async function restoreAll(prompts: Prompt[], folders: Folder[]): Promise<void> {
  await db.transaction('rw', db.prompts, db.folders, async () => {
    await db.prompts.bulkPut(prompts)
    await db.folders.bulkPut(folders)
  })
}
