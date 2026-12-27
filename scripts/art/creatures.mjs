import {c,e,p,g,use as u,rad,lin,mirror as both,white as W,rotate as rot,star,raster,shine,basic,leaf,daisy} from './draw.mjs'
const ink='#471e25', outline='stroke="'+ink+'" stroke-width="2.5"'
const eyeDef=lin('eye',['#2b1624','#291323','#54232c','#ab5030'])+rad('cheek',['#ff5364:.87','#ff6470:.58','#ff8a81:0'],.5,.5,.5)
const eye=(x,y,k=1)=>g('translate('+x+' '+y+') scale('+k+')',
 e(0,1,12.7,16,'#fff5c5','opacity=".68"')+
 e(0,0,12.2,15.5,u('eye'),outline)+e(0,-1,10.5,11,'#271628')+
 e(-4,-6,4.8,5,W)+e(-6,-8,2.1,2.2,W)+c(4,5,2.45,W)+e(-1,11,4,1.5,'#ffb970','opacity=".64"'))
const cheeks=(x=45,y=134)=>both(e(x,y,25,15,u('cheek'))+rot(-18,x,y,e(x-4,y-1,4,2,'#ffdecd','opacity=".83"')))
const mouth=(x=100,y=134,s=1)=>g('translate('+x+' '+y+') scale('+s+')',p('M-13 -2 Q0 2 13 -2 Q11 14 0 14 Q-11 14 -13 -2',ink,ink,3)+p('M-9 6 Q0 1 9 6 Q0 18 -9 6','#ff7681'))
const nose=(y=126,col=ink)=>g('translate(100 '+y+')',p('M-8 -3 C-8 -8 8 -8 8 -3 C8 0 3 5 0 5 C-3 5 -8 0 -8 -3',col)+shine(-2,-4,3,1))
const smile=(y=133)=>g('translate(100 '+y+')',p('M-14 0 Q-6 8 0 -2 Q6 8 14 0','none',ink,3.6))
const spec=(x=43,y=63)=>shine(x,y,15,6,-34,.61)+shine(x+19,y-9,4,3,-18,.55)
const cap='M100 33 C45 33 12 58 10 113 C8 164 42 184 100 184 C158 184 192 164 190 113 C188 58 155 33 100 33Z'
const fox='M100 35 C39 35 28 61 17 99 Q15 108 6 113 Q9 121 14 123 L5 129 Q8 150 32 166 Q54 184 100 184 Q146 184 168 166 Q192 150 195 129 L186 123 Q191 121 194 113 Q185 108 183 99 C172 61 161 35 100 35Z'
const colors=[
 ['#ffbd6d','#ff7044','#ff4528','#d82722','#a41728'],
 ['#fff99a','#ffe636','#ffc006','#ff9611','#ce5615'],
 ['#a8f5ff','#53d6ff','#229dff','#1261db','#22319d'],
 ['#e1ff89','#a6ef39','#66d624','#29ae33','#137442'],
 ['#ebcbff','#cf96ff','#ac68f7','#8744de','#5a2799'],
 ['#ffebf0','#ffbace','#ff83b0','#eb4480','#c3235b'],
 ['#fff','#fffdf2','#ffeed9','#ffc79c','#c27248']
]
function defs(id){
  const s=colors[id]
  return basic+eyeDef+rad('fur',s.slice(0,4),.43,.17,.84)+lin('rim',[s[0],s[1],s[3]])+rad('lobe',s.slice(0,4),.47,.37,.66)+
  '<clipPath id="head">'+p(id===0?fox:cap,'#fff')+'</clipPath>'
}
for(let i=0;i<6;i++){
  const [lit,mid,,,dark]=colors[i]
  let ears='',fore='',top='',face='',base=cap
  const shape=(d,f='lobe')=>p(d,u(f),dark,3)
  const inner=(d)=>p(d,u('pink'),dark,1.8)
  if(i===0||i===2){
    ears=both(i===0?
      shape('M19 92 Q9 73 13 22 Q15 6 29 10 Q68 21 81 56 Z')+
      inner('M32 77 Q23 57 25 27 Q42 28 63 56Z')+p('M18 41 Q16 7 27 13 Q53 22 56 28 Q32 19 25 20 Q20 21 18 41',lit):
      shape('M18 92 Q9 73 17 29 Q20 9 37 17 Q68 31 81 56 Z')+
      inner('M31 72 Q23 56 30 33 Q48 37 62 59 Z')+shine(32,25,8,3,12,.8))
    if(i===0){
      base=fox
      fore=p('M0 108 C25 109 35 122 54 128 C77 135 76 110 100 110 C124 110 123 135 146 128 C165 122 175 109 200 108 V200 H0 Z',u('cream'))+
        both(rot(-23,65,83,e(65,83,9,4.7,'#fff1b6')))
      face=cheeks(41,135)+both(eye(65,108,1.02))+nose(125)+smile(133)
      top=p('M78 42 Q75 26 63 21 Q85 19 96 30 Q96 23 88 16 Q107 15 119 39',u('rim'),dark,2.6)+p('M80 38 Q105 31 121 37 L117 49 H82',mid)
    }else{
      fore=both(p('M61 30 Q70 80 81 67 Q87 56 81 28',dark,'',0,'opacity=".47"'))+p('M89 25 Q100 101 111 25',dark,'',0,'opacity=".47"')+
        both(p('M2 94 Q49 105 10 110 M3 119 Q44 124 8 136','#0b54cc','','','opacity=".61"'))+
        p('M56 144 C56 122 84 113 100 120 C116 113 144 122 144 144 Q140 172 100 172 Q60 172 56 144',u('cream'))
      face=cheeks(44,135)+both(eye(66,109))+nose(128,'#8a384f')+smile(136)+both(p('M44 143 L23 147 M47 151 L32 159','none','#173b7c',3))
    }
  }else if(i===1){
    top=p('M74 44 Q70 22 51 26 C52 12 83 5 95 31 C92 2 122 0 127 16 Q112 21 111 41',u('rim'),dark,3)+e(93,46,25,13,mid)
    fore=e(100,182,59,29,u('cream'),'opacity=".72"')
    face=cheeks(46,127)+both(eye(64,104,1.03))+p('M80 129 Q99 109 120 129 Q101 160 80 129','#e56a0c','#b73e15',3)+p('M79 129 Q100 105 121 129 Q102 137 79 129',u('butter'),'#df5813',2)+shine(96,123,6,2,-15)
  }else if(i===3){
    ears=both(c(55,60,42,u('lobe'),'stroke="'+dark+'" stroke-width="3"'))
    fore=e(100,181,82,48,u('cream'))
    top=both(c(55,65,37,u('lobe'))+e(56,66,28,30,'#fffde1','stroke="#61b934" stroke-width="1.7"')+eye(59,69,1.11)+shine(38,34,9,4,-32))
    face=cheeks(45,116)+both(e(94,104,2.6,3.6,'#278238'))+
      p('M68 119 Q100 132 132 119 Q125 145 100 145 Q75 145 68 119',ink,ink,3)+p('M80 134 Q100 123 120 134 Q100 151 80 134','#ff8184')
  }else if(i===4){
    ears=both(rot(-21,57,57,e(57,53,25,49,u('lobe'),'stroke="'+dark+'" stroke-width="3"')+e(57,52,13,34,u('pink'))+shine(47,18,7,3,-36)))
    base='M100 49 C47 49 11 72 10 125 C8 166 42 187 100 187 C158 187 192 166 190 125 C189 72 153 49 100 49Z'
    fore=e(100,152,35,28,u('cream'))+both(rot(-18,69,87,e(69,87,8,4,lit)))
    face=cheeks(43,140)+both(eye(65,113,1.04))+smile(141)+nose(134,'#9e365c')
  }else{
    ears=both(shape('M24 86 Q-4 41 17 23 Q39 3 73 38 Z'))
    top=both(shape('M68 38 Q30 32 26 68 Q-3 40 19 24 Q45 5 68 38'))
    face=cheeks(40,132)+both(eye(62,103))+
      e(100,136,34,25,u('pink'),'stroke="#de4074" stroke-width="3"')+both(e(88,136,5,8,'#b32358'))+shine(93,118,10,3,-10)
  }
  const contact=e(100,190,56,7,dark,'opacity=".22"')+e(100,184,47,6,W,'opacity=".16"')
  const candyFinish=e(100,165,54,18,W,'opacity=".09"')+p('M28 151 Q100 188 172 151 Q151 183 100 187 Q49 183 28 151','none',lit,4,'opacity=".35"')+shine(62,62,14,6,-34,.58)+shine(124,48,6,3,-22,.5)
  const body=contact+ears+p(base,u('fur'),dark,3.3)+g('',
      fore,'clip-path="url(#head)"')+p(base,'none',lit,2,'opacity=".33"')+
    (i===3?'':spec(i===4?53:50,i===4?72:57))+candyFinish+top+face
  await raster('pet'+i,200,200,defs(i),body,272)
}
const heroEars=both(rot(-22,57,63,
  e(57,57,28,54,u('cream'),'stroke="#9d5132" stroke-width="3"')+
  e(57,60,16,42,u('pink'))+shine(51,30,5,16,15,.56)))
const heroFace='M100 69 Q34 67 20 121 Q15 134 6 140 L13 144 L5 152 L14 157 C19 188 64 202 100 202 C136 202 181 188 186 157 L195 152 L187 144 L194 140 Q185 134 180 121 Q166 67 100 69Z'
const hero=heroEars+e(100,215,67,34,u('leaf'),'stroke="#773a20" stroke-width="3"')+
  p(heroFace,u('fur'),'#924425',3)+
  p('M75 79 Q80 65 66 61 Q83 55 94 67 Q92 58 83 54 Q103 45 115 69 Q129 61 133 71 L125 82',u('cream'),'#934a31',2.7)+
  e(101,84,26,14,'#fffefa')+
  cheeks(42,151)+both(eye(63,126,1.27)+rot(-12,63,99,e(63,99,8,3,'#bc724d'))+e(35,151,3,2,W)+e(44,148,2.5,2,W))+
  mouth(100,153,1.3)+nose(143,'#954028')+
  leaf(155,94,-24,.67)+leaf(155,92,65,.77)+daisy(155,90,28)+daisy(178,105,14)+
  both(rot(-10,44,204,e(44,204,24,19,u('cream'),'stroke="#a35a35" stroke-width="2.5"')+
    p('M37 220 Q35 213 38 210 M50 221 Q49 215 51 211','none','#e6a880',2.6)))
await raster('bunny',200,227,defs(6),hero,560)
// Cloud creatures
for(let i=0;i<2;i++){
 const shadow='#321c56'
 const crown=p('M51 53 L39 10 L76 30 L100 4 L124 30 L161 10 L149 53 Z',u('gold'),'#973c19',3)+
   both(c(40,11,7,u('gold')))+c(100,11,8,u('gold'))+star(100,34,14,u('peach'))
 const body=both(rot(-31,37,67,p('M24 104 Q3 54 34 23 Q41 67 66 64 Z',u('gold'),shadow,4)))+
   p('M100 38 Q132 30 149 58 Q184 61 181 99 Q209 118 182 149 Q169 180 139 172 Q102 200 69 173 Q24 184 19 150 Q-6 132 17 105 Q6 69 48 64 Q60 31 100 38',u('cloud'),shadow,4)+
   both(rot(21,63,113,e(63,113,21,16,u('gold'),'stroke="#352034" stroke-width="3"')+e(67,114,7,11,shadow)+c(65,109,3,W)+p('M40 95 L84 101','none',shadow,11)))+
   p('M77 154 Q100 122 123 154 Q97 148 77 154',shadow,shadow,3)+both(p('M83 153 L89 165 L97 151',W))+(i?crown:'')
 await raster(i?'boss':'cloud',200,200,basic+rad('cloud',i?['#9398ff','#6054ce','#212567']:['#b1b4df','#786096','#3d2b66']),body)
}
