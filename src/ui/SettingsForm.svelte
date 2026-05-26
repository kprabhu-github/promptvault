<script lang="ts">
  import type { Settings } from '$lib/storage'
  let { settings, onSave }: { settings: Settings; onSave: (s: Partial<Settings>) => void } = $props()

  let theme = $state(settings.theme)
  let sort = $state(settings.defaultSortOrder)
  let width = $state(settings.paletteWidth)

  function save(e: Event) {
    e.preventDefault()
    onSave({ theme, defaultSortOrder: sort, paletteWidth: width })
  }
</script>

<form onsubmit={save} class="space-y-4 max-w-md">
  <label class="block">
    <span class="text-sm font-medium">Theme</span>
    <select bind:value={theme} class="mt-1 w-full px-2 py-1 border border-border rounded bg-bg">
      <option value="auto">Auto (system)</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </label>
  <label class="block">
    <span class="text-sm font-medium">Default sort</span>
    <select bind:value={sort} class="mt-1 w-full px-2 py-1 border border-border rounded bg-bg">
      <option value="recent">Recently used</option>
      <option value="frequent">Most used</option>
      <option value="alphabetical">A–Z</option>
      <option value="created">Newest first</option>
    </select>
  </label>
  <label class="block">
    <span class="text-sm font-medium">Palette width (px)</span>
    <input type="number" min="400" max="900" bind:value={width}
      class="mt-1 w-full px-2 py-1 border border-border rounded bg-bg" />
  </label>
  <div class="text-xs text-muted">
    To change the hotkey, visit your browser's extension shortcuts page
    (<code>chrome://extensions/shortcuts</code> in Chrome,
    <code>edge://extensions/shortcuts</code> in Edge).
  </div>
  <button class="px-3 py-1 bg-accent text-white rounded">Save</button>
</form>
