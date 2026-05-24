<script lang="ts">
  let count = $state(0)
</script>

<main class="p-4 w-80">
  <h1 class="text-lg font-semibold">PromptVault</h1>
  <button onclick={() => count++} class="mt-2 px-3 py-1 bg-indigo-600 text-white rounded">
    Clicked {count}
  </button>
</main>
