import {raster,p,c,e,rect,g,rad,lin,basic,shine,star,use as u} from './draw.mjs'

const wood=u('plank'), gold=u('gold'), leaf=u('leaf'), glass=u('glass')
const defs=basic+lin('plank',['#f8d279','#bd6d2a','#733516'])
const bell=(x,y,s=1)=>g(`translate(${x} ${y}) scale(${s})`,
  p('M0 -36 Q-27 -20 -25 20 L25 20 Q27 -20 0 -36Z',gold,'#754018',4)+
  p('M-31 20 H31','none','#fff2a0',5)+c(0,30,7,'#ffb31d','stroke="#754018" stroke-width="3"')+shine(-9,-18,8,4,-25,.8))
const chime=rad('sky',['#e9ffff','#74eaff','#188bb7'])+lin('chimeWood',['#f9d17a','#bd6d2a','#733516'])+
  p('M27 40 Q100 4 173 40','none','#fff6c4',7)+p('M35 40 Q100 15 165 40','none','#a55b29',5)+
  [52,84,116,148].map((x,i)=>p(`M${x} 37 V${91+i%2*15}`,'none',i%2?'#6c3c24':'#d69239',5)).join('')+
  bell(52,119,.72)+bell(100,131,.82)+bell(148,119,.72)+
  p('M100 42 V174','none','#ffe18a',4)+c(100,174,8,'#ffb52e','stroke="#754018" stroke-width="3"')+
  [34,166].map((x,i)=>p(`M${x} ${72+i*10} Q${x-12} 100 ${x} 128`,'none','#d6ffff',3,'opacity=".8"')).join('')
await raster('chime',200,200,defs+rad('sky',['#e9ffff','#74eaff','#188bb7']),chime,256)

const burrow=rad('hole',['#6c3b37','#301a29','#120d1d'],.5,.48,.7)+lin('moss',['#d9ff7e','#65ca3a','#23702d'])+
  c(100,114,72,'#251329','stroke="#6f381b" stroke-width="7"')+c(100,115,55,'#110c1c','stroke="#f6c95e" stroke-width="5"')+
  p('M34 88 Q100 33 166 88','none','#ddff7c',10)+p('M35 91 Q100 52 165 91','none','#3a9d3e',5)+
  p('M53 64 Q35 32 54 20 Q72 34 66 64','none','#b8f35a',8)+p('M147 64 Q166 31 148 18 Q129 34 135 64','none','#80d94c',8)+
  p('M59 66 Q42 48 44 31 M141 66 Q158 48 156 30','none','#f0ffab',3)+
  [0,1,2,3,4].map(i=>star(49+i*26,112+(i%2)*12,5,'#cfffff',4,.28)).join('')
await raster('burrow',200,200,defs+rad('hole',['#6c3b37','#301a29','#120d1d'],.5,.48,.7),burrow,256)
