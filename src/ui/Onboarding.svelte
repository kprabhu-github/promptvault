<script lang="ts">
  let { onDismiss }: { onDismiss: () => void } = $props()
  const isMac =
    (navigator as any).userAgentData?.platform?.toLowerCase().includes('mac')
    ?? navigator.platform.toUpperCase().includes('MAC')
  const hotkey = isMac ? '⌘+Shift+P' : 'Ctrl+Shift+P'
</script>

<div class="p-4 space-y-2 text-sm">
  <h2 class="font-semibold text-base">Welcome to PromptVault 🎉</h2>
  <ol class="list-decimal list-inside space-y-1 text-muted">
    <li>Click <strong>+ New</strong> to save your first prompt</li>
    <li>Use <code class="px-1 bg-muted/20 rounded">{'{{variable}}'}</code> for placeholders</li>
    <li>Press <kbd class="px-1 border border-border rounded">{hotkey}</kbd> on any page to search and insert</li>
    <li>Right-click any text field → <em>"Save as PromptVault prompt"</em></li>
  </ol>
  <button onclick={onDismiss} class="mt-2 px-3 py-1 bg-accent text-white rounded text-sm">Got it</button>
</div>
