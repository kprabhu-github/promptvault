<script lang="ts">
  import { onMount } from 'svelte'
  import { listPrompts, createPrompt, deletePrompt, updatePrompt, type Prompt } from '$lib/storage'
  import PromptList from '$ui/PromptList.svelte'
  import PromptEditor from '$ui/PromptEditor.svelte'

  let prompts = $state<Prompt[]>([])
  let mode = $state<'list' | 'edit' | 'new'>('list')
  let editing = $state<Prompt | null>(null)

  async function refresh() { prompts = await listPrompts() }
  onMount(refresh)

  async function handleSave(data: { title: string; body: string; tags: string[] }) {
    if (editing) await updatePrompt(editing.id, data)
    else await createPrompt(data)
    mode = 'list'
    editing = null
    await refresh()
  }

  async function handleDelete(p: Prompt) {
    if (!confirm(`Delete "${p.title}"?`)) return
    await deletePrompt(p.id)
    await refresh()
  }
</script>

<main class="w-96 h-[480px] flex flex-col bg-bg text-fg">
  <header class="flex items-center justify-between p-2 border-b border-border">
    <h1 class="font-semibold">PromptVault</h1>
    {#if mode === 'list'}
      <button class="px-2 py-1 text-sm bg-accent text-white rounded"
        onclick={() => { editing = null; mode = 'new' }}>+ New</button>
    {/if}
  </header>
  <div class="flex-1 overflow-y-auto">
    {#if mode === 'list'}
      <PromptList {prompts}
        onSelect={(p) => { editing = p; mode = 'edit' }}
        onDelete={handleDelete} />
    {:else}
      <PromptEditor
        prompt={editing ?? undefined}
        onSave={handleSave}
        onCancel={() => { mode = 'list'; editing = null }} />
    {/if}
  </div>
</main>
