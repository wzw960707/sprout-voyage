import type {Run, Result,Tool} from '../core/types'
import {periods} from './calendar'

export type Period = keyof ReturnType<typeof periods>
export type Counts = {wins:number, pets:number[],chain:number,powers:number,letters:number,bosses:number,
  daily:number,ice:number,buds:number,clouds:number,stars:number,best:number}
export type Season = {id:string, stats:Counts, claimed:string[]}
export type Skin='meadow'|'dusk'|'snow'
export type Badge='leaf'|'bell'|'moon'|'rainbow'|'mailbox'|'constellation'
export type Settings={music:boolean,sound:boolean,help:boolean,reduce:boolean}
export type Medal={stars:number,score:number}
export type Save={
  version:1, revision:number, run:Run, adventure:Run|null, adventurePrize?:number, medals:Record<number,Medal>,coins:number,
  bag:Record<Tool,number>, rank:number, skin:Skin, skins:Skin[], settings:Settings,
  calendar:Record<Period,Season>, prize:number, found:string[], seen:string[], monthBadges:string[], badges:string[]
}
export type Quest={
  id:string, label:string, goal:number, coins:number,value:(s:Counts)=>number,hidden?:boolean
}
export const toolNames={hammer:'星星锤',shuffle:'洗牌',wand:'魔法棒'}
export const prices={hammer:60,shuffle:40,wand:100}
export const skinNames={meadow:'晴日青芽',dusk:'霞光花冠',snow:'雪夜星铃'}
export const badgeNames:Record<Badge,string>={leaf:'初芽徽章',bell:'风铃徽章',moon:'月光徽章',rainbow:'彩虹徽章',mailbox:'飞信徽章',constellation:'星冠徽章'}
export const badgePrices:Record<Badge,number>={leaf:150,bell:220,moon:300,rainbow:380,mailbox:500,constellation:700}
export const badgeDescriptions:Record<Badge,string>={
  leaf:'完成第一章后留下的旅途纪念',bell:'在风向变化中保持耐心',moon:'在雪岭完成一段长连锁',rainbow:'收集六种萌宠后点亮',mailbox:'累计送达飞信，守护森林来信',constellation:'全图满星后的终极收藏'
}
export const rankCost=(p:Save)=>p.rank*180
function fresh(id:string):Season{
  return {id,claimed:[],stats:{wins:0,pets:[0,0,0,0,0,0],chain:0,powers:0,letters:0,bosses:0,
    daily:0,ice:0,buds:0,clouds:0,stars:0,best:0}}
}
export function makeSave(run:Run,d=new Date()):Save{
  const keys=periods(d)
  return {version:1, revision:0, run,adventure:null,medals:{}, coins:300,bag:{hammer:3,shuffle:3,wand:2},
    rank:1,skin:'meadow',skins:['meadow'],settings:{music:true,sound:true,help:true,reduce:false},
    calendar:{day:fresh(keys.day),week:fresh(keys.week),month:fresh(keys.month),all:fresh('all')},
    prize:0,found:[],seen:[],monthBadges:[],badges:[]}
}
export function refresh(p:Save,d=new Date()){
  const keys=periods(d)
  let changed=false
  for(const period of Object.keys(keys) as Period[]){
    if(p.calendar[period].id!==keys[period]){
      p.calendar[period]=fresh(keys[period])
      changed=true
    }
  }
  return changed
}
export const totalStars=(p:Save)=>Object.values(p.medals).reduce((v,m)=>v+m.stars,0)
export const unlocked=(p:Save)=>Object.keys(p.medals).length+1
const allPets=(s:Counts)=>s.pets.reduce((a,b)=>a+b,0)
export const quests:Record<Period,Quest[]>={
  day:[
    {id:'breeze',label:'与 60 只萌宠同行',goal:60,coins:25,value:allPets},
    {id:'ripple',label:'一次达成 3 连锁',goal:3,coins:30,value:s=>s.chain},
    {id:'wind',label:'赢得今日风之试炼',goal:1,coins:65,value:s=>s.daily}
  ],
  week:[
    {id:'games',label:'完成 8 次旅程',goal:8,coins:90,value:s=>s.wins},
    {id:'power',label:'释放 12 次特技',goal:12,coins:75,value:s=>s.powers},
    {id:'mail',label:'送达 5 封飞信',goal:5,coins:80,value:s=>s.letters}
  ],
  all:[
    {id:'first',label:'初次踏上旅途',goal:1,coins:30,value:s=>s.wins},
    {id:'rainbow',label:'遇见全部六种萌宠',goal:6,coins:50,value:s=>s.pets.filter(Boolean).length},
    {id:'flower',label:'累计唤醒 30 朵花',goal:30,coins:75,value:s=>s.buds},
    {id:'hidden',label:'花海奇迹 · 单次 7 连锁',goal:7,coins:120,value:s=>s.chain,hidden:true},
    {id:'mist',label:'驱散 15 只云怪',goal:15,coins:80,value:s=>s.clouds},
    {id:'boss',label:'反击 6 次风暴',goal:6,coins:150,value:s=>s.bosses},
    {id:'spark',label:'摘取 108 颗旅途星',goal:108,coins:500,value:s=>s.stars}
  ],
  month:[
    {id:'new',label:'本月赢得 3 次旅程',goal:3,coins:80,value:s=>s.wins},
    {id:'long',label:'本月释放 20 次特技',goal:20,coins:150,value:s=>s.powers},
    {id:'badge',label:'赢下 5 天试炼 · 收藏月徽',goal:5,coins:260,value:s=>s.daily}
  ]
}
const rotating:Record<Period,Quest[]>= {
  day:[
    {id:'target-ice',label:'融化 8 层冰晶',goal:8,coins:35,value:s=>s.ice},
    {id:'target-mail',label:'送达 2 封飞信',goal:2,coins:40,value:s=>s.letters},
    {id:'target-cloud',label:'驱散 6 只云怪',goal:6,coins:35,value:s=>s.clouds},
    {id:'target-power',label:'释放 5 次特技',goal:5,coins:45,value:s=>s.powers}
  ],
  week:[
    {id:'target-ice-week',label:'融化 30 层冰晶',goal:30,coins:120,value:s=>s.ice},
    {id:'target-stars-week',label:'补齐 3 颗旅途星',goal:3,coins:140,value:s=>s.stars},
    {id:'target-chain-week',label:'达成一次 6 连锁',goal:6,coins:130,value:s=>s.chain}
  ],
  month:[
    {id:'target-cloud-month',label:'本月驱散 30 只云怪',goal:30,coins:180,value:s=>s.clouds},
    {id:'target-mail-month',label:'本月送达 12 封飞信',goal:12,coins:180,value:s=>s.letters},
    {id:'target-power-month',label:'本月释放 50 次特技',goal:50,coins:220,value:s=>s.powers}
  ],
  all:[]
}
const hash=(s:string)=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7)
/** Adds one progress-sensitive objective while retaining the familiar base tasks. */
export function questsFor(p:Save,period:Period):Quest[]{
  const base=quests[period],pool=rotating[period]
  if(!pool.length)return base
  const stars=totalStars(p),missing=Object.keys(p.medals).length<36||Object.keys(p.medals).some(id=>(p.medals[Number(id)]?.stars||0)<3)
  const q=pool[(hash(p.calendar[period].id)+stars+(missing?1:0))%pool.length]
  return base.some(item=>item.id===q.id)?base:[...base,q]
}
export const questCatalog=(period:Period)=>[...quests[period],...rotating[period]]
export function ready(p:Save,period:Period,q:Quest){
  const season=p.calendar[period]
  return !season.claimed.includes(q.id)&&q.value(season.stats)>=q.goal
}
export function claim(p:Save,period:Period,id:string){
  const q=questCatalog(period).find(q=>q.id===id)
  if(!q||!ready(p,period,q))return false
  p.calendar[period].claimed.push(id);p.coins+=q.coins
  if(q.id==='badge')p.monthBadges.push(p.calendar.month.id)
  return true
}
export function buy(p:Save,id:Tool|Skin|Badge|'rank'){
  if(Object.hasOwn(prices,id)){
    const key=id as Tool
    if(p.coins<prices[key]||p.bag[key]>=99)return false
    p.bag[key]++;p.coins-=prices[key]
  }else if(id==='rank'){
    if(p.rank>=4||p.coins<rankCost(p))return false
    p.coins-=rankCost(p);p.rank++
  }else if(Object.hasOwn(skinNames,id)){
    const key=id as Skin
    if(!p.skins.includes(key)){
      if(p.coins<240)return false
      p.coins-=240;p.skins.push(key)
    }
    p.skin=key
  }else if(Object.hasOwn(badgePrices,id)){
    const key=id as Badge
    if(p.badges.includes(key)||p.coins<badgePrices[key])return false
    p.coins-=badgePrices[key];p.badges.push(key)
  }else return false
  return true
}
export function applyResult(p:Save,previous:Run,res:Result,tool=res.tool){
  if(tool!==res.tool)return false
  if(p.run!==previous || previous.status!=='playing'||(tool&&!p.bag[tool]))return false
  if(previous.mode==='daily'&&previous.day!==p.calendar.day.id)return false
  if(tool)p.bag[tool]--
  const r=p.run=res.run
  const won=r.status==='won', daily=r.mode==='daily'
  const current=daily && r.day===p.calendar.day.id, freshDaily=current&&!p.calendar.day.stats.daily
  const old=p.medals[r.level.id]
  p.prize=0
  if(won&&!daily){
    p.medals[r.level.id]={score:Math.max(old?.score||0,r.score),stars:Math.max(old?.stars||0,r.stars)}
    p.prize=(old?8:(r.level.weak.length?90:35)+Math.floor((r.level.id-1)/6)*5)+Math.max(0,r.stars-(old?.stars||0))*5
  }else if(won&&freshDaily)p.prize=60
  p.coins+=p.prize
  for(const season of Object.values(p.calendar)){
    const s=season.stats
    res.collected.forEach((n,i)=>s.pets[i]+=n)
    s.chain=Math.max(s.chain,res.chain);s.powers+=res.powers;s.letters+=res.sent
    s.ice+=res.ice;s.buds+=res.flowers;s.clouds+=res.clouds
    if(won){
      s.wins++;if(r.level.weak.length)s.bosses++
      if(current)s.best=Math.max(s.best,r.score)
      if(freshDaily)s.daily++
      if(!daily)s.stars+=Math.max(0,r.stars-(old?.stars||0))
    }
  }
  return true
}
