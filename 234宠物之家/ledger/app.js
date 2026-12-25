const $=s=>document.querySelector(s), app=$('#app'),nav=$('nav'),box=$('dialog'),sheet=$('#sheet'),out=$('output')
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
const key=(a,t,cls='',v='')=>'<game-key type="button" data-do="'+a+'" data-v="'+esc(v)+'" class="'+cls+'">'+esc(t)+'</game-key>'
const options=(xs,v)=>xs.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')
const field=(t,id,type='text',v='')=>'<label>'+esc(t)+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'" autocomplete="off"></label>'
const amount=(t='金额（元）',v='')=>field(t,'amt','text',v).replace('id="amt"','id="amt" inputmode="decimal"')
const now=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
const cats=['餐饮','交通','购物','居家','娱乐','学习','医疗','宠物','其他'],income=['工资','奖金','红包','理财','其他']
let data,page=0,month=now().slice(0,7),ticket='',hide=localStorage.yardMask==='1',busy=false,timer,lockTimer,nonce,rec,revision=0
const currency=n=>'¥'+(n/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
const money=n=>hide?'••••':currency(n)
function cents(s){if(!/^\d{1,9}(\.\d{1,2})?$/.test(s))throw Error('金额请保留至多两位小数');return Math.round(+s*100)}
const read=id=>$('#'+id).value.trim()
const sum=xs=>xs.reduce((a,x)=>a+x.amount,0)
function toast(t){(box.open?sheet:document.body).append(out);out.hidden=false;out.textContent=t;clearTimeout(timer);timer=setTimeout(()=>out.hidden=true,3700)}
let imported=[]
function close(){imported=[];rec?.abort();rec=null;box.close();document.body.append(out);out.hidden=true;sheet.replaceChildren()}
function modal(title,html){close();sheet.innerHTML='<div class="line"><h1>'+esc(title)+'</h1>'+key('close','关闭')+'</div>'+html;box.showModal();box.scrollTop=0}
box.oncancel=e=>{e.preventDefault();close()}
function lock(){
 revision++;data=null;ticket='';clearTimeout(lockTimer);close();nav.innerHTML=''
 app.innerHTML='<section><h1>账本已锁定</h1>'+field('独立密码','secret','password').replace('id="secret"','id="secret" inputmode="numeric"')+key('unlock','解锁','primary')+'</section>'
}
async function api(op,q={}){
 const n=revision
 const r=await PetAccount.request('/v1/yard',{method:'POST',timeoutMs:60000,headers:{'X-Yard':ticket},body:JSON.stringify({book:data?.book,op,...q})})
 if(n!==revision)throw Error('请重新解锁')
 if(r.locked){lock();return null}
 return r
}
async function update(op='state',q={}){
 const r=await api(op,q)
 if(!r)return
 if(r.rejected||r.updated)return update()
 data=r;close();render()
}
const line=(a,b)=>'<div class="line">'+a+b+'</div>'
const panel=(t,h)=>'<section><h2>'+esc(t)+'</h2>'+h+'</section>'
const row=(a,b,c='')=>'<div class="row"><div>'+a+'</div>'+b+c+'</div>'
const rail=(a,b)=>'<progress max="'+Math.max(1,b)+'" value="'+Math.max(0,a)+'"></progress>'
function items(xs){
 return xs.map(x=>row('<b>'+esc(x.cat)+'</b> '+esc(x.note)+'<small>'+esc(x.day+' · '+x.src+(x.dest?' → '+x.dest:'')+(data.shared?' · '+data.members[x.by]:'')+(x.split.length?' · '+x.split.length+' 人分摊':''))+'</small>',
 '<b class="'+(x.type===2?'income':x.type===3?'expense':'')+'">'+['','','+','−','↔'][x.type]+money(x.amount)+'</b>',key('detail','详情','',x.id))).join('')||'<p>没有符合条件的记录。</p>'
}
function settle(){
 const net=Object.fromEntries(Object.keys(data.members).map(u=>[u,0]))
 for(const x of data.rows)if(x.split.length){
  net[x.by]+=x.amount
  const n=x.split.length
  x.split.forEach((u,i)=>net[u]-=Math.floor(x.amount/n)+(i<x.amount%n?1:0))
 }
 for(const x of data.paid){net[x.payer]+=x.amount;net[x.receiver]-=x.amount}
 let h=''
 for(const u in net)for(const v in net)if(net[u]<0&&net[v]>0){
  const a=Math.min(-net[u],net[v]);net[u]+=a;net[v]-=a
  h+=row(esc(data.members[u]+' → '+data.members[v]),money(a),data.user===u?key('paid','已转账','',v+':'+a):'')
 }
 return panel('AA 结算 · 全部月份',(h||'目前已结清')+'<p>分摊按分计算，余数依次分配。仅记录线下还款，不会实际扣款。</p>'+data.paid.slice(-10).reverse().map(x=>row(esc(x.date+' '+data.members[x.payer]+' → '+data.members[x.receiver]),money(x.amount))).join(''))
}
function render(){
 const d=data
 if(!d)return
 const rows=d.rows.filter(x=>x.day.startsWith(month)),expense=rows.filter(x=>x.type===3),spent=sum(expense),earned=sum(rows.filter(x=>x.type===2))
 const budgets=d.budgets[month]||{}
 const used=cat=>cat==='总预算'?spent:sum(expense.filter(x=>x.cat===cat))
 const warnings=Object.keys(budgets).filter(k=>used(k)>=budgets[k]).map(k=>'<p class="expense">'+esc(k)+'已达预算，超出 '+money(used(k)-budgets[k])+'</p>').join('')
 nav.innerHTML=['概览','账单','＋ 记账','统计','我的'].map((l,i)=>key('tab',l,i===2?'add':page===i?'on':'',i)).join('')
 let h=line(key('books',d.name+' ▾'),'<input type="month" id="month" aria-label="查看月份" value="'+month+'">')
 for(const [k,[name,ok]] of Object.entries(d.books))if(!ok)h+=panel('共享邀请 · '+name,line(key('accept','加入账本','',k),key('reject','拒绝','',k)))
 h+=warnings
 if(page===0){
  const balance=Object.values(d.wallets).reduce((a,b)=>a+b,0)
  h+='<div class="hero">'+line('<small>本月结余 · 人民币</small>',key('hide',hide?'显示金额':'隐藏金额'))+'<b class="big">'+money(earned-spent)+'</b><div class="split"><div><small>收入</small><b>'+money(earned)+'</b></div><div><small>支出</small><b>'+money(spent)+'</b></div></div></div>'
  h+='<div class="tools">'+key('ai','一句话记账')+key('photo','截图识别')+key('voice','语音记账')+'</div>'
  h+=panel('本月预算',budgets['总预算']?line('剩余 '+money(budgets['总预算']-spent),money(budgets['总预算']))+rail(spent,budgets['总预算']):'<p>为本月设定一个支出上限。</p>')+line(key('tab','预算与目标','',3),key('wallets','资产 '+money(balance)))
  if(d.shared)h+=settle()
  h+=panel('最近记录',rows.length?items(rows.slice(0,5)):'<p>本月还没有记录。点下方「＋ 记账」开始。</p>')
 }else if(page===1){
  h+=panel('本月流水 · '+rows.length+' 笔','<input id="filter" type="search" placeholder="搜索分类、账户、备注" aria-label="搜索本月账单"><div id="records">'+items(rows)+'</div>')
 }else if(page===3){
  const totals={}
  expense.forEach(x=>totals[x.cat]=(totals[x.cat]||0)+x.amount)
  h+=panel('支出去向 · '+money(spent),Object.entries(totals).sort((a,b)=>b[1]-a[1]).map(([k,n])=>line(esc(k),money(n))+rail(n,spent)).join('')||'<p>本月暂无支出</p>')
  h+=panel('月度预算',Object.entries(budgets).map(([k,n])=>line(esc(k),money(used(k))+' / '+money(n))+rail(used(k),n)).join('')+(d.owner?key('budget','设置预算'):'由创建者设置'))
  h+=panel('存钱计划',d.goals.map((g,i)=>row(esc(g.name)+'<small>'+money(g.saved)+' / '+money(g.target)+'</small>'+rail(g.saved,g.target),g.saved>=g.target?'已达成':key('saving','记进度','',i))).join('')+(d.owner?key('goal','＋ 新目标'):''))
  if(!d.shared)h+=panel('DeepSeek 消费回顾',line(key('review','本周总结','','week'),key('review','所选月总结','','month'))+key('consent',d.auto?'关闭自动周报和月报':'开启自动周报和月报')+Object.entries(d.reports).map(([k,s])=>'<h3>'+esc(k)+'</h3><p>'+(hide?'内容已隐藏':esc(s))+'</p>').join(''))
 }else{
  h+=panel('账本与成员','<h2>'+esc(d.name)+'</h2><p>'+esc(Object.values(d.members).join('、'))+'</p><div class="tools">'+key('books','切换账本')+key('new','新建共享账本')+(d.shared&&d.owner?key('invite','邀请好友'):'')+key('wallets','管理账户')+'</div>')
  if(d.shared)h+=settle()
  h+=panel('数据与隐私','<div class="tools">'+(d.shared?'':key('import','导入 CSV'))+key('export','导出 Excel')+key('bin','回收站')+key('hide',hide?'显示金额':'隐藏金额')+key('pin',d.pin?'更改密码':'设置独立密码')+(d.pin?key('lock','立即锁定'):'')+key('sync','刷新云账本')+'</div><p>云端每日自动备份。AI 默认关闭，可单独授权或在统计页开启自动报告。导出文件含明文金额，请妥善保管。</p>')
  h+='<p>账务引擎 <a href="https://github.com/mayswind/ezbookkeeping">ezBookkeeping 2.2.0</a> · <a href="ezBookkeeping-LICENSE.txt">MIT 许可</a></p>'
 }
 app.innerHTML=h
}
function entry(x={}){
 nonce=crypto.randomUUID()
 modal('记一笔','<div class="tools" id="types"></div><div id="fields"></div>'+key('submit','确认记账','primary'))
 fields(x.type===2?2:x.type===4?4:3,x)
}
function fields(t,x={}){
 $('#types').dataset.type=t
 $('#types').innerHTML=['支出','收入','转账'].map((n,i)=>key('type',n,[3,2,4][i]===t?'on':'',[3,2,4][i])).join('')
 const wallets=Object.keys(data.wallets)
 $('#fields').innerHTML=amount('金额（元）',Number.isSafeInteger(x.amount)&&x.amount>0?(x.amount/100).toFixed(2):'')+field('日期','day','date',/^\d{4}-\d\d-\d\d$/.test(x.day)?x.day:now())+
 '<label>账户<select id="src">'+options(wallets,x.src)+'</select></label>'+
 (t===4?'<label>转入账户<select id="dest">'+options(wallets,x.dest||wallets[1])+'</select></label>':'<label>分类<input id="cat" maxlength="16" value="'+esc(x.cat||(t===2?'工资':'餐饮'))+'"></label><div class="tools">'+(t===2?income:cats).map(c=>key('pick',c,'',c)).join('')+'</div>')+
 field('备注','note','text',x.note||'')+(t===3&&data.shared?'<p>AA 分摊 · 勾选参与者，留空不分摊</p>'+Object.entries(data.members).map(([id,name])=>'<label><input type="checkbox" name="split" value="'+esc(id)+'">'+esc(name)+'</label>').join(''):'')
}
function draft(){
 return {type:+$('#types').dataset.type,src:read('src'),dest:$('#dest')?.value||'',cat:$('#cat')?.value||'',note:read('note'),day:read('day'),amount:cents(read('amt')),split:[...document.querySelectorAll('[name=split]:checked')].map(x=>x.value),nonce}
}
function ai(mode){
 modal('智能记账','<p>写下金额和用途，例如「今天微信花 26 元吃午饭」。识别后请核对草稿。</p><textarea id="sentence" rows="4" maxlength="1500" aria-label="记账描述"></textarea>'+
 (mode==='photo'?'<p>选择图片后压缩并上传至本站服务器做 OCR，不保存原图。识别后可删去敏感文字。</p><input type="file" accept="image/*" id="pic" aria-label="账单截图">':'')+
 (mode==='voice'?'<p>语音由浏览器识别，可能使用系统的在线服务。若不支持，可用输入法语音输入。</p>'+key('listen','开始说话'):'')+
 '<p>点下方按钮仅将输入框中的文字发送给 DeepSeek。</p>'+key('draft','同意发送并生成草稿','primary'))
}
async function photo(f){
 const img=await createImageBitmap(f)
 const ratio=Math.min(1,1800/Math.max(img.width,img.height))
 const canvas=document.createElement('canvas');canvas.width=img.width*ratio;canvas.height=img.height*ratio
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
 const el=$('#sentence');toast('正在识别…')
 const r=await api('ocr',{allow:true,image:canvas.toDataURL('image/jpeg',.86).split(',')[1]})
 if(r&&el?.isConnected){el.value=r.text;toast('识别完成，请核对文字')}
}
function listen(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!SR)return toast('此浏览器不支持语音识别，请用输入法麦克风')
 rec?.abort();rec=new SR();rec.lang='zh-CN'
 const el=$('#sentence')
 rec.onresult=e=>{if(el.isConnected)el.value+=e.results[0][0].transcript}
 rec.onerror=()=>{if(el.isConnected)toast('无法使用麦克风，可改用语音输入法')}
 rec.start();toast('请讲出消费内容')
}
function dates(mode){
 let a=now(),b=a
 if(mode==='week'){
  const day=new Date(a);day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);a=day.toISOString().slice(0,10)
 }else{
  a=month+'-01';const day=new Date(a);day.setUTCMonth(day.getUTCMonth()+1,0);b=day.toISOString().slice(0,10)
 }
 return {start:a,end:b,period:mode==='week'?a+' 起 · 周报':month+' · 月报'}
}
async function action(a,v){
 const d=data
 switch(a){
 case 'close':return close()
 case 'unlock':{
  const r=await api('unlock',{pin:read('secret')})
  if(r?.ticket){ticket=r.ticket;lockTimer=setTimeout(lock,599000)}
  return update()
 }
 case 'tab':if(v==='2')return entry();page=+v;render();window.scrollTo(0,0);return
 case 'type':{
  const x={note:read('note'),day:read('day'),src:read('src'),amount:Math.round(Number(read('amt'))*100)}
  return fields(+v,x)
 }
 case 'pick':$('#cat').value=v;return
 case 'submit':{
  const q=draft()
  if(!q.day||!q.amount||(q.type!==4&&!q.cat.trim()))throw Error('请填写日期、金额和分类')
  month=q.day.slice(0,7);page=0;await update('add',q);if(data)toast('已记入云账本');return
 }
 case 'sync':return update()
 case 'hide':hide=!hide;localStorage.yardMask=hide?'1':'0';return render()
 case 'books':return modal('选择账本',Object.entries(d.books).filter(([,b])=>b[1]).map(([k,[name,,shared]])=>row(esc(name)+(shared?' · 共享':' · 私人'),key('switch',d.book===k?'当前':'打开','',k))).join('')+key('new','＋ 新建共享账本','primary'))
 case 'switch':case 'accept':case 'reject':page=0;return update(a==='switch'?'state':a,{book:v})
 case 'new':return modal('共享账本',field('名称','name')+'<p>新账本独立于私人账本。接受邀请的成员可查看和导出该账本全部记录。</p>'+key('create','创建','primary'))
 case 'create':page=4;return update('new',{name:read('name')})
 case 'invite':return modal('邀请站内好友',Object.entries(d.friends).filter(([id])=>!d.members[id]).map(([id,n])=>row(esc(n),key('send','发送邀请','',id))).join('')||'<p>没有可邀请的好友。</p><a href="../friends.html">好友小院</a>')
 case 'send':await update('invite',{who:v});return toast('邀请已发送，对方打开记账即可查看')
 case 'paid':{
  const [id,n]=v.split(':');return modal('确认已还款','<p>你已经向 '+esc(d.members[id])+' 支付 '+currency(+n)+' 吗？</p>'+key('settled','确认已支付','primary',v))
 }
 case 'settled':return update('paid',{who:v.split(':')[0],amount:+v.split(':')[1]})
 case 'wallets':return modal('账户余额',Object.entries(d.wallets).map(([n,m])=>row(esc(n),money(m))).join('')+(d.owner?field('新账户名称','name')+key('wallet','添加账户','primary'):''))
 case 'wallet':return update(a,{name:read('name')})
 case 'budget':return modal(month+' 预算','<label>范围<select id="cat">'+options([...new Set(['总预算',...cats,...d.rows.filter(x=>x.type===3).map(x=>x.cat)])])+'</select></label>'+amount('上限（元，填 0 取消）')+key('limit','保存预算','primary'))
 case 'limit':return update('budget',{cat:read('cat'),amount:cents(read('amt')),month})
 case 'goal':return modal('新建存钱计划',field('目标名称','name')+amount('目标金额（元）')+key('target','保存目标','primary'))
 case 'target':return update('goal',{name:read('name'),amount:cents(read('amt'))})
 case 'saving':return modal('记录存钱进度',amount()+'<p>此处只更新进度，不会扣减账户余额。</p>'+key('save','确认','primary',v))
 case 'save':return update('save',{index:+v,amount:cents(read('amt'))})
 case 'detail':{
  const x=d.rows.find(x=>x.id===v)
  return modal(x.cat,'<h1>'+money(x.amount)+'</h1><p>'+esc([x.day,x.src,x.dest,x.note,...x.split.map(i=>d.members[i])].filter(Boolean).join(' · '))+'</p>'+(d.owner||x.by===d.user?key('delete','移入回收站','danger',v):''))
 }
 case 'delete':case 'restore':return update(a,{id:v})
 case 'bin':return modal('回收站',Object.entries(d.bin).map(([id,x])=>row(esc(x.day+' '+x.cat)+' '+money(x.amount),d.owner||x.by===d.user?key('restore','恢复','',id):'')).join('')||'<p>回收站为空</p>')
 case 'pin':return modal('独立密码','<p>6 至 12 位数字。请妥善保管，解锁后 10 分钟自动上锁。</p>'+field('新密码','secret','password')+field('再次输入','again','password')+key('setpin','设置并锁定','primary')+(d.pin?key('remove','关闭独立密码','danger'):''))
 case 'setpin':if(read('secret')!==read('again')||!/^\d{6,12}$/.test(read('secret')))throw Error('请两次输入相同的 6 至 12 位数字');return update('pin',{pin:read('secret')})
 case 'remove':return update('pin',{pin:''})
 case 'lock':await api('lock');return
 case 'ai':case 'photo':case 'voice':return ai(a)
 case 'listen':return listen()
 case 'draft':{
  const t=read('sentence');if(!t)throw Error('请先输入记账内容')
  toast('正在生成记账草稿…')
  const r=await api('draft',{allow:true,text:t})
  if(r&&box.open)entry(r.draft);return
 }
 case 'consent':if(d.auto)return update('auto',{allow:false});return modal('自动消费回顾','<p>开启后，本站每周和每月会将私人账本上期各分类名称和汇总金额发送到 DeepSeek，生成周报和月报。首次运行会补做上周和上月的报告。可随时在统计页关闭。</p>'+key('auto','同意并开启','primary'))
 case 'auto':return update('auto',{allow:true})
 case 'review':return modal('生成消费回顾','<p>仅将 '+esc(dates(v).period)+' 的收支分类和汇总金额发送给 DeepSeek，不含备注或个人资料。报告保存到私人账本。</p>'+key('analyze','同意并生成','primary',v))
 case 'analyze':toast('正在分析…');if(await api('analysis',{allow:true,...dates(v)}))await update();return
 case 'import':return modal('导入 CSV','<p>支付宝账单请先解压到手机「文件」，再选择其中的 CSV。仅私人账本支持导入，文件在本站云端解析，不发送给 AI。</p><label>来源<select id="kind"><option value="auto">自动识别支付宝 / 微信</option><option value="wechat_pay_app_csv">微信支付</option><option value="alipay_app_csv">支付宝 App</option><option value="alipay_web_csv">支付宝网页版</option><option value="ezbookkeeping_csv">ezBookkeeping</option></select></label><input type="file" id="csv" aria-label="选择账单">'+key('preview','预览账单','primary'))
 case 'preview':{
  const f=$('#csv').files[0]
  if(!f)throw Error('请先选择手机中的 CSV 文件')
  if(/\.(zip|rar|7z)$/i.test(f.name))throw Error('请先解压缩，再选择里面的 CSV 文件')
  if(/\.(pdf|xlsx?|png|jpe?g)$/i.test(f.name))throw Error('请选择 CSV 格式的交易明细')
  if(!f.size||f.size>1800000)throw Error('文件为空或超过 1.8 MB，请分月导出 CSV')
  toast('正在识别账单…')
  const kind=read('kind')
  const file=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=()=>reject(Error('读取失败'));r.readAsDataURL(f)})
  const parsed=await api('preview',{file,kind})
  if(!parsed||!box.open)return
  const source=(parsed.kind||kind).includes('alipay')?'支付宝':'微信'
  const list=parsed.items.slice(0,100)
  modal('核对账单','<p>解析 '+parsed.total+' 条记录，过滤已导入及非收支项后剩 '+parsed.items.length+' 条。每批最多 100 条，剩余记录可再次选择同一文件导入。请核对金额和重复项。</p><label>记入账户<select id="source">'+options(Object.keys(data.wallets),source)+'</select></label>'+key('select','全选或取消')+list.map((x,i)=>'<label><input type="checkbox" name="batch" value="'+i+'">'+esc(x.day+' '+x.cat+' '+(x.type===2?'+':'−')+currency(x.amount)+' '+x.note)+'</label>').join('')+(list.length?key('commit','确认导入勾选记录','primary'):''))
  imported=list;return
 }
 case 'select':{const all=[...sheet.querySelectorAll('[name=batch]')],value=all.some(x=>!x.checked);all.forEach(x=>x.checked=value);return}
 case 'commit':{
  const items=[...sheet.querySelectorAll('[name=batch]:checked')].map(el=>imported[el.value])
  if(!items.length)throw Error('请先勾选需要导入的记录')
  await update('import',{items,src:read('source')});return toast('导入完成，重复记录会跳过')
 }
 case 'export':return modal('导出完整账本','<p>包含当前账本全部月份、金额、备注和成员名。</p>'+key('download','下载 Excel','primary'))
 case 'download':exportExcel();return close()
 }
}
document.addEventListener('click',async e=>{
 const k=e.target.closest('game-key[data-do]')
 if(!k||busy&&k.dataset.do!=='close')return
 if(k.dataset.do==='close')return close()
 busy=true;k.disabled=true
 try{await action(k.dataset.do,k.dataset.v)}
 catch(e){toast(e.message)}
 finally{busy=false;k.disabled=false}
})
document.addEventListener('change',async e=>{
 if(e.target.id==='month'&&e.target.value){month=e.target.value;render()}
 if(e.target.id==='pic'&&e.target.files[0])try{await photo(e.target.files[0])}catch(err){toast(err.message)}
})
document.addEventListener('input',e=>{
 if(e.target.id==='filter')$('#records').innerHTML=items(data.rows.filter(x=>x.day.startsWith(month)&&[x.cat,x.src,x.dest,x.note].join(' ').includes(e.target.value)))
})
function exportExcel(){
 const files={},add=(n,s)=>files[n]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8"?>'+s)
 const ns='http://schemas.openxmlformats.org/'
 const rel=(dest,type)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'officeDocument/2006/relationships/'+type+'" Target="'+dest+'"/></Relationships>'
 add('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
 add('_rels/.rels',rel('xl/workbook.xml','officeDocument'))
 add('xl/_rels/workbook.xml.rels',rel('worksheets/sheet1.xml','worksheet'))
 const main=ns+'spreadsheetml/2006/main'
 add('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+ns+'officeDocument/2006/relationships"><sheets><sheet name="流水" sheetId="1" r:id="rId1"/></sheets></workbook>')
 const list=[['日期','类型','分类','金额（元）','账户','转入','备注','成员','分摊人'],...data.rows.map(x=>[x.day,['','','收入','支出','转账'][x.type],x.cat,x.amount/100,x.src,x.dest,x.note,data.members[x.by],x.split.map(id=>data.members[id]).join('、')])]
 add('xl/worksheets/sheet1.xml','<worksheet xmlns="'+main+'"><sheetData>'+list.map(r=>'<row>'+r.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+esc(v).replace(/[\x00-\x08\x0b-\x1f]/g,'')+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([fflate.zipSync(files)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download='小爪记账-'+now()+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function welcome(){
 data=null;nav.innerHTML='';close()
 app.innerHTML='<section class="welcome"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#e3efe7"/><rect x="25" y="19" width="50" height="62" rx="9" fill="#1a6853"/><path d="M40 36l10 9 10-9M50 45v19M39 47h22M39 55h22" stroke="#ffe199" stroke-width="4" fill="none"/></svg><h1>小爪记账</h1><p>用小院账号登录，随手记一笔。\n管理预算、存钱目标，也能和好友一起分账。</p><a href="../account.html">前往个人中心登录 ›</a></section>'
}
window.addEventListener('pagehide',()=>{revision++;ticket='';data=null;close();app.replaceChildren();nav.replaceChildren()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('storage',e=>{if(e.key==='pet234:session:v1'||!e.key)location.reload()})
await PetAccount.ready
if(!PetAccount.session)welcome()
else{
 $('#who').textContent=PetAccount.session.user.username
 try{await update()}catch(e){app.innerHTML=panel('暂时无法打开账本','<p>'+esc(e.message)+'</p>'+key('sync','重试'))}
}
