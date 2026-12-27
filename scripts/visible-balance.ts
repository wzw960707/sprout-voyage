import { levels } from '../src/core/levels'
import { start, play } from '../src/core/game'
import { moves, groups } from '../src/core/matches'
import {
  random,
  MAIL,
  capacity,
  weakness,
  remaining,
  note,
  natural,
  adjacent,
  type Run,
  type Action,
  type Direction,
} from '../src/core/types'
// Use only visible information. No look-ahead into incoming colors.
export function chooseVisible(r: Run, rng: { seed: number }, accuracy: number): Action {
  const list = moves(r.board)
  if (random(rng) > accuracy) {
    const [a, b] = list[Math.floor(random(rng) * list.length)]
    return { type: 'swap', a, b }
  }
  let best = -Infinity,
    chosen: Action = { type: 'swap', a: -1, b: -1 }
  for (const [a, b] of list) {
    const x = r.board[a]!,
      y = r.board[b]!
    const sw = r.board.slice()
    sw[a] = y
    sw[b] = x
    const gs = groups(sw)
    const directions: Direction[] =
      r.energy === capacity && remaining(r, 'mail') ? ['up', 'down', 'left', 'right'] : [natural(r)]
    for (const d of directions) {
      let score = random(rng) * 2 - (d === natural(r) ? 0 : 1.25)
      if (x.power && y.power) score += 23
      if ((x.power === 'prism' || y.power === 'prism') && x.color !== MAIL && y.color !== MAIL) score += 25
      const cells = new Set<number>()
      for (const g of gs) {
        score += g.max >= 5 ? 14 : g.cross ? 11 : g.max === 4 ? 6 : 0
        for (const i of g.cells) {
          const t = sw[i]!
          score +=
            1 +
            (t.power ? 8 : 0) +
            (remaining(r, t.color) ? 2 : 0) +
            (weakness(r) === t.color && remaining(r, 'boss') ? 3 : 0) +
            (note(r) === t.color ? 3 : 0)
          if ('Ii'.includes(r.ground[i])) score += 7
          for (const j of [i, ...adjacent(i)]) if ('cbC'.includes(r.ground[j])) cells.add(j)
        }
      }
      score += cells.size * 5
      if (remaining(r, 'mail')) {
        const v = { left: -1, right: 1, up: -8, down: 8 }[d]
        for (const [i, t] of sw.entries())
          if (t?.color === MAIL) {
            const j = i === a ? b : i === b ? a : i
            if (i - j === v) score += 4
            if (i - j === -v) score -= 3
            const lane = []
            for (let k = i + v; k >= 0 && k < 64 && (Math.abs(v) === 8 || k >> 3 === i >> 3); k += v)
              if (sw[k]?.color !== MAIL && sw[k]) lane.push(k)
            if (!lane.length) score += 20
            for (const g of gs) for (const k of g.cells) if (lane.includes(k)) score += 5
          }
      }
      if (score > best) {
        best = score
        chosen = { type: 'swap', a, b, wind: d !== natural(r) ? d : undefined }
      }
    }
  }
  return chosen
}
if (process.argv[1]?.endsWith('visible-balance.ts')) {
  const n = Number(process.argv[2] || 100),
    accuracy = Number(process.argv[3] || 0.8)
  console.log('level,name,wins,trials,threeStars,stepsPerWin,starsPerWin,remixes,stepsPerGame')
  for (const level of levels) {
    let won = 0,
      steps = 0,
      stars = 0,
      perfect = 0,
      stuck = 0,
      avg = 0
    for (let i = 0; i < n; i++) {
      const rng = { seed: 32145 + 2048 * i + level.id }
      let r = start(level, rng.seed)
      while (r.status === 'playing') {
        const res = play(r, chooseVisible(r, rng, accuracy), 1, false)!
        r = res.run
        stuck += Number(res.remixed)
      }
      if (r.status === 'won') {
        won++
        steps += r.turns
        stars += r.stars
        perfect += Number(r.stars === 3)
      }
      avg += r.turns
    }
    console.log(
      [
        level.id,
        level.name,
        won,
        n,
        perfect,
        (steps / (won || 1)).toFixed(1),
        (stars / (won || 1)).toFixed(2),
        stuck,
        (avg / n).toFixed(1),
      ].join(','),
    )
  }
}
