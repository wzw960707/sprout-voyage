import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const driver = await import(
  process.env.PLAYWRIGHT_DRIVER ? pathToFileURL(process.env.PLAYWRIGHT_DRIVER).href : 'playwright-core'
)
mkdirSync('.tmp/browser-audit', { recursive: true })
const server = await preview({ preview: { port: 4199, host: '127.0.0.1', strictPort: true, open: false } })
try {
  for (const type of (process.env.BROWSERS || 'chromium').split(',')) {
    const browser = await driver[type].launch(
      type === 'chromium'
        ? {
            executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
            args: ['--no-sandbox', '--disable-gpu'],
          }
        : {},
    )
    const page = await browser.newPage({ hasTouch: true })
    const url = server.resolvedUrls.local[0]
    const issues = []
    page.on('pageerror', (e) => issues.push(['error', String(e)]))
    page.on('response', (r) => {
      if (r.status() >= 400) issues.push(['asset', r.url()])
    })
    const results = []
    const sizes = [
      [280, 650],
      [320, 568],
      [360, 640],
      [360, 720],
      [375, 667],
      [390, 844],
      [430, 932],
      [412, 915],
      [480, 800],
      [568, 320],
      [600, 800],
      [640, 360],
      [667, 375],
      [720, 700],
      [768, 1024],
      [800, 600],
      [820, 1180],
      [844, 390],
      [896, 414],
      [915, 412],
      [960, 540],
      [1024, 600],
      [1024, 768],
      [1024, 1366],
      [1200, 800],
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1536, 864],
      [1920, 1080],
      [2560, 1440],
      [1024, 1024],
      [820, 640],
      [800, 450],
      [1280, 1024],
      [768, 432],
    ]
    const selector = (s) => '[data-act="' + s + '"]'
    try {
      await page.goto(url, { waitUntil: 'networkidle' })
      await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' })
      for (const test of ['base', 'busy']) {
        if (test === 'busy')
          await page.evaluate(() => {
            const g = document.querySelector('#goals')
            g.append(g.children[0].cloneNode(true))
            document.querySelector('#level').textContent = '风之试炼'
            document.querySelector('.money b').textContent = '12345'
            document.querySelector('#score').textContent = '98765'
            document.querySelector('#info').textContent = '选择一只萌宠，敲掉它并触发所在格效果 · 再点取消'
          })
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height })
          const [errs, dims] = await page.evaluate(() => {
            const rect = (s) => document.querySelector(s).getBoundingClientRect()
            let errs = [],
              dims = {},
              shown = []
            if (Math.abs(rect('#board').width - rect('#board').height) > 1) errs.push('board distorted')
            const selectors = [
              '.logo',
              '#header',
              '.mascot',
              '.moves',
              '#goals',
              '.ribbon strong',
              '.score',
              '#playfield',
              '#info',
              '#tools',
              '#menu',
            ]
            for (const s of selectors) {
              const el = document.querySelector(s),
                r = rect(s)
              if (!r.width || !r.height) continue
              dims[s] = [r.x, r.y, r.width, r.height].map(Math.round)
              if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5)
                errs.push(s + ' OOB ' + dims[s])
              for (const [q, b] of shown) {
                const x = Math.min(b.right, r.right) - Math.max(b.left, r.left),
                  y = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top)
                if (x > 2 && y > 2 && !(s.startsWith('.ribbon') && q === '.mascot'))
                  errs.push(s + '/' + q + ' ' + [x, y].map(Math.round))
              }
              shown.push([s, r])
              if (s === '#info' && el.scrollWidth > el.clientWidth + 1)
                errs.push(s + ' over ' + (el.scrollWidth - el.clientWidth))
            }
            for (const b of document.querySelectorAll('#game button')) {
              const r = b.getBoundingClientRect()
              if (r.width && !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))
                errs.push('miss ' + b.dataset.act)
            }
            return [errs, dims]
          })
          results.push({ test, width, height, errs, dims })
          if (errs.length) issues.push([test, width, height, ...errs])
        }
      }
      for (const s of ['map', 'quests', 'friends', 'shop', 'settings', 'help', 'wind', 'tool-shuffle']) {
        await page.locator(selector(s)).first().click({ timeout: 12000 })
        await page.locator('dialog[open] .dismiss').waitFor()
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height })
          const errs = await page.evaluate(() => {
            let errs = []
            for (const el of document.querySelectorAll(
              'dialog, .modal-box, .body, .cta, .feature, .chapter, .store article, .quest-list article,.looks>div,.spot,.tabs',
            )) {
              if (el.scrollWidth > el.clientWidth + 2)
                errs.push(el.className + ' over ' + (el.scrollWidth - el.clientWidth))
            }
            const b = document.querySelector('.dismiss'),
              r = b.getBoundingClientRect()
            if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))
              errs.push('miss dismiss')
            const title = document.querySelector('#dialog-title').getBoundingClientRect()
            if (title.right > r.x + 1) errs.push('close/title')
            return errs
          })
          if (errs.length) issues.push([s, width, height, ...errs])
        }
        if (s !== 'settings') {
          await page.keyboard.press('Escape')
          await page.locator('dialog').waitFor({ state: 'hidden' })
        }
      }
      writeFileSync('.tmp/browser-audit/layout-' + type + '.json', JSON.stringify({ results, issues }))
      console.log(
        type,
        browser.version(),
        sizes.length,
        'viewports',
        issues.length,
        'issues',
        issues.slice(0, 60),
      )
      if (issues.length) process.exitCode = 1
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
