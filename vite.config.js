import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Render the same case studies in both HTML files, including without JavaScript.
const portfolio = {
  name: 'portfolio-sections',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      return html.replace(/<!-- include ([\w/-]+) -->/g, (_, section) =>
        readFileSync(resolve('src', section + '.html'), 'utf8'))
    },
  },
  handleHotUpdate({ file, server }) {
    if (file.startsWith(resolve('src') + '/') && file.endsWith('.html')) {
      server.ws.send({ type: 'full-reload' })
      return []
    }
  },
}

export default defineConfig({
  base: './',
  plugins: [portfolio],
  build: { rollupOptions: { input: ['index.html', 'projets.html'] } },
})
