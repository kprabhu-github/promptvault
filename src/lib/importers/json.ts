import type { Prompt, Folder } from '../storage'

export interface ExportEnvelope {
  version: 1
  exportedAt: number
  prompts: Prompt[]
  folders: Folder[]
}

export function exportJson(prompts: Prompt[], folders: Folder[]): string {
  const env: ExportEnvelope = { version: 1, exportedAt: Date.now(), prompts, folders }
  return JSON.stringify(env, null, 2)
}

export interface JsonParseResult {
  prompts: Prompt[]
  folders: Folder[]
  errors: { message: string }[]
}

export function parseJson(text: string): JsonParseResult {
  let data: any
  try { data = JSON.parse(text) }
  catch (e) { return { prompts: [], folders: [], errors: [{ message: 'JSON parse failed: ' + (e as Error).message }] } }
  if (data?.version !== 1) {
    return { prompts: [], folders: [], errors: [{ message: `Unsupported export version: ${data?.version}` }] }
  }
  return {
    prompts: Array.isArray(data.prompts) ? data.prompts : [],
    folders: Array.isArray(data.folders) ? data.folders : [],
    errors: [],
  }
}
