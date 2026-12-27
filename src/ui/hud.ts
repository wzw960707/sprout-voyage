import {icon,art,btn} from './icons'
import {names,pets,natural,capacity,weakness,note,windName,remaining,type Goal,type Direction,type Run,type Tool} from '../core/types'
import {type Save,questsFor,ready,toolNames,type Period} from '../game/progress'
export const byId=(id:string)=>document.getElementById(id)!
export const toolInfo={hammer:'选择一只萌宠，敲掉它并触发所在格效果',shuffle:'重新排列萌宠，保留信件与地形',wand:'选择一只萌宠，消除场上所有同色伙伴'}
export const direction=(d:Direction)=>'<i class="wind-dir dir '+d+'ward">'+icon('down')+'</i>'
export function target(key:Goal,n:number,r:Run){
  const label=typeof key==='number'?pets[key]:names[key]
  const pet=key==='boss'?weakness(r):key==='song'?note(r):undefined
  return '<div class="goal goal-'+key+' '+(n?'':'done')+'" aria-label="'+label+'剩余'+n+'" title="'+label+'">'+
    art(typeof key==='number'?'pet'+key:key,label)+
    (pet!==undefined&&n?'<small>'+art('pet'+pet,pets[pet])+'</small>':'')+
    '<b>'+(n||icon('ok'))+'</b></div>'
}
export function available(p:Save){
  return (['day','week','month','all'] as Period[]).some(k=>questsFor(p,k).some(q=>ready(p,k,q)))
}
export class HUD{
  tool?:Exclude<Tool,'shuffle'>
  wind?:Direction
  private timer=0
  private initialized=false
  private feedbackTimer=0
  constructor(private save:Save){
    byId('pollen').innerHTML=Array.from({length:33},(_,i)=>'<i style="left:'+((i*57.39)%99)+'%;top:'+((i*27.47)%100)+'%;animation-duration:'+(6+i%8)+'s;animation-delay:-'+(i%12+1)+'s"></i>').join('')
  }
  clear(){this.tool=undefined;this.wind=undefined}
  private ensureHud(){
    if(this.initialized)return
    byId('header').innerHTML=btn('shop',art('coin')+'<b></b><i>'+icon('plus')+'</i>','money','金币商店')+
      btn('audio',icon('sound'),'round','静音')+btn('settings',icon('settings'),'round','暂停与设置')
    byId('tools').innerHTML=btn('wind',art('wind')+direction('down'),'tool wind','风车')+
      (['hammer','shuffle','wand'] as const).map(k=>btn('tool-'+k,art(k)+'<b class="qty"></b>','tool',toolNames[k]+' · 不耗步数')).join('')
    byId('menu').innerHTML=[['map','map','关卡'],['friends','book','图鉴'],['quests','gift','任务']].map(([id,img,label])=>btn(id,art(img)+'<b>'+label+'</b>'+(id==='quests'?'<i class="dot" hidden></i>':''))).join('')
    this.initialized=true
  }
  private setText(el:Element|null,text:string){if(el&&el.textContent!==text)el.textContent=text}
  private button(id:string){return document.querySelector<HTMLButtonElement>('[data-act="'+id+'"]')!}
  private meta(button:HTMLButtonElement,label:string){
    if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label)
    if(button.title!==label)button.title=label
  }
  draw(){
    this.ensureHud()
    const s=this.save,r=s.run,d=this.wind||natural(r)
    byId('game').dataset.skin=s.skin
    byId('game').dataset.chapter=String(Math.floor((r.level.id-1)/6)+1)
    const feedback=r.status==='won'?'victory':r.moves<=5?'low-steps':r.bestChain>=3?'combo':'calm'
    byId('game').dataset.feedback=feedback
    document.documentElement.classList.toggle('reduce',s.settings.reduce)
    const hat=s.skin==='meadow'?'':art(s.skin==='dusk'?'bud':'star')
    const hatNode=document.querySelector('.hat')!
    if(hatNode.innerHTML!==hat)hatNode.innerHTML=hat
    const money=this.button('shop'),audio=this.button('audio'),settings=this.button('settings')
    this.setText(money.querySelector('b'),String(s.coins))
    this.meta(money,'金币商店，现有 '+s.coins+' 金币')
    const soundOn=s.settings.music||s.settings.sound
    const audioIcon=audio.querySelector('svg')
    if(audioIcon)audioIcon.outerHTML=icon(soundOn?'sound':'mute')
    this.meta(audio,soundOn?'静音':'开启声音');this.meta(settings,'暂停与设置')
    byId('level').textContent=r.mode==='daily'?'风之试炼':'第 '+r.level.id+' 关'
    byId('steps').textContent=String(r.moves)
    byId('steps').classList.toggle('low',r.moves<=5)
    byId('score').textContent=String(r.score)
    const scoreTarget=Math.max(300,Math.round(r.level.steps*65))
    const thresholds=[.34,.67,1].map(p=>Math.round(scoreTarget*p))
    const scoreProgress=Math.min(1,r.score/scoreTarget)
    const starsReached=thresholds.filter(n=>r.score>=n).length
    const starFill=byId('star-progress-fill') as HTMLElement
    starFill.style.width=(scoreProgress*100).toFixed(1)+'%'
    this.setText(byId('star-progress-label'),starsReached+' / 3')
    const progress=byId('star-progress')
    progress.setAttribute('aria-label','三星分数进度，当前 '+r.score+' 分，距三星还差 '+Math.max(0,thresholds[2]-r.score)+' 分')
    progress.setAttribute('data-reached',String(starsReached))
    progress.querySelectorAll<HTMLElement>('[data-star-node]').forEach(node=>{
      const n=Number(node.dataset.starNode)
      node.classList.toggle('reached',n<=starsReached)
      node.setAttribute('aria-label',n+' 星节点 '+thresholds[n-1]+' 分')
    })
    byId('objective').textContent=r.level.goals.every(g=>typeof g.key==='number')?'收集目标':'关卡目标'
    byId('goals').innerHTML=r.level.goals.map((goal,i)=>target(goal.key,r.left[i],r)).join('')
    const full=r.energy===capacity
    const wind=this.button('wind')
    wind.className='tool wind'+(this.wind?' active':full?' ready':'')
    const dir=wind.querySelector('.wind-dir') as HTMLElement
    dir.className='wind-dir dir '+d+'ward'
    this.meta(wind,'风车 · '+windName[d]+' · 风能 '+r.energy+'/'+capacity)
    ;(['hammer','shuffle','wand'] as const).forEach(k=>{
      const button=this.button('tool-'+k)
      button.className='tool'+(this.tool===k?' active':'')
      this.setText(button.querySelector('.qty'),String(s.bag[k]||'+'))
      this.meta(button,toolNames[k]+' × '+s.bag[k]+' · '+toolInfo[k]+' · 不耗步数')
    })
    byId('tools').style.setProperty('--pct',r.energy/capacity*100+'%')
    const questDot=this.button('quests').querySelector('.dot') as HTMLElement
    questDot.hidden=!available(s)
    byId('board').classList.toggle('aim',!!this.tool)
    this.message()
  }
  message(text='',duration=0){
    clearTimeout(this.timer)
    const info=byId('info'), r=this.save.run,weak=weakness(r),song=note(r),d=this.wind||natural(r)
    info.classList.toggle('hot',!!text||!!this.tool||!!this.wind)
    if(text)info.textContent=text
    else if(this.tool)info.textContent=toolInfo[this.tool]+' · 再点取消'
    else if(this.wind)info.textContent='下一手'+windName[this.wind]+'补位 · 点风车可更改'
    else if(remaining(r,'boss'))info.innerHTML=art('boss')+'云王弱点 '+art('pet'+weak)+pets[weak]+(r.level.storm?' · '+(r.level.storm-r.turns%r.level.storm)+' 步后落冰':' · 命中后变换')
    else if(remaining(r,'song'))info.innerHTML=art('song')+'花谱顺序 '+r.level.song.slice(r.level.song.length-remaining(r,'song')).slice(0,6).map(k=>art('pet'+k,pets[k])).join('')+(remaining(r,'song')>6?'…':'')
    else if(r.level.chimes.length||r.level.portals.length)info.innerHTML=(r.level.chimes.length?art('chime','风铃格')+'风铃波瞄准 '+windName[d]:'')+(r.level.portals.length?' · '+art('burrow','树洞')+'入口换轨':'')
    else if(r.energy===capacity&&r.turns>0&&this.save.settings.help)info.innerHTML=art('wind')+'风能已满，轻点风车改变下一手风向'
    else if(!this.save.settings.help||r.turns>=3)info.textContent=r.level.name+' · '+windName[natural(r)]+'补位'+(r.level.wind.length>1?' · 下次'+windName[r.level.wind[(r.turns+1)%r.level.wind.length]]:'')
    else info.innerHTML=icon('idea')+'<span>'+r.level.tip+'</span>'
    if(duration)this.timer=window.setTimeout(()=>this.message(),duration)
  }
  praise(chain:number){
    const text=chain>=4?'奇迹连消！':chain===3?'太赞了！':'好棒！'
    const game=byId('game')
    game.dataset.feedback='combo'
    game.dataset.combo=String(chain)
    clearTimeout(this.feedbackTimer)
    this.feedbackTimer=window.setTimeout(()=>{if(this.save.run.status==='playing')this.draw()},1350)
    this.message(text,1100)
  }
  warn(message:string){
    const el=byId('banner')
    el.hidden=!message;el.textContent=message
  }
}
