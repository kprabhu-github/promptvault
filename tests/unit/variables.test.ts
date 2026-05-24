import { describe, it, expect } from 'vitest'
import { extractVariables, fillVariables } from '$lib/variables'

describe('extractVariables', () => {
  it('returns empty array for body with no variables', () => {
    expect(extractVariables('hello world')).toEqual([])
  })
  it('extracts single variable', () => {
    expect(extractVariables('hello {{name}}')).toEqual(['name'])
  })
  it('extracts multiple unique variables in order of appearance', () => {
    expect(extractVariables('{{topic}} for {{audience}}, tone: {{tone}}')).toEqual([
      'topic', 'audience', 'tone'
    ])
  })
  it('dedupes repeated variables', () => {
    expect(extractVariables('{{x}} {{x}} {{y}}')).toEqual(['x', 'y'])
  })
  it('trims whitespace inside braces', () => {
    expect(extractVariables('{{ name }}')).toEqual(['name'])
  })
})

describe('fillVariables', () => {
  it('replaces all occurrences of each variable', () => {
    expect(fillVariables('hi {{name}}, {{name}} again', { name: 'Bob' }))
      .toBe('hi Bob, Bob again')
  })
  it('leaves missing variables untouched', () => {
    expect(fillVariables('{{a}} {{b}}', { a: 'A' })).toBe('A {{b}}')
  })
  it('handles whitespace inside braces', () => {
    expect(fillVariables('{{ name }}', { name: 'X' })).toBe('X')
  })
})
