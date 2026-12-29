const $=id=>document.getElementById(id)
const factors={seven:'七小对',luxury:'豪华七小对',pungs:'碰碰胡',pure:'清一色',bloom:'杠上开花',robbery:'抢杠胡',sea:'海底胡'}
const toggles={multi:'一炮多响',rob:'抢加杠',banker:'庄家加倍'}
const sign=n=>n>0?'+'+n:String(n)
function tag(type,cls='',text=''){
 const el=document.createElement(type)
 el.className=cls
 el.textContent=text
 return el
}
function line(text,cls=''){return tag('div',cls,text)}
function configText(c){
 return [c.rounds+' 局','底分 '+c.base,c.birds?'抓 '+c.birds+' 鸟':'不抓鸟',
  c.multi?'一炮多响':'一炮一响',c.rob?'可抢加杠':'不抢杠',c.banker?'庄家加倍':'庄家不加倍'].join(' · ')
}
const factorText=c=>Object.entries(factors).map(([k,name])=>name+' ×'+c[k]).join('　')
export function setupZhuan(){
 const box=$('hunan-fields')
 if(!box)return
 const values=Array.from({length:10},(_,i)=>i+1)
 function select(id,name,opts,value,suffix=''){
  const label=tag('label','',name)
  const input=tag('select')
  input.id='zz-'+id
  input.name=id
  for(const n of opts){
   const text=typeof n==='boolean'?(n?'开启':'关闭'):id==='birds'&&!n?'不抓鸟':n+suffix
   input.add(new Option(text,String(n),n===value,n===value))
  }
  label.append(input)
  box.append(label)
 }
 select('rounds','局数',[4,8,12,16],4,' 局')
 select('base','基础分',values,1,' 分')
 select('birds','抓鸟',[0,2,4,6,8],2,' 鸟')
 for(const [k,name] of Object.entries(toggles))select(k,name,[true,false],k!=='banker')
 box.append(tag('strong','factor-title','牌型倍数 · 多项相乘'))
 for(const [k,name] of Object.entries(factors))select(k,name,values,k==='sea'?1:k==='luxury'?4:2,' 倍')
 function refresh(){
  const on=$('rule').value==='zhuan'
  box.hidden=!on
  $('entry').classList.toggle('hunan',on)
  $('zz-intro').hidden=!on
  const faces=on?['一','五','九']:['五','發','中']
  document.querySelectorAll('.poster i').forEach((el,i)=>{
   el.replaceChildren(faces[i])
   if(on||!i)el.append(tag('br'),'萬')
  })
 }
 $('rule').addEventListener('change',refresh)
 if(new URL(location.href).searchParams.get('rule')==='zhuan')$('rule').value='zhuan'
 refresh()
}
export function roomSettings(){
 if($('rule').value!=='zhuan')return {}
 const settings={}
 for(const el of document.querySelectorAll('#hunan-fields select')){
  settings[el.name]=Object.hasOwn(toggles,el.name)?el.value==='true':Number(el.value)
 }
 return {settings}
}
export function matchInfo(s){
 const lobby=$('hunan-info')
 if(!lobby)return
 lobby.hidden=!s.match||s.phase!=='lobby'
 if(!lobby.hidden){
  lobby.replaceChildren(line(configText(s.match.config)),line(factorText(s.match.config),'muted'))
 }
 const between=!!s.match&&s.phase==='finished'&&!s.match.final
 $('zz-seat-note').hidden=!between
 $('leave-dialog').querySelector('p').textContent=s.match&&!s.match.final?
  '离开将结束本场，已结算的积分保留。':'主动离开会取消正在进行的牌局。'
}
function scoreGrid(s,name){
 const stats=s.match.stats
 const final=s.match.final
 const cols=final?['名次','玩家','自摸','点炮','接炮','明杠','暗杠','本局','总分']:['玩家','杠分','胡分','本局','累计']
 const table=tag('table','zz-grid')
 const head=table.createTHead().insertRow()
 for(const text of cols)head.append(tag('th','',text))
 const body=table.createTBody()
 const order=[0,1,2,3]
 if(final)order.sort((a,b)=>stats[b].total-stats[a].total)
 for(const i of order){
  const p=stats[i],row=body.insertRow()
  if(i===s.you)row.className='local'
  const kong=s.kongs.reduce((n,k)=>n+(k.seat===i?k.amount*k.payers.length:k.payers.includes(i)?-k.amount:0),0)
  const cells=final?[1+stats.filter(q=>q.total>p.total).length,name(i),p.selfDraw,p.shots,p.catches,p.open,p.dark]:
   [name(i),sign(kong),sign(s.scores[i]-kong)]
  for(const val of [...cells,sign(s.scores[i]),sign(p.total)])row.insertCell().textContent=val
 }
 return table
}
export function report(s,tile){
 const panel=tag('section','zz-report')
 const name=i=>(i+1)+' · '+s.players[i].name+(i===s.you?'（我）':'')
 const m=s.match
 const done=s.phase==='finished'
 function title(text){panel.append(tag('h3','',text))}
 if(done){
  title(m.final?'本场排名':s.winner===-1?'流局 · 杠分保留':'本局得分')
  panel.append(scoreGrid(s,name))
  if(m.final)panel.append(line('总分按本场累计。明杠含加杠，一炮多响记一次点炮。','muted'))
  else panel.append(line('下局庄家 · '+name(m.nextDealer),'next-dealer'))
  if(s.saveFailed)panel.append(line('麻将积分保存失败，本场得分仍可查看。','warn'))
  if(s.results.length){
   title('胡牌与抓鸟')
   const cards=line('胡牌 ','record-cards')
   cards.append(tile(s.winTile),m.config.birds?'鸟牌 ':'不抓鸟')
   if(m.config.birds&&!s.birds.length)cards.append('牌墙已空')
   for(const t of s.birds)cards.append(tile(t))
   panel.append(cards)
   for(const win of s.results){
    const row=line('','win-line')
    const types=win.patterns.map(([label,n])=>label+' ×'+n).join(' · ')||'平胡'
    row.append(tag('strong','',name(win.seat)+' · '+win.method+'　'+types))
    if(win.targets.length)row.append(line('中鸟顺序　'+win.targets.map(i=>(i+1)+' 号位').join('、'),'muted'))
    for(const pay of win.payments){
     const own=win.targets.filter(i=>i===win.seat).length
     const other=win.targets.filter(i=>i===pay.seat).length
     row.append(line(name(pay.seat)+' 支付 '+pay.amount+' 分　'+win.base+(pay.double?' × 庄家 2':'')+
       (s.birds.length?' × (1 + 胡家 '+own+' 鸟 + 付款方 '+other+' 鸟)':'')))
    }
    panel.append(row)
   }
  }
 }
 if(s.kongs.length||done){
  title('杠牌明细')
  if(!s.kongs.length)panel.append(line('本局无杠','muted'))
  for(const k of s.kongs){
   const row=line(name(k.seat)+' · '+k.kind,'record-cards')
   row.append(tile(k.tile),k.payers.map(name).join('、')+(k.payers.length>1?' 各付 ':' 支付 ')+k.amount+' 分')
   panel.append(row)
  }
 }
 if(done){
  title('四家手牌')
  for(let i=0;i<4;i++){
   const row=line('','record-cards final-hand')
   row.append(tag('strong','',name(i)+(i===s.dealer?' · 庄':'')))
   for(const group of [...s.melds[i],s.revealed[i]]){
    const box=line('','run')
    box.append(...group.map(t=>tile(t)))
    row.append(box)
   }
   panel.append(row)
  }
 }
 title('本场规则')
 panel.append(line(configText(m.config)),line(factorText(m.config),'muted'))
 title('按座出牌')
 return panel
}
