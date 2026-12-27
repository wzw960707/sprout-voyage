import {N, MAIL, capacity, random, natural, weakness, remaining, note, row, adjacent, inside,
  type Level,type Run,type Action,type Result,type Power,type Wave,type Goal,type Direction} from './types'
import {canSwap,rows,cols,lanes,groups,fill,remix,moves,tile} from './matches'

export function start(level:Level,seed:number,day=''):Run{
  const r:Run={level,seed:seed>>>0,serial:0,mode:day?'daily':'story',day,
    board:Array(64).fill(null),ground:level.terrain.split(''),left:level.goals.map(g=>g.count),
    moves:level.steps,turns:0,status:'playing',score:0,phase:0,bestChain:0,energy:0,stars:0}
  fill(r)
  for(const i of level.letters) r.board[i]=tile(r,MAIL)
  if(!moves(r.board,true).length)remix(r)
  return r
}
function reduce(r:Run,key:Goal,n=1){
  const i=r.level.goals.findIndex(g=>g.key===key)
  if(i!==-1)r.left[i]=Math.max(0,r.left[i]-n)
}
function drop(r:Run,d:Direction) {
  const sent:number[]=[]
  for(const line of lanes[d]){
    const usable=line.filter(i=>r.ground[i]!=='#')
    const items=usable.map(i=>r.board[i]).filter(t=>!!t)
    while(items.at(-1)?.color===MAIL){
      sent.push(usable[usable.length-1]);items.pop();reduce(r,'mail')
    }
    let k=items.length
    for(let j=usable.length-1;j>=0;j--)r.board[usable[j]]=k?items[--k]:tile(r)
  }
  return sent
}
const directionStep=(i:number,d:Direction)=>{
  const x=i%N,y=row(i)
  if(d==='left')return x?i-1:undefined
  if(d==='right')return x<N-1?i+1:undefined
  if(d==='up')return y?i-N:undefined
  return y<N-1?i+N:undefined
}
const terrainObstacle=(s:string)=>'iIbBcC'.includes(s)
function groundDamage(r:Run,i:number,result:Result){
  const old=r.ground[i]
  if(!terrainObstacle(old))return false
  r.ground[i]=cracks[old]
  if(old==='i'||old==='I'){reduce(r,'ice');result.ice++}
  if(old==='b'){reduce(r,'bud');result.flowers++}
  // A thick雷云 becomes a normal cloud on its first hit. Only the final
  // normal-cloud hit completes the objective, matching the authored goal.
  if(old==='c'){reduce(r,'cloud');result.clouds++}
  return true
}
type Gust={source:number,path:number[],target?:number,pushed?:[number,number]}
function gustFromChime(r:Run,source:number,d:Direction):Gust{
  const path:number[]=[]
  let at=directionStep(source,d)
  while(at!==undefined){
    if(r.ground[at]==='#')break
    path.push(at)
    if(terrainObstacle(r.ground[at]))return {source,path,target:at}
    at=directionStep(at,d)
  }
  // If the wave reaches no obstacle, it gives one mail a small, readable nudge.
  for(const i of path){
    const t=r.board[i]
    if(t?.color!==MAIL)continue
    const next=directionStep(i,d)
    if(next!==undefined&&r.ground[next]!=='#'&&!r.board[next]){
      r.board[next]=t;r.board[i]=null
      return {source,path,pushed:[i,next]}
    }
    break
  }
  return {source,path}
}
function portalTravel(r:Run,d:Direction,before:number[]){
  const moved:number[]=[]
  for(const [[entry,exit],previous] of r.level.portals.map((pair,i)=>[pair,before[i]] as const)){
    const t=r.board[entry]
    if(!t||t.id===previous||r.ground[entry]==='#'||r.ground[exit]==='#')continue
    // A portal is one-way for a refill. Swapping the displaced tile preserves
    // the board's stable IDs while making the exit a genuine alternate route.
    ;[r.board[entry],r.board[exit]]=[r.board[exit],t]
    moved.push(entry,exit)
  }
  return moved
}
function area(i:number,radius=1){
  return rows.slice(Math.max(0,row(i)-radius),row(i)+radius+1)
    .flatMap(line=>line.slice(Math.max(0,i%N-radius),i%N+radius+1))
}
const cracks:Record<string,string>={I:'i',i:'.',b:'.',C:'c',c:'.'}
export function play(prev:Run,action:Action,rank=1,animate=true):Result|null {
  if(prev.status!=='playing')return null
  const r:Run={...prev,board:prev.board.slice(),ground:prev.ground.slice(),left:prev.left.slice()}
  const result:Result={run:r,frames:[],collected:Array(6).fill(0),powers:0,chain:0,sent:0,ice:0,flowers:0,clouds:0,gusts:0,portals:0,remixed:false}
  if(action.type!=='swap')result.tool=action.type
  let d=natural(r)
  const b=r.board
  const frame=(type:Wave['type'],data:Partial<Wave>={})=>{
    if(animate) result.frames.push({type,board:b.slice(),ground:r.ground.slice(),hit:[],damage:[],made:[],sent:[],depth:result.chain,points:0,boss:0,wind:d,...data})
  }
  const initial=new Set<number>()
  let priority:number[]=[], paired=false, superPair=false, combinedLines=false
  if(action.type==='shuffle'){
    remix(r);frame('mix');return result
  }else if(action.type==='swap'){
    const {a,b:j,wind}=action
    if(!canSwap(b,a,j))return null
    if(wind && r.energy>=capacity){r.energy=0;d=wind}
    ;[b[a],b[j]]=[b[j],b[a]]
    r.moves--;r.turns++
    frame('swap');priority=[j,a]
    const x=b[a]!,y=b[j]!
    paired=!!(x.power&&y.power)
    if(x.color===MAIL||y.color===MAIL){
      const sent=drop(r,d);result.sent+=sent.length;r.score+=sent.length*150
      if(sent.length)frame('fall',{sent})
    }else if(x.power==='prism'||y.power==='prism'){
      const other=x.power==='prism'?y:x
      superPair=other.power==='prism'
      initial.add(a);initial.add(j)
      b.forEach((t,i)=>{
        if(t && t.color!==MAIL && (superPair||(t.color===other.color&&t.power!=='prism'))){
          initial.add(i)
          if(paired&&!superPair && !t.power)b[i]={...t,power:other.power}
        }
      })
    }else if(paired){
      combinedLines=true
      const blast=x.power==='bomb'&&y.power==='bomb'
      const lines=x.power==='bomb'||y.power==='bomb'?1:0
      if(blast) area(j,2).forEach(i=>initial.add(i))
      else for(let k=-lines;k<=lines;k++){
        rows[row(j)+k]?.forEach(i=>initial.add(i));cols[j%N+k]?.forEach(i=>initial.add(i))
      }
      initial.add(a);initial.add(j)
    }
  }else{
    const t=b[action.at]
    if(!t||t.color===MAIL||!inside(action.at)||(t.power==='prism'&&action.type==='wand'))return null
    if(action.type==='hammer')initial.add(action.at)
    else b.forEach((p,i)=>{if(p?.color===t.color&&p.power!=='prism')initial.add(i)})
  }
  for(let depth=1;depth<=64;depth++){
    const hits=depth===1?new Set(initial):new Set<number>()
    const born=new Map<number,Power>()
    for(const g of groups(b)){
      g.cells.forEach(i=>hits.add(i))
      const power=g.max>=5?'prism':g.cross?'bomb':g.max>=4?g.line:undefined
      if(power && !(depth===1&&paired)){
        const at=[...priority,g.joint,...g.cells].find(i=>g.cells.has(i)&&!b[i]?.power&&!initial.has(i))
        if(at!==undefined)born.set(at,power)
      }
    }
    priority=[]
    if(!hits.size)break
    result.chain=depth
    // Iteration also visits elements added by chained powers, once per cell.
    const add=(i:number)=>{if(b[i]&&b[i]?.color!==MAIL){born.delete(i);hits.add(i)}}
    let blasts=0
    for(const i of hits){
      const t=b[i]
      if(!t?.power)continue
      blasts++
      // The two initiators already supplied the combined footprint.
      if(depth===1&&combinedLines&&action.type==='swap'&&(i===action.a||i===action.b))continue
      if(t.power==='row')rows[row(i)].forEach(add)
      if(t.power==='col')cols[i%N].forEach(add)
      if(t.power==='bomb')area(i).forEach(add)
      if(t.power==='prism'&&!(depth===1&&action.type==='swap'&&
        (i===action.a||i===action.b)&&initial.size>1)){
        const counts=Array(r.level.colors).fill(0)
        for(const pet of b)if(pet&&pet.color!==MAIL&&pet.power!=='prism')counts[pet.color]++
        const most=counts.indexOf(Math.max(...counts))
        b.forEach((p,k)=>{if(p?.color===most&&p.power!=='prism')add(k)})
      }
    }
    const damage=new Set<number>(), hit:number[]=[], colors:number[]=Array(6).fill(0)
    for(const i of hits){
      const t=b[i]
      if(!t||t.color===MAIL)continue
      if('iI'.includes(r.ground[i]))damage.add(i)
      for(const j of [i,...adjacent(i)])if('bcC'.includes(r.ground[j]))damage.add(j)
      if(born.has(i)){b[i]={...t,power:born.get(i)};continue}
      hit.push(i);b[i]=null
      if(t.power!=='prism'){colors[t.color]++;result.collected[t.color]++}
    }
    colors.forEach((n,c)=>reduce(r,c,n))
    const available=colors.slice()
    while(remaining(r,'song') && available[note(r)]>0){available[note(r)]--;reduce(r,'song')}
    let boss=0
    if(remaining(r,'boss')){
      boss=Math.min(remaining(r,'boss'),colors[weakness(r)]+blasts)
      if(boss){reduce(r,'boss',boss);r.phase++}
    }
    for(const i of damage)groundDamage(r,i,result)
    result.powers+=blasts;reduce(r,'power',blasts)
    const points=(hit.length*10+damage.size*15+boss*10+blasts*50+born.size*25)*Math.min(8,depth)
    r.score+=points
    r.energy=Math.min(capacity,r.energy+hit.length+Math.max(0,rank-1)+blasts*2)
    frame('clear',{hit,made:[...born.keys()],damage:[...damage],points,boss})
    const gusts:Gust[]=[]
    for(const source of [...new Set(hit.filter(i=>r.level.chimes.includes(i)))]){
      const gust=gustFromChime(r,source,d)
      gusts.push(gust);result.gusts++
      if(gust.target!==undefined)groundDamage(r,gust.target,result)
    }
    for(const gust of gusts){
      frame('gust',{source:gust.source,path:gust.path,damage:gust.target===undefined?[]:[gust.target]})
    }
    const portalEntrances=r.level.portals.map(([entry])=>r.board[entry]?.id??0)
    const sent=drop(r,d)
    result.sent+=sent.length;r.score+=sent.length*150
    frame('fall',{sent})
    const portals=portalTravel(r,d,portalEntrances)
    if(portals.length){
      result.portals+=portals.length/2
      frame('portal',{portals})
    }
  }
  r.bestChain=Math.max(result.chain,r.bestChain)
  if(r.left.every(n=>!n)){
    r.status='won';r.stars=r.moves>=Math.ceil(r.level.steps*0.32)?3:r.moves>=Math.ceil(r.level.steps*0.12)?2:1
    r.score+=r.moves*50
  }else if(!r.moves) r.status='lost'
  else{
    if(action.type==='swap'&&remaining(r,'boss')&&r.level.storm&&r.turns%r.level.storm===0){
      const cells=r.ground.flatMap((v,i)=>v==='.'&&b[i]?.color!==MAIL?[i]:[])
      if(cells.length){
        const at=cells[Math.floor(random(r)*cells.length)]
        r.ground[at]='i'
        const key=r.level.goals.findIndex(g=>g.key==='ice')
        if(key>=0)r.left[key]++
        frame('storm',{damage:[at]})
      }
    }
    if(!moves(b,true).length||groups(b).length){remix(r);result.remixed=true;frame('mix')}
  }
  return result
}
