import sharp from 'sharp'
import {p,c,e,g,rotate,rad,lin,basic,leaf,daisy,shine,white as W,star,svg,use as u} from './draw.mjs'
let seed=1983
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const between=(a,b)=>a+(b-a)*rnd()
const defs=basic+
  lin('air',['#249fe6','#6fe1fc','#defff0','#fffccb','#fff28f'])+
  rad('sun',['#fffde2','#fffce1:.98','#fff9ae:.33','#fff8a7:0'],.5,.5,.5)+
  rad('haze',['#ffffff:.8','#ffffff:.05','#ffffff:0'],.5,.5,.5)+
  rad('trunk',['#eda957','#ac5b31','#703732','#522737'],.78,.44,.62)+
  lin('bark',['#4a3538','#7b4436','#b26a35','#f8bc69'],1,0)+
  lin('far',['#44c1b3','#a9eb97','#fff994'])+lin('brook',['#a7ebbd','#4ccdc9','#35c5e3','#5de3ea'])+
  rad('turf',['#ddf973','#85ce38','#42a348','#18865b'],.5,.03,.86)+
  lin('stone',['#bade9a','#65ac87','#3a8080'])+rad('rim',['#fff47e','#ade835','#52bb23','#008649'],.65,.24,.78)+
  rad('crown',['#9aef48','#43b83d','#078a4b','#076057'],.65,.18,.76)+
  lin('fern',['#f2fb76','#a2e034','#1da543','#006d4c'])+lin('ivy',['#3dc54e','#138750','#0c603f','#063a45'])+
  lin('cap',['#ff9861','#ff5d30','#e6372d','#932b21'])
function clump(x,y,r,fill){
 return g('translate('+x+' '+y+') scale('+r/100+')',e(0,0,98,68,fill)+many(12,i=>{
   const a=i*2*Math.PI/12
   return c(Math.sin(a)*80,Math.cos(a)*47,between(24,47),fill)
 }))
}
function bush(x,y,r,theme){
 const col=theme==='rim'?['#eff773','#c3f343','#99df21','#40b540']:theme==='crown'?['#8ee937','#5ece27','#36ab42','#119a50']:['#42bd47','#28a94a','#0b8048','#006049']
 return g('translate('+x+' '+y+') scale('+r/100+')',
   clump(0,0,103,u(theme))+
   many(65,()=>{const a=between(-1.65,1.65),t=between(.55,1.1),xx=99*Math.sin(a)*t,yy=-68*Math.cos(a)*t
   return rotate(a*58+between(-45,45),xx,yy,e(xx,yy,between(3,12),between(5,20),col[Math.floor(rnd()*4)],'opacity="'+between(.4,.95)+'"'))}))
}
function trunk(x,y,z,fill){
 return g('translate('+x+' '+y+') scale('+z+')',p('M-218 -920 Q-132 -774 -104 -567 Q-57 -317 -101 -126 L-202 22 Q-91 11 -40 -18 L-73 44 Q13 25 47 -12 Q77 21 187 15 L91 -66 C19 -178 37 -352 61 -451 Q107 -561 390 -773 Q170 -671 51 -603 Q24 -767 114 -927Z',fill))
}
const valley=p('M0 0 H1920 V1080 H0 Z',u('air'))+many(16,()=>clump(rnd()*1920,between(170,470),between(64,177),'#fffde3'))+
 many(22,i=>clump(i*94,between(490,560),between(100,155),'#7bccb3'))+
 many(19,i=>trunk(i*123,between(645,750),between(.42,.86),'#62bf9c'))+
 many(16,i=>clump(i*138,between(100,300),between(117,201),u('far')))+
 many(21,i=>bush(i*99,between(628,742),between(84,157),i%2?'crown':'rim'))+
 e(935,465,1079,680,u('sun'))
const hill=p('M0 607 Q624 720 1287 687 Q1747 657 1920 604 V1080 H0 Z',u('turf'))+
 p('M822 684 Q1550 676 1638 785 Q1693 833 1330 874 Q1037 935 1354 1080 H516 Q30 840 1113 807 Q1534 749 822 684Z',u('brook'))+
 many(138,()=>{const y=between(732,1080),x=between(y<796?1330:668,y<810?1537:1258)
 return e(x,y,between(1,44),between(.4,4),'#e4fff6','opacity="'+between(.24,.83)+'"')})+
 p('M0 496 Q272 637 590 716 Q746 775 458 858 Q216 970 655 1080 H0Z',u('turf'))+
 p('M1920 582 Q1615 661 1550 761 Q1716 803 1442 857 Q1098 916 1615 1080 H1920Z',u('turf'))
function oldTree(x,y,flip){
  const shape='M-77 -814 Q-50 -695 0 -546 Q44 -431 45 -221 Q44 -98 -63 -4 L43 -27 L14 42 Q112 20 156 -39 Q227 38 411 43 Q276 -24 255 -106 Q179 -244 218 -426 Q253 -527 572 -675 L499 -727 Q268 -618 199 -596 Q145 -723 303 -828Z'
  return g('translate('+x+' '+y+') scale('+flip+' 1)',p(shape,u('trunk'))+
    p('M423 -646 Q114 -535 136 -361 Q102 -591 423 -646 M112 -55 Q189 -185 140 -342 Q256 -152 112 -55 M244 -30 Q286 7 357 26 Q292 5 238 -66 M99 -471 Q85 -668 7 -759 Q121 -605 99 -471','#502529','','','opacity=".44"')+
    p('M562 -685 Q222 -522 202 -427 Q124 -201 260 -69 Q179 -175 212 -404 Q250 -515 562 -685 M225 -724 Q172 -625 175 -587 Q152 -659 225 -724','#ffcf6f','','','opacity=".45"')+
    many(35,()=>{const x=rnd()*130+49,y=between(-481,-120)
     return p('M'+x+' '+y+'q-13 -63 4 -91','none',rnd()>.5?'#f79c4f':'#6a3431',between(1,5),'opacity=".19"')})+
    bush(81,-498,93,'crown')+bush(34,-412,103,'ivy')+bush(238,-433,53,'rim')+
    many(10,i=>bush(i*37,between(-30,17),between(34,80),i%3===0?'crown':'rim')))
}
const trees=oldTree(1,713,1)+oldTree(1920,718,-1)+
 many(25,i=>bush(i*84,Math.cos(i*.274)*162-98,between(114,196),'crown'))+
 many(15,i=>bush(i*138,Math.cos(i*.465)*129-49,between(93,167),'rim'))+
 [0,1].map(i=>g('translate('+(i?1920:0)+' 0) scale('+(i?-1:1)+' 1)',
 many(10,k=>bush(k*54,213-k*14,between(72,132),k%2?'crown':'rim'))+
 many(9,k=>bush(k*69,80-k*10,between(81,142),'ivy'))+
 many(22,()=>leaf(rnd()*481,between(80,198),between(60,146),between(.4,1.4),rnd()<.5?'fern':'leaf'))+
 many(4,k=>{const x=k*103+51,len=135+rnd()*155
 return p('M'+x+' 133 q-23 104 6 '+len,'none','#478b28',4)+
  many(7,l=>leaf(x+(l-4)**2-10,len*l/8+151,l%2?140:-135,between(.31,.6)))})
 )).join('')
const light=e(879,225,980,838,u('sun'))+
 many(13,i=>rotate(26,980,64,p('M'+(i*91)+' -411 l'+between(12,124)+' 0 52 1466 -157 0Z','#fffad9','','','opacity=".063"')))+
 many(115,()=>{const x=rnd()*1920,y=rnd()*795;return c(x,y,between(3,27),'#fffc9a','opacity=".13"')+c(x,y,between(10,44),u('haze'))})
const mushroom=(x,y,z,angle)=>g('translate('+x+' '+y+') rotate('+angle+') scale('+z+')',
 p('M-22 0 Q-11 -21 -9 -61 H13 Q9 -41 26 0 Z',u('cream'),'#be783c',2)+
 p('M-64 -54 Q-66 -105 -12 -115 Q41 -126 66 -61 Q75 -33 0 -40 Q-64 -34 -64 -54',u('cap'),'#c7441c',2)+
 e(-2,-46,56,10,'#ffcf96')+e(-26,-87,14,10,'#ffecc5')+e(9,-101,12,8,'#fff6bc')+e(34,-72,9,11,'#fff6bc')+e(-45,-62,7,6,'#ffceb1')+shine(-22,-104,16,5,-27))
const meadow=many(700,()=>{const f=rnd(),x=f<.5?f*880:1920-(1-f)*970,y=between(757,1040)
 return rotate(between(-43,43),x,y,e(x,y,between(1,5),between(2,12),['#d4ef48','#eeff97','#489f2c','#75cc24'][Math.floor(rnd()*4)]))})+
 many(65,()=>{const x=rnd()*1920;return x<467||x>1461?daisy(x,between(765,930),between(4,15),6):''})+
 many(18,i=>bush(i*115,1145-Math.cos(i*.36)*152,between(96,163),'crown'))+
 [0,1].map(i=>g('translate('+(i?1920:0)+' 0) scale('+(i?-1:1)+' 1)',
 many(24,()=>leaf(rnd()*534,between(995,1120),between(-56,66),between(1,3.9),'fern'))+
 mushroom(109,995,1.74,-9)+mushroom(252,980,1.1,22)+mushroom(296,1007,.71,17)+
 many(31,()=>leaf(rnd()*671,between(1047,1146),between(-70,69),between(1,3.7),rnd()<.4?'ivy':'leaf'))+
 daisy(398,964,57)+daisy(476,1016,41)+daisy(335,1045,35)+daisy(87,966,27)+
 many(18,()=>leaf(rnd()*655,between(1098,1180),between(-63,63),between(1.1,2.95),'ivy'))
 )).join('')
const specs=many(90,()=>{const x=rnd()*1920,y=between(60,1050),r=between(1,5);return c(x,y,r*7,u('sun'),'opacity=".33"')+c(x,y,r,'#fffcc5')})
async function part(body,sigma){
 const layer=sharp(Buffer.from(svg(1920,1080,defs,body)))
 if(sigma)layer.blur(sigma)
 return {input:await layer.png().toBuffer()}
}
const layers=await Promise.all([part(valley,5.2),part(hill,2),part(trees,1.65),part(light,4),part(meadow,.85),part(specs,.5)])
await sharp({create:{width:1920,height:1080,channels:3,background:'#c1ee75'}}).composite(layers).webp({quality:89}).toFile('public/art/forest.webp')
