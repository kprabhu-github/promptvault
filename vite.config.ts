import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { crx } from '@crxjs/vite-plugin'
import { svelteTesting } from '@testing-library/svelte/vite'
import manifest from './src/manifest'
import { resolve } from 'path'

export default defineConfig({
  plugins: [svelte(), crx({ manifest }), ...(process.env.VITEST ? [svelteTesting()] : [])],
  resolve: {
    alias: {
      $lib: resolve(__dirname, 'src/lib'),
      $ui: resolve(__dirname, 'src/ui'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', 'tests/e2e/**'],
  },
})
