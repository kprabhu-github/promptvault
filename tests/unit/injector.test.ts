/** @vitest-environment jsdom */
import { describe, it, expect, beforeEach } from 'vitest'
import { insertIntoFocused } from '$lib/injector'

beforeEach(() => { document.body.innerHTML = '' })

describe('insertIntoFocused', () => {
  it('inserts text at cursor in textarea', () => {
    const t = document.createElement('textarea')
    t.value = 'helloworld'
    document.body.appendChild(t)
    t.focus()
    t.setSelectionRange(5, 5)
    const ok = insertIntoFocused('XX')
    expect(ok).toBe(true)
    expect(t.value).toBe('helloXXworld')
  })

  it('inserts text in input', () => {
    const i = document.createElement('input')
    document.body.appendChild(i)
    i.focus()
    expect(insertIntoFocused('hi')).toBe(true)
    expect(i.value).toBe('hi')
  })

  it('inserts into contenteditable', () => {
    const d = document.createElement('div')
    d.contentEditable = 'true'
    document.body.appendChild(d)
    d.focus()
    expect(insertIntoFocused('hello')).toBe(true)
    expect(d.textContent).toBe('hello')
  })

  it('returns false when no editable element is focused', () => {
    expect(insertIntoFocused('x')).toBe(false)
  })
})
