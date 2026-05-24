import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import PromptEditor from '$ui/PromptEditor.svelte'

describe('PromptEditor', () => {
  it('calls onSave with trimmed inputs', async () => {
    const onSave = vi.fn()
    const user = userEvent.setup()
    render(PromptEditor, { props: { onSave, onCancel: vi.fn() } })

    await user.type(screen.getByPlaceholderText('Title'), '  My Prompt  ')
    // Use fireEvent to set body directly, bypassing userEvent's special-char escaping of {
    const bodyEl = screen.getByPlaceholderText(/Prompt body/)
    fireEvent.input(bodyEl, { target: { value: 'Hi {{name}}' } })
    await user.type(screen.getByPlaceholderText(/tags/), ' a , b ,')
    await user.click(screen.getByText('Save'))

    expect(onSave).toHaveBeenCalledWith({
      title: 'My Prompt',
      body: 'Hi {{name}}',
      tags: ['a', 'b'],
    })
  })

  it('does not call onSave when required fields are empty', async () => {
    const onSave = vi.fn()
    const user = userEvent.setup()
    render(PromptEditor, { props: { onSave, onCancel: vi.fn() } })
    await user.click(screen.getByText('Save'))
    expect(onSave).not.toHaveBeenCalled()
  })
})
