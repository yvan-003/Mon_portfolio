import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const routes = {
  fr: { home: './', catalogue: './projets.html', pdf: 'Paul_Yvan_Seka_CV_2026.pdf' },
  en: { home: './en.html', catalogue: './projects.html', pdf: 'Paul_Yvan_Seka_Resume_EN.pdf' },
}
const absolute = path => new URL(path, 'https://paulyvanseka.com/').href
const source = path => readFileSync(resolve('src', path), 'utf8')

// Render each language as static HTML so that links work without JavaScript.
function renderPage(page, lang) {
  const other = lang === 'fr' ? 'en' : 'fr'
  const route = routes[lang]
  const copy = JSON.parse(source('locales/' + lang + '.json'))
  const values = {
    ...copy,
    locale: lang + '-CA',
    ogLocale: lang + '_CA',
    homePath: route.home,
    cataloguePath: route.catalogue,
    pdf: route.pdf,
    subject: encodeURIComponent(copy.mailSubject),
    canonical: absolute(route[page]),
    frUrl: absolute(routes.fr[page]),
    enUrl: absolute(routes.en[page]),
    alternate: routes[other][page],
    otherLocale: other + '-CA',
    otherLanguage: other.toUpperCase(),
  }
  return source(page + '.html')
    .replace(/<!-- include ([\w/-]+) -->/g, (_, section) => source(section + '.html'))
    .replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const text = values[key]
      if (typeof text !== 'string') throw new Error('Missing translation: ' + lang + '.' + key)
      return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
    })
}

const portfolio = {
  name: 'portfolio-sections',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      return html.replace(/<!-- page (home|catalogue) (fr|en) -->/, (_, page, lang) =>
        renderPage(page, lang))
    },
  },
  handleHotUpdate({ file, server }) {
    if (file.startsWith(resolve('src') + '/') && (file.endsWith('.html') || file.includes('/locales/'))) {
      server.ws.send({ type: 'full-reload' })
      return []
    }
  },
}

export default defineConfig({
  base: './',
  plugins: [portfolio],
  build: { rollupOptions: { input: ['index.html', 'projets.html', 'en.html', 'projects.html'] } },
})
