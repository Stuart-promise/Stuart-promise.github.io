const gdxKey = {
  ArrowUp:19, ArrowDown:20, ArrowLeft:21, ArrowRight:22, Comma:55, Period:56,
  AltLeft:57, AltRight:58, ShiftLeft:59, ShiftRight:60, Tab:61, Space:62,
  Enter:66, NumpadEnter:66, Backspace:67, Backquote:68, Minus:69, Equal:70,
  BracketLeft:71, BracketRight:72, Backslash:73, Semicolon:74, Quote:75, Slash:76,
  PageUp:92, PageDown:93, Delete:112, ControlLeft:129, ControlRight:130,
  Escape:131, End:132, Insert:133, Home:3
};
for(let i=0;i<26;i++) gdxKey['Key'+String.fromCharCode(65+i)]=29+i;
for(let i=0;i<10;i++) {gdxKey['Digit'+i]=7+i; gdxKey['Numpad'+i]=144+i;}
for(let i=1;i<=12;i++) gdxKey['F'+i]=243+i;
const padBits = [16384,8192,32768,4096,256,512,0,0,1,8,0,0,16,64,128,32];

export function bindInput(canvas, dialog, nameButton) {
  const field = dialog.querySelector('input');
  const keys = new Set(), justKeys = new Set(), buttons = new Set(), events = [];
  const event = (kind,value) => events.push((kind<<16)|(value&65535));
  const pointerQueue = [];
  let pointerId = null, activeTouch = false, pulse = 0;
  let x = 0, y = 0;
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return [Math.max(0, Math.min(959, Math.floor((e.clientX-r.left)*960/r.width))),
            Math.max(0, Math.min(543, Math.floor((e.clientY-r.top)*544/r.height)))];
  };
  canvas.addEventListener('pointerdown', e => {
    if (e.button === 2 || e.button === 1) {
      const b=e.button===2?1:2; buttons.add(b); event(4,b); [x,y]=point(e);
      canvas.focus(); canvas.setPointerCapture(e.pointerId); e.preventDefault(); return;
    }
    if (e.button !== 0 || pointerId !== null) return;
    canvas.focus({preventScroll:true});
    pointerId=e.pointerId; canvas.setPointerCapture(pointerId);
    [x,y]=point(e); pointerQueue.push([true,x,y]); e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (pointerId === e.pointerId || (pointerId === null && e.pointerType === 'mouse')) [x,y] = point(e);
  });
  function up(e) {
    if(e.button===2 || e.button===1){const b=e.button===2?1:2;buttons.delete(b);event(5,b);return;}
    if (e.pointerId !== pointerId) return;
    [x,y]=point(e); pointerQueue.push([false,x,y]); pointerId=null;
  }
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('selectstart', e => e.preventDefault());
  canvas.addEventListener('wheel',e=>{if(e.deltaY)event(6,Math.sign(e.deltaY));e.preventDefault();},{passive:false});
  canvas.addEventListener('keydown', e => {
    const code=gdxKey[e.code];
    if (!code || e.metaKey) return;
    if(!keys.has(code)){keys.add(code); justKeys.add(code); event(1,code);}
    const chr=e.key.length===1?e.key:({Backspace:'\b',Enter:'\r',Tab:'\t',Delete:'\x7f'})[e.key];
    if(chr&&!e.ctrlKey&&!e.altKey)event(3,chr.charCodeAt(0));
    e.preventDefault();
  });
  window.addEventListener('keyup', e => {const code=gdxKey[e.code];if(keys.delete(code))event(2,code);});
  window.addEventListener('blur', () => {for(const code of keys)event(2,code);keys.clear();justKeys.clear();buttons.clear();pulse=0;pointerQueue.length=0;activeTouch=false;pointerId=null;});
  nameButton.addEventListener('click', () => { pulse |= 256|512|8; canvas.focus(); });
  const gamepad = () => navigator.getGamepads?.()?.find?.(p => p?.mapping === 'standard');
  const input = {
    dialog, text:'', textStatus:0,
    get x() { return pointerQueue[0]?.[1] ?? x; },
    get y() { return pointerQueue[0]?.[2] ?? y; },
    pressed() { return Number(pointerQueue[0]?.[0] ?? activeTouch); },
    nextEvent(){ return events.shift() || 0; },
    key(code,justPressed){ const set=justPressed?justKeys:keys; return Number(code===-1?set.size>0:set.has(code)); },
    mouseButton(code){return Number(buttons.has(code));},
    endFrame() { if (pointerQueue.length) activeTouch=pointerQueue.shift()[0]; justKeys.clear();pulse=0; },
    buttons() {
      let bits=pulse;
      gamepad()?.buttons.forEach((b,i) => { if (b.pressed) bits |= padBits[i] ?? 0; });
      return bits;
    },
    axis(i) { return gamepad()?.axes[i] || 0; },
    openText(title, initial, limit) {
      if (dialog.open) return -1;
      input.textStatus=0; field.maxLength=limit;
      field.value=initial === 'Vita' ? '' : initial;
      dialog.querySelector('label').textContent=title === 'Name' ? '存档名称' : title || '输入文字';
      dialog.returnValue=''; dialog.showModal(); field.focus(); return 0;
    }
  };
  dialog.addEventListener('close', () => {
    input.textStatus=dialog.returnValue==='ok' ? 1 : 2;
    input.text=field.value; canvas.focus();
  });
  return input;
}
