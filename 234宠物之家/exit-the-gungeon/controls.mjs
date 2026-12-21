// The actions share the game's own Rewired ids. Input.jslib calls the
// sampler once per Unity frame, without sending synthetic keyboard events.
const actions={
  pause:[14],confirm:[18,53],back:[19],jump:[3,53],roll:[6],
  blank:[9],use:[4,37],fire:[5,37],reload:[57],next:[58],gunMenu:[60]
};
const labels={
  pause:'暂停',more:'更多',mode:'展开',confirm:'确认',back:'返回',
  jump:'跳跃',roll:'翻滚',blank:'空响弹',use:'互动',fire:'开火',
  reload:'换弹',gun:'切枪',auto:'自动'
};
const style=`
:host{display:block;position:absolute;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);pointer-events:none;z-index:2;--unit:60px;--stick:144px;-webkit-touch-callout:none}
:host([hidden]){display:none}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}
game-key,.stick{pointer-events:auto;outline:none;box-shadow:0 2px 8px #07051448,inset 0 0 0 2px #0d101b55;color:#fff;border:1.5px solid #fff6;background:#171723aa}
game-key{cursor:pointer;border-radius:50%;font:700 clamp(12px,calc(var(--unit)*.24),20px)/1 system-ui,sans-serif;text-align:center;padding:0;letter-spacing:0;white-space:nowrap;appearance:none;text-shadow:0 1px 2px #111827}
game-key::after{content:attr(data-label);-webkit-text-fill-color:transparent;display:block;pointer-events:none}
game-key.pressed,.stick.pressed{background:#252539da;border-color:white}
.stick{border-radius:50%;width:var(--stick);height:var(--stick);position:absolute;bottom:8%;left:max(12px,calc(14.5% - var(--stick) / 2));background:#10102161}
.stick b{pointer-events:none;display:block;position:absolute;left:30%;top:30%;width:40%;height:40%;background:#cac9ed88;border:2px solid #e0dffe99;border-radius:50%;box-shadow:0 2px 10px #0005}
.stick i{pointer-events:none;position:absolute;inset:0;transform:rotate(calc(var(--n)*90deg))}
.stick i::before{content:'';position:absolute;top:9%;left:46%;width:8%;height:5%;clip-path:polygon(50% 0,100% 100%,0 100%);background:#e0dffecc}
.toolbar{position:absolute;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;right:6px;left:12%;bottom:calc(3.6 * var(--unit))}
.toolbar game-key{height:max(38px,calc(.66 * var(--unit)));min-width:max(44px,calc(.83 * var(--unit)));font-size:clamp(12px,calc(var(--unit)*.21),17px);border-radius:10px;padding:2px 6px}
[aria-pressed=true]{color:#ffe19c;border-color:#ffd36a}
.pad game-key{position:absolute;right:calc(var(--x) * var(--unit));bottom:calc(var(--y) * var(--unit));transform:translate(50%,50%);width:calc(var(--size,1) * var(--unit));height:calc(var(--size,1) * var(--unit))}
.pad .jump,.pad .confirm{--x:1.94;--y:1;--size:1.19;background:#69420ed1;color:#fff4d0;border-color:#ffcd69}
.pad .roll,.pad .back{--x:.83;--y:1.5;--size:1.08;background:#342657b9;border-color:#c0aaff}
.pad .use{--x:3.12;--y:1.08}
.pad .blank{--x:2.66;--y:2.14;color:#d6fbff;border-color:#69dcf3;background:#164f62b9}
.pad .fire{--x:1.48;--y:2.66;--size:1.2;color:#fff2ed;border-color:#ff8e87;background:#802640ba}
.fire::before{content:'';display:none;position:absolute;top:-6px;left:42%;width:16%;height:10px;clip-path:polygon(50% 0,100% 100%,0 100%);background:#ffada9;transform:rotate(var(--angle));transform-origin:50% calc(.6 * var(--unit) + 5px)}
.fire.aim::before{display:block}
.pad .pressed{background:#292838e0;border-color:white}
:host(:not([playing])) .stick{width:calc(var(--stick)*.77);height:calc(var(--stick)*.77);left:3%;bottom:6%}
:host(:not([playing])) .fight,:host([playing]) .menu,:host(:not([more])) .extra,:host([folded]) .pad,:host([folded]) .stick,:host([folded]) .toolbar game-key:not(.mode){display:none}
:host([folded]) .toolbar{bottom:6%}
:host([portrait]) .toolbar{top:4%;bottom:auto}
:host([portrait]) .stick{left:4%;bottom:5%}
`;

export function initXtgInput(canvas,shell=canvas.parentElement){
  const host=document.createElement('div');
  host.id='xtg-controls';
  const view=host.attachShadow({mode:'open'});
  view.innerHTML=`<style>${style}</style>
    <div class="stick" aria-label="移动摇杆" data-action="stick">
      <i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i><b></b>
    </div>
    <div class="toolbar"></div>
    <div class="pad"><div class="fight"></div><div class="menu"></div></div>`;
  const $=sel=>view.querySelector(sel);
  const stick=$('.stick'),knob=$('.stick b');
  const label=(name,text)=>{
    const btn=$('.'+name);
    btn.dataset.label=text;
    btn.setAttribute('aria-label',text);
  };
  function buttons(parent,names){
    for(const name of names){
      const btn=document.createElement('game-key');
      btn.type='button';
      btn.className=name;
      if(['auto','gun','reload','mode'].includes(name))btn.classList.add('extra');
      btn.dataset.action=name;btn.dataset.pressKey="";
      $(parent).append(btn);
      label(name,labels[name]);
    }
  }
  buttons('.toolbar',['auto','reload','gun','mode','pause','more']);
  buttons('.fight',['use','blank','roll','jump','fire']);
  buttons('.menu',['confirm','back']);
  const pointer=matchMedia('(pointer:coarse)');
  host.hidden=!pointer.matches;
  shell.append(host);
  function size(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const portrait=h>w;
    host.toggleAttribute('portrait',portrait);
    host.style.setProperty('--unit',Math.min(92,w/7.1,h/5.4,Math.max(47,h*.16))+'px');
    host.style.setProperty('--stick',Math.min(214,w*.39,h*.39)+'px');
  }
  const observer=new ResizeObserver(size);
  observer.observe(host);
  size();
  const held=new Map(),pressed=new Set();
  let mx=0,my=0,ax=0,ay=0,auto=true,layout='auto',playing=false;
  try{auto=localStorage.getItem('pet234.xtg.autofire')!=='off';}catch{}
  function setAuto(){
    label('auto',auto?'自动射击 ✓':'自动射击');
    $('.auto').setAttribute('aria-pressed',String(auto));
  }
  setAuto();
  function expand(more){
    host.toggleAttribute('more',more);
    label('more',more?'收起':'更多');
    $('.more').setAttribute('aria-expanded',String(more));
  }
  function setLayout(next){
    const change=next!==layout;
    if(change)releaseAll();
    layout=next;
    const full=next==='full'||(next==='auto'&&playing);
    host.toggleAttribute('playing',full);
    host.toggleAttribute('folded',next==='folded');
    label('mode',next==='folded'?'触控':full?'隐藏':'展开');
    if(change)expand(next==='folded');
  }
  setLayout('auto');
  function releaseAll(){
    held.clear();pressed.clear();
    for(const node of view.querySelectorAll('.pressed'))node.classList.remove('pressed');
    $('.fire').classList.remove('aim');
    knob.style.transform='';
    mx=my=ax=ay=0;
  }
  function handleMove(e){
    const point=held.get(e.pointerId);
    if(!point)return;
    const dx=e.clientX-point.x,dy=e.clientY-point.y;
    const distance=Math.hypot(dx,dy), normalized=Math.max(distance,point.radius);
    if(point.name==='stick'){
      mx=distance>point.radius*.13?dx/normalized:0;
      my=distance>point.radius*.13?-dy/normalized:0;
      knob.style.transform=`translate(${mx*point.radius}px,${-my*point.radius}px)`;
    }
    if(point.name==='fire'){
      const manual=distance>9;
      ax=manual?dx/distance:0;
      ay=manual?-dy/distance:0;
      point.btn.classList.toggle('aim',manual);
      point.btn.style.setProperty('--angle',Math.atan2(ax,ay)+'rad');
    }
  }
  function start(e){
    const btn=e.target.closest('[data-action]');
    if(!btn||e.button>0)return;
    e.preventDefault();
    canvas.focus({preventScroll:true});
    const name=btn.dataset.action;
    if(name==='mode'){
      setLayout(layout==='folded'?'auto':host.hasAttribute('playing')?'folded':'full');
      return;
    }
    if(name==='more'){expand(!host.hasAttribute('more'));return;}
    if(name==='auto'){
      auto=!auto;
      setAuto();
      try{localStorage.setItem('pet234.xtg.autofire',auto?'on':'off');}catch{}
      return;
    }
    if(btn.classList.contains('pressed'))return;
    if(e.isTrusted)btn.setPointerCapture(e.pointerId);
    btn.classList.add('pressed');
    const box=btn.getBoundingClientRect();
    held.set(e.pointerId,{name,btn,time:performance.now(),radius:box.width*.29,
      x:name==='stick'?box.left+box.width/2:e.clientX,y:name==='stick'?box.top+box.height/2:e.clientY});
    if(actions[name])pressed.add(name);
    handleMove(e);
  }
  function stop(e){
    const point=held.get(e.pointerId);
    if(!point)return;
    held.delete(e.pointerId);
    point.btn.classList.remove('pressed');
    if(point.name==='stick'){mx=my=0;knob.style.transform='';}
    if(point.name==='fire'){ax=ay=0;point.btn.classList.remove('aim');}
    if(point.name==='gun'&&!point.long&&e.type==='pointerup')pressed.add('next');
    if(e.type!=='pointerup')pressed.delete(point.name);
  }
  function consume(e){if(e.cancelable)e.preventDefault();}
  view.addEventListener('pointerdown',start);
  view.addEventListener('pointermove',handleMove);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,stop);
  for(const name of ['contextmenu','selectstart','dragstart']){
    canvas.addEventListener(name,consume);
    view.addEventListener(name,consume);
  }
  view.addEventListener('touchstart',consume,{passive:false});
  canvas.style.touchAction='none';
  canvas.style.userSelect=canvas.style.webkitUserSelect=canvas.style.webkitTouchCallout='none';
  function show(active){if(!active)releaseAll();host.hidden=!active;}
  canvas.addEventListener('pointerdown',e=>show(e.pointerType!=='mouse'));
  window.addEventListener('blur',releaseAll);
  window.addEventListener('orientationchange',releaseAll);
  document.addEventListener('visibilitychange',releaseAll);
  window.addEventListener('keydown',e=>{if(!pointer.matches&&e.isTrusted)show(false);});
  window.xtgPollTouch=(heap,ptr,play,target)=>{
    if(host.hidden||document.hidden||document.querySelector('dialog[open]')){
      if(held.size||pressed.size)releaseAll();
      return 0;
    }
    if(playing!==!!play){
      playing=!!play;
      if(layout==='auto'||layout==='full'){
        releaseAll();
        setLayout('auto');
      }
    }
    if(layout==='folded')return 0;
    const values=heap.subarray(ptr,ptr+61);
    for(const p of held.values()){
      if(p.name==='gun' && performance.now()-p.time>=260){
        pressed.add('gunMenu');
        p.long=true;
      }else if(actions[p.name])pressed.add(p.name);
    }
    // Never auto-fire in menus or without a valid native auto-aim target.
    if(auto&&play&&target)values[5]=1;
    for(const name of pressed)for(const id of actions[name])values[id]=1;
    pressed.clear();
    values[0]=values[50]=Math.max(0,-mx);
    values[1]=values[51]=Math.max(0,mx);
    values[2]=Math.max(0,-my);values[12]=Math.max(0,my);
    values[52]=Math.abs(my);
    values[7]=Math.max(0,-ax);values[56]=Math.max(0,ax);
    values[8]=Math.max(0,ay);values[55]=Math.max(0,-ay);
    values[16]=values[22]=values[35]=mx;
    values[17]=values[23]=values[36]=my;
    values[40]=ax;values[41]=ay;
    return 1;
  };
  return {show,releaseAll};
}
