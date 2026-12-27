import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { moves, canSwap } from '../src/core/matches.ts'
import { play } from '../src/core/game.ts'
import { choose } from '../scripts/balance.ts'
import { key } from '../src/game/storage.ts'

// Optional path to a locally installed driver that matches the available engines.
const driver = await import(
  process.env.PLAYWRIGHT_DRIVER ? pathToFileURL(process.env.PLAYWRIGHT_DRIVER).href : 'playwright-core'
)
const engines = (process.env.BROWSERS || 'chromium').split(',')
const root = '.tmp/browser-audit'
await mkdir(root, { recursive: true })
const server = await preview({
  preview: { port: Number(process.env.AUDIT_PORT || 4196), host: '127.0.0.1', strictPort: true, open: false },
})
const url = server.resolvedUrls.local[0]
const at = (box, i) => [box.x + (((i % 8) + 0.5) * box.width) / 8, box.y + (((i >> 3) + 0.5) * box.height) / 8]
const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
const idle = (p) => p.waitForFunction(() => !document.querySelector('#game').hasAttribute('aria-busy'))
const action = (p, id) =>
  p
    .locator('[data-act="' + id + '"]:visible')
    .first()
    .click()
const heading = (p) => p.locator('dialog[open] h2').innerText()
const put = async (p, s) => {
  await p.evaluate(
    ([k, s]) => {
      s.revision++
      localStorage.setItem(k, JSON.stringify(s))
      localStorage.setItem(k + '.copy', JSON.stringify(s))
    },
    [key, s],
  )
  await p.reload({ waitUntil: 'load' })
}
const snap = (p, name) => p.screenshot({ path: join(root, name + '.png'), animations: 'disabled' })
async function testEngine(name) {
  const browser = await driver[name].launch(
    name === 'chromium'
      ? {
          executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
          args: ['--disable-gpu', '--no-sandbox'],
        }
      : {},
  )
  const failures = []
  const monitor = (p) => {
    p.setDefaultTimeout(12000)
    p.on('pageerror', (e) => failures.push(String(e)))
    p.on('response', (r) => {
      if (r.status() >= 400) failures.push(r.status() + ' ' + r.url())
    })
  }
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
    const p = await ctx.newPage()
    monitor(p)
    const act = (id) => action(p, id)
    console.log(name, browser.version(), 'start')
    await p.goto(url, { waitUntil: 'networkidle' })
    const b = await p.locator('#board').boundingBox()
    assert.ok(Math.abs(b.width - b.height) < 1)
    const tap = (i) => p.touchscreen.tap(...at(b, i))
    const orig = await save(p)
    const [a, c] = moves(orig.run.board)[0]
    const invalid = orig.run.board.findIndex((_, i) => i % 8 < 7 && !canSwap(orig.run.board, i, i + 1))
    await tap(invalid)
    await tap(invalid + 1)
    await idle(p)
    assert.deepEqual((await save(p)).run, orig.run)
    await tap(a)
    await tap(c)
    await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).run.moves === 19, key)
    await p.reload({ waitUntil: 'load' })
    assert.equal((await save(p)).run.moves, 19)
    assert.equal(await p.locator('.tile.pick').count(), 0)
    await act('audio')
    const muted = await save(p)
    assert.ok(!muted.settings.sound && !muted.settings.music)
    await act('settings')
    await act('toggle-reduce')
    await act('toggle-help')
    await act('close')
    assert.equal(await p.locator('html.reduce').count(), 1)
    await act('tool-shuffle')
    await act('close')
    const prev = await save(p)
    assert.equal(prev.bag.shuffle, 3)
    await act('tool-shuffle')
    await act('remix')
    await idle(p)
    const shuffled = await save(p)
    assert.deepEqual(shuffled.run, play(prev.run, { type: 'shuffle' }).run)
    assert.deepEqual(shuffled.bag, { hammer: 3, shuffle: 2, wand: 2 })
    shuffled.run.energy = 30
    await put(p, shuffled)
    await act('wind')
    await act('dir-left')
    const [i, j] = moves(shuffled.run.board)[0]
    await tap(i)
    await tap(j)
    await idle(p)
    const windy = await save(p)
    assert.deepEqual(windy.run, play(shuffled.run, { type: 'swap', a: i, b: j, wind: 'left' }).run)
    assert.equal(await p.locator('.tile.pick').count(), 0)
    await act('shop')
    await act('buy-hammer')
    assert.equal((await save(p)).coins, windy.coins - 60)
    await p.locator('.dismiss').tap()
    await act('tool-hammer')
    await tap(1)
    await idle(p)
    assert.equal((await save(p)).bag.hammer, 3)
    assert.equal((await save(p)).run.moves, windy.run.moves)
    await act('friends')
    await act('buy-rank')
    await act('close')
    assert.equal((await save(p)).rank, 2)
    const story = await save(p)
    await act('quests')
    await act('daily')
    const daily = await save(p)
    assert.deepEqual(daily.adventure, story.run)
    await act('settings')
    await act('restart')
    await act('retry')
    assert.deepEqual((await save(p)).run, daily.run)
    await act('map')
    assert.equal(await p.locator('.spot:enabled').count(), 0)
    await act('return')
    assert.equal(await heading(p), '返回冒险')
    await act('back')
    assert.deepEqual((await save(p)).run, story.run)
    // A controlled one-step loss exercises the real input and recovery code.
    const loss = structuredClone(orig)
    loss.run.moves = 1
    loss.run.turns = 19
    loss.settings.reduce = true
    await put(p, loss)
    await tap(a)
    await tap(c)
    assert.equal(await heading(p), '步数用完了')
    await p.keyboard.press('Escape')
    await p.reload()
    assert.equal(await heading(p), '步数用完了')
    await act('retry')
    assert.equal((await save(p)).run.moves, 20)
    // Mouse drag and keyboard selection must agree with the rules.
    const mouse = await save(p)
    const [m, n] = moves(mouse.run.board)[0]
    await p.mouse.move(...at(b, m))
    await p.mouse.down()
    await p.mouse.move(...at(b, n), { steps: 4 })
    await p.mouse.up()
    await idle(p)
    const keyboard = await save(p)
    assert.equal(keyboard.run.moves, 19)
    const [x, y] = moves(keyboard.run.board)[0]
    await p.locator('#board').focus()
    if (x === 0) await p.keyboard.press('ArrowLeft')
    for (let t = 0; t < x >> 3; t++) await p.keyboard.press('ArrowDown')
    for (let t = 0; t < x % 8; t++) await p.keyboard.press('ArrowRight')
    await p.keyboard.press('Space')
    await p.keyboard.press(y - x === 1 ? 'ArrowRight' : 'ArrowDown')
    await p.keyboard.press('Enter')
    await idle(p)
    assert.deepEqual((await save(p)).run, play(keyboard.run, { type: 'swap', a: x, b: y }).run)
    await snap(p, name + '-phone')
    await p.setViewportSize({ width: 568, height: 320 })
    const landscape = await p.locator('#board').boundingBox()
    assert.ok(Math.abs(landscape.width - landscape.height) < 1)
    await act('settings')
    await act('help')
    await p.locator('.dismiss').tap()
    await snap(p, name + '-short')
    await p.setViewportSize({ width: 1440, height: 900 })
    await act('map')
    await act('next')
    assert.match(await p.locator('.chapter').innerText(), /第 2 章/)
    await act('prev')
    await act('close')
    assert.deepEqual(failures, [])
    console.log(name, 'PASS touch, reload, audio, tools, compass, shop, daily, loss, keyboard, drag, map')
    if (name !== 'chromium') return
    // Reload with a broken primary copy, then two open tabs and a local midnight.
    const normal = await save(p)
    await p.evaluate((k) => localStorage.setItem(k, 'invalid'), key)
    await p.reload()
    assert.deepEqual((await save(p)).run, normal.run)
    assert.match(await p.locator('#banner').innerText(), /安全副本/)
    const other = await ctx.newPage()
    monitor(other)
    await other.goto(url)
    await action(other, 'shop')
    await action(other, 'buy-shuffle')
    assert.equal(await heading(p), '进度已更新')
    await act('reload')
    await p.waitForLoadState('load')
    assert.equal((await save(p)).coins, normal.coins - 40)
    await other.close()
    await act('quests')
    await act('daily')
    const oldDaily = await save(p)
    await p.clock.setFixedTime(new Date(Date.now() + 86400000))
    await act('settings')
    assert.equal(await heading(p), '新一天的试炼')
    await act('daily')
    assert.notEqual((await save(p)).run.day, oldDaily.run.day)
    assert.deepEqual((await save(p)).adventure, oldDaily.adventure)
    await ctx.close()
    console.log(name, 'PASS backup, tab conflict, daily rollover')
    const q = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    monitor(q)
    await q.goto(url)
    await action(q, 'settings')
    await action(q, 'toggle-reduce')
    await action(q, 'toggle-help')
    await action(q, 'toggle-music')
    await action(q, 'toggle-sound')
    await action(q, 'close')
    const box = await q.locator('#board').boundingBox(),
      journey = []
    const click = (i) => q.mouse.click(...at(box, i))
    const cdp = await q.context().newCDPSession(q)
    await cdp.send('Performance.enable')
    const stats = async () => {
      await cdp.send('HeapProfiler.collectGarbage')
      const metrics = (await cdp.send('Performance.getMetrics')).metrics
      return Object.fromEntries(
        metrics
          .filter((m) => ['JSHeapUsedSize', 'Nodes', 'JSEventListeners', 'Documents'].includes(m.name))
          .map((m) => [m.name, m.value]),
      )
    }
    const history = []
    const rng = { seed: 2876 }
    let turns = 0
    for (let id = 1; id <= 36; id++) {
      let attempt = 1,
        round = await save(q)
      assert.equal(round.run.level.id, id)
      if ([1, 18, 20, 29, 35, 36].includes(id)) await snap(q, 'story-' + id)
      while (round.run.status !== 'won') {
        if (round.run.status === 'lost') {
          assert.ok(++attempt <= 30, 'no winning route on level ' + id)
          await action(q, 'retry')
          round = await save(q)
        }
        const r = round.run,
          swap = choose(r, rng, 1)
        if (swap.wind) {
          await action(q, 'wind')
          await action(q, 'dir-' + swap.wind)
        }
        const expected = play(r, swap, 1, false).run
        await click(swap.a)
        await click(swap.b)
        await idle(q)
        round = await save(q)
        assert.deepEqual(round.run, expected, 'mismatch level ' + id + ' turn ' + (r.turns + 1))
        assert.equal(await q.locator('.tile').count(), round.run.board.filter(Boolean).length)
        if (++turns % 60 === 0) history.push({ turns, ...(await stats()) })
      }
      journey.push({
        id,
        attempt,
        stars: round.run.stars,
        turns: round.run.turns,
        prize: round.prize,
        coins: round.coins,
      })
      assert.equal(Object.keys(round.medals).length, id)
      assert.equal(await heading(q), id === 36 ? '春天回来了' : '顺利过关')
      if (id === 1 || id === 36) {
        await q.keyboard.press('Escape')
        await q.reload()
        assert.equal(await heading(q), id === 36 ? '春天回来了' : '顺利过关')
        assert.equal((await save(q)).coins, round.coins)
        await snap(q, 'won-' + id)
      }
      if (id < 36) await action(q, 'continue')
      if (id % 6 === 0) console.log('journey', id, 'levels', turns, 'moves')
    }
    assert.deepEqual(failures, [])
    await writeFile(join(root, 'journey.json'), JSON.stringify({ journey, turns, history, failures }, null, 2))
    console.log('PASS adventure', journey.length, 'levels', turns, 'moves', history)
  } finally {
    await browser.close()
  }
}
try {
  for (const name of engines) await testEngine(name)
} finally {
  await server.close()
}
