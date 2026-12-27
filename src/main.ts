import './ui/game.css'
import {levels} from './core/levels'
import {start,play} from './core/game'
import {capacity,MAIL,near,windName,type Action,type Direction,type Tool} from './core/types'
import {Journal,key as saveKey,exportSave,importSave} from './game/storage'
import {applyResult,buy,claim,makeSave,refresh,unlocked,type Badge,type Period,type Save,type Skin} from './game/progress'
import {enterStory,enterDaily,returnToStory,retry} from './game/session'
import {Soundtrack} from './ui/audio'
import {Playfield} from './ui/board'
import {HUD,byId} from './ui/hud'
import {view,type Tabs,type Page} from './ui/views'

document.documentElement.style.setProperty('--forest-bg',`url(${import.meta.env.BASE_URL}art/forest.webp)`)
const journal=new Journal(levels.length)
const loaded=journal.read()
const save:Save=loaded||makeSave(start(levels[0],0x5eed1234))
const soundtrack=new Soundtrack(save.settings)
const hud=new HUD(save)
const state:Tabs={chapter:0,period:'day',level:1,notice:''}
const board=new Playfield(byId('board'),soundtrack,(a,b)=>void input(a,b))
const dialog=byId('modal') as HTMLDialogElement
const saveFile=document.createElement('input')
saveFile.type='file';saveFile.accept='application/json,.json';saveFile.hidden=true;saveFile.id='save-file'
document.body.append(saveFile)
let selected=-1
let modalPage:Page|null=null
let actionLock=false
let dirty=false
let conflict=false
const expired=()=>save.run.mode==='daily'&&save.run.day!==save.calendar.day.id
const toast=(message:string,ms=2200)=>hud.message(message,ms)

function commit(){
  dirty=!journal.commit(save)
  hud.warn(journal.warning)
  if(journal.conflict)showConflict()
}
function showConflict(){
  conflict=true
  if(!actionLock)open('sync')
}
function clearSelection(){
  selected=-1
  board.select(-1)
}
function hint(){
  if(save.settings.help&&!modalPage&&!hud.tool&&!document.hidden)board.hint(save.run)
  else board.clearHints()
}
function draw(){
  board.reduced=save.settings.reduce
  soundtrack.setScene(Math.floor((save.run.level.id-1)/6),save.run.moves<=5)
  hud.draw()
  hint()
}
function open(page:Page,notice=''){
  if(conflict)page='sync'
  const same=modalPage===page
  const oldScroll=same?dialog.querySelector('.body')?.scrollTop:0
  const previousFocus=same?(document.activeElement as HTMLElement)?.dataset.act:undefined
  if(page==='map'&&!same)state.chapter=Math.floor(((save.adventure||save.run).level.id-1)/6)
  modalPage=page
  board.lock(true)
  board.clearHints()
  state.notice=notice||journal.warning
  dialog.innerHTML=view(page,save,state,hud.wind)
  if(!dialog.open)dialog.showModal()
  const focus=previousFocus&&dialog.querySelector<HTMLElement>('[data-act="'+previousFocus+'"]:enabled')
  const fallback=dialog.querySelector<HTMLElement>('.dismiss, .cta:enabled')
  ;(focus||fallback)?.focus({preventScroll:true})
  const body=dialog.querySelector<HTMLElement>('.body')
  if(body)body.scrollTop=oldScroll||0
}
function close(){
  if(conflict){open('sync');return}
  if(save.run.status!=='playing'){open('result');return}
  if(expired()){open('expired');return}
  if(dialog.open)dialog.close()
  modalPage=null
  board.lock(false)
  draw()
}
function showRun(message=''){
  clearSelection()
  hud.clear()
  board.paint(save.run.board,save.run.ground)
  draw()
  close()
  if(message&&!modalPage&&save.settings.help)toast(message,3400)
}
function changeRun(message=''){
  commit()
  showRun(message)
}
function checkDate(){
  const changed=refresh(save)
  if(changed){
    commit()
    if(!actionLock){
      draw()
      if(modalPage)open(modalPage)
    }
  }
  if(expired()&&save.run.status==='playing'){
    if(!actionLock&&modalPage!=='expired')open('expired')
    return false
  }
  return !conflict
}
function scheduleDay(){
  const next=new Date()
  next.setHours(24,0,0,50)
  window.setTimeout(()=>{checkDate();scheduleDay()},Math.max(100,next.getTime()-Date.now()))
}

async function perform(action:Action){
  if(actionLock||modalPage||save.run.status!=='playing'||!checkDate())return
  const previous=save.run
  const res=play(previous,action,save.rank)
  const tool=action.type==='swap'?undefined:action.type
  actionLock=true
  board.lock(true)
  clearSelection()
  byId('game').setAttribute('aria-busy','true')
  try{
    if(!res){
      if(action.type==='swap'){
        await board.invalid(action.a,action.b)
        toast('没有形成三连，未扣步数',1300)
      }
      return
    }
    // Commit the entire turn before the first animation can be interrupted by a reload.
    if(!applyResult(save,previous,res))return
    hud.clear()
    commit()
    for(const frame of res.frames){
      if(frame.type==='clear'&&frame.depth>1)
        hud.praise(frame.depth)
      await board.animate(frame)
      if(frame.type==='gust')soundtrack.play('gust')
      if(frame.type==='portal')soundtrack.play('portal')
    }
    soundtrack.play(res.run.status==='won'?'win':res.run.status==='lost'?'lost':tool?'tool':'tap')
  }finally{
    actionLock=false
    byId('game').removeAttribute('aria-busy')
    board.lock(false)
    if(res){
      board.paint(save.run.board,save.run.ground)
      draw()
    }else hint()
    if(conflict)open('sync')
    else if(save.run.status!=='playing')open('result')
    else if(expired())open('expired')
    else if(res?.remixed)toast('没有可行交换，已免费洗牌')
    else if(res&&res.chain>=3)toast((res.chain>=4?'奇迹连消！':res.chain===3?'太赞了！':'好棒！')+' +'+(res.run.score-previous.score)+' 分',1500)
  }
}
async function input(a:number,b?:number){
  if(actionLock||modalPage||save.run.status!=='playing'||!save.run.board[a]||!checkDate())return
  soundtrack.wake()
  if(hud.tool){
    if(b!==undefined){toast('请轻点一只萌宠使用道具',1600);return}
    if(save.run.board[a]!.color===MAIL){toast('不能对飞信使用道具',1600);return}
    if(hud.tool==='wand'&&save.run.board[a]?.power==='prism'){toast('虹球没有颜色，请选择萌宠',1600);return}
    return perform({type:hud.tool,at:a})
  }
  if(b===undefined){
    if(selected===a){clearSelection();hint();return}
    if(selected<0||!near(selected,a)){selected=a;board.select(a);return}
    b=a;a=selected
  }
  return perform({type:'swap',a,b,wind:hud.wind})
}

function dispatch(act:string){
  if(actionLock)return
  if(act==='reload'){location.reload();return}
  if(conflict)return
  if(!checkDate()&&act!=='back'&&act!=='daily')return
  soundtrack.wake()
  if(act==='close'){close();return}
  if(act==='settings'||act==='help'||act==='map'||act==='friends'||act==='shop'||act==='quests'||act==='restart'){
    open(act);return
  }
  if(act==='event'||act==='daily'){
    if(save.run.mode==='daily'&&!expired()){close();return}
    enterDaily(save)
    state.period='day'
    changeRun('今日布局固定，挑战你的最佳分！')
    return
  }
  if(act==='return'){open('return');return}
  if(act==='back'){returnToStory(save);changeRun();return}
  if(act==='retry'){retry(save);changeRun(save.run.level.tip);return}
  if(act==='continue'){
    const id=save.run.level.id+1
    if(id<=levels.length&&id<=unlocked(save)&&enterStory(save,id))changeRun(save.run.level.tip)
    else open('map')
    return
  }
  if(act==='begin'){
    if(enterStory(save,state.level))changeRun(save.run.level.tip)
    return
  }
  if(act==='toggle-music'||act==='toggle-sound'||act==='toggle-help'||act==='toggle-reduce'){
    const key=act.slice(7) as keyof typeof save.settings
    save.settings[key]=!save.settings[key]
    soundtrack.sync()
    commit()
    draw()
    open('settings')
    return
  }
  if(act==='audio'){
    const enabled=!(save.settings.music||save.settings.sound)
    save.settings.music=enabled
    save.settings.sound=enabled
    soundtrack.sync();commit();draw();return
  }
  if(act==='remix'){
    if(modalPage==='shuffle'&&save.bag.shuffle){
      close()
      void perform({type:'shuffle'})
    }
    return
  }
  if(act==='wind'){open('wind');return}
  if(act.startsWith('dir-')){
    const d=act.slice(4) as Direction
    if(save.run.energy>=capacity){
      clearSelection();hud.tool=undefined;hud.wind=d;close()
      toast('下一手'+windName[d]+'补位 · 点风车可更改')
    }
    return
  }
  if(act==='cancelwind'){hud.wind=undefined;close();return}
  if(act.startsWith('tool-')){
    const tool=act.slice(5) as Tool
    if(!save.bag[tool]){open('shop','道具用完了，可用金币补充');return}
    if(tool==='shuffle'){open('shuffle');return}
    clearSelection()
    hud.tool=hud.tool===tool?undefined:tool
    hud.wind=undefined;draw();return
  }
  if(act.startsWith('buy-')){
    const id=act.slice(4) as Tool|Skin|Badge|'rank'
    if(buy(save,id)){
      commit();draw()
      if(modalPage)open(modalPage,id==='rank'?'芽芽升级啦！':id in save.bag?'已放入道具袋':'已换上新装扮')
    }
    return
  }
  if(act.startsWith('period-')){state.period=act.slice(7) as Period;open('quests');return}
  if(act.startsWith('claim-')){
    const [,period,...idParts]=act.split('-')
    const id=idParts.join('-')
    if(claim(save,period as Period,id)){commit();draw();open('quests','任务奖励已入账')}
    return
  }
  if(act==='prev'||act==='next'){
    state.chapter=Math.max(0,Math.min(5,state.chapter+(act==='next'?1:-1)))
    open('map');return
  }
  if(act.startsWith('go-')){
    state.level=Number(act.slice(3))
    open('travel')
  }
}
function downloadSave(){
  const blob=new Blob([exportSave(save)],{type:'application/json'})
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='sprout-voyage-save.json';a.click()
  window.setTimeout(()=>URL.revokeObjectURL(url),0)
}
saveFile.addEventListener('change',async()=>{
  const file=saveFile.files?.[0]
  saveFile.value=''
  if(!file)return
  try{
    const next=importSave(await file.text(),levels.length)
    if(!next)throw Error('invalid')
    const latest=journal.read()?.revision??save.revision
    Object.assign(save,next,{revision:Math.max(next.revision,latest)})
    if(next.adventurePrize===undefined)delete save.adventurePrize
    journal.conflict=false
    commit();showRun('存档已导入并恢复')
    open('settings','存档已导入并恢复')
  }catch{
    open('settings','导入失败：文件无效或与当前版本不兼容')
  }
})
document.addEventListener('click',e=>{
  const target=(e.target as HTMLElement).closest<HTMLButtonElement>('[data-act]')
  if(target&&!target.disabled&&dialog.open===dialog.contains(target)){
    if(target.dataset.act==='export-save'){downloadSave();return}
    if(target.dataset.act==='import-save'){saveFile.click();return}
    dispatch(target.dataset.act!)
  }
})
function dismiss(){
  if(modalPage!=='result'&&modalPage!=='expired'&&modalPage!=='sync')close()
}
dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()})
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
document.addEventListener('visibilitychange',()=>{
  soundtrack.visibility()
  if(document.hidden){board.clearHints();return}
  checkDate()
  hint()
})
window.addEventListener('storage',event=>{
  if(event.key===null||event.key===saveKey||event.key===saveKey+'.copy'){
    if((journal.read()?.revision??0)>save.revision)showConflict()
  }
})
window.addEventListener('pagehide',()=>{if(dirty&&!conflict)commit()})
window.addEventListener('pageshow',e=>{
  if(e.persisted&&(journal.read()?.revision??0)>save.revision)showConflict()
})
if(refresh(save)||!loaded||journal.warning)commit()
showRun()
scheduleDay()
