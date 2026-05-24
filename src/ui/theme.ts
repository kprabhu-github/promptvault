export function applyTheme(theme: 'auto' | 'light' | 'dark') {
  const mode = theme === 'auto'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme
  document.documentElement.classList.toggle('dark', mode === 'dark')
}
