import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function siteBase(): string {
  const override = process.env.VITE_BASE
  if (override) return override
  const repository = process.env.GITHUB_REPOSITORY
  if (!repository) return './'
  const name = repository.split('/')[1] ?? ''
  if (!name || name.endsWith('.github.io')) return '/'
  return `/${name}/`
}

export default defineConfig({
  base: siteBase(),
  plugins: [react()],
})
