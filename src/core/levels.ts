import {type Goal,type Level,type Direction,type Target} from './types'
export const chapters=['林间初信','风铃浅滩','花语山谷','暮云松林','霜糖雪岭','星光树冠']
export const stories=[
  '风暴吹散了春天的信，芽芽想邀你一起找回它们。',
  '溪流在拐弯。顺风送信，风铃就会为你响起。',
  '山谷的花记得一首歌，每个颜色都是一个音符。',
  '乌云躲进松枝间。一起赶走它们，找回傍晚的光。',
  '每片冰晶下都封存着一小段暖融融的回忆。',
  '云端藏着最后一封信。写给那个愿意为森林停留的你。'
]
type Plan={
  name:string,steps:number, tip:string, colors?:number,wind?:string,holes?:string,
  ice?:string,frost?:string,buds?:string,cloud?:string,elite?:string,mail?:string,
  collect?:number[][],song?:string,power?:number,boss?:[number,string,number],
  chime?:string,portals?:string
}
const corners='11 18 81 88', oval=corners+' 12 21 17 28 71 82 78 87'
const pool='44 45 54 55',banks='31 38 41 48 51 58 61 68'
const cross='14 15 41 48 51 58 84 85'
const heart='11 14 15 18 51 58 61 62 67 68 71 72 73 76 77 78 81 82 83 86 87 88'
const wind:Record<string,Direction>={D:'down',U:'up',L:'left',R:'right'}
const list:Plan[]=[
  {name:'初见晴空',steps:20,collect:[[1,12],[2,12]],tip:'交换相邻萌宠，连成 3 个就能消除'},
  {name:'露珠冰窗',steps:21,ice:'33 34 35 36 43 46 53 56 63 64 65 66',holes:corners,tip:'在冰晶上完成消除，融化整扇冰窗'},
  {name:'花苞醒来',steps:18,buds:'22 27 44 55 72 77',collect:[[3,16]],holes:pool.replace('44 ','').replace(' 55',''),tip:'在花苞上或旁边消除，唤醒小花'},
  {name:'云朵捉迷藏',steps:20,cloud:'12 17 35 54 82 87',holes:banks,collect:[[0,15]],tip:'云怪怕热闹，在它身边消除吧'},
  {name:'一封慢信',steps:18,mail:'14 25',holes:oval,tip:'把信送到底边，信件可自由交换，每次花 1 步'},
  {name:'风暴来客',steps:19,boss:[32,'123',0],tip:'消除云王弱点色，每次命中后弱点都会改变'},
  {name:'左岸邮局',steps:23,wind:'L',mail:'28 48 78',holes:pool,chime:'23 76',collect:[[4,10]],tip:'风铃格会沿左风发出共鸣波，瞄准冰晶或顺势推信'},
  {name:'潮汐冰桥',steps:23,wind:'DDLL',ice:'41 42 43 44 55 56 57 58',holes:corners,mail:'16',chime:'24 75',tip:'每两步转一次风，留心箭头；敲响风铃可远程破冰'},
  {name:'倒悬瀑布',steps:24,wind:'U',mail:'82 87',cloud:'22 32 27 37',holes:'14 15 24 25 64 65 74 75 84 85',tip:'风往上吹，先驱散上方的云团'},
  {name:'风车工坊',steps:17,wind:'DLUR',colors:4,power:8,holes:cross,tip:'连四造直线，交叉造爆破；消除特技来激活'},
  {name:'岔路漂流',steps:23,wind:'RRD',mail:'21 41 61 71',buds:'28 38 57 68 78',holes:corners,chime:'34 65',portals:'23 76',tip:'风车蓄满后自选风向，风铃瞄准树洞，让棋子抄近路'},
  {name:'回旋海风',steps:25,wind:'DLLU',boss:[30,'302',0],mail:'14 75',holes:corners,chime:'24 76',portals:'35 64',tip:'转向风会改变共鸣炮口，成对树洞会把棋子送到另一轨'},
  {name:'花瓣音阶',steps:18,colors:6,song:'000111222333444',holes:oval,tip:'按花谱指定的萌宠顺序收集，注意下一个音符'},
  {name:'六色初夏',steps:24,colors:6,buds:'13 16 22 27 31 38 64 65 74 75',collect:[[5,14]],tip:'莓莓猪加入了，一次消除可以唤醒多朵花'},
  {name:'双生花圃',steps:23,wind:'LR',buds:'22 23 32 33 66 67 76 77',ice:'24 34 65 75',holes:pool,song:'222444',chime:'16 83',portals:'13 86',tip:'风铃共鸣波可从花圃边缘瞄准，树洞把顺风棋子送过花墙'},
  {name:'心形信笺',steps:24,colors:4,holes:heart,mail:'22 27 34',song:'333111222000',tip:'狭长的心尖更适合纵向特技'},
  {name:'安静的和弦',steps:21,wind:'UUUR',colors:6,elite:'23 26 63 66',song:'555222000333',holes:cross,tip:'深色雷云需要两击，连锁能连续命中'},
  {name:'落花圆舞曲',steps:29,boss:[32,'4521',5],wind:'DDLU',colors:6,buds:'24 25 42 47 52 57 74 75',ice:'44 55',tip:'每 5 步落冰，借转向风击破弱点'},
  {name:'松针围栏',steps:19,elite:'32 33 34 35 36 37',cloud:'51 58 62 67',holes:'14 15 84 85',collect:[[2,17]],tip:'横向特技可以一次击中整排雷云'},
  {name:'林中哨兵',steps:27,colors:5,wind:'RULDD',elite:'22 27 72 77',mail:'41 51 61',holes:pool,power:2,tip:'第 3 步有左风，借机把信送回左岸'},
  {name:'蓝莓夜路',steps:23,holes:banks,cloud:'13 14 15 16 83 84 85 86',frost:'33 36 63 66',wind:'UD',tip:'深蓝冰晶要在原位消除两次才能融化'},
  {name:'追风快递',steps:27,wind:'DRUL',mail:'33 36 63 66 45',elite:'11 18 81 88',chime:'24 75',portals:'14 85',tip:'等信集中在一边，借风铃波推信，树洞能切换轨道'},
  {name:'暗林回声',steps:26,colors:6,holes:oval,song:'444555111000222',elite:'34 45 54 65',power:2,tip:'用特技扩大范围，击中花谱需要的颜色'},
  {name:'雷鸣大王',steps:23,boss:[48,'14203',4],wind:'LLLDDD',ice:'43 46 53 56',elite:'22 27 72 77',tip:'腾出中心区域，保持连锁应对冰雹'},
  {name:'冰糖窗花',steps:26,holes:corners,frost:pool,ice:'24 25 33 36 42 47 52 57 63 66 74 75',tip:'先处理双层冰，借助连锁清理外圈'},
  {name:'藏在雪中的花',steps:27,colors:6,wind:'UR',buds:'22 27 72 77 44 55',frost:'23 26 73 76',collect:[[5,18]],tip:'顺着风向消除，让粉色萌宠靠近冰面'},
  {name:'融冰航线',steps:27,holes:cross,mail:'22 27 72 77',frost:'33 36 63 66',wind:'RRDDLLUU',tip:'留一格空间给信件，绕开十字形的缺口'},
  {name:'雪溪瀑布',steps:23,colors:4,holes:'13 23 33 46 56 66 76 86',ice:'12 22 32 42 47 57 67 77 87',power:8,wind:'UL',tip:'试着交换两只特技萌宠，扩大消除范围'},
  {name:'微光小径',steps:29,colors:6,song:'003355224411',ice:'13 24 35 46 57 68 71 82',elite:'23 34 45 56 67',wind:'DLRU',tip:'沿着冰面斜线前进，同时驱散旁边的乌云'},
  {name:'寒潮之眼',steps:31,boss:[41,'3021',4],wind:'DLUR',frost:'34 35 43 46 53 56 64 65',holes:pool,tip:'围绕风眼制作直线特技，及时融掉新冰'},
  {name:'群星花冠',steps:21,colors:4,ice:'33 36 63 66',buds:'13 16 21 28 43 46 62 67 74 75',song:'0011223300112233',power:10,holes:corners,tip:'先融化四角冰晶，再利用四色棋盘连续释放特技'},
  {name:'流萤归来',steps:31,wind:'UULL',colors:6,mail:'84 85 74 75',collect:[[1,20]],elite:'13 16 22 27 31 38',tip:'黄色萌宠点亮归途，信件往上或往左飞'},
  {name:'星河双轨',steps:30,wind:'RL',holes:'31 32 37 38 61 62 67 68',frost:'23 26 43 46 53 56 73 76',power:5,song:'111000444',chime:'14 85',portals:'24 75',tip:'横风交替，风铃波瞄准雷云，树洞把纵向冲刺送过冰轨'},
  {name:'月亮摇篮',steps:32,colors:6,wind:'DDLU',buds:'21 22 42 52 72 73 75 76 66 67 68',ice:'31 41 51 61 62 63 64 65',mail:'13 24 35',holes:'16 17 18 27 28 38',tip:'让信件穿过弯月，别忘了融化外缘的冰'},
  {name:'云端序曲',steps:28,colors:6,wind:'ULDR',elite:'12 17 21 28 71 78 82 87',frost:'34 43 56 65',song:'444333000111222',tip:'四角的雷云需要两次攻击，用特技破局'},
  {name:'写给你的信',steps:38,colors:6,boss:[34,'015324',5],wind:'DDRRUULL',mail:'33 36 63 66',ice:'34 35 43 46 53 56 64 65',chime:'24 75',portals:'13 86',tip:'最后的风暴来了！旋转罗盘瞄准共鸣波，借树洞送出四封信'}
]
function positions(coords=''){
  return coords?coords.split(' ').map(k=>(Number(k[0])-1)*8+Number(k[1])-1):[]
}
export function build(plan:Plan,id:number):Level{
  const cells=Array(64).fill('.')
  const goals:Target[]=[]
  const add=(key:Goal,count:number)=>{if(count)goals.push({key,count})}
  const paint=(coords:string|undefined,sign:string)=>{
    const list=positions(coords)
    for(const i of list){
      if(cells[i]!=='.')throw Error('重复地形 '+id+' @'+i)
      cells[i]=sign
    }
    return list.length
  }
  paint(plan.holes,'#')
  const song=plan.song?.split('').map(Number)??[],letters=positions(plan.mail)
  const chimes=positions(plan.chime)
  for(const i of chimes){
    if(cells[i]!=='.')throw Error('风铃格重叠 '+id+' @'+i)
    cells[i]='w'
  }
  const portalCells=positions(plan.portals)
  if(portalCells.length%2)throw Error('树洞传送门必须成对 '+id)
  const portals:[number,number][]=[]
  for(let i=0;i<portalCells.length;i+=2){
    const a=portalCells[i],b=portalCells[i+1]
    if(a===b||cells[a]!=='.'||cells[b]!=='.')throw Error('树洞传送门重叠 '+id+' @'+a)
    cells[a]='p';cells[b]='q';portals.push([a,b])
  }
  add('boss',plan.boss?.[0]||0)
  plan.collect?.forEach(([c,n])=>add(c,n))
  add('mail',letters.length)
  add('ice',paint(plan.ice,'i')+paint(plan.frost,'I')*2)
  add('bud',paint(plan.buds,'b'))
  add('cloud',paint(plan.cloud,'c')+paint(plan.elite,'C'))
  add('song',song.length);add('power',plan.power||0)
  return {id,name:plan.name,steps:plan.steps,tip:plan.tip,colors:plan.colors||5,
    wind:(plan.wind||'D').split('').map(s=>wind[s]),weak:plan.boss?.[1].split('').map(Number)||[],
    storm:plan.boss?.[2]||0,terrain:cells.join(''),letters,goals,song,chimes,portals}
}
export const levels=list.map((p,i)=>build(p,i+1))
// Keep v1 saves on their original challenge until the next restart. Only known
// variants are reconstructed here, never arbitrary level text from storage.
export function storyRules(saved:Level){
  const current=levels[saved.id-1]
  if(saved.id===13&&saved.steps===14)return build({...list[12],steps:14,colors:5},13)
  if(saved.id===18&&saved.storm===3)return build({...list[17],boss:[32,'4521',3],wind:'D',tip:'云王会降下冰晶，特技也能伤害云王'},18)
  if(saved.id===20&&saved.wind?.join(',')==='right,right,up,up')return build({...list[19],steps:25,wind:'RRUU',tip:'尽量在哨兵附近引爆特技，保留风能送信'},20)
  if(saved.id===20&&saved.steps===26)return build({...list[19],steps:26,colors:6},20)
  if(saved.id===29&&saved.wind?.join(',')==='down,left')return build({...list[28],wind:'DL'},29)
  if(saved.id===35&&saved.colors===5)return build({...list[34],colors:5},35)
  if(saved.id===35&&saved.steps===24)return build({...list[34],steps:24},35)
  if(saved.id===31&&saved.steps===18&&saved.colors===4){
    const oldIce=saved.goals.some(g=>g.key==='ice')
    return build({...list[30],steps:18,colors:4,ice:oldIce?list[30].ice:undefined,tip:oldIce?list[30].tip:'利用四色棋盘连续释放虹球和爆破'},31)
  }
  if(saved.id===36&&saved.steps===36&&saved.goals[0]?.count===36)return build({...list[35],steps:36,boss:[36,'015324',5]},36)
  if(saved.id===36&&saved.storm===4)return build({...list[35],boss:[44,'015324',4]},36)
  return current
}
export const events=['冬雪来信','花开时节','夏夜萤火','秋日采风']
export function eventIndex(month:string){return Math.floor((Number(month.slice(-2))%12)/3)}
export function dailyLevel(seed:number,month:string){
  const season=eventIndex(month), variant=[
    {buds:'22 27 44 55 72 77',song:'00331122'},
    {collect:[[1,16]],elite:'34 35 64 65'},
    {mail:'33 36 63 66',cloud:'22 72 27 77'},
    {ice:'23 26 73 76',frost:'44 55'}
  ][season]
  return build({name:'风之试炼',...variant,chime:['23 76','16 83','24 75','35 64'][seed%4],
    portals:['35 64','24 75','13 86','14 85'][seed%4],holes:[corners,cross,banks,oval][seed%4],
    wind:['RUD','LDRU','UURR','DDL','URDL'][seed%5],steps:22,power:3,
    tip:'今日同一风向与布局，释放 3 次特技并完成目标'},1)
}
