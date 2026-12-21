/* Game controls. The host preserves the game's layout and event delegation.
   The canvas in its shadow tree owns focus, input and the rendered label.
   The slot provides typography and dimensions for composite card layouts. */
(() => {
  if (customElements.get('game-key')) return;
  const template = document.createElement('template');
  template.innerHTML = `<style>
    :host{display:inline-block;position:relative;box-sizing:border-box;text-align:center;align-content:center;
      cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;
      touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    :host([hidden]){display:none!important}
    :host([disabled]){cursor:default}
    :host([disabled]) canvas{opacity:.64}
    slot{pointer-events:none;-webkit-text-fill-color:transparent;text-shadow:none}
    canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2;display:block;outline:none;
      touch-action:inherit;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
    canvas:focus-visible{outline:3px solid #39afff;outline-offset:-3px}
    canvas.down{background:rgba(40,60,90,.18);box-shadow:inset 0 0 0 2px #ffffff70;border-radius:inherit}
  </style><slot></slot><canvas role="button"></canvas>`;
  const pending = new Set(), held = new Set();
  let frame;
  function queue(key) {
    pending.add(key);
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      const batch = [...pending];
      pending.clear();
      for (const k of batch) if (k.isConnected) k.paint();
    });
  }
  const resize = new ResizeObserver(entries => entries.forEach(e => queue(e.target)));
  const release = () => { for (const k of held) k.reset(); };
  addEventListener('blur',release);
  addEventListener('orientationchange',release);
  document.addEventListener('visibilitychange',release);
  const attributes = ['aria-pressed','aria-keyshortcuts','aria-expanded','aria-current','aria-haspopup','aria-controls','aria-selected'];
  class GameKey extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({mode:'open',delegatesFocus:true});
      root.append(template.content.cloneNode(true));
      const c = this.surface = root.querySelector('canvas');
      this.ids = new Set();
      this.changes = new MutationObserver(() => queue(this));
      this.addEventListener('load',()=>queue(this),true);
      for (const type of ['contextmenu','selectstart','dragstart']) this.addEventListener(type,e=>e.preventDefault());
      for (const type of ['pointerdown','click','touchstart']) this.addEventListener(type,e=>{
        if(this.disabled){ e.stopImmediatePropagation(); e.preventDefault(); }
      },{capture:true,passive:false});
      c.onpointerdown = e => {
        if(e.button!==0) return;
        if(e.isTrusted)this.ids.add(e.pointerId);
        held.add(this);
        c.classList.add('down');
        if(e.pointerType!=='mouse' && c.isConnected) c.setPointerCapture(e.pointerId);
      };
      const up = e => {
        this.ids.delete(e.pointerId);
        if(!this.ids.size) { held.delete(this); c.classList.remove('down'); }
      };
      for(const type of ['pointerup','pointercancel','lostpointercapture']) this.addEventListener(type,up,true);
      this.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')up(e)});
      c.onblur = () => { if(this.ids.has('space')) this.reset(); };
      const activate = () => {
        if (!this.hasAttribute('data-press-key')) return c.click();
        // Momentary input for engines that poll held keys instead of click events.
        const init={bubbles:true,composed:true,cancelable:true,pointerId:-5,pointerType:'keyboard'};
        this.dispatchEvent(new PointerEvent('pointerdown',init));
        setTimeout(()=>this.dispatchEvent(new PointerEvent('pointerup',init)),110);
      };
      c.onkeydown = e => {
        if(!['Enter',' '].includes(e.key)||this.disabled)return;
        e.preventDefault();
        e.stopPropagation();
        if(e.repeat)return;
        if(e.key==='Enter') activate();
        else {this.ids.add('space');held.add(this);c.classList.add('down')}
      };
      c.onkeyup = e => {
        if(e.key===' ' && this.ids.has('space')){
          e.preventDefault();e.stopPropagation();this.reset();activate();
        }
      };
      this.addEventListener('click', e => {
        const form=this.closest('form');
        if(!form || this.type==='button')return;
        queueMicrotask(()=>{
          if(!e.defaultPrevented && !this.disabled && this.isConnected){
            if(this.type==='reset')form.reset();
            else form.requestSubmit();
          }
        });
      });
    }
    get disabled(){return this.hasAttribute('disabled')}
    set disabled(v){this.toggleAttribute('disabled',!!v)}
    get type(){return this.getAttribute('type')||'submit'}
    set type(v){this.setAttribute('type',v)}
    get tabIndex(){return this.surface.tabIndex}
    set tabIndex(v){this.surface.tabIndex=v;this.order=v}
    focus(opts){this.surface.focus(opts)}
    click(){if(!this.disabled)this.surface.click()}
    reset(){
      for(const id of this.ids) if(typeof id==='number'){
        for(const target of [this,this.surface]) if(target.hasPointerCapture(id))target.releasePointerCapture(id);
      }
      this.ids.clear();this.surface.classList.remove('down');held.delete(this);
    }
    connectedCallback(){
      this.changes.observe(this,{attributes:true,subtree:true,childList:true,characterData:true});
      resize.observe(this);
      queue(this);
    }
    disconnectedCallback(){
      this.changes.disconnect();resize.unobserve(this);pending.delete(this);this.reset();
    }
    paint(){
      const c=this.surface;
      if(this.hasAttribute('tabindex')){this.order=Number(this.getAttribute('tabindex'));this.removeAttribute('tabindex')}
      c.tabIndex=this.disabled?-1:this.order??0;
      c.setAttribute('aria-disabled',String(this.disabled||this.getAttribute('aria-disabled')==='true'));
      for(const name of attributes) if(this.hasAttribute(name))c.setAttribute(name,this.getAttribute(name));else c.removeAttribute(name);
      const label=this.getAttribute('aria-label')||this.textContent.trim()||this.title||this.dataset.label||this.dataset.act||this.id||this.querySelector('img')?.alt||'操作';
      c.setAttribute('aria-label',label);
      const w=c.clientWidth,h=c.clientHeight;
      if(!w||!h)return;
      const d=Math.min(2,devicePixelRatio||1,2048/w,2048/h);
      const W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));
      if(c.width!==W)c.width=W;
      if(c.height!==H)c.height=H;
      const ctx=c.getContext('2d');
      ctx.setTransform(W/w,0,0,H/h,0,0);ctx.clearRect(0,0,w,h);
      const box=c.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const sx=w/box.width,sy=h/box.height;
      const setFont=style=>{
        ctx.fillStyle=style.color;
        ctx.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
        ctx.textAlign='center';ctx.textBaseline='middle';
        if('letterSpacing' in ctx)ctx.letterSpacing=style.letterSpacing==='normal'?'0px':style.letterSpacing;
      };
      const walker=document.createTreeWalker(this,NodeFilter.SHOW_TEXT);
      const range=document.createRange();
      while(walker.nextNode()){
        const n=walker.currentNode, value=n.textContent.trim();
        if(!value||n.parentElement.closest('svg,style,script'))continue;
        range.selectNodeContents(n);
        const rects=range.getClientRects();
        if(!rects.length)continue;
        const style=getComputedStyle(n.parentElement);
        if(style.visibility==='hidden'||style.opacity==='0')continue;
        setFont(style);
        const draw=(s,r)=>{
          if(!r.width||!r.height)return;
          ctx.fillText(s,(r.left-box.left+r.width/2)*sx,(r.top-box.top+r.height/2)*sy+0.5,Math.max(1,r.width*sx+1));
        };
        if(rects.length===1)draw(value,rects[0]);
        else {
          let offset=0;
          for(const ch of n.data){
            range.setStart(n,offset);offset+=ch.length;range.setEnd(n,offset);
            draw(ch,range.getBoundingClientRect());
          }
        }
      }
      if(!this.textContent.trim() && (this.dataset.label||this.dataset.act)){
        const after=getComputedStyle(this,'::after');
        const caption=this.dataset.label||this.getAttribute('aria-label');
        if(caption){
          setFont(after);ctx.fillText(caption,w/2,h/2,w);
        }
      }
      const direction = this.dataset.code?.replace(/^Arrow/,'').toUpperCase() || this.dataset.key;
      const turns = ['UP','RIGHT','DOWN','LEFT'].indexOf(direction);
      if(turns>=0 && (this.dataset.shortcut || this.closest('.direction-pad'))){
        const arrow=this.querySelector('svg');
        const r=arrow?.getBoundingClientRect();
        const size=Math.min(w,h,24);
        ctx.save();
        ctx.translate(r?(r.left-box.left+r.width/2)*sx:w/2,r?(r.top-box.top+r.height/2)*sy:h/2);
        ctx.rotate(turns*Math.PI/2);
        ctx.strokeStyle=getComputedStyle(this).color;
        ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';
        ctx.beginPath();ctx.moveTo(-size*.31,size*.12);
        ctx.lineTo(0,-size*.2);ctx.lineTo(size*.31,size*.12);ctx.stroke();
        ctx.restore();
      }
      if(this.dataset.shortcut){
        const st=getComputedStyle(this,'::after');
        if(st.content!=='none' && st.display!=='none'){
          setFont(st);
          ctx.fillText(this.dataset.shortcut,w/2,h-parseFloat(st.fontSize)*.8,w);
        }
      }
      for(const svg of this.querySelectorAll('svg[viewBox]')){
        if(!svg.querySelector('path')||svg.querySelector('g,circle,use,rect,text,polygon'))continue;
        const r=svg.getBoundingClientRect(),v=svg.viewBox.baseVal;
        if(!r.width||!v.width||!v.height)continue;
        ctx.save();ctx.translate((r.left-box.left)*sx,(r.top-box.top)*sy);
        ctx.scale(r.width*sx/v.width,r.height*sy/v.height);ctx.translate(-v.x,-v.y);
        for(const path of svg.querySelectorAll('path')){
          const st=getComputedStyle(path), shape=new Path2D(path.getAttribute('d')||'');
          if(st.fill!=='none'){ctx.fillStyle=st.fill;ctx.fill(shape)}
          if(st.stroke!=='none'){ctx.strokeStyle=st.stroke;ctx.lineWidth=parseFloat(st.strokeWidth);ctx.lineJoin=st.strokeLinejoin;ctx.lineCap=st.strokeLinecap;ctx.stroke(shape)}
        }
        ctx.restore();if(svg.style.visibility!=='hidden')svg.style.visibility='hidden';
      }
    }
  }
  customElements.define('game-key',GameKey);
  document.fonts.ready.then(()=>document.querySelectorAll('game-key').forEach(queue));
})();

// SVG board coordinates remain in the parent viewBox. Only the interactive
// pieces use HTML canvases in foreignObject, including the keyboard focus ring.
function bindBoardKey(canvas,label,active,action){
  canvas.setAttribute('role','button');
  canvas.setAttribute('aria-label',label);
  canvas.setAttribute('aria-disabled',String(!active));
  canvas.tabIndex=active?0:-1;
  canvas.style.userSelect='none';
  canvas.style.webkitTouchCallout='none';
  canvas.oncontextmenu=e=>e.preventDefault();
  if(!active)return;
  canvas.style.cursor='pointer';
  canvas.onclick=action;
  canvas.onkeydown=e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)action()}
  };
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    canvas.style.filter='brightness(.72)';
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onblur=()=>canvas.style.filter='';
}
