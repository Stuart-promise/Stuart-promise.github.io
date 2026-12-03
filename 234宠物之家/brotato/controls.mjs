const keys = {
  ArrowUp:['ArrowUp',38], ArrowDown:['ArrowDown',40], ArrowLeft:['ArrowLeft',37], ArrowRight:['ArrowRight',39],
  KeyW:['w',87], KeyS:['s',83], KeyA:['a',65], KeyD:['d',68], Enter:['Enter',13], Escape:['Escape',27]
};

/** The stick sends the same actions as a physical keyboard. Each pointer owns its own keys. */
export function bindControls(canvas, isBattle) {
  const stick=document.getElementById('stick');
  const held=new Set(), timers=new Map();
  let stickPointer=null, stickScale=1;
  function send(code, down, repeat=false) {
    const [key,n]=keys[code];
    const event=new KeyboardEvent(down?'keydown':'keyup', {key,code,keyCode:n,which:n,repeat,bubbles:true,cancelable:true});
    canvas.dispatchEvent(event);
  }
  function change(code,down) {
    if(held.has(code)===down)return;
    if(down){
      held.add(code);send(code,true);
      if(code.startsWith('Arrow')) {
        const timer=setTimeout(()=>{
          if(!held.has(code))return;
          send(code,true,true);
          timers.set(code,setInterval(()=>send(code,true,true),145));
        },390);
        timers.set(code,timer);
      }
    } else {
      held.delete(code);clearTimeout(timers.get(code));clearInterval(timers.get(code));timers.delete(code);
      send(code,false);
    }
  }
  function move(event) {
    const r=stick.getBoundingClientRect(), radius=r.width/2;
    const x=(event.clientX-r.left-radius)/radius, y=(event.clientY-r.top-radius)/radius;
    const length=Math.hypot(x,y), factor=radius*.42/Math.max(1,length);
    stick.style.setProperty('--x',(x*factor)+'px');stick.style.setProperty('--y',(y*factor)+'px');
    // Enlarging the pad should not require a longer push to start moving.
    const v=length>.22/stickScale?length:Infinity;
    const codes=isBattle()?['KeyA','KeyD','KeyW','KeyS']:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
    const active=new Set();
    for(const [i,value] of [-x,x,-y,y].entries())if(value/v>.38)active.add(codes[i]);
    for(const code of Object.keys(keys).slice(0,8))change(code,active.has(code));
  }
  function releaseStick(){
    stickPointer=null;stick.classList.remove('held');stick.style.removeProperty('--x');stick.style.removeProperty('--y');
    for(const code of Object.keys(keys).slice(0,8))change(code,false);
  }
  stick.addEventListener('pointerdown',event=>{
    if(stickPointer!==null||event.button!==0)return;
    stickScale=Number(getComputedStyle(stick).getPropertyValue('--stick-scale'))||1;
    event.preventDefault();canvas.focus({preventScroll:true});stickPointer=event.pointerId;
    stick.setPointerCapture(event.pointerId);stick.classList.add('held');move(event);
  });
  stick.addEventListener('pointermove',event=>{if(event.pointerId===stickPointer)move(event);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,event=>{
    if(stickPointer===event.pointerId)releaseStick();
  });
  for(const [id,code] of [['accept','Enter'],['cancel','Escape']]) {
    const button=document.getElementById(id);
    let owner=null;
    function release(){
      owner=null;change(code,false);button.classList.remove('held');
    }
    button.addEventListener('pointerdown',event=>{
      if(owner!==null||event.button!==0)return;
      event.preventDefault();canvas.focus({preventScroll:true});owner=event.pointerId;
      button.setPointerCapture(owner);button.classList.add('held');change(code,true);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
      if(event.pointerId===owner)release();
    });
    button.addEventListener('click',event=>{if(event.detail===0){change(code,true);setTimeout(()=>change(code,false),65);}});
    window.addEventListener('blur',release);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
  }
  const clear=()=>{releaseStick();for(const code of [...held])change(code,false);};
  window.addEventListener('blur',clear);window.addEventListener('pagehide',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  return clear;
}
