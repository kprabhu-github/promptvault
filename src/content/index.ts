import { mount, unmount } from 'svelte'
import Overlay from './overlay.svelte'
import { insertIntoFocused, copyToClipboard } from '$lib/injector'
import cssText from '../app.css?inline'

let host: HTMLDivElement | null = null
let app: ReturnType<typeof mount> | null = null
let savedFocused: HTMLElement | null = null

function close() {
  if (app) { unmount(app); app = null }
  if (host) { host.remove(); host = null }
  if (savedFocused) {
    if (savedFocused.isConnected) savedFocused.focus()
    savedFocused = null
  }
}

function open() {
  if (host) return
  savedFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  host = document.createElement('div')
  host.id = 'promptvault-host'
  const shadow = host.attachShadow({ mode: 'open' })
  const styleEl = document.createElement('style')
  styleEl.textContent = cssText
  shadow.appendChild(styleEl)
  const root = document.createElement('div')
  shadow.appendChild(root)
  document.documentElement.appendChild(host)
  app = mount(Overlay, {
    target: root,
    props: {
      onClose: close,
      onInsert: (text: string) => {
        close()
        requestAnimationFrame(async () => {
          const ok = insertIntoFocused(text)
          if (!ok) await copyToClipboard(text)
        })
      },
    },
  })
}

chrome.runtime.onMessage.addListener((msg, _s, sendResponse) => {
  if (msg.type === 'open-palette') { open(); sendResponse({ status: 'opened' }) }
  if (msg.type === 'save-as-prompt' && msg.text) {
    chrome.runtime.sendMessage({ type: 'open-editor-with-body', body: msg.text })
  }
})
