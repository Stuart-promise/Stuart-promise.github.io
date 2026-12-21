self.installShopTouch=function(canvas,tools) {
  if(!navigator.maxTouchPoints && !matchMedia('(pointer:coarse)').matches)return;
  tools.hidden=false;
  let mode='',finger=null,queue=Promise.resolve();
  function key(type,name,code,legacy){
    const e=new KeyboardEvent(type,{key:name,code,bubbles:true,cancelable:true,
      ctrlKey:legacy===17&&type==='keydown'});
    Object.defineProperty(e,'keyCode',{value:legacy});
    Object.defineProperty(e,'which',{value:legacy});
    canvas.dispatchEvent(e);
  }
  const modifiers={transfer:['Control','ControlLeft',17],display:['Shift','ShiftLeft',16],counter:['Alt','AltLeft',18]};
  const shortcuts={back:['Escape','Escape',27],skip:[' ','Space',32],left:['q','KeyQ',81],
    right:['e','KeyE',69],flip:['f','KeyF',70],help:['o','KeyO',79]};
  function mouse(type,point,button=0,down=false,mod=''){
    canvas.dispatchEvent(new MouseEvent(type,{bubbles:true,cancelable:true,view:window,
      clientX:point.x,clientY:point.y,button,buttons:down?(button===2?2:1):0,
      ctrlKey:mod==='transfer',shiftKey:mod==='display',altKey:mod==='counter'}));
  }
  function active(next){
    mode=next;
    for(const b of tools.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  }
  tools.addEventListener('click',e=>{
    const b=e.target.closest('game-key');if(!b)return;
    if(b.dataset.more) {
      const expanded=b.getAttribute('aria-expanded')==='true';
      b.setAttribute('aria-expanded',String(!expanded));tools.querySelector('.extra').hidden=expanded;
    } else if(b.dataset.mode)active(mode===b.dataset.mode?'':b.dataset.mode);
    else if(b.dataset.key) {
      const k=shortcuts[b.dataset.key];key('keydown',...k);setTimeout(()=>key('keyup',...k),100);
    }
    canvas.focus({preventScroll:true});
  });
  const point=t=>({x:t.clientX,y:t.clientY});
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function begin(f,button){
    if(f.started)return;
    f.started=true;f.button=button;
    if(f.mod)key('keydown',...modifiers[f.mod]);
    mouse('mousemove',f.start,0,false,f.mod);
    mouse('mousedown',f.start,button,true,f.mod);
  }
  function release(f,p){
    if(!f.started)begin(f,f.mode==='inspect'?2:0);
    mouse('mousemove',p,0,true,f.mod);
    mouse('mouseup',p,f.button,false,f.mod);
    if(f.mod)setTimeout(()=>key('keyup',...modifiers[f.mod]),100);
  }
  function handle(e){
    if(e.target!==canvas)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.type==='touchstart'){
      if(finger||e.touches.length!==1)return;
      const t=e.changedTouches[0],p=point(t);
      canvas.focus({preventScroll:true});
      const f=finger={id:t.identifier,start:p,current:p,mode,mod:modifiers[mode]?mode:'',started:false};
      mouse('mousemove',p);
      f.timer=setTimeout(()=>{if(finger===f)begin(f,f.mod?0:2);},470);
    }else if(finger){
      const f=finger,t=[...e.changedTouches].find(t=>t.identifier===f.id);if(!t)return;
      const p=point(t);
      if(e.type==='touchmove') {
        if(!f.started && Math.hypot(p.x-f.start.x,p.y-f.start.y)>6){
          clearTimeout(f.timer);begin(f,f.mode==='inspect'?2:0);
        }
        f.current=p;if(f.started)mouse('mousemove',p,0,true,f.mod);
      }else{
        clearTimeout(f.timer);finger=null;active('');
        if(e.type==='touchcancel' && !f.started)return;
        if(f.started)release(f,p);
        else queue=queue.then(async()=>{
          begin(f,f.mode==='inspect'?2:0);await pause(85);release(f,p);
        });
      }
    }
  }
  for(const event of ['touchstart','touchmove','touchend','touchcancel'])window.addEventListener(event,handle,{capture:true,passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
};
