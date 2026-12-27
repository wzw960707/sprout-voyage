import {N,MAIL,pets,near,inside,type Run,type Board,type Wave,type Direction,type Tile} from '../core/types'
import {moves} from '../core/matches'
import {play} from '../core/game'
import {Effects} from './effects'
import {art} from './icons'
import type {Soundtrack} from './audio'
const axis=(i:number)=>[i%N,Math.floor(i/N)]
const source=(t:Tile)=>t.color===MAIL?'mail':t.power==='prism'?'prism':'pet'+t.color
const vector:Record<Direction,number[]>={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]}
const url=(t:Tile)=>import.meta.env.BASE_URL+'art/'+source(t)+'.webp'
const wait=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))
const fly=(node:Element,frames:Keyframe[],duration:number,easing='ease-in-out')=>{
  const animation=node.animate(frames,{duration,easing})
  return animation.finished.catch(()=>{})
}
const powers={row:'横向冲刺',col:'纵向冲刺',bomb:'爆破',prism:'虹球'}
const groundLabels:Record<string,string>={i:'冰晶',I:'双层冰',b:'花苞',c:'云怪',C:'雷云',w:'风铃格',p:'树洞入口',q:'树洞出口'}
export type HintChoice={pair:[number,number],target:number,special:number,score:number}
/**
 * Ranks only currently legal, visible swaps. Target progress is deliberately
 * the first sort key so a useful delivery or weak-point hit wins over a large
 * but irrelevant chain.
 */
export function rankHintMoves(r:Run):HintChoice[]{
  return moves(r.board).map(pair=>{
    const result=play(r,{type:'swap',a:pair[0],b:pair[1]},1)
    if(!result)return {pair,target:-1,special:-1,score:-Infinity}
    const after=result.run
    let target=0
    r.level.goals.forEach((goal,i)=>{
      const progress=Math.max(0,r.left[i]-after.left[i])
      if(!progress)return
      // Mail, the next song note and the current boss weakness are visible
      // in the HUD, so they receive a clear priority within target progress.
      const weight=goal.key==='mail'||goal.key==='song'||goal.key==='boss'?100:10
      target+=progress*weight
    })
    const special=result.powers+result.frames.reduce((n,w)=>n+w.made.length,0)
    return {pair,target,special,score:Math.max(0,after.score-r.score)}
  }).sort((a,b)=>b.target-a.target||b.special-a.special||b.score-a.score||a.pair[0]-b.pair[0]||a.pair[1]-b.pair[1])
}
export class Playfield{
  private floor:HTMLDivElement[]=[]
  private overlay:HTMLDivElement[]=[]
  private tiles=new Map<number,HTMLDivElement>()
  private rack:HTMLElement
  private recycle:HTMLDivElement[]=[]
  private cursor=-1
  private board:Board=[]
  private ground:string[]=[]
  private active=-1
  private gesture?:{x:number,y:number,i:number,id:number}
  private hints:number[]=[]
  private hintTimer=0
  fx:Effects
  locked=false
  reduced=false
  constructor(public el:HTMLElement,private sound:Soundtrack,private input:(i:number,j?:number)=>void){
    this.fx=new Effects(el.querySelector('canvas')!)
    this.rack=el.querySelector('#tiles')!
    for(let i=0;i<N*N;i++){
      const cell=document.createElement('div'),soil=document.createElement('div')
      cell.setAttribute('role','gridcell');cell.id='cell-'+i
      el.querySelector('#floor')!.append(cell)
      el.querySelector('#terrain')!.append(soil)
      this.floor.push(cell);this.overlay.push(soil)
    }
    el.addEventListener('pointerdown',ev=>{
      if(this.locked){this.blockedFeedback();return}
      if(this.gesture||ev.button!==0)return
      const i=this.at(ev)
      if(!this.board[i])return
      this.cursor=-1;this.clearHints()
      this.gesture={i,id:ev.pointerId,x:ev.clientX,y:ev.clientY}
      el.setPointerCapture(ev.pointerId)
    })
    const drag=(ev:PointerEvent,finish:boolean)=>{
      const v=this.gesture
      if(!v||v.id!==ev.pointerId||this.locked)return
      const dx=ev.clientX-v.x,dy=ev.clientY-v.y
      const far=Math.max(Math.abs(dx),Math.abs(dy))>=el.clientWidth/N*.28
      if(!far&&!finish)return
      this.gesture=undefined
      if(far){
        const k=v.i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*N)
        if(inside(k)&&near(v.i,k)&&this.board[k])this.input(v.i,k)
      }else this.input(v.i)
    }
    el.addEventListener('pointermove',ev=>drag(ev,false))
    el.addEventListener('pointerup',ev=>drag(ev,true))
    el.addEventListener('lostpointercapture',()=>this.gesture=undefined)
    el.addEventListener('pointercancel',()=>this.gesture=undefined)
    el.addEventListener('keydown',e=>{
      const map:Record<string,number>={ArrowUp:-N,ArrowDown:N,ArrowLeft:-1,ArrowRight:1}
      if(this.locked){this.blockedFeedback();return}
      if((!(e.key in map)&&e.key!==' '&&e.key!=='Enter'))return
      e.preventDefault()
      if(this.cursor<0)this.cursor=this.board.findIndex(Boolean)
      const j=this.cursor+map[e.key]
      if(e.key in map){
        if(inside(j)&&near(this.cursor,j))this.cursor=j
      }else if(this.board[this.cursor])this.input(this.cursor)
      this.mark()
    })
    el.addEventListener('blur',()=>{this.cursor=-1;this.mark()})
    window.addEventListener('resize',()=>this.fx.resize())
  }
  private blockedFeedback(){
    this.el.classList.remove('blocked-tap')
    void this.el.offsetWidth
    this.el.classList.add('blocked-tap')
    window.setTimeout(()=>this.el.classList.remove('blocked-tap'),180)
  }
  private at(ev:PointerEvent){
    const box=this.el.getBoundingClientRect()
    return Math.floor((ev.clientY-box.top)*N/box.height)*N+Math.floor((ev.clientX-box.left)*N/box.width)
  }
  private node(t:Tile,i:number){
    let node=this.tiles.get(t.id)
    if(!node){
      node=this.recycle.pop()||document.createElement('div')
      if(!node.firstElementChild)node.append(new Image())
      node.className='tile';this.rack.append(node);this.tiles.set(t.id,node)
    }
    const [x,y]=axis(i),img=node.firstElementChild as HTMLImageElement
    const src=url(t)
    if(img.getAttribute('src')!==src){img.src=src;img.alt=''}
    if(t.power)node.dataset.power=t.power
    else delete node.dataset.power
    node.dataset.index=String(i)
    node.style.setProperty('--col',String(x));node.style.setProperty('--row',String(y))
    return node
  }
  paint(board:Board,ground:string[]){
    const keep=new Set(board.map(t=>t?.id))
    this.tiles.forEach((el,key)=>{
      if(keep.has(key))return
      el.remove();this.tiles.delete(key);this.recycle.push(el)
    })
    for(let i=0;i<board.length;i++){
      const t=board[i],s=ground[i],f=this.floor[i]
      if(t)this.node(t,i)
      if(s!==this.ground[i]){
        const soil=this.overlay[i]
        soil.className='soil '+s
        soil.innerHTML=s==='b'?art('bud'):'cC'.includes(s)?art('cloud'):s==='w'?art('chime','风铃格'):['p','q'].includes(s)?art('burrow',s==='p'?'树洞入口':'树洞出口'):''
        f.className='cell '+(s==='#'?'hole':(i+Math.floor(i/N))%2?'odd':'')
      }
      const label=t?(t.power==='prism'?powers.prism:(t.color===MAIL?'飞信':pets[t.color])+(t.power?powers[t.power]:''))+(groundLabels[s]||''):'空洞'
      f.setAttribute('aria-label',(Math.floor(i/N)+1)+'行'+(i%N+1)+'列 '+label)
    }
    this.board=board;this.ground=ground;this.mark()
  }
  select(i:number){this.clearHints();this.active=i;this.mark()}
  private mark(){
    this.floor.forEach((n,i)=>{
      n.classList.toggle('pick',this.active===i)
      n.classList.toggle('cursor',this.cursor===i)
      n.classList.toggle('hint',this.hints.includes(i))
      const t=this.board[i],tile=t&&this.tiles.get(t.id)
      if(tile){
        tile.classList.toggle('pick',this.active===i)
        tile.classList.toggle('hint',this.hints.includes(i))
      }
    })
    if(this.cursor>=0)this.el.setAttribute('aria-activedescendant','cell-'+this.cursor)
    else this.el.removeAttribute('aria-activedescendant')
  }
  clearHints(){clearTimeout(this.hintTimer);this.hints=[];this.mark()}
  hint(r:Run){
    this.clearHints()
    if(r.status!=='playing'||this.locked)return
    this.hintTimer=window.setTimeout(()=>{
      if(this.active>=0||this.locked||document.hidden)return
      const ranked=rankHintMoves(r)
      this.hints=ranked[0]?.pair||[]
      this.hints.forEach((i,k)=>{
        const j=this.hints[1-k],t=this.tiles.get(this.board[i]!.id)!
        t.style.setProperty('--dx',(j%N-i%N)*9+'%')
        t.style.setProperty('--dy',(Math.floor(j/N)-Math.floor(i/N))*9+'%')
      })
      this.mark()
    },r.turns===0&&r.level.id===1?4600:7900)
  }
  lock(yes:boolean){this.locked=yes;this.gesture=undefined;this.el.classList.toggle('locked',yes)}
  async invalid(a:number,b:number){
    this.sound.play('oops')
    if(this.reduced)return
    await Promise.all([a,b].map((i,k)=>{
      const j=k?a:b,dx=j%N-i%N,dy=Math.floor(j/N)-Math.floor(i/N)
      const img=this.tiles.get(this.board[i]!.id)!.firstElementChild!
      return fly(img,[{transform:'none'},{transform:'translate('+dx*89+'%,'+dy*89+'%)'},{transform:'none'}],264)
    }))
  }
  async animate(w:Wave){
    const speed=w.depth>1?Math.max(.55,1-(w.depth-1)*.1):1
    if(w.type==='swap')this.sound.play('swap')
    if(w.type==='clear')this.sound.play('match',w.depth)
    if(w.type==='storm')this.sound.play('hit')
    if(w.sent.length)this.sound.play('mail')
    if(this.reduced){this.paint(w.board,w.ground);return}
    if(w.type==='clear'){
      const jobs=w.hit.map(i=>{
        const t=this.board[i]!
        this.fx.burst(i,t.color,w.hit.length>14?6:10)
        return fly(this.tiles.get(t.id)!.firstElementChild!,
          [{scale:'1',filter:'brightness(1)'},{scale:'1.18',offset:.35,opacity:1,filter:'brightness(1.35)'},{translate:'0 -12%',scale:'.12',opacity:0}],145*speed)
      })
      await Promise.all(jobs)
      this.paint(w.board,w.ground)
      w.made.forEach(i=>{void fly(this.tiles.get(w.board[i]!.id)!.firstElementChild!,[{translate:'0 12%',scale:'.75',opacity:.5},{translate:'0 -8%',scale:'1.2',opacity:1},{translate:'0 0',scale:'1'}],285,'cubic-bezier(.18,1.35,.4,1)')})
    }else if(w.type==='gust'){
      this.fx.gust(w)
      this.paint(w.board,w.ground)
      if(!this.reduced)await wait(230)
    }else if(w.type==='portal'){
      const pairs=w.portals||[]
      this.paint(w.board,w.ground)
      if(!this.reduced){
        const jobs:Promise<unknown>[]=[]
        for(let i=0;i<pairs.length;i+=2){
          const from=pairs[i],to=pairs[i+1],t=w.board[to]
          if(!t)continue
          const node=this.tiles.get(t.id)?.firstElementChild
          if(!node)continue
          const dx=(from%N-to%N)*100,dy=(Math.floor(from/N)-Math.floor(to/N))*100
          jobs.push(fly(node,[{translate:dx+'% '+dy+'%',scale:'.72',opacity:.4},{translate:'0 0',scale:'1.08',opacity:1}],330,'cubic-bezier(.18,1.25,.35,1)'))
        }
        await Promise.all(jobs)
      }
    }else if(w.type==='storm'){
      this.paint(w.board,w.ground)
      await wait(150)
    }else{
      const prev=new Map(this.board.map((t,i)=>[t?.id,i]))
      this.paint(w.board,w.ground)
      const jobs:Promise<unknown>[]=[]
      w.board.forEach((t,i)=>{
        if(!t||prev.get(t.id)===i)return
        const from=prev.get(t.id),[x,y]=axis(i),[dx,dy]=vector[w.wind]
        const travel=dx?(dx>0?x+1:N-x):(dy>0?y+1:N-y)
        const [sx,sy]=from===undefined?[x-dx*travel,y-dy*travel]:axis(from)
        const offset='translate('+(sx-x)*100+'%,'+(sy-y)*100+'%)'
        const el=this.tiles.get(t.id)!
        const keys:Keyframe[]=[{translate:(sx-x)*100+'% '+(sy-y)*100+'%',opacity:from===undefined?0:1}]
        if(w.type==='fall')keys.push({translate:dx*5+'% '+dy*5+'%',opacity:1,offset:.82,scale:'1.025 .96'})
        keys.push({translate:'0 0',opacity:1,scale:'1'})
        if(offset!=='translate(0%,0%)')jobs.push(fly(el,keys,(w.type==='swap'?132:w.type==='mix'?315:Math.min(303,166+travel*18))*speed,'cubic-bezier(.3,.04,.43,1)'))
      })
      await Promise.all(jobs)
    }
    if(w.type==='clear'&&w.depth>1)this.fx.combo(w.depth)
    this.fx.fly(w)
  }
}
