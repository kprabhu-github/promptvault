<script lang="ts">
  import type { Prompt } from '$lib/storage'
  let { prompt, onSave, onCancel }: {
    prompt?: Partial<Prompt>
    onSave: (data: { title: string; body: string; tags: string[] }) => void
    onCancel: () => void
  } = $props()

  let title = $state(prompt?.title ?? '')
  let body = $state(prompt?.body ?? '')
  let tagsInput = $state((prompt?.tags ?? []).join(', '))

  function submit(e: Event) {
    e.preventDefault()
    if (!title.trim() || !body.trim()) return
    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
    onSave({ title: title.trim(), body, tags })
  }
</script>

<form onsubmit={submit} class="space-y-2 p-3">
  <input bind:value={title} placeholder="Title"
    class="w-full px-2 py-1 border border-border rounded bg-bg text-fg" required />
  <textarea bind:value={body}
    placeholder="Prompt body — use {'{{variable}}'} for placeholders"
    rows="8"
    class="w-full px-2 py-1 border border-border rounded bg-bg text-fg font-mono text-sm"
    required></textarea>
  <input bind:value={tagsInput} placeholder="tags, comma, separated"
    class="w-full px-2 py-1 border border-border rounded bg-bg text-fg text-sm" />
  <div class="flex justify-end gap-2">
    <button type="button" onclick={onCancel} class="px-3 py-1 text-sm">Cancel</button>
    <button type="submit" class="px-3 py-1 text-sm bg-accent text-white rounded">Save</button>
  </div>
</form>
