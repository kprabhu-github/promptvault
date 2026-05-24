<script lang="ts">
  import { onMount } from 'svelte'
  import {
    listPrompts, listFolders, createPrompt, createFolder,
    deletePrompt, updatePrompt,
    type Prompt, type Folder,
  } from '$lib/storage'
  import { search } from '$lib/search'
  import { applyTheme } from '$ui/theme'
  import { getSettings } from '$lib/storage'
  import PromptList from '$ui/PromptList.svelte'
  import PromptEditor from '$ui/PromptEditor.svelte'
  import FolderTree from '$ui/FolderTree.svelte'
  import Onboarding from '$ui/Onboarding.svelte'

  let prompts = $state<Prompt[]>([])
  let folders = $state<Folder[]>([])
  let activeFolderId = $state<string | null>(null)
  let mode = $state<'list' | 'edit' | 'new'>('list')
  let editing = $state<Prompt | null>(null)
  let query = $state('')
  let pendingBody = $state<string | null>(null)
  let showOnboarding = $state(false)
  const visiblePrompts = $derived(search(prompts, query))

  async function refresh() {
    folders = await listFolders()
    prompts = await listPrompts({ folderId: activeFolderId })
  }
  onMount(async () => {
    const s = await getSettings()
    applyTheme(s.theme)
    await refresh()
    const seen = localStorage.getItem('pv-onboarded')
    if (!seen && prompts.length === 0) showOnboarding = true
    const stored = await chrome.storage.session.get('pendingPromptBody')
    if (stored.pendingPromptBody) {
      editing = null
      mode = 'new'
      pendingBody = stored.pendingPromptBody
      await chrome.storage.session.remove('pendingPromptBody')
    }
  })

  function dismissOnboarding() {
    localStorage.setItem('pv-onboarded', '1')
    showOnboarding = false
  }

  async function handleSave(data: { title: string; body: string; tags: string[] }) {
    if (editing) await updatePrompt(editing.id, { ...data })
    else await createPrompt({ ...data, folderId: activeFolderId })
    mode = 'list'
    editing = null
    await refresh()
  }
  async function handleDelete(p: Prompt) {
    if (!confirm(`Delete "${p.title}"?`)) return
    await deletePrompt(p.id)
    await refresh()
  }
  async function handleCreateFolder(name: string) {
    await createFolder({ name })
    await refresh()
  }
  async function setActiveFolder(id: string | null) {
    activeFolderId = id
    prompts = await listPrompts({ folderId: id })
  }
</script>

<main class="w-[520px] h-[480px] flex flex-col bg-bg text-fg">
  {#if showOnboarding}
    <Onboarding onDismiss={dismissOnboarding} />
  {:else}
    <header class="flex items-center justify-between p-2 border-b border-border">
      <h1 class="font-semibold">PromptVault</h1>
      {#if mode === 'list'}
        <button class="px-2 py-1 text-sm bg-accent text-white rounded"
          onclick={() => { editing = null; mode = 'new' }}>+ New</button>
      {/if}
    </header>
    <div class="flex-1 flex overflow-hidden">
      {#if mode === 'list'}
        <FolderTree {folders} activeId={activeFolderId}
          onSelect={setActiveFolder} onCreate={handleCreateFolder} />
        <div class="flex-1 overflow-y-auto">
          <div class="p-2 border-b border-border">
            <input bind:value={query} placeholder="Search prompts…" aria-label="Search prompts"
              class="w-full px-2 py-1 text-sm border border-border rounded bg-bg" />
          </div>
          <PromptList prompts={visiblePrompts}
            onSelect={(p) => { editing = p; mode = 'edit' }}
            onDelete={handleDelete} />
        </div>
      {:else}
        <div class="flex-1 overflow-y-auto">
          <PromptEditor
            prompt={editing ?? (pendingBody ? { title: '', body: pendingBody, tags: [] } : undefined)}
            onSave={handleSave}
            onCancel={() => { mode = 'list'; editing = null; pendingBody = null }} />
        </div>
      {/if}
    </div>
  {/if}
</main>
