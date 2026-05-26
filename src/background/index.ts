chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-as-prompt',
    title: 'Save as PromptVault prompt',
    contexts: ['editable'],
  })
})

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'save-as-prompt' || !tab?.id) return
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement | HTMLElement
      let text = ''
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) text = el.value
      else if (el && (el as HTMLElement).isContentEditable) text = (el as HTMLElement).innerText
      return text
    },
  })
  const text = results[0]?.result
  if (!text) return
  await chrome.storage.session.set({ pendingPromptBody: text })
  await chrome.tabs.create({ url: chrome.runtime.getURL('src/popup/index.html') })
})

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'open-palette') return
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab?.id) return
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'open-palette' })
  } catch (e) {
    const msg = String(e)
    if (!msg.includes('Receiving end does not exist')) {
      console.warn('[PromptVault] sendMessage failed:', e)
    }
  }
})
