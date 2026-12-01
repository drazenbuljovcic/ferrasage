import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localeHead } from './seo/localeHeadPlugin.js'
import { locales } from './seo/locales/index.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), localeHead(locales)],
})
