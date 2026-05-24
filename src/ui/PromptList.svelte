<script lang="ts">
  import type { Prompt } from '$lib/storage'
  let { prompts, onSelect, onDelete }: {
    prompts: Prompt[]
    onSelect: (p: Prompt) => void
    onDelete: (p: Prompt) => void
  } = $props()
</script>

<ul class="divide-y divide-border">
  {#each prompts as p (p.id)}
    <li class="flex items-center justify-between p-2 hover:bg-muted/10">
      <button class="flex-1 text-left" onclick={() => onSelect(p)}>
        <div class="font-medium text-fg">{p.title}</div>
        <div class="text-xs text-muted truncate">{p.body.slice(0, 80)}</div>
      </button>
      <button
        class="ml-2 text-xs text-muted hover:text-red-500"
        onclick={() => onDelete(p)}
        aria-label="Delete {p.title}"
      >×</button>
    </li>
  {:else}
    <li class="p-4 text-center text-muted text-sm">No prompts yet.</li>
  {/each}
</ul>
