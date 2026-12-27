export const N = 8
export const MAIL = 6
export const pets = ['赤桃狐', '奶黄啾', '泡泡猫', '豆豆蛙', '葡萄兔', '莓莓猪']
export const directions = ['down', 'left', 'up', 'right'] as const
export type Direction = typeof directions[number]
export type Power = 'row' | 'col' | 'bomb' | 'prism'
export type Tool = 'hammer' | 'shuffle' | 'wand'
export type Tile = { id:number, color:number, power?:Power }
export type Board = (Tile | null)[]
export type Goal = number | 'ice' | 'bud' | 'cloud' | 'mail' | 'boss' | 'song' | 'power'
export type Target = { key: Goal, count:number }
export type Level = {
  id:number, name:string, steps:number, colors:number, wind:Direction[], terrain:string,
  letters:number[], goals:Target[], song:number[], weak:number[], storm:number, tip:string,
  /** Static wind chime cells. A match on one launches a gust along the active wind. */
  chimes:number[],
  /** One-way twin burrow pairs. The first cell is the entrance, the second the exit. */
  portals:[number,number][]
}
export type Run = {
  level:Level, seed:number, serial:number, board:Board, ground:string[], left:number[],
  mode:'story'|'daily', day:string, moves:number, score:number, energy:number, turns:number,
  phase:number, bestChain:number, status:'playing'|'won'|'lost', stars:number
}
export type Action = {type:'swap', a:number, b:number, wind?:Direction} | {type:'hammer'|'wand',at:number} | {type:'shuffle'}
export type Wave = {
  type:'swap'|'clear'|'fall'|'mix'|'storm'|'gust'|'portal',
  board:Board, ground:string[], hit:number[], damage:number[], made:number[],
  sent:number[], depth:number, points:number, boss:number, wind:Direction,
  path?:number[], source?:number, portals?:number[]
}
export type Result = {
  run:Run, tool?:Tool, frames:Wave[], collected:number[], powers:number, chain:number, sent:number,
  ice:number, flowers:number, clouds:number, gusts:number, portals:number, remixed:boolean
}
export const capacity = 30
export const names = {ice:'融化冰晶',bud:'唤醒花苞',cloud:'驱散乌云',mail:'送出飞信',boss:'击退云王',song:'花之旋律',power:'释放特技'}
export const windName = {down:'向下',left:'向左',right:'向右',up:'向上'}
export function natural(r:Run) {return r.level.wind[r.turns % r.level.wind.length]}
export function weakness(r:Run) {return r.level.weak[r.phase % r.level.weak.length]}
export function remaining(r:Run,k:Goal) {return r.left[r.level.goals.findIndex(g=>g.key===k)] ?? 0}
export function note(r:Run) {return r.level.song[r.level.song.length-remaining(r,'song')]}
export function random(r:{seed:number}) {
  r.seed = (Math.imul(r.seed,1664525)+1013904223)>>>0
  return r.seed/4294967296
}
export const inside = (a:number)=>a>=0 && a<N*N && Number.isInteger(a)
export const row = (a:number)=>Math.floor(a/N)
export const near = (a:number,b:number)=>Math.abs(row(a)-row(b))+Math.abs(a%N-b%N)===1
export const adjacent = (a:number)=>[a-N,a+N,a-1,a+1].filter(i=>inside(i)&&near(a,i))
