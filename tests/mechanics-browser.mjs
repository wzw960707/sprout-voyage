import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const port = 4181
const server = spawn('./node_modules/.bin/vite', ['--host', '127.0.0.1', '--port', String(port)], {
  stdio: ['ignore', 'pipe', 'pipe'],
})
let logs = ''
server.stdout.on('data', (chunk) => (logs += chunk))
server.stderr.on('data', (chunk) => (logs += chunk))
for (let i = 0; i < 80 && !logs.includes('Local'); i++) await new Promise((resolve) => setTimeout(resolve, 100))

const browser = await chromium.launch({
  headless: true,
  executablePath: '/opt/google/chrome/chrome',
  args: ['--no-sandbox', '--disable-gpu'],
})
const pageErrors = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (error) => pageErrors.push(String(error)))
  page.on('response', (response) => {
    if (response.status() >= 400) pageErrors.push(response.status() + ' ' + response.url())
  })
  await page.addInitScript(() => {
    const Native = window.AudioContext
    if (!Native) return
    class TrackedAudioContext extends Native {
      constructor(...args) {
        super(...args)
        window.__audioStats = { created: true, compressor: 0, lowpass: 0, resumed: 0, suspended: 0, closed: 0 }
        const compressor = this.createDynamicsCompressor.bind(this)
        this.createDynamicsCompressor = (...values) => {
          window.__audioStats.compressor++
          return compressor(...values)
        }
        const filter = this.createBiquadFilter.bind(this)
        this.createBiquadFilter = (...values) => {
          const node = filter(...values)
          if (node.type === 'lowpass') window.__audioStats.lowpass++
          return node
        }
      }
      resume(...args) {
        window.__audioStats.resumed++
        return super.resume(...args)
      }
      suspend(...args) {
        window.__audioStats.suspended++
        return super.suspend(...args)
      }
      close(...args) {
        window.__audioStats.closed++
        return super.close(...args)
      }
    }
    window.AudioContext = TrackedAudioContext
  })
  await page.goto('http://127.0.0.1:' + port, { waitUntil: 'networkidle' })

  // Unlock the two authored mechanism chapters through the real save format.
  await page.evaluate(() => {
    const key = 'sprout.journey.v1'
    const save = JSON.parse(localStorage.getItem(key))
    for (let id = 1; id <= 10; id++) save.medals[id] = { stars: 1, score: 100 }
    save.revision++
    localStorage.setItem(key, JSON.stringify(save))
    localStorage.setItem(key + '.copy', JSON.stringify(save))
  })
  await page.reload({ waitUntil: 'networkidle' })
  const act = async (name) => page.locator('[data-act="' + name + '"]:visible').first().click()

  // The settings button is a real first interaction, so it also unlocks audio.
  await act('settings')
  await act('toggle-music')
  await act('toggle-music')
  await act('toggle-sound')
  await act('toggle-sound')
  await act('close')
  await act('map')
  await act('next')
  await act('go-7')
  await act('begin')
  assert.equal(await page.locator('.soil.w').count(), 2)
  assert.equal(await page.locator('.soil.w img').count(), 2)

  await act('map')
  await act('go-11')
  await act('begin')
  assert.equal(await page.locator('.soil.p').count(), 1)
  assert.equal(await page.locator('.soil.q').count(), 1)
  assert.equal(await page.locator('.soil.p img').count(), 1)
  assert.equal(await page.locator('.soil.q img').count(), 1)

  const audio = await page.evaluate(() => window.__audioStats)
  assert.ok(audio?.created)
  assert.ok(audio.compressor >= 1)
  assert.ok(audio.lowpass >= 1)
  assert.deepEqual(pageErrors, [])
  console.log('MECHANICS E2E PASS chime=2 burrow=1+1 audio=compressed/mutable errors=[]')
} finally {
  await browser.close()
  server.kill('SIGKILL')
}
