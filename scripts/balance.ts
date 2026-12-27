import {levels} from '../src/core/levels'
import {start,play} from '../src/core/game'
import {moves} from '../src/core/matches'
import {type Run,type Action,MAIL,random,natural,capacity,directions} from '../src/core/types'

export function choose(r:Run, rng:{seed:number}, strength=1):Action{
  const list=moves(r.board)
  const values=(s:Run)=>s.left.reduce((n,l,i)=>{
    const key=s.level.goals[i].key
    const weight=key==='mail'?7:key==='ice'||key==='cloud'?5:key==='power'?4:1
    return n+weight*l
  },0)
  const old=values(r)
  let best=-Infinity, move:Action={type:'swap',a:0,b:0}
  for(const [a,b] of list){
    for(const wind of (r.energy===capacity&&r.level.letters.length&&strength>0.6?[...directions]:[undefined])){
      const next:Action={type:'swap',a,b,wind}
      const res=play(r,next,1,false)!
      const line=res.run
      const mail=line.board.reduce((v,t,i)=>{
        if(t?.color!==MAIL)return v
        const d=wind||natural(r)
        return v+({down:Math.floor(i/8),up:7-Math.floor(i/8),left:7-i%8,right:i%8})[d]
      },0)
      const score=(old-values(line))*10+res.powers+mail*2+(line.score-r.score)*0.012+(wind?-1:0)+random(rng)*2
      if(score>best){best=score;move=next}
    }
  }
  if(random(rng)>strength){
    const [a,b]=list[Math.floor(random(rng)*list.length)]
    return {type:'swap',a,b}
  }
  return move
}
if(process.argv[1]?.endsWith('balance.ts')){
  const n=Number(process.argv[2]||15),rate=Number(process.argv[3]||0.66)
  let total=0
  for(const level of levels){
    let win=0,steps=0,stars=0
    for(let i=0;i<n;i++){
      const rng={seed:32145+2048*i+level.id}
      let r=start(level,rng.seed)
      while(r.status==='playing')r=play(r,choose(r,rng,rate),1,false)!.run
      if(r.status==='won'){win++;stars+=r.stars;steps+=r.turns}
    }
    total+=win
    console.log(level.id,level.name,win+'/'+n,'avg steps', (steps/win).toFixed(1),'stars',(stars/win).toFixed(1))
  }
  console.log('total',total,'/',n*levels.length)
}
