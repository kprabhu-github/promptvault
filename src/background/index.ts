chrome.runtime.onInstalled.addListener(() => {
  console.log('[PromptVault] installed')
  chrome.contextMenus.create({
    id: 'save-as-prompt',
    title: 'Save as PromptVault prompt',
    contexts: ['editable'],
  })
})

chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-palette') {
    console.log('[PromptVault] palette hotkey pressed')
  }
})
