// Core Keeper's original PlayerInput and InputManager action IDs.
const bind={
  left:[61,75,105,108], right:[76,106,107], dig:[2], place:[3], use:[68], off:[112],
  torch:[101], pause:[14],back:[6,15],ok:[4],bag:[54],map:[55],next:[17],prev:[47],
  rotate:[207], ping:[317],mark:[312], zoomIn:[92],zoomOut:[93],fast:[218],
  sort:[109], stack:[111], equip:[306], bar:[304],brake:[310],honk:[311],stop:[190],octave:[191]
};
const labels={
  ok:'确认',back:'返回',bag:'背包',map:'地图',next:'下格',prev:'上格',use:'互动',off:'副手',
  torch:'火把',pause:'暂停',more:'更多',fold:'收起',dig:'挖 / 攻',place:'放置',rotate:'旋转',
  zoomIn:'放大',zoomOut:'缩小',sort:'整理',stack:'堆叠',equip:'换装',bar:'换栏',brake:'刹车',
  honk:'鸣笛',stop:'停奏',octave:'八度',fast:'加速',mark:'标记',ping:'信号',input:'键盘',
  primary:'点选',secondary:'右键',move:'快移',half:'半组',view:'查看',piano:'演奏'
};
const css=`
:host{position:absolute;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);pointer-events:none;z-index:2;--u:57px;--stick:148px;color:#fff}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
game-key,.stick{touch-action:none;appearance:none;pointer-events:auto;cursor:pointer;text-align:center;color:#fff;background:#112032bf;border:1.5px solid #bedaff78;box-shadow:inset 0 -3px #08131c4f,0 1px 6px #0005}
game-key{font:650 clamp(12px,calc(.248 * var(--u)),19px)/1.1 system-ui,sans-serif;white-space:nowrap;text-shadow:0 1px 3px #0009;padding:0;min-width:min(40px,var(--u));border-radius:13px}
game-key::after{content:attr(aria-label);-webkit-text-fill-color:transparent}
game-key[aria-pressed=true],game-key.pressed{color:#fff3b4;border-color:#ffdc7d;background:#6a4411dd}
.stick{position:absolute;bottom:7%;left:max(12px,calc(15% - var(--stick) / 2));width:var(--stick);height:var(--stick);border-radius:50%;background:#142a3b65}
.stick i{inset:0;position:absolute;pointer-events:none;transform:rotate(calc(90deg * var(--n)))}
.stick i::before,.aim::before{content:"";position:absolute;display:block;clip-path:polygon(50% 0,100% 100%,0 100%);width:7.5%;height:5%;top:8%;left:46.25%;background:#cbf3ffcd}
.stick b{position:absolute;inset:30%;border-radius:50%;border:2px solid #d6fbffc4;background:#679cb5b8;pointer-events:none}
.pad game-key{position:absolute;border-radius:50%;right:calc(var(--x)*var(--u));bottom:calc(var(--y)*var(--u));width:calc(var(--s,1)*var(--u));height:calc(var(--s,1)*var(--u));transform:translate(50%,50%)}
.pad .dig{--x:1.48;--y:1.4;--s:1.55;background:#724418bf;border-color:#ffd280b5;color:#fff3d8}
.pad .place{--x:2.93;--y:1.12;--s:1.15;background:#0d5b60bf;border-color:#70f2d6b5;color:#dcfff9}
.pad .off{--x:.81;--y:2.71}
.pad .use{--x:2.27;--y:2.68;--s:1.15;background:#424981c4;border-color:#c6ceffb8}
.pad .torch{--x:3.46;--y:2.28;--s:.93}
.aim::before{width:14%;height:10%;top:6%;left:43%;transform:rotate(var(--heading));transform-origin:50% 440%;background:currentColor}
game-key.pressed,.stick.pressed{border-color:white!important;box-shadow:inset 0 0 0 3px #ffffff48}
.rail,.extras,.keys,.quick{display:flex;position:absolute;gap:4px}
.rail{right:5px;top:50%;transform:translateY(-50%);flex-direction:column}
.rail game-key,.quick game-key,.extras game-key,.keys game-key{min-height:clamp(34px,calc(.75*var(--u)),62px);min-width:clamp(43px,.94*var(--u),83px)}
:host([mode="1"]:not([fold])) .rail{top:auto;bottom:calc(3.46*var(--u));transform:none;flex-direction:row}
.quick{left:15%;bottom:calc(9% + var(--stick));transform:translateX(-50%)}
.extras,.keys{top:8px;left:50%;transform:translateX(-50%);max-width:86%;width:max-content;justify-content:center;flex-wrap:wrap;background:#0a141ddf;padding:6px;border-radius:17px;pointer-events:auto}
.keys game-key{min-width:31px;background:#d7edff;color:#112032}
.keys .sharp{background:#112032;color:#d7edff}
:host(:not([extra])) .extras,:host(:not([keys])) .keys,:host(:not([mode="1"])) .game,:host([fold]) .game{display:none}
:host([short]) .quick{left:19%}
:host([portrait]) .quick{left:22%}
:host([portrait]) .pad game-key{margin-bottom:10%}
:host([portrait]:not([fold])[mode="1"]) .rail{bottom:calc(3.65 * var(--u) + 8%)}
.overlay{position:absolute;inset:0;background:#07121ca8;display:grid;place-items:center;pointer-events:auto;z-index:3}
form{max-width:min(94%,410px);display:grid;grid-template-columns:1fr 1fr;padding:14px;gap:10px;border:1px solid #8fbcd277;background:#111e2c;border-radius:14px}
form input{grid-column:1/-1;width:100%;min-width:0;padding:10px 12px;border:1px solid #71babb66;border-radius:8px;background:#06101c;color:white;font:18px system-ui;touch-action:auto;user-select:text;-webkit-user-select:text}
form game-key{height:40px}
form game-key:last-child,.rail .ok{background:#1a6466}
`;

export function initCoreInput(canvas,shell=canvas.parentElement){
  const host=document.createElement('div');
  host.id='ck-controls';
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML=`<style>${css}</style>
    <div class="game"><div class="quick"></div>
      <div class="stick" role="group" aria-label="移动摇杆" data-act="stick">
        <i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i><b></b>
      </div><div class="pad"></div>
    </div>
    <div class="rail"></div><div class="extras"></div><div class="keys"></div>
    <div class="overlay" hidden>
      <form><input aria-label="游戏文字" placeholder="输入文字" autocomplete="off" enterkeyhint="done">
        <game-key type="button" aria-label="取消"></game-key><game-key type="submit" aria-label="完成"></game-key>
      </form>
    </div>`;
  const $=s=>shadow.querySelector(s),stick=$('.stick'),knob=$('.stick b');
  const overlay=$('.overlay'),entry=$('input');
  const coarse=matchMedia('(pointer:coarse)');
  let on=coarse.matches,enabled=true,mode=0,tool='primary',fold=false;
  let fieldActive=false,replyFlags=0,entered='',frame=0;
  let mx=0,my=0,x=.5,y=.5,ax=0,ay=-1,range=0;
  const pointers=new Map(),transient=new Set(),previous=new Set();
  const events=new AbortController();
  const listen=(el,event,fn,capture=false)=>el.addEventListener(event,fn,{signal:events.signal,capture,passive:false});
  const cancel=e=>{if(e.cancelable)e.preventDefault()};
  function buttons(parent,names){
    const list=names.map(name=>{
      const b=document.createElement('game-key');
      b.className=name;b.type='button'; b.dataset.act=name;b.dataset.pressKey="";
      b.setAttribute('aria-label',labels[name]||name);
      if(name.endsWith('S'))b.classList.add('sharp');
      return b;
    });
    $(parent).replaceChildren(...list);
  }
  buttons('.pad',['dig','place','use','off','torch']);
  buttons('.quick',['prev','next']);
  const notes='C CS D DS E F FS G GS A AS B'.split(' ');
  notes.forEach((note,i)=>{labels[note]=note.replace('S','♯');bind[note]=[178+i]});
  buttons('.keys',[...notes,'octave','stop','piano']);
  $('.keys .piano').setAttribute('aria-label','收起');
  const tools=['primary','secondary','move','half','view'];
  function render(){
    host.hidden=!enabled||(!on&&!fieldActive);
    host.setAttribute('mode',String(mode));
    host.toggleAttribute('fold',fold||!on);
    const rail=!on?[]:fold?['fold']:[
      ['ok','back','fold'],['bag','map','more'],
      ['back','secondary','move','view','more'],['back','zoomIn','zoomOut','more']
    ][mode];
    buttons('.rail',fieldActive?['input',...rail]:rail);
    buttons('.extras',mode===2?['half','sort','stack','fold']:mode===3?['mark','ping','fold']:
      ['pause','secondary','rotate','bar','equip','fast','brake','honk','piano','fold']);
    if(fold&&$('.rail .fold'))$('.rail .fold').setAttribute('aria-label','展开');
    if(tool!=='primary' && mode===1 && $('.rail .more'))$('.rail .more').setAttribute('aria-label',labels[tool]);
    if(tool==='half' && $('.rail .more'))$('.rail .more').setAttribute('aria-label','半组');
    for(const b of shadow.querySelectorAll('[data-act]'))if(tools.includes(b.dataset.act))
      b.setAttribute('aria-pressed',String(b.dataset.act===tool));
  }
  shell.append(host);render();
  const size=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    host.toggleAttribute('short',w<640);
    host.toggleAttribute('portrait',h>w);
    host.style.setProperty('--u',Math.min(88,Math.max(42,h*.144),w<520?w/7.7:w/10.5)+'px');
    host.style.setProperty('--stick',Math.min(220,w*.4,h*.40)+'px');
  });
  size.observe(host);
  function releaseAll(){
    pointers.clear();transient.clear();previous.clear();
    mx=my=0;knob.style.transform='';
    for(const n of shadow.querySelectorAll('.pressed,.aim'))n.classList.remove('pressed','aim');
  }
  function reset(){
    releaseAll();host.removeAttribute('extra');host.removeAttribute('keys');
    tool='primary';range=mode===1?1.25:0;
  }
  function inputModal(){
    if(!fieldActive)return;
    releaseAll();overlay.hidden=false;entry.focus({preventScroll:true});entry.select();
  }
  function finish(ok){
    if(!fieldActive||replyFlags)return;
    replyFlags=ok?2:4;entered=entry.value;overlay.hidden=true;entry.blur();
    canvas.focus({preventScroll:true});
  }
  listen($('form'),'submit',e=>{cancel(e);finish(true)});
  listen($('form game-key'),'click',()=>finish(false));
  // A click synthesized from the tap that opened the keyboard can land on
  // the backdrop. Only dismiss when a new gesture starts on the backdrop.
  listen(overlay,'pointerdown',e=>{if(e.target===overlay){cancel(e);finish(false)}});
  for(const ev of ['keydown','keypress','keyup','paste']){
    listen(window,ev,e=>{
      if(overlay.hidden||!e.composedPath().includes(overlay))return;
      if(ev==='keydown'&&!e.isComposing&&e.key==='Escape'){cancel(e);finish(false)}
      e.stopImmediatePropagation();
    },true);
  }
  function field(state,value,limit,hidden){
    overlay.hidden=true;fieldActive=!!state;replyFlags=0;entered='';
    entry.type=hidden?'password':'text';entry.value=value;
    entry.maxLength=Math.max(1,Math.min(4096,limit||255));
    render();
    if(state===1&&enabled&&on)inputModal();
  }
  function special(a){
    if(a==='input'){inputModal();return true}
    if(a==='fold'){fold=!fold;reset();render();return true}
    if(a==='piano'){host.removeAttribute('extra');host.toggleAttribute('keys');return true}
    if(a==='more'){
      host.removeAttribute('keys');host.toggleAttribute('extra');
      $('.rail .more')?.setAttribute('aria-expanded',String(host.hasAttribute('extra')));
      return true;
    }
    if(tools.includes(a)){
      tool=a===tool?'primary':a;host.removeAttribute('extra');render();return true;
    }
    return false;
  }
  const held=a=>[...pointers.values()].some(p=>p.a===a);
  const clamp=n=>Math.max(0,Math.min(1,n));
  function move(e){
    const p=pointers.get(e.pointerId);if(!p)return;
    cancel(e);
    const dx=e.clientX-p.x,dy=e.clientY-p.y,d=Math.hypot(dx,dy);
    if(p.a==='point'){
      const rect=canvas.getBoundingClientRect();
      x=p.px=clamp((e.clientX-rect.left)/rect.width);y=p.py=clamp((e.clientY-rect.top)/rect.height);range=0;
    }else if(p.a==='stick'){
      mx=d>p.r*.14?dx/Math.max(d,p.r):0;my=d>p.r*.14?-dy/Math.max(d,p.r):0;
      knob.style.transform=`translate(${mx*p.r}px,${-my*p.r}px)`;
      if((mx||my)&&!held('point')&&!held('dig')&&!held('place')){
        ax=dx/d;ay=-dy/d;range=1.25;
      }
    }else if(['dig','place'].includes(p.a)&&d>8){
      ax=dx/d;ay=-dy/d;range=Math.min(5,1.25+Math.max(0,d-45)/28);
      p.el.classList.add('aim');
      p.el.style.setProperty('--heading',Math.atan2(ax,ay)+'rad');
    }
  }
  function start(e){
    const point=e.currentTarget===canvas;
    if(!enabled||!overlay.hidden)return;
    if(point && e.pointerType==='mouse'){
      if(on&&!coarse.matches){on=false;reset();render()}
      return;
    }
    if(point&&!on){on=true;reset();render()}
    const el=point?canvas:e.target.closest('[data-act]');
    if(!el)return;
    const a=point?'point':el.dataset.act;
    cancel(e);
    if(!point&&special(a))return;
    if(held(a))return;
    if(point&&host.hasAttribute('extra')){host.removeAttribute('extra');return}
    canvas.focus({preventScroll:true});
    let ids=bind[a]||[];
    if(point){
      if(tool==='view')ids=[];
      else if(tool==='half') ids=[...bind.right,99];
      else if(tool==='move')ids=[...bind.left,90];
      else if(tool==='secondary')ids=mode===1?[3,...bind.right]:bind.right;
      else ids=mode===1?[2,...bind.left]:bind.left;
    }
    if((a==='dig'||a==='place')&&range===0&&!held('point')){
      range=1.25;
    }
    const box=el.getBoundingClientRect(),isStick=a==='stick';
    const p={a,el,ids,r:box.width*.31,x:isStick?box.left+box.width/2:e.clientX,
      y:isStick?box.top+box.height/2:e.clientY,after:frame+(point?2:1)};
    pointers.set(e.pointerId,p);transient.add(p);
    if(!point)el.classList.add('pressed');
    try{el.setPointerCapture(e.pointerId)}catch{}
    move(e);
  }
  function end(e){
    const p=pointers.get(e.pointerId);if(!p)return;
    if(e.type==='pointerup'&&p.a==='point')move(e);
    if(e.type!=='pointerup')transient.delete(p);
    if(p.a==='stick'){mx=my=0;knob.style.transform=''}
    if(p.a!=='point')p.el.classList.remove('pressed','aim');
    pointers.delete(e.pointerId);
  }
  canvas.style.touchAction='none';
  canvas.style.userSelect=canvas.style.webkitUserSelect='none';
  canvas.style.webkitTouchCallout='none';
  for(const el of [canvas,shadow]){
    listen(el,'pointerdown',start,true);
    listen(el,'pointermove',move);
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(el,ev,end);
    for(const ev of ['selectstart','dragstart','contextmenu','touchstart','touchmove','touchend']){
      listen(el,ev,e=>{
        if(!overlay.hidden || !enabled)return;
        cancel(e);
        // Native Unity touch emulation would send a second mouse click.
        if(ev.startsWith('touch'))e.stopImmediatePropagation();
      },true);
    }
  }
  listen(window,'blur',releaseAll);
  listen(window,'pagehide',releaseAll);
  listen(window,'orientationchange',releaseAll);
  listen(document,'visibilitychange',()=>{if(document.hidden)releaseAll()});
  listen(document,'pointerdown',e=>{
    if(!e.composedPath().includes(host)&&e.target!==canvas)releaseAll();
  },true);

  function sample(screen,data,offset=0){
    if(mode!==screen){mode=screen;reset();render()}
    if(!on||!enabled)return enabled?replyFlags:0;
    frame++;
    const arr=data.subarray(offset,offset+324);arr.fill(0);
    const now=new Set();
    for(const p of new Set([...pointers.values(),...transient])){
      if(p.after>frame)continue;
      // Taps shorter than a Unity frame must still include a press and release.
      if(transient.has(p)&&p.ids.some(id=>previous.has(id))){p.after++;continue}
      if(p.a==='point'&&transient.has(p)){x=p.px;y=p.py;range=0}
      for(const id of p.ids)now.add(id);
      transient.delete(p);
    }
    if(my>.3)now.add(115);
    if(my<-.3)now.add(116);
    for(const id of previous)if(!now.has(id))arr[id]=4;
    for(const id of now)arr[id]=previous.has(id)?1:3;
    previous.clear();for(const id of now)previous.add(id);
    arr[0]=arr[292]=arr[309]=mx;arr[1]=arr[293]=my;
    if(range>0){
      const r=canvas.getBoundingClientRect();
      x=.5+ax*range*.04*r.height/Math.max(1,r.width);y=.5-ay*range*.04;
    }
    arr[318]=ax;arr[319]=ay;arr[320]=x;arr[321]=y;
    arr[322]=now.size?1:0;arr[323]=range;
    return 1|replyFlags;
  }
  const api={sample,field,reply:()=>entered,releaseAll,
    setEnabled(allow){enabled=!!allow;if(!enabled)releaseAll();render()},
    destroy(){releaseAll();events.abort();size.disconnect();host.remove();if(window.ckTouch===api)delete window.ckTouch}
  };
  window.ckTouch=api;
  return api;
}
