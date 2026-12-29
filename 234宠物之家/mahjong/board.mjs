const $=id=>document.getElementById(id)
const rules={zhuan:'湖南转转麻将',classic:'经典推倒胡',self:'只许自摸',simple:'无字牌 · 不吃'}
const tileName=t=>t<27?(t%9+1)+'万筒条'[Math.floor(t/9)]:'东南西北中发白'[t-27]
function node(cls,text=''){
 const el=document.createElement('div')
 el.className=cls;el.textContent=text
 return el
}
const colors=['#0a4d47','#bd392e','#25478c']
import {pick} from '../ddz/audio.mjs?v=score1'
export function tile(t,select,index){
 const el=document.createElement('canvas'),c=el.getContext('2d')
 const n=t%9+1
 el.width=120;el.height=162
 el.setAttribute('aria-label',t===null?'暗杠':tileName(t))
 let down=null
 function paint(on=false){
  c.clearRect(0,0,120,162)
  function rect(x,y,w,h,r,color){
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  rect(0,0,120,162,13,'#557e6e')
  rect(0,0,120,155,13,'#dfc399')
  rect(0,0,120,147,13,down!==null?'#f5c879':on?'#ffe888':'#fffdf1')
  if(t===null){
   rect(6,6,108,135,10,'#10624e')
   rect(16,16,88,115,8,'#5f9c7d')
   rect(20,20,80,107,6,'#146b57')
   return
  }
  function word(text,size,y,color){
   c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+size+'px KaiTi, STKaiti, serif';c.fillText(text,60,y)
  }
  if(t<9){word('一二三四五六七八九'[t],64,40,'#172a38');word('萬',66,106,colors[1])}
  else if(t>=27){
   if(t===33){rect(20,20,80,107,6,colors[2]);rect(28,28,64,91,3,'#fffdf1')}
   else word('東南西北中發'[t-27],95,75,t===31?colors[1]:t===32?colors[0]:'#142d45')
  }else{
   const pts=[[],[[0,0]],[[0,-1],[0,1]],[[-1,-1],[0,0],[1,1]],
    [[-1,-1],[1,-1],[-1,1],[1,1]]]
   pts[5]=[...pts[4],[0,0]]
   pts[6]=[...pts[4],[-1,0],[1,0]]
   pts[7]=[[0,-1.35],[-1,-.5],[1,-.5],[-1,.38],[1,.38],[-1,1.25],[1,1.25]]
   pts[8]=[...pts[6],[0,-1],[0,1]]
   pts[9]=[...pts[8],[0,0]]
   for(const [i,[x,y]] of pts[n].entries()){
    const a=60+x*34,b=75+y*41,col=colors[(i===0&&n%2?1:(y>0?0:2))]
    if(t<18){
     const r=n===1?43:n<=2?24:16
     for(const [k,color] of [[1,col],[.72,'#fffdf1'],[.57,col],[.29,colors[1]]]){
      c.fillStyle=color;c.beginPath();c.arc(a,b,r*k,0,Math.PI*2);c.fill()
     }
    }else{
     const h=n===1?94:n===7?29:36
     rect(a-10,b-h/2,20,h,7,col);rect(a-14,b-4,28,8,4,col)
     rect(a-5,b-h/2+4,4,h-8,2,'#ffffff9a')
    }
   }
   rect(2,2,27,29,5,'#fffdf1');c.textAlign='center';c.font='bold 26px system-ui';c.fillStyle='#142d45';c.fillText(n,15,24)
  }
 }
 paint()
 if(!select)return el
 el.tabIndex=0;el.setAttribute('role','button');el.dataset.index=index
 el.repaint=on=>{el.setAttribute('aria-pressed',String(on));paint(on)}
 const redraw=()=>paint(el.getAttribute('aria-pressed')==='true')
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{if(down===null&&!e.button){down=e.pointerId;el.setPointerCapture(down);redraw()}}
 el.onpointerup=e=>{if(down===e.pointerId){down=null;redraw();if(document.elementFromPoint(e.clientX,e.clientY)===el)select(index)}}
 el.onpointercancel=el.onlostpointercapture=e=>{if(down===e.pointerId){down=null;redraw()}}
 el.onblur=()=>{down=null;redraw()}
 el.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat){down=e.key;redraw()}}}
 el.onkeyup=e=>{if(down===e.key){e.preventDefault();down=null;select(index)}}
 el.onclick=e=>{if(!e.detail)select(index)}
 return el
}
function optionLabel(a){
 if(a.startsWith('补杠')&&$('rule')&&document.body.classList.contains('hunan-table'))return '加杠 '+tileName(Number(a.slice(2)))
 if(a.startsWith('吃')){
  const t=Number(a.slice(1))
  return '吃 '+[t,t+1,t+2].map(i=>i%9+1).join('')+tileName(t).slice(-1)
 }
 return a.length>2?a.slice(0,2)+' '+tileName(Number(a.slice(2))):a
}
let handId='',refresh
export function renderMahjong({s,points,active,live,action,key,ready,start,picked}){
 const playing=s.phase==='playing',done=s.phase==='finished'
 const name=i=>s.players[i]?.name||'空位'
 document.body.classList.toggle('hunan-table',!!s.match)
 $('code').textContent='房间 '+s.code+(playing||done?'':' · '+rules[s.rule])
 $('actions').replaceChildren(ready,start)
 ready.hidden=playing;start.hidden=playing||s.host!==s.you
 const label=s.players[s.you].ready?'取消准备':done?(s.match?(s.match.final?'再开一场':'下一局准备'):'再来一局'):'准备'
 ready.update({label,ariaLabel:label,disabled:!active})
 start.update({disabled:!active||!s.canStart})
 $('status').textContent=!live?'正在重连…':s.paused?'等待断线玩家重连':done?
  (s.winner===-1?'流局':name(s.winner)+(s.scores[s.winner]===3?' 自摸':' 胡牌')):
  !playing?(s.canStart?'准备完毕，房主可发牌':'等待四人准备'):
  (s.turn===s.you?'轮到你':name(s.turn))+(s.claims?'回应':'出牌')
 $('bottom').textContent=playing||done?rules[s.rule]+' · 余 '+s.wall+' 张':''
 $('last').textContent=done?'我的积分 '+points(s.players[s.you],s,s.you):s.last&&playing?name(s.last[0])+' 打出 '+tileName(s.last[1]):''
 if(s.match&&(playing||done)){
  const m=s.match
  $('bottom').textContent='转转 · '+m.number+'/'+m.config.rounds+' 局 · 余 '+s.wall+' 张'
  if(live&&!s.paused){
   if(done){
    $('status').textContent=s.winner===-1?'流局':s.results.map(r=>name(r.seat)).join('、')+' '+s.results[0].method
    $('last').textContent=(m.final?'全场结束':'下庄 · '+name(m.nextDealer))+'　累计 '+m.stats[s.you].total+' 分'
   }else{
    if(s.robbing)$('last').textContent=name(s.last[0])+' 加杠 '+tileName(s.last[1])
    if(s.accepted.length)$('status').textContent=s.accepted.length+' 家已胡 · '+(s.turn===s.you?'轮到你':name(s.turn))+'回应'
    if(s.turn===s.you&&!s.claims&&s.options.includes('自摸'))$('status').textContent='可自摸'
   }
  }
 }
 $('history').replaceChildren(...s.log.slice(-4).reverse().map(l=>node('',l.text)))
 $('players').replaceChildren(...s.players.map((p,i)=>{
  const side=['self','right','across','left'][(i-s.you+4)%4]
  const seat=node('player '+side+(s.turn===i?' turn':''))
  const b=document.createElement('b'),info=document.createElement('span')
  b.textContent=(s.match?(i+1)+' · ':'')+(i===s.dealer?'庄 · ':'')+name(i)+(i===s.you?'（我）':'')
  info.textContent=!p?'等待入座':!p.online?'断线':playing?p.count+' 张 · '+points(p,s,i):
   done?points(p,s,i):(i===s.host?'房主 · ':'')+(p.ready?'已准备':'未准备')
  const badge=node('badge')
  badge.append(b,info)
  if(p&&!playing&&!done)badge.append(node('balance',points(p,s,i)))
  seat.append(badge)
  if(playing||done){
   const river=node('river')
   const records=s.record?.[i]
   const list=records?records.map(r=>r[0]):s.rivers[i]
   river.classList.toggle('dense',list.length>18)
   list.forEach((t,j)=>{
    const el=tile(t)
    if(records?.[j]?.[1]==='taken')el.className='claimed'
    else if(!done&&!s.robbing&&i===s.last?.[0]&&j===list.length-1)el.className='latest'
    river.append(el)
   })
   const open=node('open')
   for(const m of s.melds[i]){
    const group=node('group')
    group.append(...m.map(t=>tile(t)));open.append(group)
   }
   seat.append(open,river)
  }
  return seat
 }))
 const id=s.code+'-'+s.round+'-'+s.phase+'-'+s.hand.join(',')
 if(id!==handId||$('hand').childElementCount!==s.hand.length){
  picked.clear();handId=id
  $('hand').replaceChildren(...s.hand.map((t,i)=>tile(t,j=>{
   const was=picked.has(j);picked.clear();if(!was)picked.add(j);pick(!was);refresh()
  },i)))
 }
 $('hand').classList.toggle('drawn',!!s.drawn&&s.turn===s.you)
 let discard
 refresh=()=>{
  const j=[...picked][0]
  for(const c of $('hand').children)c.repaint(Number(c.dataset.index)===j)
  $('mine').textContent=j==null?([s.passedHu?'过胡':'',s.passedPeng?'过碰':''].filter(Boolean).join('·')):tileName(s.hand[j])
  discard?.update({disabled:!active||j==null})
 }
 for(const a of s.options||[]){
  const label=optionLabel(a)
  key('actions',label,()=>action(a),label.length>4?108:72,a!=='过').update({disabled:!active})
 }
 if(s.canDiscard)discard=key('actions','打出',()=>action('discard',{tile:s.hand[[...picked][0]]}),90,true)
 refresh()
}
