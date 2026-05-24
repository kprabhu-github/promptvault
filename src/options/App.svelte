<script lang="ts">
  import { onMount } from 'svelte'
  import { getSettings, updateSettings, type Settings } from '$lib/storage'
  import SettingsForm from '$ui/SettingsForm.svelte'
  import { applyTheme } from '$ui/theme'

  let settings = $state<Settings | null>(null)
  onMount(async () => {
    settings = await getSettings()
    applyTheme(settings.theme)
  })
  async function handleSave(patch: Partial<Settings>) {
    settings = await updateSettings(patch)
    if (patch.theme) applyTheme(patch.theme)
  }
</script>

<main class="p-6 max-w-2xl mx-auto bg-bg text-fg min-h-screen">
  <h1 class="text-2xl font-bold mb-4">PromptVault Settings</h1>
  {#if settings}
    <SettingsForm {settings} onSave={handleSave} />
  {/if}
</main>
