import test from 'node:test'
import assert from 'node:assert/strict'
import {levels} from '../src/core/levels'
import {start,play} from '../src/core/game'
import {MAIL} from '../src/core/types'
import {Soundtrack} from '../src/ui/audio'

test('wind chime launches a gust that pierces the first obstacle',()=>{
  const level=levels[7],r=start(level,8181)
  const chime=level.chimes[0]
  const target=chime+8
  r.level={...r.level,chimes:[chime]}
  r.ground[chime]='w';r.ground[target]='i'
  const ice=r.level.goals.findIndex(g=>g.key==='ice')
  if(ice>=0)r.left[ice]++
  const result=play(r,{type:'hammer',at:chime},1,true)
  assert.ok(result)
  const wave=result!.frames.find(frame=>frame.type==='gust')
  assert.ok(wave)
  assert.equal(wave!.source,chime)
  assert.ok(wave!.path!.includes(target))
  assert.deepEqual(wave!.damage,[target])
  assert.equal(result!.run.ground[target],'.')
  assert.equal(result!.gusts,1)
})

test('wind chime pushes a mail tile one cell when its ray has no obstacle',()=>{
  const level=levels[6],r=start(level,9191)
  const chime=level.chimes[0],mail=chime-1,empty=chime-2
  r.level={...r.level,chimes:[chime]}
  r.ground[chime]='w';r.board[mail]={id:++r.serial,color:MAIL};r.board[empty]=null
  const result=play(r,{type:'hammer',at:chime},1,true)!
  const wave=result.frames.find(frame=>frame.type==='gust')!
  assert.deepEqual(wave.path!.slice(0,2),[mail,empty])
  assert.equal(wave.board[empty]!.color,MAIL)
  assert.equal(wave.board[mail],null)
  assert.equal(result.gusts,1)
})

test('twin burrow swaps the entrance route with its exit after refill',()=>{
  const level=levels[10],r=start(level,7272)
  const [entry,exit]=level.portals[0]
  const result=play(r,{type:'hammer',at:entry},1,true)!
  const portal=result.frames.find(frame=>frame.type==='portal')
  const fall=result.frames.filter(frame=>frame.type==='fall').at(-1)
  assert.ok(portal&&fall)
  assert.equal(portal!.portals?.join(','),[entry,exit].join(','))
  assert.equal(portal!.board[exit]!.id,fall!.board[entry]!.id)
  assert.equal(portal!.board[entry]!.id,fall!.board[exit]!.id)
  assert.equal(result.portals,1)
})

class MockParam{
  value=0
  cancelScheduledValues(){return this}
  setValueAtTime(v:number){this.value=v;return this}
  linearRampToValueAtTime(v:number){this.value=v;return this}
  setTargetAtTime(v:number){this.value=v;return this}
}
class MockNode{
  gain=new MockParam();frequency=new MockParam();detune=new MockParam();Q=new MockParam()
  type='sine';threshold=new MockParam();knee=new MockParam();ratio=new MockParam();attack=new MockParam();release=new MockParam()
  connect<T>(node:T){return node}
  disconnect(){return this}
}
class MockOsc extends MockNode{
  onended?:()=>void
  start(){return this}
  stop(){this.onended?.();return this}
}
class MockBufferSource extends MockNode{
  buffer?:AudioBuffer
  onended?:()=>void
  start(){return this}
  stop(){this.onended?.();return this}
}
class MockBuffer{
  private data=new Float32Array(16)
  getChannelData(){return this.data}
}
class MockContext{
  static last:MockContext
  state:'running'|'suspended'='running'
  currentTime=1
  sampleRate=44100
  destination=new MockNode()
  nodes:MockNode[]=[]
  closed=false
  constructor(){MockContext.last=this}
  createGain(){const n=new MockNode();this.nodes.push(n);return n}
  createOscillator(){const n=new MockOsc();this.nodes.push(n);return n}
  createBufferSource(){const n=new MockBufferSource();this.nodes.push(n);return n}
  createBiquadFilter(){const n=new MockNode();this.nodes.push(n);return n}
  createDynamicsCompressor(){const n=new MockNode();this.nodes.push(n);return n}
  createBuffer(){return new MockBuffer() as unknown as AudioBuffer}
  resume(){this.state='running';return Promise.resolve()}
  suspend(){this.state='suspended';return Promise.resolve()}
  close(){this.closed=true;return Promise.resolve()}
}

test('soundtrack builds a compressed adaptive graph, mutes immediately, suspends and closes',async()=>{
  let nextTimer=0,cleared=0
  const oldWindow=(globalThis as {window?:unknown}).window
  const oldDocument=(globalThis as {document?:unknown}).document
  const oldClearInterval=globalThis.clearInterval
  const documentMock={hidden:false}
  Object.defineProperty(globalThis,'window',{configurable:true,value:{AudioContext:MockContext,setInterval:()=>++nextTimer}})
  Object.defineProperty(globalThis,'document',{configurable:true,value:documentMock})
  globalThis.clearInterval=((id:number)=>{cleared=id}) as typeof globalThis.clearInterval
  try{
    const settings={music:true,sound:true,help:true,reduce:false}
    const soundtrack=new Soundtrack(settings)
    soundtrack.setScene(4,false);soundtrack.wake();soundtrack.play('match',4)
    const ctx=MockContext.last
    assert.ok(ctx.nodes.some(n=>n.threshold?.value===-18))
    assert.ok(ctx.nodes.some(n=>n.type==='lowpass'&&n.frequency.value===7800))
    soundtrack.setScene(4,true)
    assert.ok(ctx.nodes.some(n=>n.type==='lowpass'&&n.frequency.value===6400))
    settings.music=false;settings.sound=false;soundtrack.sync()
    const gains=ctx.nodes.filter(n=>n.gain instanceof MockParam).map(n=>n.gain.value)
    assert.ok(gains.includes(0))
    documentMock.hidden=true;soundtrack.visibility();assert.equal(ctx.state,'suspended')
    documentMock.hidden=false;soundtrack.visibility();assert.equal(ctx.state,'running')
    soundtrack.close();assert.equal(ctx.closed,true)
    // The production class clears its interval before closing the context.
    assert.equal(cleared,1)
  }finally{
    globalThis.clearInterval=oldClearInterval
    if(oldWindow===undefined)delete (globalThis as {window?:unknown}).window
    else Object.defineProperty(globalThis,'window',{configurable:true,value:oldWindow})
    if(oldDocument===undefined)delete (globalThis as {document?:unknown}).document
    else Object.defineProperty(globalThis,'document',{configurable:true,value:oldDocument})
  }
})
