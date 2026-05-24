<script lang="ts">
  import { onMount } from 'svelte'
  import { getSettings, updateSettings, type Settings } from '$lib/storage'
  import { bulkInsertPrompts, exportAll, restoreAll } from '$lib/storage'
  import SettingsForm from '$ui/SettingsForm.svelte'
  import { applyTheme } from '$ui/theme'
  import { parseAIPRM } from '$lib/importers/aiprm'
  import { parseJson, exportJson } from '$lib/importers/json'

  let settings = $state<Settings | null>(null)
  let importMsg = $state('')
  let importErrors = $state<string[]>([])

  onMount(async () => {
    settings = await getSettings()
    applyTheme(settings.theme)
  })

  async function handleSave(patch: Partial<Settings>) {
    settings = await updateSettings(patch)
    if (patch.theme) applyTheme(patch.theme)
  }

  async function handleAIPRM(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const text = await file.text()
    const { prompts, errors } = parseAIPRM(text)
    const n = await bulkInsertPrompts(prompts)
    importMsg = `Imported ${n} prompts.`
    importErrors = errors.map(err => `Row ${err.row}: ${err.message}`)
  }

  async function handleJsonImport(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const { prompts, folders, errors } = parseJson(await file.text())
    if (errors.length) { importErrors = errors.map(err => err.message); return }
    await restoreAll(prompts, folders)
    importMsg = `Restored ${prompts.length} prompts and ${folders.length} folders.`
  }

  async function handleExport() {
    const { prompts, folders } = await exportAll()
    const blob = new Blob([exportJson(prompts, folders)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `promptvault-export-${new Date().toISOString().slice(0,10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
</script>

<main class="p-6 max-w-2xl mx-auto bg-bg text-fg min-h-screen">
  <h1 class="text-2xl font-bold mb-4">PromptVault Settings</h1>
  {#if settings}
    <SettingsForm {settings} onSave={handleSave} />
  {/if}

  <section class="mt-8 space-y-3">
    <h2 class="text-lg font-semibold">Import & Export</h2>
    <label class="block">
      <span class="text-sm">Import AIPRM CSV</span>
      <input type="file" accept=".csv" onchange={handleAIPRM} class="block mt-1 text-sm" />
    </label>
    <label class="block">
      <span class="text-sm">Import PromptVault JSON</span>
      <input type="file" accept=".json" onchange={handleJsonImport} class="block mt-1 text-sm" />
    </label>
    <button onclick={handleExport} class="px-3 py-1 bg-accent text-white rounded">Export all to JSON</button>

    {#if importMsg}<p class="text-sm text-green-600">{importMsg}</p>{/if}
    {#if importErrors.length}
      <details class="text-sm">
        <summary class="cursor-pointer text-red-600">{importErrors.length} issue(s)</summary>
        <ul class="mt-1 list-disc list-inside text-muted">{#each importErrors as e}<li>{e}</li>{/each}</ul>
      </details>
    {/if}
  </section>
</main>
