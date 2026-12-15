(async()=>{
'use strict'
const A=window.PetAccount,M='shijie',prefix='pet234:shijie:',root=document.getElementById('root')
const inject=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.body.append(s)})
const worker='serviceWorker'in navigator?navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null)
const [store]=await Promise.all([A.open(M),inject('./sprint.js')])
const memory=new Map()
window.mathStore={
 getItem(k){return memory.get(k)??store.getItem(prefix+k)},
 setItem(k,v){try{store.setItem(prefix+k,String(v))}catch(e){A.assertOwner();memory.set(k,String(v));document.getElementById('notice').hidden=false}}
}
const read=(k,f)=>{try{return JSON.parse(mathStore.getItem(k))??f}catch{return f}}
const save=(k,v)=>mathStore.setItem(k,JSON.stringify(v))
const today=(n=0)=>new Date(Date.now()+28800000-n*86400000).toISOString().slice(0,10)
const el=(tag,parent,txt,cls)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;parent.append(e);return e}
const button=(p,t,f,c)=>{const e=el('button',p,t,c);e.type='button';e.onclick=f;return e}
const link=(p,t,path)=>{let e=el('a',p,t);e.href=path;return e}
const nav=el('div',document.body,null,'sj-bar'),dlg=el('dialog',document.body,null,'sj-dialog')
document.body.insertBefore(nav,root)
const row=el('div',nav,null,'sj-row')
link(row,'‹ 学习空间','../study.html')
const login=link(row,'','../account.html?from=shijie')
let cached=false
worker.then(sw=>{if(sw){cached=true;paint()}})
function paint(){
 const st=A.syncState(M)
 login.textContent=({guest:'游客 · 登录',pending:'等待同步',synced:'云端已同步',offline:'本机待同步',expired:'重新登录',checking:'核对存档',conflict:'账号中心处理冲突','storage-error':'存储异常'})[st]+(cached?' · 可离线':'')
}
paint();addEventListener('pet-account-status',paint)
const controls=el('div',nav,null,'sj-row')
const task=button(controls,'今日计划',dashboard)
button(controls,'120–150 冲刺',catalog)
button(controls,'错题本',()=>historyView(true))
button(controls,'问 AI',()=>ask(), 'primary')
const head=el('div',dlg,null,'sj-head'),title=el('strong',head)
button(head,'关闭 ×',()=>dlg.close())
const body=el('div',dlg,null,'sj-body')
function show(t){
 title.textContent=t;body.replaceChildren();body.scrollTop=0
 if(!dlg.open)dlg.showModal()
}
let selected=null
let lastPath=''
function last(){
 const path=location.hash
 const name=root.querySelector('h1, .leaf h2, h2')?.innerText?.trim().slice(0,48)
 if(path===lastPath)return
 if(!path||path==='#home'){lastPath='';return}
 if(name&&/^#(lesson=|[?]unit=)/.test(path)){lastPath=path;save('last',{title:name,path})}
}
function jump(path){
 if(path.startsWith('#sprint=')){const [i,j]=path.slice(8).split('-').map(Number);if(sprint[i]&&[0,1].includes(j))lesson(i,j);return}
 if(/^#(lesson=|[?]unit=)[\w=&-]+$/.test(path)){location.hash=path;location.reload()}
}
function updateDay(fn){
 const days=read('days',{}),d=days[today()]??={sec:0,n:0,ok:0}
 fn(d);save('days',days);badge()
}
function badge(){
 const d=read('days',{})[today()]
 task.textContent=(d?.done?'已打卡':'今日')+' '+Math.min(d?.n||0,3)+'/3'
}
badge()
let activity=Date.now(),prev=activity,buffer=0
for(const evt of ['pointerdown','keydown','scroll','touchstart'])addEventListener(evt,()=>activity=Date.now(),true)
function tick(flush=false){
 const now=Date.now()
 if(!document.hidden&&document.hasFocus()&&now-activity<120000)buffer+=Math.max(0,Math.min(5000,now-prev))
 prev=now
 if(buffer>=15000||(flush&&buffer>=1000)){const n=Math.floor(buffer/1000);buffer-=n*1000;updateDay(d=>d.sec+=n)}
}
let queued=false
new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(!dlg.open&&!document.hidden)last()})}).observe(root,{childList:true,subtree:true})
setInterval(()=>{tick();paint();badge();if(!dlg.open&&!document.hidden)last()},3000)
document.addEventListener('visibilitychange',()=>tick(true))
addEventListener('pagehide',()=>{tick(true);A.flushBeforeExit(M)})
addEventListener('online',()=>A.flush().catch(()=>{}))
window.recordMath=(q,a,ok,ref,path=location.hash)=>{
 if(!dlg.open)last();const records=read('answers',[])
 records.unshift({t:Date.now(),q:String(q).slice(0,450),a:String(a).slice(0,100),ok,ref:String(ref).slice(0,130),path:path.slice(0,100)})
 save('answers',records.slice(0,220))
 updateDay(d=>{d.n++;if(ok)d.ok++})
}
function dashboard(){
 tick(true);show('今日学习计划')
 const days=read('days',{}),d=days[today()]||{sec:0,n:0,ok:0}
 let i=d.done?0:1,streak=0
 while(days[today(i++)]?.done)streak++
 el('div',body,'连续 '+streak+' 天　·　累计 '+Math.floor(Object.values(days).reduce((s,x)=>s+x.sec,0)/60)+' 分钟','sj-hero')
 for(const [t,v,n] of [['专注学习（分钟）',Math.floor(d.sec/60),10],['提交练习',d.n,3],['答对题目',d.ok,1]]){
 el('p',body,t+'　'+v+' / '+n)
 const bar=el('progress',body);bar.max=n;bar.value=v
 }
 const done=d.sec>=600&&d.n>=3&&d.ok>=1
 button(body,d.done?'今日已打卡':done?'完成打卡':'完成三项后打卡',()=>{updateDay(x=>x.done=true);dashboard()},'primary').disabled=d.done||!done
 el('small',body,'北京时间零点更新。仅计前台活跃时长，静置两分钟后暂停。')
 const x=read('last',null);if(x)button(body,'继续 · '+x.title,()=>jump(x.path))
 button(body,'全部答题记录',()=>historyView(false))
 el('small',body,'最近七天')
 for(let j=0;j<7;j++){const y=days[today(j)];el('div',body,today(j)+'　'+Math.floor((y?.sec||0)/60)+' 分钟　'+(y?.ok||0)+' / '+(y?.n||0)+' 正确　'+(y?.done?'✓':''),'sj-log')}
 link(body,'项目与许可','https://github.com/nanfeng081/ShiJieMath')
 link(body,'MIT 许可','./LICENSE');link(body,'组件许可','./THIRD_PARTY.txt');link(body,'第三方声明','./THIRD_PARTY_NOTICES.md')
}
function historyView(errors){
 show(errors?'错题本':'全部答题记录')
 button(body,errors?'查看全部作答':'只看错题',()=>historyView(!errors))
 const items=read('answers',[]).filter(x=>!errors||!x.ok)
 el('small',body,'保留最近 220 次作答 · 当前 '+items.length+' 条')
 for(const x of items){
 const card=el('div',body,null,'sj-card')
 el('small',card,(x.ok?'答对':'待巩固')+' · '+new Date(x.t).toLocaleString())
 el('p',card,x.q);el('div',card,'我的答案　'+x.a)
 const details=el('details',card);el('summary',details,'核对答案');el('p',details,x.ref)
 if(x.path)button(card,'返回课程',()=>jump(x.path))
 button(card,'问助教',()=>ask(x.q+'\n我的答案：'+x.a))
 }
}
function catalog(){
 show('120–150 分 · 压轴训练')
 selected=null
 el('p',body,'12 讲 · 24 道原创训练。先独立推理，再用迁移题检验方法。')
 const done=read('passed',{})
 sprint.forEach(([name,band],i)=>{
 if(i%4===0)el('h3',body,band+' 分')
 button(body,name+'　'+[0,1].filter(j=>done[i+'-'+j]).length+'/2',()=>lesson(i,0),'sj-wide')
 })
}
function lesson(i,j){
 const [name,band,hint,...pair]=sprint[i], [q,answer,why]=pair[j],key=i+'-'+j,path='#sprint='+key
 show(name);selected=name+'\n'+q;save('last',{title:name,path})
 el('small',body,band+' 分　/　第 '+(i+1)+' 讲　/　'+(j?'迁移训练':'例题'))
 el('p',body,q,'sj-problem')
 const form=el('form',body),input=el('input',form);input.placeholder='输入数值答案';input.required=true;input.maxLength=48
 el('button',form,'核对','primary').type='submit'
 const reply=el('p',body)
 const detail=el('details',body);el('summary',detail,'思路提示');el('p',detail,hint)
 form.onsubmit=e=>{
 e.preventDefault()
 const a=input.value.normalize('NFKC').trim().replace('−','-')
 if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(a)){reply.textContent='请输入一个数值';return}
 const ok=Number(a)===answer
 window.recordMath(q,a,ok,answer,path)
 if(ok){const done=read('passed',{});done[key]=true;save('passed',done)}
 reply.textContent=ok?'答对了！'+why:'再试一次。'+hint
 }
 const solution=el('details',body);el('summary',solution,'查看推导');el('p',solution,why)
 button(body,'问 AI',()=>ask(selected+'\n我的答案：'+input.value,()=>lesson(i,j)))
 button(body,'目录',catalog)
 button(body,j?'下一讲 →':'迁移题 →',()=>j?i===11?catalog():lesson(i+1,0):lesson(i,1),'primary')
}
let pending=false,conversation='',material=''
function ask(text,back){
 const context=text||window.getSelection()?.toString().trim()||Array.from(root.querySelectorAll('h1,h2,h3,p,.quiz,.solve,.choices,.explain,.question,label')).filter(e=>{
 const r=e.getBoundingClientRect();return r.height&&r.top<innerHeight&&r.bottom>0
 }).map(el=>el.innerText).join('\n')||root.innerText.slice(0,700)
 if(material!==context&&!pending){material=context;conversation=''}
 show('DeepSeek · 随课答疑')
 if(back)button(body,'‹ 返回训练',back)
 if(!A.session){link(body,'登录站内账号后提问 →','../account.html?from=shijie');return}
 el('small',body,'仅发送下方文字、追问和最近对话。可先选中课文再点「问 AI」。不发送图像，请补充图形条件。')
 const data=el('textarea',body);data.maxLength=2300;data.value=material.slice(0,2300);data.rows=4
 const log=el('div',body,conversation,'sj-log')
 const query=el('textarea',body);query.rows=3;query.maxLength=600;query.placeholder='哪一步没看懂？'
 const status=el('p',body)
 const submit=button(body,'发送 · 成功回答扣 5 积分',async()=>{
 if(!navigator.onLine){status.textContent='离线时仍可学习，联网后再提问。';return}
 const question=query.value.trim()
 if(!question||!data.value.trim()||pending){status.textContent='请填写题目和问题。';return}
 pending=true;submit.disabled=true;status.textContent='正在推理，请稍候…'
 try{
 material=data.value;const res=await A.request('/v1/solve/shijie',{method:'POST',timeoutMs:145000,body:JSON.stringify({requestId:crypto.randomUUID(),context:data.value.slice(0,2300)+'\n'+conversation.slice(-1600),question})})
 conversation+= '\n你　'+question+'\n\n助教　'+res.answer+'\n'
 log.textContent=conversation;query.value='';status.textContent='余额 '+res.balance+' 积分';log.scrollIntoView({block:'start'})
 }catch(e){status.textContent=e.message}finally{pending=false;submit.disabled=false}
 },'primary')
 if(pending)status.textContent='上一问正在处理，稍后重新打开查看。'
 el('small',body,'AI 回答可能有误，请结合教材核对。对话仅保留在当前页面。')
}
if(A.session&&A.syncState(M)==='synced'&&!Object.keys(A.read(M).data).length&&Object.keys(A.guestData(M)).some(k=>k.endsWith(':last')||k.endsWith(':answers'))){
 show('这台设备有游客学习记录')
 el('p',body,'当前账号的拾阶数学存档为空。仅在确认游客记录属于你时导入，原记录仍保留在本机。')
 await new Promise(resolve=>{
 dlg.addEventListener('close',resolve,{once:true})
 button(body,'使用空白账号开始',()=>dlg.close())
 const load=button(body,'导入游客记录',async()=>{
 load.disabled=true
 try{await A.importGuest(M);badge();dlg.close()}catch(e){el('p',body,e.message);load.disabled=false}
 },'primary')
 })
}
await inject('./courses.js')
if(location.hash.startsWith('#sprint='))jump(location.hash)
})().catch(()=>{document.getElementById('root').textContent='课程打开失败，请联网刷新并检查账号状态。'})
