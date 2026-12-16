import{U as e,a as t,i as n,it as r,ot as i,t as a,ut as o}from"./decorate-BfJ8604z.js";import{$ as s,A as c,D as l,at as u,et as d,it as f,nt as p,rt as m,tt as h}from"./Cosmetics-UusmlCiX.js";import"./CapIcon-Ba1w7fvr.js";import"./PlutoniumIcon-B-vQ116X.js";import{Ht as g,Kt as _,Ut as v}from"./port-Dgdz_BLL.js";function y(e){let t=e.cosmetic?.unlockSource;return typeof t?.label==`string`&&t.label!==``?t.label:null}function b(e,t){return e.relationship===`owned`?t?`equipped`:`owned`:y(e)===null?e.relationship===`purchasable`?`forSale`:null:`earned`}var x={legendary:0,oneofone:0,epic:1,rare:2,uncommon:3,common:4},S={equipped:0,unsaved:0,owned:1,forSale:2,earned:2};function C(e,t){return S[e.state]-S[t.state]||(x[h(e.resolved)]??4)-(x[h(t.resolved)]??4)}var w=o`<svg
  aria-hidden="true"
  viewBox="0 0 16 16"
  class="h-3 w-3 shrink-0 fill-current"
>
  <path
    d="M4 7V5a4 4 0 1 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.5 7H4Zm2 0h4V5a2 2 0 1 0-4 0v2Z"
  />
</svg>`,T=0,E={common:`border-white/15`,uncommon:`border-green-400/40`,rare:`border-sky-400/40`,epic:`border-purple-400/40`,legendary:`border-orange-400/45`,oneofone:`border-orange-400/45`},D={uncommon:`bg-green-400`,rare:`bg-sky-400`,epic:`bg-purple-400`,legendary:`bg-orange-400`,oneofone:`bg-orange-400`},O={common:`rgba(255,255,255,0.03)`,uncommon:`rgba(74,222,128,0.08)`,rare:`rgba(56,189,248,0.1)`,epic:`rgba(192,132,252,0.1)`,legendary:`rgba(251,146,60,0.12)`,oneofone:`rgba(251,146,60,0.12)`},k={common:`text-white/60`,uncommon:`text-green-300`,rare:`text-sky-300`,epic:`text-purple-300`,legendary:`text-orange-300`,oneofone:`text-orange-300`},A=class extends r{constructor(...e){super(...e),this.state=`owned`,this.variants=[],this.activeVariantKey=null,this.free=!1,this.ownedOnly=!1,this.priceEpoch=0,this.note=null,this.artwork=null,this.onPreview=null,this.footerAction=null,this.tileId=`inventory-tile-${++T}`}createRenderRoot(){return this}get active(){return this.variants.find(e=>e.key===this.activeVariantKey)??this.resolved}updated(){this.dataset.itemState=this.state}renderPrice(t,n){let r=t===`hard`;return o`<span
      data-tile-price=${t}
      class="flex min-h-7 items-center justify-center gap-1 rounded-md border px-1.5 text-xs font-bold ${r?`border-emerald-500/40 bg-emerald-500/10 text-emerald-300`:`border-orange-500/40 bg-orange-500/10 text-orange-300`}"
    >
      ${r?o`<plutonium-icon .size=${14}></plutonium-icon>`:o`<cap-icon .size=${14}></cap-icon>`}
      <span class="sr-only"
        >${e(r?`inventory.price_hard`:`inventory.price_soft`)}</span
      >
      <span>${g(n.price)??n.price}</span>
      ${n.listPrice===null?i:o`<s data-tile-list-price class="font-semibold opacity-60"
              ><span class="sr-only">${e(`store.sale_was`)} </span
              >${g(n.listPrice)??n.listPrice}</s
            >`}
    </span>`}renderFooter(t){if(this.note)return o`<span
        data-tile-footer
        class="flex min-h-7 items-center justify-center gap-1 rounded-md px-2 text-center text-xs font-bold ${this.state===`equipped`?`text-sky-300`:this.state===`unsaved`?`border border-dashed border-white bg-black/30 text-white`:`bg-white/10 text-white/80`}"
        >${this.state===`equipped`?o`<span aria-hidden="true">✓</span>`:i}${this.note}</span
      >`;switch(this.state){case`equipped`:return o`<span data-tile-footer class="sr-only"
          >${e(`inventory.equipped`)}</span
        >`;case`unsaved`:return o`<span
          data-tile-footer
          class="flex min-h-7 items-center justify-center rounded-md border border-dashed border-white bg-black/30 px-2 text-xs font-bold text-white"
          >${e(`inventory.state_unsaved`)}</span
        >`;case`owned`:return this.ownedOnly?o`<span data-tile-footer class="sr-only"
            >${e(this.free?`inventory.free`:`inventory.state_owned`)}</span
          >`:o`<span
          data-tile-footer
          class="flex min-h-7 items-center justify-center px-2 text-xs font-semibold text-white/60"
          >${e(this.free?`inventory.free`:`inventory.state_owned`)}</span
        >`;case`earned`:return o`<span
          data-tile-footer
          data-tile-unlock
          class="flex min-h-7 items-center justify-center gap-1 rounded-md border border-dashed border-white/40 px-2 text-center text-xs font-semibold text-white/80"
          >${w}<span class="sr-only"
            >${e(`inventory.earned_only`)} </span
          >${y(t)??``}</span
        >`;case`forSale`:{let e=t.cosmetic,n=e?c(e,`hard`):null,r=e?c(e,`soft`):null,a=n?.saleLabel??r?.saleLabel??null;return o`<span data-tile-footer class="flex flex-col gap-1">
          ${a?o`<span
                  data-tile-sale-label
                  class="truncate text-center text-xs font-bold uppercase tracking-wide text-white"
                  >${a}</span
                >`:i}
          <span class="flex flex-wrap justify-center gap-1">
            ${n?this.renderPrice(`hard`,n):i}
            ${r?this.renderPrice(`soft`,r):i}
          </span>
        </span>`}}}renderSwatches(){let t=this.variants.filter(e=>e.colorPalette!==null||e.type===`pattern`&&e.cosmetic!==null);if(t.length<2)return i;let n=this.active.key;return o`<div
      data-tile-swatches
      class="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex aspect-[4/3] items-end justify-start pb-1 pl-1"
    >
      <div
        class="pointer-events-auto flex flex-wrap justify-center gap-1 rounded-full bg-black/65 px-2.5 py-1.5"
      >
        ${t.map(t=>{let r=t.colorPalette,i=r?l(`territory_patterns.color_palette`,r.name):e(`territory_patterns.pattern.default`),a=r?.primaryColor??`#ffffff`,s=r?.secondaryColor??`#000000`,c=t.key===n;return o`<of-ckey
            type="button"
            data-variant-key=${t.key}
            title=${i}
            aria-label=${i}
            aria-pressed=${c?`true`:`false`}
            class="-m-2 flex h-11 w-11 items-center justify-center rounded-full"
            @click=${e=>{e.stopPropagation(),this.onVariantActivate?.(t)}}
          >
            <span
              aria-hidden="true"
              class="h-4 w-4 rounded-full border border-white/30 ${c?`ring-2 ring-white`:``}"
              style="background:${a};box-shadow:inset -6px -6px 0 ${s}"
            ></span>
          </of-ckey>`})}
      </div>
    </div>`}renderExtras(t){if(this.onPreview){let n=this.onPreview;return o`<div
        data-tile-extras
        class="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex justify-end"
      >
        <of-ckey
          type="button"
          data-tile-preview
          aria-label=${e(`inventory_card.preview`,{name:d(t)})}
          title=${e(`inventory_card.preview`,{name:d(t)})}
          class="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-black/60 text-white hover:bg-black/80 md:h-8 md:w-8"
          @click=${e=>{e.stopPropagation(),n()}}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            class="h-4 w-4 fill-current"
          >
            <path
              d="M2 2h5v2H4v3H2V2Zm7 0h5v5h-2V4H9V2ZM2 9h2v3h3v2H2V9Zm10 0h2v5H9v-2h3V9Z"
            />
          </svg>
        </of-ckey>
      </div>`}if(t.cosmetic===null||this.artwork!==null)return i;let n=t.cosmetic;return o`<div
      data-tile-extras
      class="pointer-events-none absolute left-2.5 right-2.5 top-2.5 aspect-[4/3]"
    >
      <cosmetic-info
        .artist=${n.artist}
        .aiDisclosed=${n.aiDisclosed}
        .rarity=${h(t)}
        .colorPalette=${t.colorPalette?.name}
      ></cosmetic-info>
      <cosmetic-preview-bubble
        class="pointer-events-auto"
        .resolved=${t}
      ></cosmetic-preview-bubble>
    </div>`}render(){if(!this.resolved)return i;let e=this.active,t=h(e),n=d(e),r=this.state===`equipped`;return o`<div
      data-tile-shell
      data-tile-rarity-tier=${t}
      class="relative flex h-full flex-col overflow-visible rounded-xl border ${r?`border-sky-400 ring-1 ring-sky-400`:E[t]??E.common} ${this.state===`unsaved`?`outline-2 outline-dashed outline-white outline-offset-2`:``}"
      style="background: linear-gradient(to bottom, ${O[t]??O.common}, transparent 70%), rgb(17,17,22)"
    >
      ${D[t]?o`<span
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-3 top-0 h-[3px] rounded-b-full ${D[t]}"
            ></span>`:i}
      ${r?o`<span
              data-tile-check
              aria-hidden="true"
              class="absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white ring-2 ring-slate-950"
              >✓</span
            >`:i}
      <of-ckey
        type="button"
        data-tile-main
        aria-label=${n}
        aria-describedby="${this.tileId}-rarity ${this.tileId}-state"
        aria-pressed=${r?`true`:`false`}
        class="flex flex-1 flex-col gap-1.5 rounded-xl p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        @click=${()=>this.onActivate?.(e)}
      >
        <div
          class="@container relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-black/30 p-1"
        >
          ${this.artwork??o`<cosmetic-preview .resolved=${e}></cosmetic-preview>`}
          ${_(e)}
        </div>
        <span
          data-tile-rarity
          id="${this.tileId}-rarity"
          class="truncate text-[11px] font-black uppercase tracking-wider ${k[t]??k.common}"
          >${m(e)}</span
        >
        <span
          data-tile-name
          class="line-clamp-2 text-sm font-bold capitalize leading-tight text-white"
          >${n}</span
        >
        <span id="${this.tileId}-state" class="mt-auto"
          >${this.renderFooter(e)}</span
        >
      </of-ckey>
      ${this.renderExtras(e)} ${this.renderSwatches()}
      ${this.footerAction??i}
    </div>`}};a([n({attribute:!1})],A.prototype,`resolved`,void 0),a([n({type:String})],A.prototype,`state`,void 0),a([n({attribute:!1})],A.prototype,`variants`,void 0),a([n({type:String})],A.prototype,`activeVariantKey`,void 0),a([n({type:Boolean})],A.prototype,`free`,void 0),a([n({type:Boolean})],A.prototype,`ownedOnly`,void 0),a([n({type:Number})],A.prototype,`priceEpoch`,void 0),a([n({type:String})],A.prototype,`note`,void 0),a([n({attribute:!1})],A.prototype,`artwork`,void 0),a([n({attribute:!1})],A.prototype,`onPreview`,void 0),a([n({attribute:!1})],A.prototype,`footerAction`,void 0),a([n({attribute:!1})],A.prototype,`onActivate`,void 0),a([n({attribute:!1})],A.prototype,`onVariantActivate`,void 0),A=a([t(`inventory-item-tile`)],A);var j=class extends r{constructor(...e){super(...e),this.resolved=null,this.bought=!1,this.priceEpoch=0,this.returnFocusTo=null,this.onKeyDown=e=>{if(document.querySelector(`cosmetic-preview-modal`))return;let t=this.nestedConfirm();if(e.key===`Tab`&&t===null){let t=this.focusables();if(t.length===0)return;let n=t[0],r=t[t.length-1],i=document.activeElement,a=i instanceof HTMLElement&&this.contains(i);e.shiftKey&&(i===n||!a)?(e.preventDefault(),r.focus()):!e.shiftKey&&(i===r||!a)&&(e.preventDefault(),n.focus());return}if(e.key===`Escape`){if(e.stopPropagation(),e.preventDefault(),t!==null){t.dispatchEvent(new CustomEvent(`cancel`));return}this.onClose?.()}}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback();let e=document.activeElement;this.returnFocusTo=e instanceof HTMLElement&&e!==document.body?e:null,window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback(),this.returnFocusTo?.isConnected&&this.returnFocusTo.focus(),this.returnFocusTo=null}firstUpdated(e){super.firstUpdated(e),this.bought||this.querySelector(`[data-buy-close]`)?.focus()}updated(e){super.updated(e),e.has(`bought`)&&this.bought&&this.querySelector(`[data-buy-equip-now]`)?.focus()}nestedConfirm(){let e=document.querySelectorAll(`body > confirm-dialog`);if(e.length>0)return e[e.length-1];let t=this.querySelectorAll(`confirm-dialog`);return t.length>0?t[t.length-1]:null}focusables(){return[...this.querySelectorAll(`[data-buy-panel] button:not([disabled]), [data-buy-panel] [href], [data-buy-panel] input, [data-buy-panel] [tabindex]:not([tabindex='-1'])`)].filter(e=>!e.closest(`[hidden]`))}renderCredits(t){let n=t.cosmetic,r=n?.artist,a=s(n?.aiDisclosed,r);return!r&&!a?i:o`<div
      data-buy-credits
      class="flex flex-col text-xs text-white/60"
    >
      ${r?o`<span data-buy-artist
              >${e(`cosmetics.artist_label`)}
              <span class="font-medium text-white/90">${r}</span></span
            >`:i}
      ${a?o`<span data-buy-ai>${e(a)}</span>`:i}
    </div>`}renderAction(t){if(this.bought)return o`<div class="flex flex-col gap-2">
        <p data-buy-owned class="text-sm font-semibold text-white">
          ${e(`inventory.buy_owned_now`,{name:f(t)})}
        </p>
        <of-ckey
          type="button"
          data-buy-equip-now
          class="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-black uppercase tracking-wider text-white hover:bg-blue-500"
          @click=${()=>this.onEquip?.()}
        >
          ${e(`inventory.buy_equip_now`)}
        </of-ckey>
      </div>`;let n=y(t);if(n!==null)return o`<div
        data-buy-unlock
        class="flex items-center gap-2 rounded-lg border border-dashed border-white/40 px-3 py-2 text-sm text-white/80"
      >
        ${w}
        <span
          ><span class="font-bold text-white"
            >${e(`inventory.buy_how_to_unlock`)}</span
          >
          ${n}</span
        >
      </div>`;let r=t.cosmetic;if(r===null)return i;let a=c(r,`hard`),s=c(r,`soft`),l=a?.saleLabel??s?.saleLabel??null;return o`<div class="flex flex-col gap-2">
      ${l?o`<span
              data-buy-sale-label
              class="text-xs font-bold uppercase tracking-wide text-white"
              >${l}</span
            >`:i}
      <purchase-button
        .priceHard=${a?.price??null}
        .priceSoft=${s?.price??null}
        .listPriceHard=${a?.listPrice??null}
        .listPriceSoft=${s?.listPrice??null}
        .promotion=${r.promotion??null}
        .rarity=${t.cosmetic?.rarity??`common`}
        .itemName=${f(t)}
        .busyKey=${t.key}
        .onPurchaseHard=${a?e=>this.onPurchase(`hard`,e):void 0}
        .onPurchaseSoft=${s?e=>this.onPurchase(`soft`,e):void 0}
      ></purchase-button>
    </div>`}render(){let t=this.resolved;return t===null?i:o`<div
      data-inventory-buy
      role="dialog"
      aria-modal="true"
      aria-label=${d(t)}
      class="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      @click=${e=>{e.target===e.currentTarget&&this.onClose?.()}}
    >
      <div
        data-buy-panel
        class="flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-2xl border border-white/15 bg-zinc-900 p-5 shadow-2xl sm:rounded-2xl"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 flex-col gap-1">
            <span class="text-xs font-semibold text-white/60"
              >${u(t)}</span
            >
            <h2 class="truncate text-lg font-bold capitalize text-white">
              ${f(t)}
            </h2>
            <span
              class="w-fit rounded-full border px-2.5 py-0.5 text-xs font-black uppercase tracking-wider ${p(t)}"
              >${m(t)}</span
            >
            ${this.renderCredits(t)}
          </div>
          <of-ckey
            type="button"
            data-buy-close
            aria-label=${e(`common.close`)}
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/5 text-white/70 hover:bg-white/15 hover:text-white"
            @click=${()=>this.onClose?.()}
          >
            ✕
          </of-ckey>
        </div>
        <div
          class="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-black/40 p-3"
        >
          <cosmetic-preview
            .resolved=${t}
            size="detail"
          ></cosmetic-preview>
        </div>
        ${v(t)&&this.onPreview?o`<of-ckey
                type="button"
                data-buy-preview
                class="min-h-11 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-bold text-white hover:bg-white/10"
                @click=${()=>this.onPreview?.()}
              >
                ${e(`inventory.buy_preview`)}
              </of-ckey>`:i}
        ${this.renderAction(t)}
      </div>
    </div>`}};a([n({attribute:!1})],j.prototype,`resolved`,void 0),a([n({type:Boolean})],j.prototype,`bought`,void 0),a([n({type:Number})],j.prototype,`priceEpoch`,void 0),a([n({attribute:!1})],j.prototype,`onPurchase`,void 0),a([n({attribute:!1})],j.prototype,`onEquip`,void 0),a([n({attribute:!1})],j.prototype,`onPreview`,void 0),a([n({attribute:!1})],j.prototype,`onClose`,void 0),j=a([t(`inventory-buy-dialog`)],j);export{b as n,y as r,C as t};