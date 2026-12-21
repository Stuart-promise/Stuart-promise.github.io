const game='core-keeper', format='ck-files-v1';
const names=/^(?:prefs\.json|playerPrefs\.prefs|saves\/\d{1,2}\.json|worlds\/\d{1,2}\.world\.gzip|worldinfos\/\d{1,2}\.worldinfo|worldgenparams\/\d{1,2}\.json|maps\/\d{1,2}\/-?\d{1,10}\.mapparts\.gzip|servermaps\/-?\d{1,10}\.mapparts\.gzip)$/;
const validPath=name=>typeof name==='string' && names.exec(name)?.[0]===name;
const statuses={
  guest:'游客存档保存在此浏览器',empty:'账号云存档已就绪',checking:'正在读取存档…',
  synced:'已同步到京东云',saving:'正在同步存档…',pending:'已存本机 · 等待同步',
  offline:'离线 · 使用本机存档',conflict:'云端也有更新，请重新进入选择版本',
  stale:'其他标签页已保存，请重新进入'
};
function encode(bytes) {
  const blocks=[];
  for(let i=0;i<bytes.length;i+=24576) blocks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
  return blocks.join('');
}
function decode(body) {
  if(typeof body!=='string'||!body||body.length%4)throw Error('存档数据不完整');
  const bytes=new Uint8Array(body.length/4*3-(body.endsWith('==')?2:body.endsWith('=')?1:0));
  let pos=0;
  for(let i=0;i<body.length;i+=32768) {
    const block=atob(body.slice(i,i+32768));
    for(let j=0;j<block.length;j++)bytes[pos++]=block.charCodeAt(j);
  }
  if(pos!==bytes.length)throw Error('存档长度无效');
  return bytes;
}
function validate(name,bytes) {
  if(!bytes.length)throw Error('文件为空，请检查存档。');
  if(name.endsWith('.gzip')) {
    if(bytes.length<18||bytes[0]!==31||bytes[1]!==139||bytes[2]!==8)throw Error('地图或世界文件格式无效。');
  } else if(!name.endsWith('.prefs')) {
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(!data||typeof data!=='object'||Array.isArray(data))throw Error('角色或设置文件格式无效。');
  }
  return bytes;
}
function checked(saved) {
  if(saved===null)return {format,files:{}};
  if(saved?.format!==format||!saved.files||typeof saved.files!=='object'||Array.isArray(saved.files))
    throw Error('暂时无法读取这份地心护核者存档，原进度已保留。');
  const files={};
  for(const name of Object.keys(saved.files).sort()) {
    if(!validPath(name))throw Error('存档路径无效');
    validate(name,decode(saved.files[name]));
    files[name]=saved.files[name];
  }
  return {format,files};
}
const same=(a,b)=>a.format===b.format && Object.keys(a.files).length===Object.keys(b.files).length &&
  Object.keys(a.files).every(name=>a.files[name]===b.files[name]);
function choose() {
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog'), message=document.createElement('p');
    dialog.style.cssText='width:min(28rem,90vw);box-sizing:border-box;padding:20px;border-radius:12px;font:16px/1.6 system-ui';
    message.textContent='上次退出时还有一份未同步的存档。当前版本也有更新，请选择要继续的版本。';
    dialog.append(message);
    for(const [id,label] of [[false,'继续当前版本'],[true,'恢复退出前的存档']]) {
      const b=document.createElement('game-key');
      b.textContent=label;b.style.cssText='font:inherit;padding:10px;margin:4px';
      b.onclick=()=>{dialog.remove();resolve(id);};
      dialog.append(b);
    }
    dialog.oncancel=e=>e.preventDefault();
    document.body.append(dialog);dialog.showModal();
  });
}
// Stage the complete document before compression. World files routinely
// exceed localStorage quotas, so the checkpoint is an IndexedDB transaction.
async function checkpoints(account) {
  const owner=account.owner;
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('pet234:core-keeper:pending',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('saves');
    req.onerror=()=>reject(Error('浏览器未允许保存进度。'));
    req.onsuccess=()=>resolve(req.result);
  });
  function transaction(fn,mode='readwrite') {
    account.assertOwner();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('saves',mode);
      const req=fn(tx.objectStore('saves'));
      tx.oncomplete=()=>resolve(req?.result);
      tx.onabort=tx.onerror=()=>reject(Error('无法写入存档，请检查浏览器可用空间。'));
    });
  }
  return {
    get:()=>transaction(table=>table.get(owner),'readonly'),
    set(value) {return transaction(table=>table.put(value,owner));},
    backup(value){return transaction(table=>table.put(value,owner+':previous'));},
    previous:()=>transaction(table=>table.get(owner+':previous'),'readonly'),
    previousKey:()=>transaction(table=>table.getKey(owner+':previous'),'readonly'),
    clear(id) {return transaction(table=>{
      const req=table.get(owner);
      req.onsuccess=()=>{if(req.result?.id===id)table.delete(owner);};
    });},
    close:()=>db.close()
  };
}
export async function openCkCloud({onStatus=()=>{}}={}) {
  const account=window.PetAccount,service=window.CreativeSave;
  if(!account||!service)throw Error('账号组件没有载入，请刷新后重试。');
  await account.ready;account.assertOwner();
  service.titles[game]='地心护核者';
  const owner=account.owner,hash=()=>service.metadata(owner,game).hash||null;
  let release,journal,store,data,checkpoint;
  if(navigator.locks)await new Promise((resolve,reject)=>{
    navigator.locks.request('pet234:core-keeper:active:'+owner,{ifAvailable:true},lock=>{
      if(!lock)return reject(Error('地心护核者已在另一标签页运行。'));
      return new Promise(done=>{release=done;resolve();});
    }).catch(reject);
  });
  try {
    store=await checkpoints(account);
    journal=await service.open(game);
    data=checked(journal.read());
    const pending=await store.get();
    if(pending) {
      const previous=checked(pending.data);
      if(!same(data,previous)) {
        const changed=hash()!==pending.baseHash;
        const keep= !changed || await choose();
        if(changed)await store.backup(keep?data:previous);
        if(keep){data=previous;checkpoint=pending.id;}
      }
      if(!checkpoint)await store.clear(pending.id);
    }
    account.assertOwner();
  } catch(error){store?.close();release?.();throw error;}

  let fs,root,timer,queued=false,closed=false,staging,writing;
  const dirty=new Set();
  function status(event) {
    if(event&&event.detail.module!==game)return;
    let {state,message}=event?.detail||journal.status;
    if(checkpoint&&['synced','empty','guest'].includes(state))state=account.session?'pending':'guest';
    onStatus(statuses[state]||message,state);
  }
  function report(error) {
    if(['stale','conflict'].includes(journal.status.state))status();
    else onStatus(error.message||'暂时无法保存进度。','error');
  }
  function snapshot() {
    account.assertOwner();
    if(closed||!dirty.size)return;
    if(journal.status.state==='stale')throw Error(statuses.stale);
    const files={...data.files};
    for(const name of dirty) {
      const path=root+'/'+name;
      if(!fs.analyzePath(path).exists)delete files[name];
      else files[name]=encode(validate(name,fs.readFile(path)));
    }
    dirty.clear();
    if(same(data,{format,files}))return;
    data={format,files:Object.fromEntries(Object.keys(files).sort().map(name=>[name,files[name]]))};
    checkpoint=crypto.randomUUID();
    staging=store.set({data,id:checkpoint,baseHash:release?hash():undefined});
    staging.then(()=>status(),report);
  }
  async function publish() {
    if(writing) { await writing; if(!checkpoint)return; }
    if(!checkpoint)return;
    if(writing)return publish();
    const id=checkpoint,current=data;
    writing=(async()=>{
      if(staging)await staging.catch(()=>{}); // Retry through the compressed journal if staging ran out of space.
      try {await journal.save(current);}
      finally {
        // A network failure can leave a durable compressed local copy.
        if(checkpoint===id && same(current,journal.read()||{format,files:{}})) {
          await store.clear(id);
          if(checkpoint===id)checkpoint=null;
          status();
        }
      }
    })().finally(()=>{writing=null;});
    await writing;
  }
  const bridge=window.CkCloud={
    mount(memory,path) {
      account.assertOwner();
      if(fs===memory&&path===root)return;
      if(fs||closed||!path.startsWith('/tmp/core-keeper/'))throw Error('无法初始化地心护核者存档。');
      memory.mkdirTree(path);
      for(const [name,value] of Object.entries(data.files)) {
        const dest=path+'/'+name;
        memory.mkdirTree(dest.slice(0,dest.lastIndexOf('/')));
        memory.writeFile(dest,decode(value));
      }
      fs=memory;root=path;
    },
    changed(folder,name) {
      if(closed||folder!==root||!validPath(name))return;
      dirty.add(name);
      if(queued)return;
      queued=true;
      queueMicrotask(()=>{
        queued=false;
        if(closed)return;
        try {
          snapshot();
          if(!timer&&checkpoint)timer=setTimeout(()=>{timer=null;publish().catch(report);},2000);
        } catch(error){report(error);}
      });
    }
  };
  async function flush() {
    if(closed)return journal.status;
    clearTimeout(timer);timer=null;
    snapshot();
    while(checkpoint)await publish();
    return journal.flush();
  }
  const leave=()=>{flush().catch(report);};
  const hidden=()=>{if(document.hidden)leave();};
  window.addEventListener('creative-save-status',status);
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',hidden);
  status();
  if(checkpoint)publish().catch(report);
  return {
    playerName:account.profile?.nickname||account.session?.user.username||'玩家',flush,
    async hasConflictCopy(){return !!(await store.previousKey());},
    async exportBackup(previous=false) {
      account.assertOwner();
      if(!previous)snapshot();
      const save=previous?await store.previous():data;
      if(!save)throw Error('此浏览器没有上次版本。');
      return new Blob([JSON.stringify(save)],{type:'application/json'});
    },
    async close() {
      if(closed)return journal.status;
      const result=await flush();closed=true;
      if(window.CkCloud===bridge)delete window.CkCloud;
      clearTimeout(timer);fs=null;
      window.removeEventListener('creative-save-status',status);
      window.removeEventListener('pagehide',leave);
      document.removeEventListener('visibilitychange',hidden);
      store.close();release?.();return result;
    }
  };
}
