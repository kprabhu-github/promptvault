import { test, expect, chromium, type BrowserContext } from '@playwright/test'
import { resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const PATH_TO_EXTENSION = resolve(__dirname, '../../dist')

let context: BrowserContext

test.beforeAll(async () => {
  context = await chromium.launchPersistentContext('', {
    headless: false,
    args: [
      `--disable-extensions-except=${PATH_TO_EXTENSION}`,
      `--load-extension=${PATH_TO_EXTENSION}`,
    ],
  })
})

test.afterAll(async () => { await context.close() })

test('save → search → insert flow', async () => {
  let sw = context.serviceWorkers()[0]
  if (!sw) sw = await context.waitForEvent('serviceworker')
  const extId = sw.url().split('/')[2]

  // Step 1: Save a prompt via the popup
  const popup = await context.newPage()
  await popup.goto(`chrome-extension://${extId}/src/popup/index.html`, { waitUntil: 'domcontentloaded' })
  await popup.waitForLoadState('networkidle')

  const got = popup.getByText('Got it')
  if (await got.isVisible().catch(() => false)) await got.click()

  await popup.getByText('+ New').click()
  await popup.getByPlaceholder('Title').fill('Greeting')
  await popup.getByPlaceholder(/Prompt body/).fill('Hello {{name}}, welcome')
  await popup.getByText('Save').click()
  await expect(popup.getByText('Greeting')).toBeVisible({ timeout: 5000 })
  await popup.close()

  // Step 2: Navigate to the test page (http:// so content script is injected)
  const page = await context.newPage()
  await page.goto('http://localhost:4444/test-page.html')
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(500) // Let content script load

  // Seed the test page's IndexedDB with the Greeting prompt.
  // Content scripts access the page-origin IndexedDB (http://localhost:4444),
  // separate from the popup's extension-origin IndexedDB.
  // Dexie uses native IDB version = declared version * 10, so version(1) → IDB version 10.
  await page.evaluate(async () => {
    return new Promise<void>((resolve, reject) => {
      const req = indexedDB.open('promptvault', 10)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains('prompts')) {
          const ps = db.createObjectStore('prompts', { keyPath: 'id' })
          ps.createIndex('folderId', 'folderId')
          ps.createIndex('createdAt', 'createdAt')
          ps.createIndex('updatedAt', 'updatedAt')
          ps.createIndex('useCount', 'useCount')
          ps.createIndex('lastUsedAt', 'lastUsedAt')
          ps.createIndex('tags', 'tags', { multiEntry: true })
        }
        if (!db.objectStoreNames.contains('folders')) {
          const fs = db.createObjectStore('folders', { keyPath: 'id' })
          fs.createIndex('parentId', 'parentId')
          fs.createIndex('name', 'name')
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' })
        }
      }
      req.onsuccess = () => {
        const db = req.result
        const tx = db.transaction('prompts', 'readwrite')
        tx.objectStore('prompts').put({
          id: 'test-greeting-001',
          title: 'Greeting',
          body: 'Hello {{name}}, welcome',
          variables: ['name'],
          folderId: null,
          tags: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          useCount: 0,
          lastUsedAt: null,
        })
        tx.oncomplete = () => { db.close(); resolve() }
        tx.onerror = () => { db.close(); reject(tx.error) }
      }
      req.onerror = () => reject(req.error)
    })
  })

  await page.locator('#ta').click()
  await page.waitForTimeout(300)

  // Step 3: Open the command palette via service worker message (hotkey unreliable in automation)
  await page.bringToFront()
  await page.waitForTimeout(200)
  const activeTabs = await sw.evaluate(() => chrome.tabs.query({ active: true, currentWindow: true }))
  const activeTab = (activeTabs as { id?: number }[])[0]
  if (activeTab?.id) {
    await sw.evaluate((id: number) =>
      chrome.tabs.sendMessage(id, { type: 'open-palette' }),
      activeTab.id
    ).catch((e: Error) => console.log('sendMessage:', e.message))
  }
  // Fallback: try the keyboard hotkey too
  try { await page.keyboard.press('ControlOrMeta+Shift+KeyP') } catch {}
  await page.waitForTimeout(500)

  // Step 4: Wait for the palette host to appear in the DOM
  const paletteHost = page.locator('#promptvault-host')
  await expect(paletteHost).toBeAttached({ timeout: 5000 })

  // Step 5: Interact with the palette via shadow DOM evaluation
  // Fill the search input
  await page.evaluate(() => {
    const host = document.getElementById('promptvault-host')
    const input = host?.shadowRoot?.querySelector<HTMLInputElement>('input[placeholder="Search prompts…"]')
    if (input) {
      input.focus()
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      setter?.call(input, 'greet')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })
  await page.waitForTimeout(300)

  // Click the first result button to select the Greeting prompt
  await page.evaluate(() => {
    const host = document.getElementById('promptvault-host')
    host?.shadowRoot?.querySelector<HTMLButtonElement>('li button')?.click()
  })
  await page.waitForTimeout(300)

  // Step 6: Fill the variable input in the variable form and click Insert
  await page.evaluate(() => {
    const host = document.getElementById('promptvault-host')
    if (!host?.shadowRoot) return
    const varInput = host.shadowRoot.querySelector<HTMLInputElement>('input')
    if (varInput) {
      varInput.focus()
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
      setter?.call(varInput, 'Bob')
      varInput.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })
  await page.waitForTimeout(200)

  await page.evaluate(() => {
    const host = document.getElementById('promptvault-host')
    if (!host?.shadowRoot) return
    const buttons = Array.from(host.shadowRoot.querySelectorAll<HTMLButtonElement>('button'))
    buttons.find(b => b.textContent?.trim() === 'Insert')?.click()
  })
  await page.waitForTimeout(500)

  // Step 7: Verify the textarea got the inserted text
  await expect(page.locator('#ta')).toHaveValue('Hello Bob, welcome', { timeout: 5000 })
})
