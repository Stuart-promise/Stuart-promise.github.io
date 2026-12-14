const $=id=>document.getElementById(id), key='ashen.city.1', box=$('box')
const fresh=()=>({i:0,f:1,m:0,h:56,pop:1,day:1,turn:0,works:[],log:[],people:[],v:0,pos:1,decisions:[]})
let s=fresh()
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
const act=()=>Math.min(4,Math.floor(s.i/4)), era=()=>acts[act()], done=()=>s.i===20
const plans=[['维修棚','陈铁柱',3,'搜集建材 +2'],['灌溉田','周大富',5,'搜粮 +3'],['发电站','苏小葵',7,'搜集建材 +3'],['城墙','霍刚',9,'尸潮损失减少 5'],['中心医院','林青禾',11,'行动后士气 +2']]
const owns=n=>s.works.includes(n)
const need=()=>!done()&&s.i%4===3&&!owns(act())
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{note('无法保存，请检查浏览器存储权限')}
 $('stats').innerHTML=['人口','口粮','建材','士气'].map((k,i)=>'<span>'+k+' <b>'+[s.pop,s.f,s.m,s.h][i]+'</b></span>').join('')+'<span>第 '+s.day+' 天</span>'
 $('region').textContent='T'+act()+'  /  '+era()[1]+'  ·  '+era()[2]+'  ·  '+era()[3]
 $('goal').innerHTML='<small>第'+'一二三四五'[act()]+'幕 · '+era()[0]+'</small><h3>'+(done()?'磐石城邦 · 城史已完结':need()?'先建造'+plans[act()][0]:scenes[s.i][1])+'</h3>'
 $('action').textContent=done()?'终章':need()?'去建造':s.i?'主线 ›':'接听求救'
 renderMap()
}
let timer
function note(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',3500)}
function panel(title,body,choices=[],tag=era()[1]){
 box.innerHTML='<small></small><h2></h2><p></p>'
 box.querySelector('small').textContent=tag;box.querySelector('h2').textContent=title;box.querySelector('p').textContent=body
 for(const [name,fn,hint] of [...choices,['返回地图',null]]){
 let b=document.createElement('button');b.textContent=name;if(hint){let t=document.createElement('small');t.textContent=hint;b.append(t)}
 if(fn===null)b.className='close';b.disabled=fn===false;b.onclick=()=>{box.close();if(fn)fn()};box.append(b)}
 if(!box.open)box.showModal();box.scrollTop=0
}
function effects(arr){return arr.map((n,i)=>n?['口粮','建材','士气'][i]+(n>0?' +':' ')+n:'').filter(Boolean).join('  ·  ')}
function step(name,delta,pos,story=false){
 const a=act(),e=era(),c=scenes[s.i],msgs=[]
 let [f,m,h]=delta
 if(s.f+f<0||s.m+m<0)return note('物资不足，请先搜集')
 s.f+=f;s.m+=m;s.turn++;travel={from:s.pos,start:performance.now()};s.pos=pos
 if(story){
 if(c[11]){s.people.push(c[11]);msgs.push(c[11]+' 加入队伍')}
 if(!s.i)s.pop=2;else s.pop+=[3,12,46,158,563][a]
 const left=c[3]===name
 s.decisions.push(left)
 if(left)s.v++
 // Earlier choices change later scenes and resources.
 const echoes={
  3:[1,'康复的病人赶来帮忙，两座仓库都抢出了一部分。','诊所回传了接应路线，车队带回了沿途的工料。'],
  7:[6,'追回的粮食让村民撑到了黎明。','赵麻子履行承诺，带路找到了被藏起的农具。'],
  11:[9,'那晚获救的工人送来了一车谷物。','恢复生产的工棚已备好替换零件。'],
  15:[13,'徐晚晴的弟弟带着种粮回到北岸。','公开审理后，工会交回了私藏的建材。'],
  18:[17,'南岸农场通过广播联络上游，送来第一船稻米。','两岸工匠联手修好了旧吊车。']
 }
 const echo=echoes[s.i]
 if(echo){
 const good=s.decisions[echo[0]]
 if(good)s.f+=4;else s.m+=4
 msgs.push(echo[good?1:2]+(good?' 口粮 +4':' 建材 +4'))
 }
 s.i++
 if(s.i%4===0){let loss=Math.max(0,4+a*2-(owns(3)?5:0));h-=loss;msgs.push(e[3]+'来袭，守城士气 −'+loss);s.pos=1}
 }
 if(s.turn%3===0){
 const cost=a+1,short=Math.max(0,cost-s.f);s.f=Math.max(0,s.f-cost)
 h-=short*4;msgs.push('配给 −'+(cost-short)+(short?'，短缺使士气 −'+short*4:''))
 }
 if(owns(4))h+=2
 s.h=Math.min(100,Math.max(0,s.h+h))
 if(!s.h){s.h=20;s.m=Math.floor(s.m/2);msgs.push('人心涣散，停工整顿。建材减半，士气恢复至 20')}
 s.log.unshift('第'+s.day+'天　'+(story?c[1]+' · ':'')+name+'\n'+effects(delta)+(msgs.length?'\n'+msgs.join('；'):''))
 const ne=era(),part=s.i%4,span=ne[5]-ne[4]
 s.day=done()?300:Math.min(ne[4]+Math.floor(span*(part+1)/4)-1,Math.max(s.day+1,ne[4]+Math.floor(span*part/4)))
 if(s.i===19)s.day=285
 if(done())s.pop=Math.max(3000,s.pop)
 save()
 if(done())return ending()
 if(story)panel('行动回报',s.log[0]+'\n\n下一步 · '+(need()?'建造'+plans[act()][0]:scenes[s.i][0]+' — '+scenes[s.i][1]),[[need()?'查看建设':'前往下一处',()=>visit(0)]])
 else note(name+'　'+effects(delta)+' '+msgs.join(' '))
}
function visit(n){
 if(done())return n===1?journal():ending()
 if(n===1||(!n&&need()))return build()
 if(!n){
 const c=scenes[s.i]
 return panel(c[1],c[2]+(c[11]?'\n\n同行者 · '+c[11]:''),[3,7].map(j=>{
 const d=c.slice(j+1,j+4),ok=s.f+d[0]>=0&&s.m+d[1]>=0
 return [c[j],ok?()=>step(c[j],d,0,true):false,effects(d)+(ok?'':' · 先补充物资')]
 }),c[0]+'　/　'+(s.i+1)+' of 20')
 }
 let bonus=s.h>=75?2:0
 const [title,desc,d]=[
 ['搜集口粮','沿废弃市场清点罐头与净水。',[5+act()+(owns(1)?3:0)+bonus,0,-2]],
 ['回收建材','将废车与厂房里的零件运回营地。',[0,4+(owns(0)?2:0)+(owns(2)?3:0)+bonus,-3]],
 ['组织休整','围炉分食，安排同伴轮休。',[-2,0,s.people.includes('林青禾')?22:14]]
 ][n-2]
 panel(title,desc+'\n'+rules(),[[title,s.f+d[0]>=0?()=>step(title,d,n):false,effects(d)]])
}
function rules(){return '再行动 '+(3-s.turn%3)+' 次消耗 '+(act()+1)+' 批口粮。缺粮降低士气，士气达到 75 时每次搜集多得 2 份。'}
function build(){
 if(done())return journal()
 panel('据点建设',era()[1]+'　·　建材 '+s.m+'\n每幕结束前须完成本地工程。\n'+rules(),plans.map(([name,who,cost,desc],i)=>{
 const locked=i>act()?'第'+(i+1)+'幕开放':owns(i)?'已建成':!s.people.includes(who)?'等待 '+who:i&&!owns(i-1)?'缺少前置工程':s.m<cost?'缺少 '+(cost-s.m)+' 建材':''
 return [name+'　'+(locked||'建造'),locked?false:()=>{s.works.push(i);step('建成'+name,[0,-cost,6],1)},who+' · '+cost+' 建材 · '+desc]
 }))
}
function journal(){
 panel('城志 · 第 '+s.day+' 天','拖动地图，点选地点调度队伍。金色为主线，青色地点可反复搜集。每幕推进一个阶段，日期随剧情跳转。\n'+rules()+'\n\n骨干　'+(s.people.join('、')||'暂无')+'\n工程　'+(s.works.map(i=>plans[i][0]).join('、')||'暂无')+'\n进度自动保存在本浏览器。',[
 ['查看行动记录',()=>panel('行动记录',s.log.join('\n\n')||'暂无记录')],
 ['从头开始',()=>panel('重新开局？','将覆盖此浏览器的当前进度。',[['确认重开',()=>{s=fresh();fit();save();visit(0)}]])]])
}
function ending(){panel(s.v>=12&&s.h>=65?'万家灯火':'钢铁之城','第 300 天。黑雾散尽，沧江南北合为磐石城邦。'+(s.v>=12&&s.h>=65?'市民把第一盏路灯挂在公共食堂门口。那只破碗，今天盛满了米。':'工厂的汽笛响彻江面。新议事厅的门外，人们还在等一份公开的账本。')+'\n\n陈铁柱拧亮了那台旧对讲机。\n“喂，外面还有喘气的活人没有？”\n这一次，整座城都在回答。\n\n人口 '+s.pop+' · 士气 '+s.h+' · 行动 '+s.turn,[['翻阅城志',journal]])}
