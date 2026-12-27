import {N,type Wave} from '../core/types'
type Particle={x:number,y:number,dx:number,dy:number,size:number,angle:number,color:string,age:number,life:number,mode:'spark'|'glow'|'petal'|'ring'}
const colors=['#ff8657','#ffdf23','#7de4ff','#a7ff4b','#e49aff','#ff9bc3','#fff8cf']
const center=(i:number)=>({x:i%N+.5,y:Math.floor(i/N)+.5})
export class Effects {
  private free:Particle[]=[]
  private particles:Particle[]=[]
  private frameId=0
  private previous=0
  private ctx:CanvasRenderingContext2D
  constructor(canvas:HTMLCanvasElement){
    this.ctx=canvas.getContext('2d')!
    this.resize()
  }
  resize(){
    const size=Math.min(1400,Math.round(this.ctx.canvas.getBoundingClientRect().width*devicePixelRatio))
    this.ctx.canvas.width=this.ctx.canvas.height=size
    this.ctx.setTransform(size/N,0,0,size/N,0,0)
  }
  burst(i:number,color:number,amount=10){
    const {x,y}=center(i)
    for(let j=0;j<amount&&this.particles.length<165;j++){
      const a=2*Math.PI*j/amount,velocity=1.3+Math.random()*2.5
      const config:Particle={x,y,dx:Math.sin(a)*velocity,dy:Math.cos(a)*velocity-.65,
        angle:a,size:.045+Math.random()*.105,life:.25+Math.random()*.23,age:0,
        color:j%3===1?'#fffad4':j%3===0?'#ffdf41':colors[color],
        mode:!j?'ring':j%2?'spark':'glow'}
      this.particles.push(this.free.length?Object.assign(this.free.pop()!,config):config)
    }
    this.schedule()
  }
  fly(w:Wave){
    for(const i of w.sent)this.burst(i,6,18)
    for(const i of w.made)this.burst(i,1,12)
    for(const i of w.damage)this.burst(i,w.type==='storm'?2:5,5)
  }
  celebrate(){
    for(let j=0;j<135;j++)this.particles.push({x:Math.random()*8,y:-.45-Math.random()*2,
      dx:Math.random()*2-1,dy:1+Math.random()*3,angle:j,age:0,size:.09+Math.random()*.12,
      life:1.3+Math.random()*.68,color:colors[j%6],mode:'petal'})
    this.schedule()
  }
  private schedule(){
    if(this.frameId)return
    this.previous=performance.now()
    this.frameId=requestAnimationFrame(t=>this.draw(t))
  }
  private draw(t:number){
    const ctx=this.ctx,dt=Math.min(.056,(t-this.previous)*.001)
    this.previous=t
    ctx.clearRect(0,0,N,N)
    for(let k=this.particles.length-1;k>=0;k--){
      const o=this.particles[k]
      o.age+=dt
      if(o.age>=o.life){this.free.push(o);this.particles.splice(k,1);continue}
      const a=o.age/o.life
      ctx.save()
      ctx.globalAlpha=1-a*a
      ctx.fillStyle=ctx.strokeStyle=o.color
      ctx.translate(o.x,o.y)
      if(o.mode==='ring'){
        ctx.beginPath();ctx.arc(0,0,.27+.44*a,0,Math.PI*2);ctx.lineWidth=.08*(1-a);ctx.stroke()
      }else{
        o.x+=dt*o.dx;o.y+=dt*o.dy;o.dy+=dt*7;o.angle+=dt*6
        ctx.rotate(o.angle)
        const s=o.size*(1-.6*a)
        if(o.mode==='petal')ctx.fillRect(-s*.5,0,s*.67,Math.sin(o.angle)*s)
        else if(o.mode==='spark'){
          ctx.beginPath()
          for(let j=0;j<8;j++){
            const r=j%2?s*.36:s
            ctx.lineTo(Math.cos(j*Math.PI/4)*r,Math.sin(j*Math.PI/4)*r)
          }
          ctx.fill()
        }else{ctx.beginPath();ctx.arc(0,0,s*.55,0,2*Math.PI);ctx.fill()}
      }
      ctx.restore()
    }
    this.frameId=this.particles.length?requestAnimationFrame(t=>this.draw(t)):0
  }
  stop(){
    cancelAnimationFrame(this.frameId);this.frameId=0;this.particles.length=0
    this.ctx.clearRect(0,0,N,N)
  }
}
