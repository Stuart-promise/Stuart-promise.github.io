export async function start({field,side,panel,screen,node,key,notes,msg,actions,guard}){
 screen.remove()
 const script=node(document.head,'script',null,{src:'../../account.js?v=ledger1'})
 script.dataset.gameAccount=''
 await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(Error('账号模块加载失败'))})
 const acc=window.PetAccount
 await acc.ready
 if(!acc.session){
  node(side,'a','登录后返回时光胶囊 →',{href:'../../account.html?from=capsule'})
  notes.textContent='封存后只能从原账号读取。信件保存在站点服务器，到期后回到这里拆信。'
  return
 }
 const title=field('信封标题','text','给未来的我',{maxLength:40}),due=field('开启时间（本机时区）','datetime-local')
 const tomorrow=new Date(Date.now()+86400000)
 due.value=new Date(+tomorrow-tomorrow.getTimezoneOffset()*60000).toISOString().slice(0,16)
 const body=field('正文 · 最多 3000 字','textarea','',{maxLength:3000,rows:9,autocomplete:'off'})
 node(side,'small','标题始终可见。正文存放在服务器，本站按服务器时间限制读取，未做端到端加密。请勿写入密码等敏感信息。封存后不可编辑，可删除。')
 const list=node(panel,'section')
 const api=(action,params={})=>acc.request('/v1/capsule',{method:'POST',body:JSON.stringify({action,...params})})
 let id=crypto.randomUUID(),version=0
 for(const el of [title,body,due])el.oninput=()=>{id=crypto.randomUUID()}
 async function refresh(){
  const v=++version,{letters}=await api('list');if(v!==version)return
  list.replaceChildren();notes.textContent='我的信件 · '+letters.length+' / 50　到期后刷新即可拆信。'
  for(const letter of letters){
   const item=node(list,'article');node(item,'h2',letter.title)
   node(item,'p',new Date(letter.due*1000).toLocaleString()+(letter.open?' · 可拆开':' · 封存中'))
   const row=node(item,'div',null,{className:'row'}),content=node(item,'div')
   if(letter.open)key('拆信',async()=>{content.textContent=(await api('read',{id:letter.id})).body},row)
   let deadline=0
   const del=key('删除',async()=>{
    if(Date.now()>deadline){
     deadline=Date.now()+4000;del.update({label:'确认删除',ariaLabel:'确认删除'})
     setTimeout(()=>{deadline=0;del.update({label:'删除',ariaLabel:'删除'})},4000);return
    }
    await api('delete',{id:letter.id});await refresh()
   },row)
  }
 }
 const seal=key('封存信件',async()=>{
  if(!title.value.trim()||!body.value.trim()||!due.value)throw Error('请填写标题、时间和正文')
  seal.update({disabled:true})
  const sent=id
  try{
   await api('seal',{title:title.value.trim(),due:Math.floor(Date.parse(due.value)/1000),body:body.value,id})
   if(id===sent){body.value='';title.value='';id=crypto.randomUUID()}
   msg.textContent='已封存。';await refresh()
  }finally{seal.update({disabled:false})}
 },side,true)
 key('刷新信箱',refresh)
 window.addEventListener('pet-account-session',()=>{list.replaceChildren();body.value='';location.reload()})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 await refresh()
}
