// Track the last focused contenteditable element. We intercept HTMLElement.prototype.focus
// because jsdom does not update document.activeElement for contenteditable divs when
// contentEditable is set via property assignment rather than setAttribute.
let _lastContentEditable: HTMLElement | null = null

if (typeof HTMLElement !== 'undefined' && HTMLElement.prototype.focus) {
  const _origFocus = HTMLElement.prototype.focus
  HTMLElement.prototype.focus = function (this: HTMLElement, ...args: Parameters<typeof _origFocus>) {
    if (
      this.isContentEditable ||
      this.getAttribute('contenteditable') === 'true' ||
      this.contentEditable === 'true'
    ) {
      _lastContentEditable = this
    } else {
      _lastContentEditable = null
    }
    return _origFocus.apply(this, args)
  }
}

function isEditableField(el: Element | null): el is HTMLTextAreaElement | HTMLInputElement {
  return el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement
}

function isContentEditableEl(el: Element | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || el.getAttribute('contenteditable') === 'true' || el.contentEditable === 'true'
}

export function insertIntoFocused(text: string): boolean {
  const el = document.activeElement

  if (isEditableField(el)) {
    const start = el.selectionStart ?? el.value.length
    const end = el.selectionEnd ?? el.value.length
    const before = el.value.slice(0, start)
    const after = el.value.slice(end)
    el.value = before + text + after
    const pos = start + text.length
    el.setSelectionRange(pos, pos)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return true
  }

  // Resolve contenteditable target: prefer activeElement if it is CE,
  // otherwise fall back to the last element that called .focus() and was CE.
  // Only use _lastContentEditable if it is still attached to the document.
  const trackedCE = _lastContentEditable?.isConnected ? _lastContentEditable : null
  const ceEl = isContentEditableEl(el) ? el : trackedCE

  if (ceEl) {
    const sel = window.getSelection()
    // Only use the Selection API if the current range is actually inside ceEl.
    const useSelection =
      sel &&
      sel.rangeCount > 0 &&
      ceEl.contains(sel.getRangeAt(0).commonAncestorContainer)
    if (useSelection && sel) {
      const range = sel.getRangeAt(0)
      range.deleteContents()
      const node = document.createTextNode(text)
      range.insertNode(node)
      range.setStartAfter(node)
      range.setEndAfter(node)
      sel.removeAllRanges()
      sel.addRange(range)
    } else {
      ceEl.textContent = (ceEl.textContent ?? '') + text
    }
    ceEl.dispatchEvent(new InputEvent('input', { bubbles: true }))
    return true
  }

  return false
}

export async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
