import test from 'node:test'
import assert from 'node:assert/strict'
import { start, play } from '../src/core/game'
import { levels, events, eventIndex } from '../src/core/levels'
import { canSwap, groups, moves, rows, cols } from '../src/core/matches'
import { MAIL, capacity, type Action, type Run } from '../src/core/types'
import { applyResult, buy, claim, makeSave, questsFor, refresh, totalStars, type Save } from '../src/game/progress'
import { dateKey } from '../src/game/calendar'
import { enterDaily, enterStory, retry, returnToStory } from '../src/game/session'
import { decode, exportSave, importSave, Journal, key } from '../src/game/storage'
import { rankHintMoves } from '../src/ui/board'
import { chooseVisible } from '../scripts/visible-balance'

const day = new Date(2026, 11, 27, 12)
const fresh = () => makeSave(start(levels[0], 312), day)
const stored = (p: Save) => decode(JSON.stringify(p), levels.length)
function advance(p: Save, action: Action) {
  const before = p.run,
    result = play(before, action, p.rank, false)!
  assert.ok(result)
  assert.ok(applyResult(p, before, result))
  return result
}
function first(r: Run): Action {
  const [a, b] = moves(r.board, true)[0]
  return { type: 'swap', a, b }
}

test('shuffle consumes exactly its own stock once, keeping mail, ground, goals, moves and score', () => {
  const p = makeSave(start(levels[19], 829)),
    r = p.run
  const result = play(r, { type: 'shuffle' })!
  assert.equal(result.tool, 'shuffle')
  assert.equal(applyResult(p, r, result, 'wand'), false)
  assert.equal(applyResult(p, r, result), true)
  assert.equal(applyResult(p, r, result), false)
  assert.deepEqual(p.bag, { shuffle: 2, hammer: 3, wand: 2 })
  assert.deepEqual(p.run.left, r.left)
  assert.deepEqual(p.run.ground, r.ground)
  assert.equal(p.run.score, r.score)
  assert.equal(p.run.moves, r.moves)
  assert.notDeepEqual(p.run.board, r.board)
  for (const i of r.level.letters) assert.deepEqual(p.run.board[i], r.board[i])
  assert.equal(groups(p.run.board).length, 0)
  assert.ok(moves(p.run.board, true).length > 0)
  p.bag.shuffle = 0
  assert.equal(applyResult(p, p.run, play(p.run, { type: 'shuffle' })!), false)
  assert.equal(p.bag.shuffle, 0)
})

test('hint ranking puts visible objective progress before powers and score', () => {
  let found: { run: Run; target: number } | undefined
  for (let seed = 1; seed < 500 && !found; seed++) {
    const run = start(levels[4], seed)
    const ranked = rankHintMoves(run)
    const target = Math.max(...ranked.map(choice => {
      const result = play(run, { type: 'swap', a: choice.pair[0], b: choice.pair[1] })!
      return result.sent ? choice.target : 0
    }))
    if (target > 0) found = { run, target }
  }
  assert.ok(found)
  const ranked = rankHintMoves(found!.run)
  assert.equal(ranked[0].target, found!.target)
  assert.ok(ranked[0].target > ranked.at(-1)!.target)
})

test('exported saves round-trip through validation and reject tampering', () => {
  const p = makeSave(start(levels[0], 77))
  p.badges.push('leaf')
  const raw = exportSave(p)
  const restored = importSave(raw, levels.length)
  assert.ok(restored)
  assert.deepEqual(restored!.run, p.run)
  assert.deepEqual(restored!.badges, ['leaf'])
  assert.equal(importSave(raw.replace('sprout-voyage-save', 'other'), levels.length), null)
  const tampered = JSON.parse(raw)
  tampered.save.coins = -1
  assert.equal(importSave(JSON.stringify(tampered), levels.length), null)
})

test('rotating quests keep base tasks and add a progress-sensitive objective', () => {
  const p = fresh()
  const day = questsFor(p, 'day')
  assert.ok(day.some(q => q.id === 'wind'))
  assert.ok(day.length > 3)
  p.medals[1] = { stars: 1, score: 100 }
  p.calendar.day.id = '2026-12-28'
  const next = questsFor(p, 'day')
  assert.ok(next.some(q => q.id.startsWith('target-')))
})

test('badges create a capped, idempotent long-term coin sink', () => {
  const p = fresh()
  assert.equal(buy(p, 'leaf'), true)
  const coins = p.coins
  assert.equal(buy(p, 'leaf'), false)
  assert.equal(p.coins, coins)
  assert.equal(buy(p, 'constellation'), false)
})
test('a colorless prism cannot complete hidden lines, enter pet counts or be targeted by a wand', () => {
  const r = start(levels[0], 46)
  for (let i = 0; i < 3; i++) r.board[i]!.color = 3
  r.board[1]!.power = 'prism'
  assert.ok(!groups(r.board).some((g) => g.cells.has(1)))
  assert.equal(play(r, { type: 'wand', at: 1 }), null)
  const result = play(r, { type: 'swap', a: 1, b: 2 })!
  const hits = result.frames.flatMap((w) => w.hit)
  assert.ok(result.frames[1].hit.includes(1) && result.frames[1].hit.includes(2))
  const prisms = result.frames.reduce(
    (n, w, k, frames) => n + w.hit.filter((i) => frames[k - 1].board[i]?.power === 'prism').length,
    0,
  )
  assert.equal(
    result.collected.reduce((a, b) => a + b),
    hits.length - prisms,
  )
})
test('two line powers clear one cross at the destination, not extra rows or columns', () => {
  const r = start(levels[0], 46)
  r.board[27]!.power = 'col'
  r.board[28]!.power = 'col'
  const w = play(r, { type: 'swap', a: 27, b: 28 })!.frames[1]
  assert.deepEqual(new Set(w.hit), new Set([...rows[3], ...cols[4]]))
})
test('chosen wind is spent only for legal swaps and applies to every wave', () => {
  const r = start(levels[1], 122)
  r.energy = capacity
  const [a, b] = moves(r.board)[0]
  const result = play(r, { type: 'swap', a, b, wind: 'left' })!
  assert.equal(r.energy, capacity)
  assert.ok(result.frames.every((f) => f.wind === 'left'))
  assert.equal(result.run.moves, r.moves - 1)
  assert.equal(play(r, { type: 'swap', a, b: a, wind: 'up' }), null)
  assert.equal(r.energy, capacity)
})
test('daily replay is seeded by day, not the consumed random state, and preserves the adventure', () => {
  const p = fresh()
  advance(p, first(p.run))
  const old = structuredClone(p.run)
  enterDaily(p, dateKey(day))
  const initial = structuredClone(p.run)
  advance(p, first(p.run))
  assert.equal(enterStory(p, 1), false)
  retry(p, dateKey(day))
  assert.deepEqual(p.run, initial)
  const recovered = stored(p)!
  returnToStory(recovered)
  assert.deepEqual(recovered.run, old)
  assert.equal(recovered.adventure, null)
})
test('story clear, replay, daily first win and day rollover credit the correct purse once', () => {
  const p = fresh()
  const win = () => {
    for (let i = 0; i < 4; i++) {
      const rng = { seed: 1456 + i }
      while (p.run.status === 'playing') advance(p, chooseVisible(p.run, rng, 1))
      if (p.run.status === 'won') return
      retry(p, dateKey(day))
    }
    assert.fail('win route not found')
  }
  win()
  const prize = p.prize,
    coins = p.coins
  assert.equal(coins, 300 + 35 + 5 * totalStars(p))
  assert.equal(play(p.run, { type: 'shuffle' }), null)
  enterDaily(p, dateKey(day))
  win()
  assert.equal(p.coins, coins + 60)
  retry(p, dateKey(day))
  win()
  assert.equal(p.coins, coins + 60)
  assert.equal(p.calendar.month.stats.daily, 1)
  assert.equal(claim(p, 'day', 'wind'), true)
  assert.equal(claim(p, 'day', 'wind'), false)
  assert.equal(p.coins, coins + 125)
  returnToStory(p)
  assert.equal(p.run.status, 'won')
  assert.equal(p.prize, prize)
  retry(p)
  win()
  assert.equal(p.calendar.all.stats.stars, totalStars(p))
  assert.equal(p.coins, coins + 125 + 8 + Math.max(0, totalStars(p) * 5 + 35 - prize))
  enterDaily(p, dateKey(day))
  const old = p.run,
    oldResult = play(old, first(old))!
  assert.ok(refresh(p, new Date(2026, 11, 28)))
  assert.equal(applyResult(p, old, oldResult), false)
  assert.equal(p.calendar.day.stats.wins, 0)
  assert.equal(p.calendar.week.stats.wins, 0)
  assert.equal(p.calendar.month.stats.daily, 1)
  assert.equal(claim(p, 'day', 'wind'), false)
  assert.equal(refresh(p, new Date(2026, 11, 28)), false)
  refresh(p, new Date(2027, 0, 1))
  assert.equal(p.calendar.month.stats.daily, 0)
  assert.equal(p.calendar.all.stats.daily, 1)
  assert.equal(events[eventIndex('2026-12')], '冬雪来信')
  assert.equal(events[eventIndex('2027-03')], '花开时节')
})
test('final move wins before loss, ended runs cannot spend resources, retry resets the run', () => {
  const p = fresh()
  p.run.moves = 1
  p.run.turns = 19
  const old = p.run
  const result = advance(p, first(old))
  assert.equal(p.run.status, 'lost')
  assert.equal(p.prize, 0)
  assert.ok(stored(p))
  assert.equal(applyResult(p, old, result), false)
  assert.equal(play(p.run, { type: 'hammer', at: 1 }), null)
  retry(p)
  p.run.moves = 1
  p.run.turns = 19
  const legal = moves(p.run.board).find(([a, b]) => play(p.run, { type: 'swap', a, b })!.collected[1])
  assert.ok(legal)
  p.run.left = [1, 0]
  advance(p, { type: 'swap', a: legal[0], b: legal[1] })
  assert.equal(p.run.status, 'won')
  assert.equal(p.run.stars, 1)
  assert.equal(p.prize, 40)
  assert.ok(stored(p))
})
test('upgrade cap, free skin re-equip, affordability and inventory limit', () => {
  const p = fresh()
  assert.ok(buy(p, 'rank'))
  assert.equal(p.coins, 120)
  assert.equal(buy(p, 'rank'), false)
  p.coins = 900
  assert.ok(buy(p, 'rank'))
  assert.ok(buy(p, 'rank'))
  assert.equal(p.rank, 4)
  assert.equal(p.coins, 0)
  p.coins = 5000
  assert.equal(buy(p, 'rank'), false)
  assert.ok(buy(p, 'dusk'))
  assert.ok(buy(p, 'meadow'))
  assert.ok(buy(p, 'dusk'))
  assert.equal(p.coins, 4760)
  p.bag.hammer = 99
  assert.equal(buy(p, 'hammer'), false)
  assert.equal(p.coins, 4760)
})
test('bad snapshots are rejected and saved text is never used as authored markup', () => {
  const p = fresh()
  for (const mutate of [
    (s: Save) => (s.run.board[1]!.id = s.run.board[0]!.id),
    (s: Save) => (s.run.energy = capacity + 1),
    (s: Save) => (s.run.ground[0] = '#'),
    (s: Save) => (s.run.status = 'won'),
    (s: Save) => (s.bag.shuffle = -1),
    (s: Save) => (s.calendar.week.stats.wins = NaN),
    (s: Save) => s.monthBadges.push('bad-date'),
    (s: Save) => (s.medals[12] = { score: 5, stars: 1 }),
  ]) {
    const invalid = structuredClone(p)
    mutate(invalid)
    assert.equal(stored(invalid), null)
  }
  const saved = structuredClone(p)
  saved.run.level.tip = 'unrecognized tip'
  assert.equal(stored(saved)!.run.level.tip, levels[0].tip)
})
test('v1 challenges keep old values on reload and receive new rules on replay', () => {
  for (const id of [18, 20, 29, 35, 36]) {
    const old = structuredClone(levels[id - 1])
    if (id === 18) {
      old.storm = 3
      old.wind = ['down']
    }
    if (id === 20) {
      old.steps = 25
      old.wind = ['right', 'right', 'up', 'up']
    }
    if (id === 29) old.wind = ['down', 'left']
    if (id === 35) old.colors = 5
    if (id === 36) {
      old.storm = 4
      old.goals[0].count = 44
    }
    const p = stored(makeSave(start(old, 320)))!
    for (const k of ['wind', 'colors', 'storm', 'goals'] as const) assert.deepEqual(p.run.level[k], old[k])
    retry(p)
    assert.deepEqual(p.run.level, levels[id - 1])
  }
})
test('a newer backup wins even with a stale primary, writes respect conflicts and storage failure', () => {
  const map = new Map<string, string>()
  let full = false
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (full) throw new Error('full')
        map.set(k, v)
      },
    },
    configurable: true,
  })
  const j = new Journal(levels.length),
    p = fresh()
  assert.ok(j.commit(p))
  const raw = map.get(key)!,
    stale = j.read()!
  p.coins += 80
  assert.ok(j.commit(p))
  map.set(key, raw)
  assert.equal(j.read()!.coins, 380)
  assert.equal(j.commit(stale), false)
  assert.equal(j.conflict, true)
  const recovered = new Journal(levels.length)
  full = true
  assert.equal(recovered.commit(p), false)
  assert.equal(p.revision, 2)
  map.set(key, 'bad')
  map.set(key + '.copy', 'bad')
  assert.equal(recovered.read(), null)
  full = false
  assert.equal(recovered.commit(fresh()), false)
  assert.equal(map.get(key), 'bad')
})
test('all chapters retain a valid, reloadable and solvable state through normal actions', () => {
  for (const l of levels) {
    for (let k = 0; k < 4; k++) {
      const rng = { seed: 1601 * k + l.id * 27 }
      const p = makeSave(start(l, rng.seed))
      // The real map opens a chapter only after all earlier levels have medals.
      for (let id = 1; id < l.id; id++) p.medals[id] = { stars: 1, score: 100 }
      p.calendar.all.stats.stars = l.id - 1
      while (p.run.status === 'playing') {
        const action = chooseVisible(p.run, rng, 0.75)
        if (action.type === 'swap') assert.ok(canSwap(p.run.board, action.a, action.b))
        advance(p, action)
        const r = p.run
        assert.equal(r.moves + r.turns, l.steps)
        assert.ok(stored(p), 'invalid snapshot on level ' + l.id + ' turn ' + r.turns)
        assert.equal(
          r.board.filter((t) => t?.color === MAIL).length,
          r.left[l.goals.findIndex((g) => g.key === 'mail')] || 0,
        )
        if (r.status === 'playing') {
          assert.equal(groups(r.board).length, 0)
          assert.ok(moves(r.board, true).length)
        }
      }
    }
  }
})
