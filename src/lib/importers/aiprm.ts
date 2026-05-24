import Papa from 'papaparse'

export interface ParsedPrompt {
  title: string
  body: string
  tags: string[]
}
export interface ParseError { row: number; message: string }
export interface ParseResult { prompts: ParsedPrompt[]; errors: ParseError[] }

const BRACKET_RE = /\[([A-Z][A-Z0-9_]*)\]/g

function normalizePlaceholders(text: string): string {
  return text.replace(BRACKET_RE, (_, name: string) => `{{${name.toLowerCase()}}}`)
}

export function parseAIPRM(csv: string): ParseResult {
  const result = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true })
  const prompts: ParsedPrompt[] = []
  const errors: ParseError[] = []

  result.data.forEach((row, i) => {
    const rowNumber = i + 2 // header is row 1
    const title = (row.Title ?? '').trim()
    const body = (row.Prompt ?? '').trim()
    if (!title || !body) {
      errors.push({ row: rowNumber, message: 'Missing Title or Prompt' })
      return
    }
    const tags = (row.Tags ?? '')
      .split(',').map(t => t.trim()).filter(Boolean)
    prompts.push({ title, body: normalizePlaceholders(body), tags })
  })

  return { prompts, errors }
}
