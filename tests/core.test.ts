import test from 'node:test'
import assert from 'node:assert/strict'
import {levels} from '../src/core/levels'
import {start,play} from '../src/core/game'
import {canSwap,groups,moves} from '../src/core/matches'
import {capacity} from '../src/core/types'
import {applyResult,claim,makeSave} from '../src/game/progress'
import {Journal,decode} from '../src/game/storage'

test('all authored levels have distinct targets and a playable initial board',()=>{
  assert.equal(levels.length,36)
  const signatures=new Set<string>()
  for(const level of levels){
    assert.ok(level.goals.length>0,level.name)
    const signature=level.terrain+'|'+level.goals.map(x=>x.key+':'+x.count).join(',')+'|'+level.wind.join('')
    assert.ok(!signatures.has(signature),'duplicate level '+level.id)
    signatures.add(signature)
    const run=start(level,0x44aa+level.id)
    assert.equal(run.board.length,64)
    assert.equal(groups(run.board).length,0,level.name)
    assert.ok(moves(run.board,true).length>0,level.name)
  }
})
test('invalid swaps do not mutate and valid swaps emit a replayable result',()=>{
  const run=start(levels[0],1234)
  let invalid:[number,number]|undefined
  for(let a=0;a<64&&!invalid;a++)for(const b of [a+1,a+8])if(b<64&&run.board[a]&&run.board[b]&&!canSwap(run.board,a,b))invalid=[a,b]
  assert.ok(invalid)
  const before=JSON.stringify(run.board)
  assert.equal(play(run,{type:'swap',a:invalid![0],b:invalid![1]}),null)
  assert.equal(JSON.stringify(run.board),before)
  const [a,b]=moves(run.board)[0]
  const result=play(run,{type:'swap',a,b},1,true)
  assert.ok(result)
  assert.ok(result!.frames.length>=2)
  assert.equal(result!.run.moves,run.moves-1)
  assert.equal(result!.run.status,'playing')
})
test('special objectives, wind and tool actions are bounded and spend one turn only when expected',()=>{
  const run=start(levels[4],9876)
  const [a,b]=moves(run.board)[0]
  const result=play(run,{type:'swap',a,b,wind:'left'},1,false)
  assert.ok(result)
  assert.ok(result!.run.energy<=capacity)
  const at=result!.run.board.findIndex(t=>!!t&&t.color!==6)
  const tool=play(result!.run,{type:'hammer',at},1,false)
  assert.ok(tool)
  assert.equal(tool!.run.moves,result!.run.moves)
})
test('rewards are idempotent and claimed tasks cannot be claimed twice',()=>{
  const p=makeSave(start(levels[0],31))
  const [a,b]=moves(p.run.board)[0]
  const old=p.run
  const result=play(old,{type:'swap',a,b},1,false)!
  assert.equal(applyResult(p,old,result),true)
  assert.equal(applyResult(p,old,result),false)
  p.calendar.all.stats.wins=1
  assert.equal(claim(p,'all','first'),true)
  const coins=p.coins
  assert.equal(claim(p,'all','first'),false)
  assert.equal(p.coins,coins)
})
test('journal keeps a copy and rejects tampered progress',()=>{
  const store=new Map<string,string>()
  Object.defineProperty(globalThis,'localStorage',{value:{
    getItem:(k:string)=>store.get(k)||null,setItem:(k:string,v:string)=>store.set(k,v),
    removeItem:(k:string)=>store.delete(k)
  },configurable:true})
  const j=new Journal(levels.length),p=makeSave(start(levels[0],9))
  assert.equal(j.commit(p),true)
  assert.ok(j.read())
  const raw=store.get('sprout.journey.v1')!
  assert.ok(decode(raw,levels.length))
  const bad=JSON.parse(raw);bad.coins=-1
  assert.equal(decode(JSON.stringify(bad),levels.length),null)
  store.set('sprout.journey.v1',JSON.stringify(bad))
  assert.ok(j.read())
  assert.match(j.warning,/安全副本/)
})
