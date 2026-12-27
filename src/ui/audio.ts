import type {Settings} from '../game/progress'

type Sound='tap'|'swap'|'oops'|'match'|'wind'|'tool'|'win'|'lost'|'buy'|'boss'|'mail'|'hit'|'gust'|'portal'
const notes:Record<Sound,number[]>={
  tap:[76],swap:[69,76],oops:[56,51],match:[72,79,84],wind:[60,65,69,74,81],
  tool:[67,74,86],win:[65,69,72,76,77,84],lost:[72,67,65,62],buy:[79,84],
  boss:[50,43,38],mail:[79,81,86],hit:[57,52],gust:[72,79,86,91],portal:[60,67,72,79]
}

// A 144-beat form gives the ear an A section, a contrasting B section and a
// short bridge before returning to the opening phrase.
const A=[76,79,81,0,79,76,0,72,74,0,77,79,74,0,72,0,69,72,76,81,0,79,76,0,74,71,67,0,69,71,74,0]
const B=[84,0,81,79,76,0,79,81,83,0,79,76,74,0,71,74,76,79,84,0,86,84,81,0,79,76,74,0,72,74,76,0]
const BRIDGE=[69,0,72,74,76,0,79,81,84,0,81,79,76,0,72,69]
const tune=[...A,...B,...BRIDGE,...A,...B]
const harmony=[[48,55,64],[50,57,65],[45,52,60],[43,50,59],[48,55,64],[41,48,57],[45,52,60],[43,50,59],
  [50,57,65],[45,52,60],[48,55,64],[43,50,59],[41,48,57],[45,52,60],[48,55,64],[50,57,65],[43,50,59],[48,55,64]]
const chapterModes=[0,2,-2,5,-5,3]

/** Pure Web Audio soundtrack with separate music and interaction buses. */
export class Soundtrack{
  private ctx?:AudioContext
  private musicBus?:GainNode
  private sfxBus?:GainNode
  private master?:GainNode
  private filter?:BiquadFilterNode
  private compressor?:DynamicsCompressorNode
  private noise?:AudioBuffer
  private beat=0
  private at=0
  private timer=0
  private chapter=0
  private urgent=false
  private closed=false
  constructor(private settings:Settings){}

  setScene(chapter:number,urgent:boolean){
    this.chapter=Math.max(0,Math.min(chapterModes.length-1,chapter|0))
    this.urgent=!!urgent
    if(this.ctx&&this.filter){
      const now=this.ctx.currentTime
      this.filter.frequency.cancelScheduledValues(now)
      this.filter.frequency.setTargetAtTime(this.urgent?6400:7800,now,.08)
    }
  }

  private setup(){
    if(this.ctx||this.closed||typeof window==='undefined')return
    const AudioCtor=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
    if(!AudioCtor)return
    try{
      const ctx=new AudioCtor()
      const music=ctx.createGain(),sfx=ctx.createGain(),master=ctx.createGain()
      const filter=ctx.createBiquadFilter(),compressor=ctx.createDynamicsCompressor()
      music.gain.value=.72;sfx.gain.value=.8;master.gain.value=.9
      filter.type='lowpass';filter.frequency.value=7800;filter.Q.value=.32
      compressor.threshold.value=-18;compressor.knee.value=18;compressor.ratio.value=3.2
      compressor.attack.value=.012;compressor.release.value=.24
      music.connect(master);sfx.connect(master);master.connect(filter).connect(compressor).connect(ctx.destination)
      this.ctx=ctx;this.musicBus=music;this.sfxBus=sfx;this.master=master;this.filter=filter;this.compressor=compressor
      this.noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.45),ctx.sampleRate)
      const data=this.noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,.25)
      this.timer=window.setInterval(()=>this.sequence(),110)
      this.sync()
    }catch{this.ctx=undefined}
  }

  private envelope(gain:GainNode,time:number,length:number,volume:number){
    gain.gain.cancelScheduledValues(time)
    gain.gain.setValueAtTime(.0001,time)
    gain.gain.linearRampToValueAtTime(Math.max(.0001,volume),time+.016)
    gain.gain.setTargetAtTime(.0001,time+Math.max(.028,length-.055),.035)
  }
  private tone(n:number,time:number,length:number,volume:number,type:OscillatorType='sine',target?:AudioNode,detune=0){
    const ctx=this.ctx,bus=target||this.sfxBus
    if(!ctx||!bus||!Number.isFinite(n))return
    try{
      const osc=ctx.createOscillator(),env=ctx.createGain()
      osc.type=type;osc.frequency.value=440*2**((n-69)/12);osc.detune.value=detune
      this.envelope(env,time,length,volume)
      osc.connect(env).connect(bus);osc.start(time);osc.stop(time+length+.08)
      osc.onended=()=>{env.disconnect();osc.disconnect()}
    }catch{}
  }
  private noiseBurst(time:number,length:number,volume:number,highpass:number,target?:AudioNode){
    const ctx=this.ctx,bus=target||this.sfxBus
    if(!ctx||!bus||!this.noise)return
    try{
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain()
      src.buffer=this.noise;filter.type='highpass';filter.frequency.value=highpass;filter.Q.value=.5
      this.envelope(env,time,length,volume)
      src.connect(filter).connect(env).connect(bus);src.start(time);src.stop(time+length+.08)
      src.onended=()=>{env.disconnect();filter.disconnect();src.disconnect()}
    }catch{}
  }
  private marimba(n:number,time:number,volume=.055,target=this.musicBus){
    if(!target)return
    this.tone(n,time,.32,volume,'sine',target)
    this.tone(n+12,time+.004,.22,volume*.22,'triangle',target,4)
    this.tone(n+19,time+.008,.16,volume*.09,'sine',target,-3)
    this.noiseBurst(time,.045,volume*.22,1700,target)
  }
  private harp(chord:number[],time:number,target=this.musicBus){
    if(!target)return
    chord.forEach((n,i)=>this.tone(n+12,time+i*.045,.56,.024,'triangle',target))
  }
  private bass(n:number,time:number,target=this.musicBus){
    if(!target)return
    this.tone(n,time,.65,.047,'sine',target)
    this.tone(n-12,time+.012,.42,.016,'triangle',target,-2)
  }
  private shaker(time:number,target=this.musicBus){this.noiseBurst(time,.11,.018,3800,target)}
  private woodblock(time:number,target=this.musicBus){
    if(!target)return
    this.tone(93,time,.07,.028,'triangle',target)
    this.noiseBurst(time,.025,.015,2200,target)
  }
  private sequence(){
    const ctx=this.ctx
    if(!ctx||!this.musicBus||!this.settings.music||ctx.state!=='running')return
    if(this.at<ctx.currentTime)this.at=ctx.currentTime+.035
    const beatLength=this.urgent?.245:.295
    while(this.at<ctx.currentTime+.48){
      const j=this.beat%tune.length,offset=chapterModes[this.chapter],n=tune[j]
      if(n)this.marimba(n+offset,this.at,this.urgent?.062:.052)
      const chord=harmony[Math.floor(j/8)%harmony.length].map(n=>n+offset)
      if(j%2===0)this.harp(chord.slice(j%4===0?0:1),this.at)
      if(j%4===0)this.bass(chord[0],this.at)
      if(j%2===1)this.shaker(this.at)
      if(j%8===4)this.woodblock(this.at)
      this.at+=beatLength;this.beat++
    }
  }
  wake(){
    this.setup()
    if(!this.ctx)return
    if(this.ctx.state==='suspended'&&typeof document!=='undefined'&&!document.hidden)void this.ctx.resume().catch(()=>{})
  }
  sync(){
    if(!this.ctx||!this.musicBus||!this.sfxBus)return
    const now=this.ctx.currentTime
    this.musicBus.gain.cancelScheduledValues(now);this.sfxBus.gain.cancelScheduledValues(now)
    this.musicBus.gain.setValueAtTime(this.settings.music?.72:0,now)
    this.sfxBus.gain.setValueAtTime(this.settings.sound?.8:0,now)
  }
  play(name:Sound,depth=1){
    if(!this.ctx||!this.settings.sound||!this.sfxBus)return
    const now=this.ctx.currentTime,high=name==='match',offset=high?Math.min(depth-1,6)*2:0
    const spacing=name==='win'||name==='lost'?.118:high?.044:name==='gust'||name==='portal'?.052:.064
    notes[name].forEach((n,i)=>this.tone(n+offset,now+i*spacing,high?.25:name==='tap'?.12:.36,.083/(i*.32+1),name==='oops'||name==='boss'?'triangle':'sine',this.sfxBus))
    if(name==='gust')this.noiseBurst(now,.16,.04,2600,this.sfxBus)
    if(name==='portal')this.tone(91,now+.18,.3,.05,'triangle',this.sfxBus)
  }
  visibility(){
    if(!this.ctx)return
    if(typeof document!=='undefined'&&document.hidden)void this.ctx.suspend().catch(()=>{})
    else this.wake()
  }
  close(){
    if(this.closed)return
    this.closed=true;clearInterval(this.timer);this.timer=0
    const ctx=this.ctx;this.ctx=undefined
    try{this.musicBus?.disconnect();this.sfxBus?.disconnect();this.master?.disconnect();this.filter?.disconnect();this.compressor?.disconnect()}catch{}
    void ctx?.close().catch(()=>{})
  }
}
