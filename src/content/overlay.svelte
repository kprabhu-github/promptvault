<script lang="ts">
  import { onMount } from 'svelte'
  import { listPrompts, recordUse, type Prompt } from '$lib/storage'
  import { search } from '$lib/search'
  import { extractVariables, fillVariables } from '$lib/variables'

  let { onClose, onInsert }: {
    onClose: () => void
    onInsert: (text: string) => void
  } = $props()

  let prompts = $state<Prompt[]>([])
  let query = $state('')
  let cursor = $state(0)
  let selected = $state<Prompt | null>(null)
  let varValues = $state<Record<string, string>>({})
  let searchInput = $state<HTMLInputElement | undefined>()
  let firstVarInput = $state<HTMLInputElement | undefined>()

  $effect(() => {
    query
    cursor = 0
  })

  $effect(() => {
    if (selected && firstVarInput) {
      queueMicrotask(() => firstVarInput?.focus())
    }
  })

  const results = $derived(search(prompts, query))
  const activeVars = $derived(selected ? extractVariables(selected.body) : [])

  onMount(async () => {
    prompts = await listPrompts()
    await Promise.resolve()
    searchInput?.focus()
  })

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') { onClose(); return }
    if (selected) return // variable form handles its own keys
    if (e.key === 'ArrowDown') { e.preventDefault(); cursor = Math.min(cursor + 1, results.length - 1) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); cursor = Math.max(cursor - 1, 0) }
    if (e.key === 'Enter')     { e.preventDefault(); choose(results[cursor]) }
  }

  function choose(p: Prompt | undefined) {
    if (!p) return
    const vars = extractVariables(p.body)
    if (vars.length === 0) {
      insertNow(p, {})
    } else {
      selected = p
      varValues = Object.fromEntries(vars.map(v => [v, '']))
    }
  }

  function insertNow(p: Prompt, values: Record<string, string>) {
    const text = fillVariables(p.body, values)
    recordUse(p.id)
    onInsert(text)
  }

  function submitVars(e: Event) {
    e.preventDefault()
    if (selected) insertNow(selected, varValues)
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="fixed inset-0 z-[2147483647] flex items-start justify-center pt-24 bg-black/30"
  onclick={(e) => { if (e.target === e.currentTarget) onClose() }}>
  <div class="w-[600px] bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100
              rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
    {#if !selected}
      <input bind:value={query} bind:this={searchInput} placeholder="Search prompts…"
        aria-label="Search prompts"
        class="w-full px-4 py-3 text-base bg-transparent outline-none border-b border-gray-200 dark:border-gray-700" />
      <ul class="max-h-80 overflow-y-auto">
        {#each results as p, i (p.id)}
          <li>
            <button class="w-full text-left px-4 py-2 {i === cursor ? 'bg-indigo-100 dark:bg-indigo-900/40' : ''}"
              onclick={() => choose(p)}>
              <div class="font-medium">{p.title}</div>
              <div class="text-xs text-gray-500 truncate">{p.body.slice(0, 100)}</div>
            </button>
          </li>
        {:else}
          <li class="p-4 text-center text-sm text-gray-500">No matches</li>
        {/each}
      </ul>
    {:else}
      <form onsubmit={submitVars} class="p-4 space-y-2">
        <div class="font-medium">{selected.title}</div>
        {#each activeVars as v, i (v)}
          <label class="block text-sm">
            <span class="text-gray-500">{v}</span>
            {#if i === 0}
              <input bind:value={varValues[v]}
                bind:this={firstVarInput}
                class="mt-1 w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-transparent" />
            {:else}
              <input bind:value={varValues[v]}
                class="mt-1 w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-transparent" />
            {/if}
          </label>
        {/each}
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick={() => selected = null} class="px-3 py-1 text-sm">Back</button>
          <button type="submit" class="px-3 py-1 text-sm bg-indigo-600 text-white rounded">Insert</button>
        </div>
      </form>
    {/if}
  </div>
</div>
