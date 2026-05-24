import { insertIntoFocused, copyToClipboard } from '$lib/injector'

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'insert-text') {
    const inserted = insertIntoFocused(msg.text)
    if (!inserted) {
      copyToClipboard(msg.text).then(() => sendResponse({ status: 'copied' }))
      return true // async response
    }
    sendResponse({ status: 'inserted' })
  }
  if (msg.type === 'ping') sendResponse({ status: 'pong' })
})
