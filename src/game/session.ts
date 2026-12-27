import { start } from '../core/game'
import { dailyLevel, levels } from '../core/levels'
import { dailySeed, dateKey } from './calendar'
import { unlocked, type Save } from './progress'

export function enterStory(p: Save, id: number) {
  if (p.run.mode !== 'story' || !levels[id - 1] || id > unlocked(p)) return false
  p.run = start(levels[id - 1], 0x5eed1234 + id * 7919)
  p.prize = 0
  return true
}

export function enterDaily(p: Save, day = dateKey()) {
  if (p.run.mode === 'story') {
    p.adventure = p.run
    p.adventurePrize = p.prize
  }
  const seed = dailySeed(day)
  p.run = start(dailyLevel(seed, day.slice(0, 7)), seed, day)
  p.prize = 0
}

export function returnToStory(p: Save) {
  if (p.run.mode !== 'daily') return
  p.run = p.adventure ?? start(levels[Math.min(unlocked(p), levels.length) - 1], 0x5eed1234)
  p.prize = p.adventurePrize ?? 0
  p.adventure = null
  delete p.adventurePrize
}

export function retry(p: Save, day = dateKey()) {
  // The live PRNG advances on every refill. Daily retries always use the calendar seed.
  if (p.run.mode === 'daily') enterDaily(p, day)
  else {
    p.run = start(levels[p.run.level.id - 1], p.run.seed)
    p.prize = 0
  }
}
