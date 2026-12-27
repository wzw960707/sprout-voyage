import {capacity,MAIL,type Run} from '../core/types'
import {dailyLevel,storyRules} from '../core/levels'
import {dailySeed} from './calendar'
import {badgeNames,questCatalog,quests,skinNames,type Save,type Period} from './progress'
import {groups,moves} from '../core/matches'

export const key='sprout.journey.v1'
export const exportFormat='sprout-voyage-save'
const copy=key+'.copy'
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
const dayPattern=/^\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/
const monthPattern=/^\d{4}-(0[1-9]|1[0-2])$/
const distinct=(a:unknown[])=>Array.isArray(a)&&new Set(a).size===a.length

function validRun(r:Run,max:number){
  const daily=r.mode==='daily'
  if(daily?!dayPattern.test(r.day):r.mode!=='story'||r.day!=='')return false
  const id=r.level.id
  if(!natural(id)||!id||id>max)return false
  // Rebuild authored text, layout and rules instead of rendering saved HTML.
  const level=daily?dailyLevel(dailySeed(r.day),r.day.slice(0,7)):storyRules(r.level)
  if(level.id!==id||!Array.isArray(r.board)||r.board.length!==64||!Array.isArray(r.ground)||r.ground.length!==64||
    ![r.seed,r.serial,r.moves,r.turns,r.score,r.phase,r.energy,r.bestChain,r.stars].every(natural)||
    r.seed>0xffffffff||r.energy>capacity||r.moves+r.turns!==level.steps||r.bestChain>64||
    !Array.isArray(r.left)||r.left.length!==level.goals.length||
    !r.left.every((n,i)=>natural(n)&&n<=(level.goals[i].key==='ice'?128:level.goals[i].count)))return false
  r.level=level
  const ids=new Set<number>()
  let mail=0
  // Saves written before the mechanism rollout have no static markers. They
  // remain readable and are upgraded on the next restart. New snapshots keep
  // every authored wind chime and burrow marker in its fixed cell.
  const legacyMechanics=level.chimes.length+level.portals.length>0&&!r.ground.some(g=>'wpq'.includes(g))
  for(let i=0;i<64;i++){
    const g=r.ground[i],t=r.board[i]
    if(level.terrain[i]==='#'){
      if(g!=='#'||t!==null)return false
      continue
    }
    if(!legacyMechanics&&'wpq'.includes(level.terrain[i])&&g!==level.terrain[i])return false
    if('wpq'.includes(g)&&g!==level.terrain[i])return false
    if(!['.','i','I','b','c','C','w','p','q'].includes(g)||!t||!natural(t.id)||!t.id||t.id>r.serial||ids.has(t.id)||
      !natural(t.color)||(t.color>=level.colors&&t.color!==MAIL)||
      (t.power!==undefined&&!['row','col','bomb','prism'].includes(t.power)))return false
    if(t.color===MAIL){
      if(t.power)return false
      mail++
    }
    ids.add(t.id)
  }
  const count=(s:string)=>r.ground.filter(g=>g===s).length
  const terrain={ice:count('i')+count('I')*2,bud:count('b'),cloud:count('C')+count('c'),mail}
  if(level.goals.some(({key},i)=>Object.hasOwn(terrain,key)&&terrain[key as keyof typeof terrain]!==r.left[i]))return false
  const completed=r.left.every(n=>!n)
  if(completed)return r.status==='won'&&[1,2,3].includes(r.stars)
  if(r.stars)return false
  return r.moves===0?r.status==='lost':r.status==='playing'&&!groups(r.board).length&&moves(r.board,true).length>0
}
export function decode(data:string|null,max:number):Save|null{
  if(!data)return null
  try{
    const p:Save=JSON.parse(data)
    // v1 saves created before the long-term badge collection remain valid.
    if(!Array.isArray(p.badges))p.badges=[]
    if(p.version!==1||![p.revision,p.coins,p.prize].every(natural)||!validRun(p.run,max)||
      (p.adventure!==null&&(p.run.mode!=='daily'||p.adventure.mode!=='story'||!validRun(p.adventure,max)))||
      (p.adventurePrize!==undefined&&!natural(p.adventurePrize))||
      !distinct(p.skins)||!p.skins.includes(p.skin)||!p.skins.every(s=>Object.hasOwn(skinNames,s))||
      ![1,2,3,4].includes(p.rank)||![p.settings.music,p.settings.sound,p.settings.reduce,p.settings.help].every(v=>typeof v==='boolean')||
      !distinct(p.monthBadges)||!p.monthBadges.every(m=>monthPattern.test(m))||
      !distinct(p.badges)||!p.badges.every(b=>Object.hasOwn(badgeNames,b))||
      ![p.bag.wand,p.bag.hammer,p.bag.shuffle].every(v=>natural(v)&&v<=99)||
      typeof p.medals!=='object'||Array.isArray(p.medals)||
      !Object.entries(p.medals).every(([id,m],i)=>id===String(i+1)&&i<max&&[1,2,3].includes(m.stars)&&natural(m.score)))return null
    for(const period of Object.keys(quests) as Period[]){
      const {id,stats,claimed}=p.calendar[period]
      if(period==='all'?id!=='all':!(period==='month'?monthPattern:dayPattern).test(id))return null
      if(!distinct(claimed)||!claimed.every(c=>questCatalog(period).some(q=>q.id===c))||
        !Array.isArray(stats.pets)||stats.pets.length!==6||!stats.pets.every(natural)||
        ![stats.wins,stats.chain,stats.powers,stats.letters,stats.bosses,stats.daily,stats.ice,stats.buds,stats.clouds,stats.stars,stats.best].every(natural))return null
    }
    return p
  }catch{return null}
}

/** Serializes only validated game state, with a small envelope for recovery files. */
export function exportSave(p:Save){
  return JSON.stringify({format:exportFormat,version:1,save:p})
}
/** Accepts an exported envelope and rejects malformed, tampered or incompatible state. */
export function importSave(data:string,max:number){
  try{
    const parsed=JSON.parse(data)
    if(parsed?.format!==exportFormat||parsed?.version!==1||!parsed.save)return null
    return decode(JSON.stringify(parsed.save),max)
  }catch{return null}
}

export class Journal {
  warning=''
  conflict=false
  private unreadable=false
  constructor(readonly max:number){}
  read(){
    try{
      const raw=localStorage.getItem(key), other=localStorage.getItem(copy)
      const a=decode(raw,this.max), b=decode(other,this.max)
      if(b&&(!a||a.revision<b.revision)){
        this.warning='已从安全副本恢复进度'
        return b
      }
      if(!a&&(raw!==null||other!==null)){
        this.unreadable=true
        // Never replace an unreadable save if there is no room for a recovery copy.
        if(raw!==null)localStorage.setItem(key+'.damaged',raw)
        if(other!==null&&other!==raw)localStorage.setItem(copy+'.damaged',other)
        this.unreadable=false
        this.warning='存档异常，已保留损坏的原档'
      }
      return a
    }catch{
      this.unreadable=true
      this.warning='本机暂时无法保存，进度仅在当前页面有效'
      return null
    }
  }
  commit(p:Save){
    if(this.unreadable||this.conflict)return false
    try{
      const raw=localStorage.getItem(key), backup=localStorage.getItem(copy)
      const a=decode(raw,this.max),b=raw===backup?a:decode(backup,this.max)
      if(Math.max(a?.revision??0,b?.revision??0)>p.revision){
        this.conflict=true
        this.warning='其他页面已更新进度，请刷新同步'
        return false
      }
      const revision=p.revision+1
      const json=JSON.stringify({...p,revision})
      localStorage.setItem(key,json)
      p.revision=revision
      try{localStorage.setItem(copy,json)}
      catch{this.warning='进度已保存，安全副本未更新，请检查存储空间';return true}
      if(this.warning.includes('存储空间'))this.warning=''
      return true
    }catch{this.warning='未能写入存档，请检查浏览器存储空间';return false}
  }
}
