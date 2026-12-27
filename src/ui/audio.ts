import type {Settings} from '../game/progress'
type Sound='tap'|'swap'|'oops'|'match'|'wind'|'tool'|'win'|'lost'|'buy'|'boss'|'mail'|'hit'
const notes:Record<Sound,number[]>={
  tap:[76],swap:[69,76],oops:[56,51],match:[72,79,84],wind:[60,65,69,74,81],
  tool:[67,74,86],win:[65,69,72,76,77,84],lost:[72,67,65,62],buy:[79,84],boss:[50,43,38],mail:[79,81,86],hit:[57,52]
}
// Original theme. Each beat advances through a short phrase and its accompaniment.
const tune=[
  76,79,81,0,79,76,0,72, 74,0,77,79,74,0,72,0,
  69,72,76,81,0,79,76,0, 74,71,67,0,69,71,74,0,
  76,0,79,76,84,0,83,79, 81,77,74,72,0,74,77,0,
  76,72,69,0,72,76,79,0, 74,0,71,74,72,0,0,0
]
const harmony=[[48,55,64],[50,57,65],[45,52,60],[43,50,59],[48,55,64],[41,48,57],[45,52,60],[43,50,59]]
export class Soundtrack{
  private ctx?:AudioContext
  private track?:GainNode
  private beat=0
  private at=0
  private timer=0
  constructor(private settings:Settings){}
  private tone(n:number,time:number,length:number,volume:number,type:OscillatorType='sine',target:AudioNode|undefined=this.ctx?.destination){
    if(!this.ctx||!target)return
    const osc=this.ctx.createOscillator(),env=this.ctx.createGain()
    osc.type=type;osc.frequency.value=440*2**((n-69)/12)
    env.gain.setValueAtTime(.0001,time)
    env.gain.exponentialRampToValueAtTime(volume,time+.018)
    env.gain.exponentialRampToValueAtTime(.0001,time+length)
    osc.connect(env).connect(target)
    osc.start(time);osc.stop(time+length+.015)
    osc.onended=()=>{env.disconnect();osc.disconnect()}
  }
  private sequence(){
    const ctx=this.ctx
    if(!ctx||!this.track||!this.settings.music||ctx.state!=='running')return
    if(this.at<ctx.currentTime)this.at=ctx.currentTime+.035
    while(this.at<ctx.currentTime+.36){
      const j=this.beat%64, n=tune[j], h=harmony[j>>3]
      if(n){
        this.tone(n,this.at,.89,.052,'sine',this.track)
        this.tone(n+12,this.at,.27,.007,'triangle',this.track)
      }
      if(j%2===0)this.tone(h[[0,2,1,2][j%8/2]],this.at,1.45,.038,'triangle',this.track)
      if(j%8===0)this.tone(h[0]+12,this.at,2,.038,'sine',this.track)
      this.at+=.308+(j%2?-.025:.025);this.beat++
    }
  }
  wake(){
    if(!window.AudioContext)return
    if(!this.ctx){
      try{
        this.ctx=new AudioContext()
        this.track=this.ctx.createGain();this.track.connect(this.ctx.destination)
        this.timer=window.setInterval(()=>this.sequence(),140)
        this.sync()
      }catch{return}
    }
    if(this.ctx.state==='suspended'&&!document.hidden)void this.ctx.resume().catch(()=>{})
  }
  sync(){
    if(this.track&&this.ctx)this.track.gain.setTargetAtTime(this.settings.music?.62:0,this.ctx.currentTime,.04)
  }
  play(name:Sound,depth=1){
    if(!this.ctx||!this.settings.sound)return
    const high=name==='match', offset=high?Math.min(depth-1,6)*2:0
    notes[name].forEach((n,i)=>this.tone(n+offset,this.ctx!.currentTime+i*(name==='win'||name==='lost'?.118:high?.042:.064),
      high?.25:name==='tap'?.12:.42,.083/(i*.32+1),name==='oops'||name==='boss'?'triangle':'sine'))
  }
  visibility(){
    if(!this.ctx)return
    if(document.hidden)void this.ctx.suspend().catch(()=>{})
    else this.wake()
  }
  close(){clearInterval(this.timer);void this.ctx?.close()}
}
