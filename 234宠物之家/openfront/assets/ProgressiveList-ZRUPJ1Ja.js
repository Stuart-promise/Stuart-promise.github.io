const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ColourSetOfferDialog-DduNXY2G.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./port-Dgdz_BLL.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css"])))=>i.map(i=>d[i]);
import{ot as e}from"./Auth-BKoew1iA.js";import{U as t,a as n,i as r,it as i,ot as a,r as o,t as s,ut as c}from"./decorate-BfJ8604z.js";import{ct as l,ft as u,lt as d}from"./Cosmetics-UusmlCiX.js";import{t as f}from"./preload-helper-kNaey6uv.js";import{Gt as p,Wt as m}from"./port-Dgdz_BLL.js";var h=36e5,g=class extends i{constructor(...e){super(...e),this.palettes={},this.loaded=null,this.tick=null,this.generation=0,this.reload=()=>{let e=++this.generation;l().then(t=>{e===this.generation&&(this.loaded=t)})}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this.reload),this.reload(),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`userMeResponse`,this.reload),this.clearTick()}clearTick(){this.tick!==null&&clearTimeout(this.tick),this.tick=null}offer(){return!this.pattern||this.loaded===null?null:d(this.loaded.offers,this.pattern.name,this.loaded.flares)}async open(t){t.stopPropagation();let n=this.offer(),r=this.loaded?.publicId??null;if(n===null||r===null){this.requestUpdate();return}let{showColourSetOffer:i}=await f(async()=>{let{showColourSetOffer:e}=await import(`./ColourSetOfferDialog-DduNXY2G.js`);return{showColourSetOffer:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31]),import.meta.url);await i(n,this.pattern,this.palettes,r)===`bought`&&(e(),window.location.reload())}updated(){if(this.clearTick(),!this.isConnected)return;let e=this.offer();if(e===null)return;let t=e.expiresAt-Date.now();this.tick=setTimeout(()=>this.requestUpdate(),t%h||h)}render(){let e=this.offer();return e===null?a:c`<of-ckey
      type="button"
      data-colour-set-badge
      class="mt-2 flex min-h-9 w-full items-center justify-center rounded-lg border border-amber-400/60 bg-amber-400/15 px-2 py-1 text-center text-xs font-bold text-amber-200 hover:bg-amber-400/25"
      @click=${e=>void this.open(e)}
    >
      ${t(`store.colour_set.badge`,{hours:Math.max(1,Math.ceil((e.expiresAt-Date.now())/h))})}
    </of-ckey>`}};s([r({attribute:!1})],g.prototype,`pattern`,void 0),s([r({attribute:!1})],g.prototype,`palettes`,void 0),s([o()],g.prototype,`loaded`,void 0),g=s([n(`colour-set-offer-badge`)],g);var _={common:`text-white/60`,uncommon:`text-green-300`,rare:`text-sky-300`,epic:`text-purple-300`,legendary:`text-orange-300`},v=class extends i{constructor(...e){super(...e),this.entry=null,this.view=null,this.note=``,this.returnFocusTo=null,this.onKeyDown=e=>{if(e.key===`Tab`){let t=[...this.querySelectorAll(`[role='dialog'] button:not([disabled])`)];if(t.length===0)return;let n=t[0],r=t[t.length-1],i=document.activeElement,a=i instanceof HTMLElement&&this.contains(i);e.shiftKey&&(i===n||!a)?(e.preventDefault(),r.focus()):!e.shiftKey&&(i===r||!a)&&(e.preventDefault(),n.focus());return}e.key===`Escape`&&(e.stopPropagation(),e.preventDefault(),this.onClose?.())}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback();let e=document.activeElement;this.returnFocusTo=e instanceof HTMLElement&&e!==document.body?e:null,window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback(),this.returnFocusTo?.isConnected&&this.returnFocusTo.focus(),this.returnFocusTo=null}firstUpdated(e){super.firstUpdated(e),this.querySelector(`[data-card-preview-close]`)?.focus()}render(){let e=this.entry;if(e===null||this.view===null)return a;let n=u(e.type,e.item),r=String(e.item.rarity);return c`<div
      class="fixed inset-0 z-[10000] flex items-center justify-center p-4"
    >
      <div
        data-card-preview-backdrop
        class="absolute inset-0 bg-black/80"
        @click=${()=>this.onClose?.()}
      ></div>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-item-preview-title"
        class="relative flex w-full max-w-4xl flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900 p-4 text-white shadow-2xl sm:p-6"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 flex-col">
            <span
              class="text-[11px] font-black uppercase tracking-wider ${_[r]??_.common}"
              >${t(`cosmetics.${r}`)} ·
              ${t(`win_modal.loadout_type_${e.type}`)}</span
            >
            <h2
              id="card-item-preview-title"
              class="truncate text-xl font-black text-white"
            >
              ${n}
            </h2>
          </div>
          <of-ckey
            type="button"
            data-card-preview-close
            aria-label=${t(`inventory_card.preview_close`)}
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-lg font-bold text-white hover:bg-white/10"
            @click=${()=>this.onClose?.()}
          >
            <span aria-hidden="true">✕</span>
          </of-ckey>
        </div>
        <player-card
          size="account"
          animated
          class="block w-full"
          .view=${this.view}
        ></player-card>
        ${this.note?c`<p class="text-xs text-white/60">${this.note}</p>`:a}
      </div>
    </div>`}};s([r({attribute:!1})],v.prototype,`entry`,void 0),s([r({attribute:!1})],v.prototype,`view`,void 0),s([r({type:String})],v.prototype,`note`,void 0),s([r({attribute:!1})],v.prototype,`onClose`,void 0),v=s([n(`card-item-preview`)],v);var y=24,b=class{constructor(e,t=y){this.host=e,this.pageSize=t,this.lists=new Map,this.watched=new Map,e.addController(this)}page(e,t,n){if(!m())return{items:n,more:a};let r=this.lists.get(e);return(r===void 0||r.key!==t)&&(r={key:t,limit:this.pageSize},this.lists.set(e,r)),n.length<=r.limit?{items:n,more:a}:{items:n.slice(0,r.limit),more:c`<div
        aria-hidden="true"
        data-progressive-sentinel=${e}
        class="col-span-full h-px"
      ></div>`}}hostUpdated(){for(let e of this.lists.keys()){let t=this.host.renderRoot.querySelector(`[data-progressive-sentinel="${e}"]`),n=this.lists.get(e),r=this.watched.get(e);if(r?.element===t&&r.state===n&&r.limit===n.limit||(r?.stop(),this.watched.delete(e),t===null))continue;let i=n.limit;this.watched.set(e,{element:t,state:n,limit:i,stop:p(t,t=>{!t||n!==this.lists.get(e)||n.limit!==i||(n.limit+=this.pageSize,this.host.requestUpdate())})})}}reset(){this.lists.clear(),this.stopWatching()}hostDisconnected(){this.stopWatching()}stopWatching(){for(let e of this.watched.values())e.stop();this.watched.clear()}};export{b as t};