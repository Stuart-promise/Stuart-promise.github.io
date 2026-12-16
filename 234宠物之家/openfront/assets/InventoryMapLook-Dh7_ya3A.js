import{t as e}from"./AssetUrls-C_SqQLHV.js";import{_ as t}from"./CosmeticSchemas-tFOV8YvL.js";import{U as n,a as r,i,it as a,ot as o,r as s,t as c,ut as l}from"./decorate-BfJ8604z.js";import{dr as u,fr as d,l as f,o as p,sr as m,ut as h}from"./port-Dgdz_BLL.js";import{a as g,i as _,n as v,o as y,r as b,t as x}from"./loadPreviewMap-Dm8_8Gg4.js";var S,C={atom:m,hydro:u,mirvWarhead:d},w={transportShipTrail:0,nukeTrail:1,structures:2,warship:3,train:4,railroad:5},T=700,E=`OpenFrontNames, sans-serif`,D=16,O=20,k=40,A=1.4,j=128/85,M=`#3399f2`,N=`#db6b6b`;function P(e){return e?.type===`effect`?e.cosmetic:null}function F(e,n){let r={effects:new Map,nukeUnitType:C[n]},i=e.skin;i?.type===`skin`?r.skinUrl=i.cosmetic?.url:i?.type===`pattern`&&(r.patternData=i.cosmetic?.pattern,i.colorPalette&&(r.territoryColors=[i.colorPalette.primaryColor,i.colorPalette.secondaryColor]));let a=new Map;for(let[t,n]of Object.entries(w)){let r=P(e.effects[t]);r&&a.set(n,r.attributes)}r.effects=a;let o=P(e.effects.nukeTrail)?.attributes;if(o?.type===`spiral`){let e=f(o.colors);e.length>0&&(r.spiralParams={radius:o.radius,strands:o.strands,rotationSpeed:o.rotationSpeed,colors:e})}let s=P(e.effects[n]);return s&&t(s)&&(r.explosionParams=p(s.attributes)),r}function I(t){return t===null?null:t.key.startsWith(`country:`)?e(`flags/${t.key.slice(8)}.svg`):t.cosmetic?.url??null}function L(e,t){return{minX:Math.min(e.minX,t.minX),maxX:Math.max(e.maxX,t.maxX),minY:Math.min(e.minY,t.minY),maxY:Math.max(e.maxY,t.maxY)}}function R(e,t){let n=(e.maxX-e.minX)*(t-1)/2,r=(e.maxY-e.minY)*(t-1)/2;return{minX:e.minX-n,maxX:e.maxX+n,minY:e.minY-r,maxY:e.maxY+r}}function z(e,t,n,r,i=``){return l`<span
    class="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 font-sans text-[11px] font-semibold leading-4 ${r} ${n?t?`block bg-white text-slate-950`:`block bg-slate-950/90 text-white`:`hidden`}"
    style=${i}
    >${e}</span
  >`}var B=class extends a{static{S=this}constructor(...e){super(...e),this.equipped=null,this.nukeSlot=`atom`,this.focusPart=null,this.hotspots=[],this.nameLabel=null,this.hoverPart=null,this.failed=!1,this.pulse=null,this.nameCapPx=O,this.namePlacements=null,this.hovered=null,this.focusRect=null,this.renderer=null,this.rafId=null,this.look=null,this.lookKey=``,this.flight=null,this.lastCanvasSize=``,this.dragging=null,this.pressedAt=null,this.onPointerDown=e=>{e.target.closest(`button`)||e.button!==0&&e.pointerType===`mouse`||(this.flight=null,this.dragging={x:e.clientX,y:e.clientY},this.pressedAt={x:e.clientX,y:e.clientY},e.currentTarget.setPointerCapture(e.pointerId))},this.onPointerMove=e=>{if(this.dragging===null){if(e.target.closest(`button`))return;let t=this.partAt(e);this.setHovered(t),e.currentTarget.style.cursor=t?`pointer`:``;return}if(this.renderer===null)return;let t=this.renderer.zoom/h();this.renderer.pan(-(e.clientX-this.dragging.x)/t,-(e.clientY-this.dragging.y)/t),this.dragging={x:e.clientX,y:e.clientY}},this.onPointerUp=e=>{this.dragging=null;let t=this.pressedAt;if(this.pressedAt=null,t!==null&&e.type===`pointerup`&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<5){let t=this.partAt(e);t!==null&&this.onPick?.(t)}let n=e.currentTarget;n.hasPointerCapture(e.pointerId)&&n.releasePointerCapture(e.pointerId)},this.onWheel=e=>{if(this.renderer===null)return;e.preventDefault(),this.flight=null;let t=e.currentTarget.getBoundingClientRect();this.renderer.zoomAtScreen(e.deltaY<0?1.15:.87,e.clientX-t.left,e.clientY-t.top)}}static{this.anchors=b}createRenderRoot(){return this}willUpdate(e){if(e.has(`nameLabel`)&&this.placeNames(),(e.has(`focusPart`)||e.has(`nukeSlot`)&&this.focusPart===`atom`)&&this.flyTo(this.focusPart),e.has(`hoverPart`)&&this.setHovered(this.hoverPart,!1),!e.has(`equipped`)&&!e.has(`nukeSlot`)||this.equipped===null)return;let t=this.equipped,n=[t.skin?.key,t.skin?.colorPalette?.name,this.nukeSlot,...Object.entries(t.effects).map(([e,t])=>`${e}=${t?.key}`)].join(`|`);if(n!==this.lookKey){if(this.lookKey!==``&&this.focusPart!==null){let e=(this.pulse?.id??0)+1;this.pulse={key:this.focusPart,id:e},setTimeout(()=>{this.pulse?.id===e&&(this.pulse=null)},1200)}this.lookKey=n,this.look=F(t,this.nukeSlot),this.renderer?.setLook(this.look)}}async firstUpdated(){let e=this.querySelector(`canvas`);if(e)try{let t=await x();if(!this.isConnected)return;this.renderer=new v(e,t),this.look&&this.renderer.setLook(this.look),this.hovered!==null&&this.renderer.highlightLookPart(this.hovered),this.placeNames(),this.startLoop()}catch(e){console.warn(`Failed to start the inventory map view:`,e),this.failed=!0}}disconnectedCallback(){this.rafId!==null&&cancelAnimationFrame(this.rafId),this.rafId=null,this.renderer?.dispose(),this.renderer=null,super.disconnectedCallback()}framing(e){let t=this.namePlacements?.mine,n=this.renderer;if(n===null)return null;let r=e=>{if(!t)return null;let n=(this.nameLabel?.name.length??8)*.3*e;return{minX:t.x-n-e*2,maxX:t.x+n+e*.5,minY:t.y-e*1.6,maxY:t.y+e*1.8}};if((e===`flag`||e===`crown`)&&t){let e=t.lineHeight;return this.focusRect=r(e),n.hideBuildingsIn(this.focusRect),{x:t.x-e*.6,y:t.y-e*.4,zoom:k*h()/e}}if(n.hideBuildingsIn(null),e===null||!g[e]){this.focusRect=null;let e=r(t?.lineHeight??0),i=e?L(_,e):_;return n.fitBounds(R(i,1.08))}let i=g[e];if(e===`atom`){let e=this.nukeSlot===`mirvWarhead`?0:this.nukeSlot===`hydro`?34:22;if(e>0){let t=S.anchors.atom;i={minX:t.x-e*1.3,maxX:t.x+e*1.3,minY:t.y-e,maxY:t.y+e}}}if(e===`skin`){let e=r(t?.lineHeight??0);e&&(i=L(i,e))}this.focusRect=i;let a=n.fitBounds(R(i,e===`skin`?1.15:1.6));if(e===`skin`&&t){let e=O*h()/a.zoom;n.hideBuildingsIn(r(Math.min(t.lineHeight,e)))}return a}flyTo(e){let t=this.framing(e);this.renderer===null||t===null||(this.flight={from:this.renderer.camera.getState(),to:t,start:performance.now()})}placeNames(){let e=this.renderer,t=this.nameLabel?.name??``;if(e===null||this.namePlacements?.name===t)return;let r=e.placeLookName(1,t),i=e.placeLookName(2,n(`inventory.map_neighbour`));r&&i&&(this.namePlacements={mine:r,neighbour:i,name:t})}startLoop(){let e=t=>{let n=this.renderer;n&&(n.render(t),this.followCanvasSize(n),this.advanceFlight(n,t),this.placeOverlays(n)),this.rafId=requestAnimationFrame(e)};this.rafId=requestAnimationFrame(e)}followCanvasSize(e){let t=this.querySelector(`canvas`),n=t?`${t.width}x${t.height}`:``;if(n===this.lastCanvasSize)return;this.lastCanvasSize=n;let r=this.framing(this.focusPart);r&&e.camera.setCameraState(r.x,r.y,r.zoom),this.flight=null}advanceFlight(e,t){if(this.flight===null)return;let n=Math.min(1,(t-this.flight.start)/T),r=n<.5?4*n*n*n:1-(2-2*n)*(2-2*n)*(2-2*n)/2,{from:i,to:a}=this.flight;e.camera.setCameraState(i.x+(a.x-i.x)*r,i.y+(a.y-i.y)*r,i.zoom+(a.zoom-i.zoom)*r),n>=1&&(this.flight=null)}placeOverlays(e){let t=e.camera.getState().zoom/h(),n=this.focusPart===`flag`||this.focusPart===`crown`?k:O;this.nameCapPx+=(n-this.nameCapPx)*.12,this.placeFocusHole(e);let r=this.querySelector(`canvas`),i=r?.clientWidth??0,a=r?.clientHeight??0;for(let n of this.querySelectorAll(`[data-tile-x]`)){let r=e.camera.worldToScreen(Number(n.dataset.tileX),Number(n.dataset.tileY)),o=n.dataset.lineHeight;if(o===void 0){if(n.style.transform=`translate(${r.x}px, ${r.y}px)`,n.dataset.hotspot!==void 0){let e=r.x>10&&r.x<i-10&&r.y>10&&r.y<a-10;n.style.visibility=e?``:`hidden`}continue}let s=Math.min(Number(o)*t,this.nameCapPx)/D;n.style.transform=`translate(${r.x}px, ${r.y}px) scale(${s})`,n.style.setProperty(`--plate-scale`,String(s))}}placeFocusHole(e){let t=this.querySelector(`[data-focus-hole]`);if(t===null)return;let n=this.focusRect;if(n===null){t.style.opacity=`0`;return}let r=e.camera.worldToScreen(n.minX,n.minY),i=e.camera.worldToScreen(n.maxX,n.maxY),a=(i.x-r.x)*.08+8,o=(i.y-r.y)*.08+8,s=this.querySelector(`canvas`),c=s!==null&&i.x-r.x+a*2>s.clientWidth*.7;t.style.opacity=c?`0`:`1`,t.style.transform=`translate(${r.x-a}px, ${r.y-o}px)`,t.style.width=`${i.x-r.x+a*2}px`,t.style.height=`${i.y-r.y+o*2}px`}partAt(e){let t=this.renderer;if(t===null)return null;let n=e.currentTarget.getBoundingClientRect(),r=t.camera.screenToWorld(e.clientX-n.left,e.clientY-n.top);return y(r.x,r.y,t.lookOwnerAt(r.x,r.y))}setHovered(e,t=!0){e!==this.hovered&&(this.hovered=e,this.renderer?.highlightLookPart(e),t&&this.onHover?.(e))}playerColor(){return this.look?.territoryColors?.[0]??M}renderPlate(e){let t=e.outline,n=A,r=A*.7,i=e=>`calc(${e}px / var(--plate-scale, 1))`,a=[[n,0],[-1.4,0],[0,n],[0,-1.4],[r,r],[-.9799999999999999,-.9799999999999999],[r,-.9799999999999999],[-.9799999999999999,r]].map(([e,n])=>`${i(e)} ${i(n)} 0 ${t}`).join(`, `);return l`<div
      class="pointer-events-none absolute left-0 top-0 origin-top-left"
      data-tile-x=${e.at.x}
      data-tile-y=${e.at.y}
      data-line-height=${e.at.lineHeight}
    >
      <div
        class="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap"
        style="font-family: ${E}; font-size: ${D}px; line-height: 1; color: ${e.fill}; text-shadow: ${a}"
      >
        ${e.name} ${e.flag??o} ${e.crown??o}
        <span
          class="absolute left-1/2 -translate-x-1/2"
          style="top: ${D*1.3}px; font-size: ${D*.6}px"
          >${e.troops}</span
        >
      </div>
    </div>`}renderPlatePart(e,t,r){let i=this.hotspots.find(t=>t.key===e);if(i!==void 0)return l`<of-ckey
      type="button"
      class="group pointer-events-auto absolute flex items-center justify-center rounded-sm"
      style=${r}
      aria-label=${n(`inventory.map_change`,{part:i.label})}
      aria-pressed=${i.active?`true`:`false`}
      @click=${()=>this.onPick?.(e)}
      @mouseenter=${()=>this.setHovered(e)}
      @mouseleave=${()=>this.setHovered(null)}
      @focus=${()=>this.setHovered(e)}
      @blur=${()=>this.setHovered(null)}
    >
      ${t?l`<img
              src=${t}
              alt=""
              class="h-full w-full ${e===`flag`?`object-cover`:`object-contain`}"
            />`:l`<span
              class="flex h-full w-full items-center justify-center rounded-sm border-2 border-dashed border-white/70 bg-slate-950/40 text-[10px] font-black text-white"
              style="text-shadow: none"
              >+</span
            >`}
      <span
        class="pointer-events-none absolute -inset-1 rounded-md ring-2 ${i.active?`ring-white`:`ring-transparent group-hover:ring-white/70 group-focus-visible:ring-white/70`}"
      ></span>
      ${z(i.label,i.active,this.hovered===e,`bottom-full mb-1`,`text-shadow: none; scale: calc(1 / var(--plate-scale, 1)); transform-origin: bottom center`)}
    </of-ckey>`}renderName(){let e=this.nameLabel,t=this.namePlacements?.mine;if(e===null||t===void 0)return o;let n=D*1.2,r=n*j,i=D*1.1,a=this.renderPlatePart(`flag`,I(e.flag),`right: 100%; top: 50%; width: ${r}px; height: ${n}px; transform: translateY(-50%)`),s=this.renderPlatePart(`crown`,e.crown?.cosmetic?.url??null,`left: 50%; top: ${-16*.9}px; width: ${i}px; height: ${i}px; transform: translateX(-50%)`);return this.renderPlate({at:t,name:e.name,troops:`48.2K`,fill:`#000000`,outline:this.playerColor(),flag:a,crown:s})}renderNeighbourName(){let e=this.namePlacements?.neighbour;return e===void 0?o:this.renderPlate({at:e,name:n(`inventory.map_neighbour`),troops:`31.7K`,fill:`#4d4d4d`,outline:N})}renderPulse(){let e=this.pulse,t=this.namePlacements?.mine,n=e&&t&&(e.key===`flag`||e.key===`crown`)?t:e?S.anchors[e.key]:void 0;return!e||!n?o:l`<div
      class="pointer-events-none absolute left-0 top-0"
      data-tile-x=${n.x}
      data-tile-y=${n.y}
    >
      <span
        class="absolute -left-8 -top-8 block h-16 w-16 animate-[ping_0.9s_cubic-bezier(0,0,0.2,1)_1_forwards] rounded-full border-2 border-white"
      ></span>
    </div>`}renderHotspot(e){return l`<div
      class="absolute left-0 top-0"
      data-hotspot
      data-tile-x=${e.x}
      data-tile-y=${e.y}
    >
      <of-ckey
        type="button"
        class="group relative flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-none"
        aria-label=${n(`inventory.map_change`,{part:e.label})}
        aria-pressed=${e.active?`true`:`false`}
        @click=${()=>this.onPick?.(e.key)}
        @mouseenter=${()=>this.setHovered(e.key)}
        @mouseleave=${()=>this.setHovered(null)}
        @focus=${()=>this.setHovered(e.key)}
        @blur=${()=>this.setHovered(null)}
      >
        <span
          class="block h-2.5 w-2.5 rounded-full border-2 transition-colors ${e.active?this.hovered===e.key?`border-white bg-sky-400`:`opacity-0`:`border-slate-950 bg-white group-hover:bg-sky-300 group-focus-visible:bg-sky-300`}"
        ></span>
        ${z(e.label,e.active,this.hovered===e.key,`bottom-6`)}
      </of-ckey>
    </div>`}render(){return this.failed?l`<div
        class="flex h-full w-full items-center justify-center rounded-xl border border-white/10 bg-zinc-950 p-6 text-center text-sm font-semibold text-white/70"
      >
        ${n(`store.preview_error`)}
      </div>`:l`<div
      class="group/map relative h-full w-full cursor-grab select-none overflow-hidden rounded-xl border border-white/10 bg-zinc-950 active:cursor-grabbing"
      @pointerdown=${this.onPointerDown}
      @pointermove=${this.onPointerMove}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerUp}
      @pointerleave=${()=>this.setHovered(null)}
      @wheel=${this.onWheel}
      @dblclick=${e=>{e.target.closest(`button`)||this.flyTo(null)}}
    >
      <style>
        @font-face {
          font-family: OpenFrontNames;
          src: url(${e(`fonts/overpass-bold.woff`)}) format("woff");
        }
      </style>
      <canvas class="pointer-events-none block h-full w-full"></canvas>
      <div
        data-focus-hole
        class="pointer-events-none absolute left-0 top-0 rounded-2xl opacity-0 shadow-[0_0_28px_9999px_rgba(2,6,23,0.4)] transition-opacity duration-300"
      ></div>
      ${this.renderNeighbourName()} ${this.renderName()} ${this.renderPulse()}
      ${this.hotspots.filter(e=>e.key!==`flag`&&e.key!==`crown`).map(e=>this.renderHotspot(e))}
      <of-ckey
        type="button"
        class="absolute bottom-2 right-2 min-h-9 rounded-lg border border-white/15 bg-slate-950/80 px-3 text-xs font-bold text-white/85 hover:text-white"
        @click=${()=>this.flyTo(null)}
      >
        ${n(`inventory.map_whole_look`)}
      </of-ckey>
    </div>`}};c([i({attribute:!1})],B.prototype,`equipped`,void 0),c([i({type:String})],B.prototype,`nukeSlot`,void 0),c([i({type:String})],B.prototype,`focusPart`,void 0),c([i({attribute:!1})],B.prototype,`hotspots`,void 0),c([i({attribute:!1})],B.prototype,`nameLabel`,void 0),c([i({attribute:!1})],B.prototype,`onPick`,void 0),c([i({type:String})],B.prototype,`hoverPart`,void 0),c([i({attribute:!1})],B.prototype,`onHover`,void 0),c([s()],B.prototype,`failed`,void 0),c([s()],B.prototype,`pulse`,void 0),c([s()],B.prototype,`namePlacements`,void 0),c([s()],B.prototype,`hovered`,void 0),B=S=c([r(`inventory-map-look`)],B);