const display = n => Number(n.toFixed(1)).toString();

export function lensImage(u, f) {
  if (u === f) return {v:Infinity, magnification:null, type:'出射光平行，无有限像'};
  const v = f*u/(u-f);
  const magnification = -v/u;
  const type = v < 0 ? '正立、放大的虚像' :
    '倒立、'+(u === 2*f ? '等大' : u > 2*f ? '缩小' : '放大')+'的实像';
  return {v,magnification,type};
}

function diagram(canvas, u, f, result) {
  const {width:w,height:h} = canvas.getBoundingClientRect();
  if (w < 2 || h < 2) return;
  const dpr = Math.min(devicePixelRatio || 1, 3);
  const width = Math.round(w*dpr), height = Math.round(h*dpr);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const origin = .48*w, axis = .50*h;
  const scale = Math.min((origin-16)/42,(w-origin-16)/44);
  const x = distance => origin+distance*scale;
  const objectHeight = .22*h;
  const top = axis-objectHeight;
  function line(x1,y1,x2,y2,color,weight=1,dash=[]) {
    ctx.strokeStyle=color; ctx.lineWidth=weight; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.setLineDash([]);
  }
  function label(value,px,py,color,align='center') {
    ctx.fillStyle=color; ctx.textAlign=align; ctx.font='12px system-ui,sans-serif';
    ctx.fillText(value,px,py);
  }
  // Grid ticks retain the same scale to either side of the optical center.
  for(let d=-40;d<=45;d+=5) line(x(d),6,x(d),h-8,'#244150');
  for(let i=-3;i<=3;i++) line(0,axis+i*h/8,w,axis+i*h/8,'#203d4c');
  line(0,axis,w,axis,'#8ba2ad',1);
  for(const n of [-2,-1,1,2]) {
    line(x(n*f),axis-3,x(n*f),axis+4,'#d5e3e9');
    label(Math.abs(n)===1?'F':'2F',x(n*f),axis+18,'#cbd9df');
  }
  const lensHalf=.43*h, bulge=Math.min(14,w*.025);
  ctx.fillStyle='rgba(90,197,222,.25)'; ctx.strokeStyle='#87d7e5'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(origin,axis-lensHalf);
  ctx.quadraticCurveTo(origin+bulge*2,axis,origin,axis+lensHalf);
  ctx.quadraticCurveTo(origin-bulge*2,axis,origin,axis-lensHalf); ctx.fill(); ctx.stroke();
  const amber='#ffbc71', mint='#8be0cf', objX=x(-u);
  line(objX,top,origin,top,amber,2);
  line(origin,top,w,top+(w-origin)*objectHeight/(f*scale),amber,2);
  line(objX,top,origin,axis,mint,1.8);
  line(origin,axis,w,axis+(w-origin)*objectHeight/(u*scale),mint,1.8);
  function arrow(px,py,color,caption,virtual=false) {
    if (px<7 || px>w-7 || py<9 || py>h-9) return;
    const dir=py<axis?1:-1;
    line(px,axis,px,py,color,2.6,virtual?[4,3]:[]);
    ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(px,py);
    ctx.lineTo(px-4,py+7*dir); ctx.lineTo(px+4,py+7*dir); ctx.fill();
    const textY=dir>0?py-7:py+16;
    label(caption,px,Math.max(13,Math.min(h-3,textY)),color);
  }
  if (Number.isFinite(result.v)) {
    const imageX=x(result.v), imageY=axis-result.magnification*objectHeight;
    if (result.v<0) {
      line(origin,top,imageX,imageY,amber,1.4,[5,4]);
      line(origin,axis,imageX,imageY,mint,1.4,[5,4]);
    }
    arrow(imageX,imageY,'#f2ccf0',result.v<0?'虚像':'像',result.v<0);
    if (imageX<7 || imageX>w-7 || imageY<9 || imageY>h-9) {
      label('像超出图示范围',w-4,h-8,'#f2ccf0','right');
    }
  }
  arrow(objX,top,'#ffffff','物');
}

class LensBench extends HTMLElement {
  connectedCallback() {
    if (this.observer) { this.observer.observe(this.canvas); return; }
    const compact = this.hasAttribute('compact');
    this.innerHTML = `<div class="bench-box">
      <div class="bench-caption"><span>凸透镜 · <span data-focal></span></span><strong data-kind></strong></div>
      <canvas role="img" aria-label="凸透镜的两条成像光线"></canvas>
      <div class="knobs"><label>物距 <input data-u type="range" min="3" max="40" value="30" step="0.5" aria-label="物距，厘米"><output data-uo></output></label>
      ${compact?'':'<label>焦距 <input data-f type="range" min="5" max="15" value="10" step="0.5" aria-label="焦距，厘米"><output data-fo></output></label>'}</div>
      ${compact?'':`<div class="presets" aria-label="选取典型物距"><button data-ratio="0.5">焦点以内</button><button data-ratio="1">一倍焦距</button><button data-ratio="1.5">一倍与两倍之间</button><button data-ratio="2">两倍焦距</button><button data-ratio="2.5">两倍焦距以外</button></div>
      <dl class="readings"><div><dt>像的位置</dt><dd data-position></dd></div><div><dt>像距大小</dt><dd data-distance></dd></div><div><dt>像高 / 物高（绝对值）</dt><dd data-magnification></dd></div></dl>`}
    </div>`;
    this.canvas = this.querySelector('canvas');
    const field = key => this.querySelector('[data-'+key+']');
    const uControl=field('u'), fControl=field('f');
    const draw = () => {
      const u=Number(uControl.value), f=Number(fControl?.value || 10);
      const result=lensImage(u,f);
      field('uo').value=display(u)+' cm';
      field('focal').textContent='f = '+display(f)+' cm';
      field('kind').textContent=result.type;
      if (!compact) {
        field('fo').value=display(f)+' cm';
        field('position').textContent=result.v===Infinity?'无穷远处':result.v>0?'透镜右侧':'透镜左侧';
        field('distance').textContent=Number.isFinite(result.v)?display(Math.abs(result.v))+' cm':'∞';
        field('magnification').textContent=result.magnification===null?'—':Number(Math.abs(result.magnification).toFixed(2)).toString();
      }
      diagram(this.canvas,u,f,result);
    };
    this.addEventListener('input',draw);
    this.addEventListener('click',event=>{
      const preset=event.target.closest('[data-ratio]');
      if (preset) {
        uControl.value=String(Number(fControl.value)*Number(preset.dataset.ratio));
        draw();
      }
    });
    this.observer=new ResizeObserver(draw);
    this.observer.observe(this.canvas);
    draw();
  }
  disconnectedCallback() { this.observer?.disconnect(); }
}
customElements.define('lens-bench',LensBench);
