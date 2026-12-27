import {art,btn,icon} from './icons'
import {chapters,stories,levels,events,eventIndex} from '../core/levels'
import {capacity,pets,natural,windName,directions,type Run,type Direction,type Tool} from '../core/types'
import {ready,questsFor,prices,rankCost,skinNames,toolNames,unlocked,totalStars,
  badgeDescriptions,badgeNames,badgePrices,
  type Save,type Period,type Skin,type Settings,type Badge} from '../game/progress'
import {toolInfo,direction} from './hud'

export type Page='map'|'settings'|'help'|'friends'|'shop'|'quests'|'result'|'restart'|'wind'|'shuffle'|'travel'|'return'|'expired'|'sync'
export type Tabs={chapter:number,period:Period,level:number,notice:string}
const titles:Record<Page,string>={
  map:'冒险地图',settings:'旅程暂停',help:'冒险指南',friends:'伙伴图鉴',shop:'森林小铺',quests:'森林手账',
  result:'',restart:'重新挑战',wind:'风向罗盘',shuffle:'使用洗牌',travel:'前往新关卡',return:'返回冒险',expired:'新一天的试炼',sync:'进度已更新'
}
export const periodNames:Record<Period,string>={day:'每日',week:'每周',month:'赛季',all:'成就'}
const descriptions:Record<keyof Settings,string>={music:'背景音乐',sound:'游戏音效',help:'操作提示',reduce:'减弱动效'}
const coin=(n:number)=>art('coin')+n
const action=(id:string,txt:string,disabled=false,kind='')=>btn(id,txt,'cta '+kind,'',disabled)
const stars=(n:number)=>'<span class="stars" data-stars="'+n+'" aria-label="'+n+' 星">'+[1,2,3].map(k=>art('star','','star'+(k>n?' vacant':''))).join('')+'</span>'
const medal=(save:Save)=>'<div class="balance">'+coin(save.coins)+'</div>'
const pair=(left:string,right:string)=>'<div class="pair">'+left+right+'</div>'
function map(p:Save,state:Tabs){
  const chapter=state.chapter,open=unlocked(p),all=totalStars(p)
  const locations=levels.slice(chapter*6,chapter*6+6).map(l=>{
    const record=p.medals[l.id],locked=l.id>open||p.run.mode==='daily',boss=l.weak.length>0
    const body='<span class="medallion">'+(locked?icon('lock'):boss?art('boss'):'<b>'+l.id+'</b>')+'</span>'+
      '<span>'+l.id+' · '+l.name+'</span>'+stars(record?.stars||0)+(record?'<small>最佳 '+record.score+'</small>':'')
    return btn('go-'+l.id,body,'spot '+(locked?'':l.id===p.run.level.id&&p.run.mode==='story'?'current':''),locked?(p.run.mode==='daily'?'请先返回冒险':'第 '+l.id+' 关尚未解锁'):l.name,locked)
  }).join('')
  return '<div class="chapter">'+btn('prev',icon('prev'),'mini','上一章',!chapter)+'<strong>第 '+(chapter+1)+' 章 · '+chapters[chapter]+'</strong>'+btn('next',icon('next'),'mini','下一章',chapter===chapters.length-1)+'</div>'+
    '<p>'+stories[chapter]+'</p><div class="locations">'+locations+'</div><p class="summary">'+art('star')+all+' / '+levels.length*3+' 　已通过 '+(open-1)+' / '+levels.length+' 关</p>'+
    (p.run.mode==='daily'?action('return','返回冒险'):action('event','参与每日试炼',false,'secondary'))
}
function settings(p:Save){
  return '<div class="options">'+(Object.keys(descriptions) as (keyof Settings)[]).map(key=>btn('toggle-'+key,descriptions[key]+'<span class="switch '+(p.settings[key]?'on':'')+'"></span>','toggle',descriptions[key]+'，当前'+(p.settings[key]?'开启':'关闭'))).join('')+
    '</div><div class="save-actions">'+action('export-save','导出本地存档',false,'secondary')+action('import-save','导入存档',false,'secondary')+'</div><p class="note">完成每一步后自动保存在本机。导入前会校验版本、棋盘和进度。</p>'+action('close','继续游戏')+
    pair(action('help','玩法说明',false,'secondary'),action('restart','重新挑战',false,'orange'))+
    (p.run.mode==='daily'?action('return','返回冒险',false,'secondary'):'')
}
function help(){
  return '<div class="guide">'+[
    ['pet1','交换与连锁','滑动或依次点选相邻萌宠，连成至少三只同类即可消除。无效交换不扣步，棋盘无解会自动洗牌。键盘使用方向键与空格。'],
    ['prism','制作特技','横四或竖四生成同方向冲刺，交叉形成爆破，五连获得虹球。消除带标记的萌宠触发特技，交换虹球和萌宠可清空同色。虹球无底色，被波及或锤击时清除最多的一色。'],
    ['power','组合威力','两个冲刺形成十字，爆破加冲刺清三行三列，两枚爆破扩大范围，双虹球清全盘。虹球与其他特技交换会把同色变为特技。'],
    ['wind','借风补位','风车箭头指向自然掉落方向。消除蓄满 30 点风能，点风车选择下一手方向。改向会持续到连锁结束，出手前可撤回。'],
    ['chime','风铃共鸣波','风铃格上的萌宠被消除时，共鸣波沿当前风向穿过普通格，命中前方第一层冰、花苞或雷云。没有障碍时会顺势推进一格飞信。满风能改向就是瞄准炮口。'],
    ['burrow','树洞换轨','入口树洞的棋子在顺风补位后从出口飞出，出口原棋子回到入口。成对树洞让一条消除同时影响两条轨道，入口与出口上的标记不会遮挡萌宠面部。'],
    ['mail','顺风飞信','信件到达顺风侧的最后一格就会送出。可用一步自由交换信件与萌宠。棋盘空洞不会阻挡补位。'],
    ['bud','花苞与冰晶','花苞可在原地或上下左右消除唤醒。冰晶要在原位消除，双边框的冰需要两次消除。'],
    ['boss','赶走云怪','在云怪身边或原地消除，雷云需要两击。云王只怕标出的弱点色与特技，命中后会换色，留意落冰倒计时。'],
    ['song','花之旋律','按提示从左到右收集指定萌宠。同一轮消除可以同时完成多个音符，暂未轮到的颜色不会保留。'],
    ['star','星星与收藏','过关必得一星，剩余至少 12% 或 32% 的步数可得二星或三星。首次通关和刷新星级都有额外金币。试着达成七连锁，揭开隐藏成就。']
  ].map(([pic,name,blurb])=>'<article>'+art(pic)+'<div><strong>'+name+'</strong><p>'+blurb+'</p></div></article>').join('')+'</div>'+action('settings','返回设置')
}
function friends(p:Save){
  const full=p.rank>=4
  const current=p.rank-1,next=Math.min(3,p.rank),gap=Math.max(0,rankCost(p)-p.coins)
  const descriptions=['在树洞里收藏一整个秋天','总能听见远处的风铃声','会把溪水吹成蓝色泡泡','雨后的第一位小歌手','爱在月光下采摘野果','把草莓藏在两只耳朵里']
  return medal(p)+'<div class="feature">'+art('bunny')+'<div><strong>向导芽芽 · Lv.'+p.rank+'</strong><p>当前每轮蓄能 +'+current+' 点 · 升级后 +'+next+' 点（每轮 +1）<br/>'+(full?'已达到当前成长上限':'距下次升级还差 '+coin(gap))+'</p>'+
    action('buy-rank',full?'伙伴已满级':'升级 '+coin(rankCost(p)),full||p.coins<rankCost(p))+'</div></div><div class="collection">'+
    pets.map((n,i)=>{const count=p.calendar.all.stats.pets[i];return '<div class="friend">'+art('pet'+i,'',count?'':'silhouette')+'<b>'+(count?n:'尚未遇见')+'</b><p>'+(count?descriptions[i]:'消除一次即可收录')+'</p><span>同行 '+count+' 次</span></div>'}).join('')+'</div>'+
    '<p>收藏月徽 '+p.monthBadges.length+' 枚'+(p.monthBadges.length?' · '+p.monthBadges.join('、'):'')+' · 长期徽章 '+p.badges.length+' 枚</p>'+action('shop','前往森林小铺',false,'secondary')
}
function shop(p:Save){
  return medal(p)+'<p>冒险和任务获得金币 · 道具不消耗步数</p><div class="store">'+
    (Object.keys(prices) as Tool[]).map(key=>'<article>'+art(key)+'<div><b>'+toolNames[key]+' × '+p.bag[key]+'</b><p>'+toolInfo[key]+'</p></div>'+
      action('buy-'+key,coin(prices[key]),p.coins<prices[key]||p.bag[key]>=99,'orange')+'</article>').join('')+
    '</div><h3>林间装扮</h3><p class="note">购买前可比较同一场景的装扮效果</p><div class="looks">'+(Object.keys(skinNames) as Skin[]).map((k,i)=>{
      const have=p.skins.includes(k)
      return '<div><div class="look-compare"><span class="scene-preview" data-skin="'+p.skin+'">'+art('bunny')+'</span><span class="scene-arrow">↔</span><span class="scene-preview" data-skin="'+k+'">'+art('bunny')+'</span></div><b>'+skinNames[k]+'</b>'+
        action('buy-'+k,p.skin===k?'使用中':have?'换上':coin(240),p.skin===k||(!have&&p.coins<240),'secondary')+'</div>'
    }).join('')+'</div><h3>长期收藏</h3><div class="badge-store">'+(Object.keys(badgeNames) as Badge[]).map(k=>'<article><div class="badge-mark">'+art(['sprig','wind','star','prism','mail','boss'][(['leaf','bell','moon','rainbow','mailbox','constellation'] as Badge[]).indexOf(k)])+'</div><div><b>'+badgeNames[k]+'</b><p>'+badgeDescriptions[k]+'</p></div>'+action('buy-'+k,p.badges.includes(k)?'已收藏':coin(badgePrices[k]),p.badges.includes(k)||p.coins<badgePrices[k],'orange')+'</article>').join('')+'</div><p class="note">装扮会改变芽芽与森林的外观，徽章会永久记录在图鉴。</p>'
}
function questsPage(p:Save,period:Period){
  const season=p.calendar[period],stats=season.stats,availableQuests=questsFor(p,period)
  const periodButtons=(Object.keys(periodNames) as Period[]).map(k=>btn('period-'+k,periodNames[k]+(questsFor(p,k).some(q=>ready(p,k,q))?'<i class="dot"></i>':''),'tab '+(period===k?'chosen':''))).join('')
  const list=availableQuests.map(q=>{
    const value=Math.min(q.goal,q.value(stats)),got=season.claimed.includes(q.id)
    return '<article><div><b>'+(q.hidden&&value<q.goal?'隐藏成就 · 寻觅更长的连锁':q.label)+'</b><p>'+value+' / '+q.goal+'</p><div class="progress"><i style="width:'+100*value/q.goal+'%"></i></div></div>'+
      action('claim-'+period+'-'+q.id,got?'已领取':(value===q.goal?'领取 ':'')+coin(q.coins),got||value<q.goal,'orange')+'</article>'
  }).join('')
  const special=period==='day'||period==='month'
  return '<div class="tabs">'+periodButtons+'</div>'+
    (special?'<div class="feature">'+art('wind')+'<div><strong>'+events[eventIndex(p.calendar.month.id)]+' · 风之试炼</strong><p>每日更新布局 · 今日最佳 '+p.calendar.day.stats.best+'</p>'+action(p.run.mode==='daily'?'close':'daily',p.run.mode==='daily'?'继续试炼':'开始试炼')+'</div></div>':'')+
    '<div class="quest-list">'+list+'</div><p class="note">'+({day:'本地时间每日零点刷新，冒险进度单独保留',week:'每周一零点开启新任务',month:'本月累计进度，下月 1 日重置',all:'永久成就与收藏'})[period]+'</p>'
}
function result(p:Save){
  const r=p.run, won=r.status==='won',isDaily=r.mode==='daily',last=r.level.id===levels.length
  return (won?stars(r.stars):art('bunny','','lost'))+'<h3>'+r.level.name+' · '+r.score+' 分</h3>'+
    (won?'<p class="summary">本局奖励 '+coin(p.prize)+'　剩余 '+r.moves+' 步</p>':'<p>就差一点！'+r.level.tip+'</p>')+
    (last&&won&&!isDaily?'<p>云层散开，最后一封信写着「愿每一次远行，都有春天相伴。」</p>':'')+
    '<p class="note">最佳连锁 '+r.bestChain+' 次'+(isDaily?' · 每天首次成功奖励 60 金币':'')+'</p>'+
    (isDaily?pair(action('retry',r.day===p.calendar.day.id?'再试一次':'今日试炼',false,'orange'),action('back','返回冒险')):
      won?pair(action('map','冒险地图',false,'secondary'),action(last?'event':'continue',last?'每日试炼':'下一关')):pair(action('map','冒险地图',false,'secondary'),action('retry','再试一次')))+
    (won&&!isDaily?action('retry','再次挑战',false,'soft'):'')
}
function compass(r:Run,wind?:Direction){
  const full=r.energy>=capacity
  return art('wind','','large-icon')+'<h3>风能 '+r.energy+' / '+capacity+'</h3><p>自然风'+windName[natural(r)]+'，蓄满后可以改变下一手补位方向</p>'+
    '<div class="dirs">'+directions.map(d=>btn('dir-'+d,direction(d)+windName[d],'direction '+(wind===d?'chosen':''),'',!full)).join('')+'</div>'+
    action(wind?'cancelwind':'close',wind?'恢复自然风':'知道了')
}
export function view(page:Page,p:Save,state:Tabs,wind?:Direction){
  let body='',title=titles[page]
  switch(page){
    case 'expired':body='<p>昨日试炼已结束，冒险进度仍为你保留。</p>'+pair(action('back','返回冒险',false,'secondary'),action('daily','今日试炼'));break
    case 'sync':body='<p>其他页面已保存新进度。请刷新后继续，避免覆盖记录。</p>'+action('reload','刷新同步');break
    case 'map':body=map(p,state);break
    case 'settings':body=settings(p);break
    case 'help':body=help();break
    case 'friends':body=friends(p);break
    case 'shop':body=shop(p);break
    case 'quests':body=questsPage(p,state.period);break
    case 'result':title=p.run.status==='won'?(p.run.mode==='story'&&p.run.level.id===levels.length?'春天回来了':'顺利过关'):'步数用完了';body=result(p);break
    case 'wind':body=compass(p.run,wind);break
    case 'restart':case 'travel':case 'return':case 'shuffle':{
      const shuffle=page==='shuffle',back=page==='return',go=page==='travel'
      body=art(shuffle?'shuffle':back?'map':'bunny','','large-icon')+
        '<p>'+(shuffle?'使用一次洗牌，信件位置保持不变。':back?'离开本次试炼，回到保存的冒险进度。':go?'前往第 '+state.level+' 关「'+levels[state.level-1].name+'」？本局未完成的进度将结束。':'重新开始本关？已用道具不会返还。')+'</p>'+
        pair(action('close','取消',false,'secondary'),action(shuffle?'remix':back?'back':go?'begin':'retry','确认'))
    }
  }
  return '<div class="modal-box '+page+'"><h2 id="dialog-title">'+title+'</h2>'+
    (['result','expired','sync'].includes(page)?'':btn('close',icon('x'),'dismiss round','关闭'))+
    '<div class="body">'+body+'</div><div class="notice" role="status">'+state.notice+'</div></div>'
}
