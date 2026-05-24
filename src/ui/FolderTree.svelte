<script lang="ts">
  import type { Folder } from '$lib/storage'
  let { folders, activeId, onSelect, onCreate }: {
    folders: Folder[]
    activeId: string | null
    onSelect: (id: string | null) => void
    onCreate: (name: string) => void
  } = $props()

  let newName = $state('')
  function add() {
    const n = newName.trim()
    if (!n) return
    onCreate(n)
    newName = ''
  }
</script>

<aside class="w-32 border-r border-border p-2 text-sm">
  <button
    class="w-full text-left px-2 py-1 rounded {activeId === null ? 'bg-accent/20' : ''}"
    onclick={() => onSelect(null)}
  >All</button>
  {#each folders as f (f.id)}
    <button
      class="w-full text-left px-2 py-1 rounded {activeId === f.id ? 'bg-accent/20' : ''}"
      onclick={() => onSelect(f.id)}
    >{f.name}</button>
  {/each}
  <div class="mt-2 flex gap-1">
    <input bind:value={newName} placeholder="New folder" aria-label="New folder name"
      class="flex-1 px-1 py-0.5 border border-border rounded bg-bg text-xs" />
    <button onclick={add} class="px-1 text-xs">+</button>
  </div>
</aside>
