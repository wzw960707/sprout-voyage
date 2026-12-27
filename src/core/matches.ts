import { type Board, type Run, type Power, type Direction,N,MAIL,near,inside,row,random } from './types'

const indexes=Array.from({length:N},(_,i)=>i)
export const rows=indexes.map(i=>indexes.map(j=>i*N+j))
export const cols=indexes.map(i=>indexes.map(j=>j*N+i))
export const lanes:Record<Direction,number[][]>={down:cols,up:cols.map(c=>[...c].reverse()),left:rows.map(c=>[...c].reverse()),right:rows}
// A prism has no visible pet color and cannot complete an ordinary line.
const color=(b:Board,i:number)=>b[i]?.power==='prism'?-1:b[i]?.color ?? -1
function same(b:Board,i:number,step:number){
  const c=color(b,i)
  if(c<0 || c>=MAIL)return false
  const lo=step===1?i%N:row(i), hi=N-1-lo
  return (lo>1&&color(b,i-step)===c&&color(b,i-step*2)===c)||
    (hi>1&&color(b,i+step)===c&&color(b,i+step*2)===c)||
    (lo>0&&hi>0&&color(b,i-step)===c&&color(b,i+step)===c)
}
export function aligns(b:Board,i:number){return same(b,i,1)||same(b,i,N)}
export function canSwap(b:Board,i:number,j:number){
  const x=b[i],y=b[j]
  if(!inside(i)||!inside(j)||!x||!y||!near(i,j))return false
  if((x.color===MAIL)!==(y.color===MAIL))return true
  if(x.power&&y.power)return true
  if((x.power==='prism'||y.power==='prism') && x.color!==MAIL && y.color!==MAIL)return true
  if(x.color===y.color)return false
  b[i]=y;b[j]=x
  const ok=aligns(b,i)||aligns(b,j)
  b[i]=x;b[j]=y
  return ok
}
export function moves(b:Board, first=false) {
  const result:[number,number][]=[]
  for(let i=0;i<b.length;i++)for(const j of [i+1,i+N])if(canSwap(b,i,j)){
    result.push([i,j]); if(first)return result
  }
  return result
}
type Group = { cells:Set<number>, cross:boolean, max:number, line:Power, joint:number }
export function groups(b:Board) {
  const result:Group[]=[]
  for(const [lines,p] of [[rows,'row'],[cols,'col']] as const){
    for(const line of lines){
      let a=0
      while(a<N){
        let z=a+1
        const c=color(b,line[a])
        while(z<N&&color(b,line[z])===c) z++
        if(c>=0&&c<MAIL&&z-a>=3){
          const g:Group={cells:new Set(line.slice(a,z)),cross:false,max:z-a,line:p,joint:line[(z+a)>>1]}
          for(let k=result.length-1;k>=0;k--){
            const h=result[k], common=[...h.cells].find(i=>g.cells.has(i))
            if(common===undefined)continue
            h.cells.forEach(i=>g.cells.add(i))
            g.cross=true; g.max=Math.max(g.max,h.max); g.joint=common
            result.splice(k,1)
          }
          result.push(g)
        }
        a=z
      }
    }
  }
  return result
}
export function tile(r:Run,c=Math.floor(random(r)*r.level.colors)){
  return {color:c,id:++r.serial}
}
export function fill(r:Run,keep=false){
  const b=r.board
  const fixed=b.map(t=>keep&&(t?.color===MAIL||!!t?.power))
  for(let tries=0;tries<100;tries++){
    if(tries===24)fixed.forEach((_,i)=>fixed[i]=b[i]?.color===MAIL)
    for(let i=0;i<64;i++)if(!fixed[i])b[i]=null
    for(let i=0;i<64;i++){
      if(r.ground[i]==='#'||fixed[i])continue
      const t=b[i]=tile(r)
      for(let k=0;k<r.level.colors&&aligns(b,i);k++) t.color=(t.color+1)%r.level.colors
    }
    if(!groups(b).length&&moves(b,true).length)return
  }
  throw Error('棋盘缺少可行布局')
}
// First try a true permutation. Fixed letters stay in their lanes.
export function remix(r:Run){
  const b=r.board, slots=b.flatMap((t,i)=>t&&t.color!==MAIL?[i]:[])
  for(let t=0;t<48;t++){
    for(let k=slots.length-1;k>0;k--){
      const a=slots[k],c=slots[Math.floor(random(r)*(k+1))]
      ;[b[a],b[c]]=[b[c],b[a]]
    }
    if(!groups(b).length && moves(b,true).length)return
  }
  fill(r,true)
}
