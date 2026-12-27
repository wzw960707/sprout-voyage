import {raster,p,rect,e,c,g,mirror,rotate,rad,lin,basic,leaf,daisy,shine,white as W,star,use as u} from './draw.mjs'
const brown='#79370e',rim='#a64212',deep='#4a2013',gold=u('gold'),cream=u('cream'),red=u('peach'),blue=u('water'),violet=u('lilac')
const edge=(color=brown,n=4)=>'stroke="'+color+'" stroke-width="'+n+'"'
const defs=basic+rad('water',['#c5feff','#67edff','#18b5ed','#1470cf','#2645a0'])+
 rad('lilac',['#ffe4ff','#e87aff','#b129eb','#611cac'])+lin('plank',['#ffbb59','#cf6820','#914425'])+
 lin('emerald',['#90ffc7','#0cd09c','#028690'])+lin('peel',['#fff5ae','#ff9951','#fa2446','#a2132e'])+
 lin('spectrum',['#ff6786','#ff944c','#ffea44','#6deb52','#39e7ff','#526fff','#e679ff'],.5,.7)+
 lin('glass',['#e1ffff','#68e7ff','#b0f1ff','#488af8'])
const circle=(x,y,r,f,s=brown,w=3)=>c(x,y,r,f,edge(s,w))
const squ=(x,y,w,h,r,f,s=brown,b=4)=>rect(x,y,w,h,r,f,edge(s,b))
const gem=(x,y,r)=>circle(x,y,r,gold,rim,3)+shine(x-r*.25,y-r*.44,r*.41,r*.19,-26)
const sparkle=(x,y,r=16)=>star(x,y,r,W,4,.28)
const item=(name,body,w=240)=>raster(name,200,200,defs,body,w)
const money=circle(100,100,89,u('butter'),'#b04107',6)+circle(100,100,80,gold,'#fffeb9',3)+
 circle(100,100,65,u('butter'),'#e97706',6)+star(100,105,53,'#d2670a',5,.57,'#da6606',8)+star(100,100,50,gold,5,.57,'#fff79c',5)+shine(48,40,23,8,-40)+sparkle(158,44,26)
await item('coin',money)
const shiningStar=star(100,103,88,'#ff8304',5,.58,brown,13)+star(100,98,88,u('butter'),5,.58,'#ffbe17',9)+star(100,96,77,gold,5,.58,'#fffa8b',4)+shine(85,62,19,8,-53)+shine(61,83,9,6)
await item('star',shiningStar)
await item('hammer',rotate(39,100,100,squ(85,61,31,138,14,u('plank'),deep,5)+p('M94 104 L94 178','none','#ffbd5a',5)+
 squ(73,92,54,22,9,gold)+squ(31,32,139,69,20,u('peel'),deep,5)+
 mirror(squ(24,26,29,80,12,red,deep,4)+rect(30,30,13,65,7,u('peel'))+shine(36,41,7,11))+
 p('M63 40 H139','none','#ffdda2',6)+star(100,66,23,gold,5,.59,'#a6380c',4)+star(100,64,22,gold,5,.59,'#fff19a',2)+
 squ(80,170,41,23,10,gold))+sparkle(154,34,21))
const arrow=(fill)=>p('M29 104 C31 42 100 7 153 47 L166 32 Q173 24 176 35 L184 91 Q185 99 177 99 L122 95 Q111 94 118 84 L129 73 C103 48 64 61 53 99 Q47 122 29 104',fill,'#16427d',5)+p('M38 88 Q64 21 139 47','none','#d1ffff',5)
await item('shuffle',arrow(blue)+rotate(180,100,100,arrow(u('emerald'))))
await item('wand',rotate(40,100,100,squ(84,65,31,143,13,violet,'#462572')+p('M89 117 L110 103 M89 146 L110 132 M89 175 L110 161','none','#ffc3ff',7)+squ(81,104,38,18,7,gold)+squ(82,184,36,22,9,gold)+g('translate(31 -5) scale(.69)',shiningStar))+star(51,58,24,violet,4,.38)+star(145,136,23,gold,4,.36)+star(118,163,10,red,4,.36))
const blade=p('M100 100 C55 99 30 78 31 27 L98 9 Q95 43 100 100',u('emerald'),'#07595d',4)+p('M100 100 Q74 91 36 30 Q62 49 92 47',blue,'#07595d',3)+p('M39 27 L87 18','none','#c1fff1',4)
await item('wind',[0,90,180,270].map(d=>rotate(d,100,100,blade)).join('')+circle(100,100,35,'none','#fff4a1',4)+gem(100,100,25)+circle(100,100,29,'none','#fff8b5',3)+sparkle(154,56,18))
await item('map',rotate(-9,100,100,p('M12 41 L67 19 L129 37 L182 21 L191 157 L134 178 L69 158 L12 178 Z',cream,brown,6)+
 p('M65 25 L127 43 L133 172 L69 153 Z','#ffda86')+p('M67 27 L70 152 M128 43 L133 169','none','#d69742',3)+
 p('M17 48 L56 29 Q76 63 49 75 Q33 86 17 119 M187 143 L184 96 Q128 77 137 169','#94cd42')+
 p('M36 134 C74 93 88 187 115 126 Q126 102 146 106','none','#b65614',7,'stroke-dasharray="6 11"')+
 p('M28 121 L50 145 M48 122 L29 145','none','#ef4a29',9)+
 p('M139 117 Q62 41 132 26 Q193 26 139 117',red,'#a72b17',5)+circle(134,60,15,cream,'#be280f',4)+shine(122,39,12,6,-28)))
await item('book',rotate(11,100,100,squ(26,21,145,166,21,u('plank'))+squ(28,31,143,143,16,cream)+p('M48 164 L161 164','none','#cb862e',3)+
 squ(25,12,144,144,16,u('emerald'),'#613822',6)+squ(33,18,20,131,8,gold)+p('M120 156 V190 L136 177 L153 190 V156',red,rim,3)+
 p('M86 109 Q72 61 143 45 Q154 112 93 115 Z',gold,brown,3)+p('M77 124 L126 70','none','#975416',6)+gem(147,31,7)+gem(147,134,7)))
await item('gift',rotate(-7,100,100,mirror(p('M103 68 Q43 -25 26 39 Q19 78 103 74',gold,rim,5)+p('M90 62 Q41 23 44 56 L59 66','#e86710'))+
 squ(28,75,144,108,13,red,deep,5)+squ(80,83,40,100,5,u('butter'))+
 squ(15,61,170,45,10,u('peel'),deep,4)+squ(78,62,44,43,4,gold)+gem(100,56,20)+shine(47,74,20,5)+shine(52,135,8,14)))
await item('mail',rotate(-9,100,100,mirror(p('M47 87 Q19 87 5 54 Q-1 106 14 110 Q13 129 50 139',cream,rim,4))+
 squ(26,53,148,108,15,cream,brown,5)+p('M31 153 L89 103 H113 L169 153 M31 57 Q97 151 169 57',cream,'#c57c33',4)+circle(100,115,23,red,'#ae2212',4)+star(100,113,16,gold)))
await item('prism',circle(100,100,89,u('spectrum'),'#7544bc',6)+circle(100,100,82,'none','#ffffff',4)+circle(100,100,71,'none','#fff5c5',2)+shine(65,53,30,14,-32)+shine(96,37,9,6)+sparkle(139,123,34)+sparkle(71,115))
await item('bud',leaf(103,146,-62,1.5)+leaf(88,162,61,1.62)+g('translate(100 86)',[0,72,144,216,288].map(d=>rotate(d,0,0,e(0,-37,36,46,u('pink'),edge('#ad255e',3))+shine(-9,-69,10,5,-26))).join('')+gem(0,0,30)))
await item('ice',p('M27 47 L126 12 L183 46 L174 149 L75 187 L18 152 Z',u('glass'),'#2466c5',4)+p('M27 47 L77 78 L183 46 M77 78 L75 187','none','#fbffff',6)+[0,60,120,180,240,300].map(a=>rotate(a,126,113,p('M126 113 V73 M114 82 L126 96 L138 82','none',W,6))).join('')+p('M47 95 L82 109 L112 84 L146 113','none','#bfffff',3,'opacity=".82"')+sparkle(53,52,19)+sparkle(147,143,13))
await item('power',star(100,103,91,violet,6,.68,'#552284',5)+p('M114 32 L51 113 H92 L74 170 L149 80 H107 Z',gold,brown,5))
await item('song',p('M60 154 V49 L173 19 V133 H154 V63 L80 85 V154',violet,'#4e2183',6)+rotate(-26,49,155,e(49,155,37,24,violet,edge('#4e2183',5)))+rotate(-26,142,134,e(142,134,37,24,violet,edge('#4e2183',5))))
await item('sprig',leaf(91,123,-68,1.44)+leaf(94,121,-38,1.9)+leaf(90,116,11,1.54)+leaf(89,130,59,1.68)+leaf(109,121,101,1.15)+leaf(93,119,-121,1.53)+daisy(102,112,50)+daisy(58,147,29)+circle(146,141,11,gold,rim,2),330)
// A single title silhouette with a cocoa outline and a sunlit inner edge
const logoDef=defs+lin('titleA',['#ffffb7','#ffde20','#ff9c12'])+lin('titleB',['#edff92','#bafa37','#48cf49'])
function lettering(stroke,width,dy,fill){
 return [...'萌芽奇旅'].map((t,i)=>{
   const x=101+i*124,y=166+[0,-8,-7,0][i]+dy
   return rotate([-9,3,-5,8][i],x,y-59,'<text font-family="Noto Sans CJK SC" font-weight="900" font-size="132" text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+(fill||u(i<2?'titleA':'titleB'))+'" stroke="'+(stroke||u(i<2?'titleA':'titleB'))+'" stroke-width="'+width+'">'+t+'</text>')
 }).join('')
}
const title=leaf(199,56,-51,1.19)+leaf(194,65,31,1.13)+lettering('#602808',32,9,deep)+lettering('#602808',32,0,deep)+
 lettering('#a74e14',22,6,deep)+lettering('#fffbd6',20,0,W)+lettering('#9a4510',8,2,brown)+lettering('',3,0)+daisy(510,159,29)+daisy(33,62,21)
await raster('logo',578,218,logoDef,title,1040)
