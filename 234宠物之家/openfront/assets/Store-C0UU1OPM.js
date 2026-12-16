import{J as e,Y as t,ct as n}from"./GamePortal-BW28d2IT.js";import{_ as r,i,o as a,y as o}from"./CosmeticSchemas-tFOV8YvL.js";import{E as s,Ft as c,It as l,Rt as u,Z as d,at as f,ot as p,rt as m,ut as h,zt as g}from"./Auth-BKoew1iA.js";import{U as _,a as v,at as y,i as b,it as x,n as S,ot as C,r as w,t as T,ut as E}from"./decorate-BfJ8604z.js";import{d as D,n as ee,u as te}from"./UserSettings-DA60oqhW.js";import{d as ne}from"./DesktopShell-CuYiUmo-.js";import{n as re,t as ie}from"./InGameModal-DIfyC2zU.js";import{A as O,B as ae,C as k,D as A,G as oe,H as se,I as ce,K as le,M as ue,N as de,P as j,R as fe,U as pe,V as M,at as me,c as he,d as N,dt as ge,f as _e,ft as P,g as ve,it as F,l as ye,m as be,mt as xe,n as Se,p as Ce,pt as we,q as Te,s as Ee,t as I,tt as De,ut as Oe,v as ke,x as Ae,z as je}from"./Cosmetics-UusmlCiX.js";import{t as Me}from"./CosmeticsCache-CilCRwhh.js";import"./PlutoniumIcon-B-vQ116X.js";import{$t as Ne,Fr as Pe,Ir as Fe,Jt as Ie,Kn as Le,Lr as Re,Qt as ze,Rr as Be,Ut as Ve,Vt as He,Xt as Ue,Yt as We,Zt as L,an as Ge,dn as Ke,qt as R,tr as qe}from"./port-Dgdz_BLL.js";import{t as Je}from"./LeaderboardTribeTable-BXoEWEve.js";import{t as Ye}from"./ProgressiveList-ZRUPJ1Ja.js";import"./CosmeticPreviewModal-QzUCvAPL.js";import{a as Xe,i as z,n as Ze,o as Qe,r as $e,s as et,t as tt}from"./FeaturedPicks-EDfxddBz.js";var nt=3e4,rt=15e3,it=6e4;function at(e){let t=Math.random();return Math.round(e?it*(1+.2*t):rt*(.8+.4*t))}var ot=class{constructor(e){this.host=e,this.periods=new Map,this.timer=null,this.running=!1,this.generation=0}state(e){return this.periods.get(e)?.state??`none`}get busy(){return this.running}start(e,t){for(let t of e)this.periods.has(t)||this.periods.set(t,{state:`running`,attempts:0});if(this.running)return;this.running=!0;let n=this.generation;if(!t){this.attempt(n,0);return}this.timer=setTimeout(()=>{this.timer=null,this.attempt(n,0)},1+Math.floor(Math.random()*(nt-1)))}retry(e){this.periods.delete(e),this.start([e],!1)}reset(){this.generation++,this.timer!==null&&clearTimeout(this.timer),this.timer=null,this.running=!1,this.periods.clear()}async attempt(e,t){if(this.host.done()){this.finish();return}for(let e of this.periods.values())e.state===`running`&&e.attempts++;let n=this.host.signature?.()??null;try{await this.host.load()}catch{}if(e!==this.generation)return;if(this.host.done()){this.finish();return}let r=!1;for(let e of this.periods.values())e.state===`running`&&(e.attempts>8?e.state=`finished`:r=!0);if(t<8||r){this.host.redraw();let r=n!==null&&n===(this.host.signature?.()??null);this.timer=setTimeout(()=>{this.timer=null,this.attempt(e,t+1)},at(r));return}this.finish()}finish(){this.running=!1;for(let e of this.periods.values())e.state===`running`&&(e.state=`finished`);this.host.redraw()}},st={kind:`tab`,tab:`cosmetics`,subTab:`card`},ct=ge.map(e=>[Oe[e],e]),lt=1904;function ut(e){return`unlockSource`in e&&e.unlockSource?!1:(e.priceHard??0)>0||(e.priceSoft??0)>0}function dt(e){let t=[];for(let[n,r]of ct){let i=e?.[n]??{};for(let e of Object.values(i))ut(e)&&xe(r,e)&&t.push({type:r,item:e})}return t}var B=class extends x{constructor(...e){super(...e),this.cosmetics=null,this.flares=[],this.tracker=null,this.requestedItem=null,this.username=``,this.badge=null,this.selected=null,this.previewing=null}createRenderRoot(){return this}willUpdate(e){e.has(`requestedItem`)&&this.requestedItem===null&&(this.selected=null)}updated(){this.showRequested();let e=this.tracker;if(e!==null){for(let t of this.querySelectorAll(`[data-card-store-item]`))e.observe(t,t.dataset.cardStoreItem,st);e.releaseDetached()}}showRequested(){let e=this.requestedItem;if(e===null||e===this.selected)return;let t=[...this.querySelectorAll(`[data-card-store-item]`)].find(t=>t.dataset.cardStoreItem===e);t!==void 0&&(this.selected=e,t.scrollIntoView({block:`center`}),this.updateComplete.then(async()=>{await t.querySelector(`purchase-button`)?.updateComplete,t.scrollIntoView({block:`center`}),t.querySelector(`purchase-button button:not([disabled])`)?.focus({preventScroll:!0})}),this.dispatchEvent(new CustomEvent(`requested-item-shown`,{bubbles:!0,composed:!0})))}buy(e,t,n,r){return this.tracker?.click(`${e}:${t.name}`,st),ke({type:e,cosmetic:t,colorPalette:null,relationship:`purchasable`,key:`${e}:${t.name}`},n,st,r)}preview(e,t){return e===`cardBackground`||e===`cardTitle`?E`<player-card
        size="thumb"
        .view=${Ke({username:``,clanTag:null,badge:null,card:{background:e===`cardBackground`?t.name:void 0,title:e===`cardTitle`?t.name:void 0,trackers:[]}},this.cosmetics)}
      ></player-card>`:E`<div
      class="grid h-16 w-40 place-items-center rounded-lg bg-black/30 px-2 text-center text-sm font-bold"
    >
      ${P(e,t)}
    </div>`}previewView(e,t){return Ke({username:this.username,clanTag:null,badge:this.badge,card:{background:e===`cardBackground`?t.name:void 0,title:e===`cardTitle`?t.name:void 0,trackers:e===`cardTracker`?[{stat:t.stat,value:lt}]:[]}},this.cosmetics)}closePreview(){this.previewing=null}renderPreview(){let e=this.previewing;return e===null?C:E`<card-item-preview
      .entry=${e}
      .view=${this.previewView(e.type,e.item)}
      .note=${e.type===`cardTracker`?_(`inventory_card.preview_sample`):``}
      .onClose=${()=>this.previewing=null}
    ></card-item-preview>`}render(){let e=dt(this.cosmetics);if(e.length===0)return E`<p class="p-6 text-center text-white/60">
        ${_(`store.no_card_items`)}
      </p>`;let t=new Set(this.flares),n=o(this.flares);return E`<div class="flex flex-wrap justify-center gap-3 p-3">
      ${e.map(({type:e,item:r})=>{let i=`${e}:${r.name}`,a=this.selected===i;return E`<div
          data-card-store-item=${i}
          data-cosmetic-shell
          data-cosmetic-rarity=${String(r.rarity)}
          ?data-card-store-selected=${a}
          class="flex w-44 flex-col gap-1.5 rounded-xl border-2 p-2 text-white ${a?`ring-4 ring-sky-400 ring-offset-2 ring-offset-black`:``}"
        >
          <of-ckey
            type="button"
            data-card-store-preview
            aria-label=${_(`inventory_card.preview`,{name:P(e,r)})}
            class="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            @click=${()=>this.previewing={type:e,item:r}}
          >
            ${this.preview(e,r)}
          </of-ckey>
          <span
            class="text-[10px] font-bold uppercase tracking-wider text-white/50"
            >${_(`win_modal.loadout_type_${e}`)}</span
          >
          <span class="truncate text-sm font-bold"
            >${P(e,r)}</span
          >
          ${!n&&(e===`cardTitle`||e===`cardTracker`)?E`<span
                  data-card-store-needs-card
                  class="text-[11px] font-bold text-amber-300"
                  >${_(`store.card_item_needs_background`)}</span
                >`:C}
          ${t.has(i)?E`<span
                  class="rounded-md bg-white/10 py-1 text-center text-xs font-bold"
                  >${_(`my_card.owned`)}</span
                >`:E`<purchase-button
                  .priceHard=${r.priceHard??null}
                  .priceSoft=${r.priceSoft??null}
                  .listPriceHard=${r.listPriceHard??null}
                  .listPriceSoft=${r.listPriceSoft??null}
                  .promotion=${r.promotion??null}
                  .rarity=${String(r.rarity)}
                  .itemName=${P(e,r)}
                  .onPurchaseHard=${t=>this.buy(e,r,`hard`,t)}
                  .onPurchaseSoft=${t=>this.buy(e,r,`soft`,t)}
                ></purchase-button>`}
        </div>`})}
      ${this.renderPreview()}
    </div>`}};T([b({attribute:!1})],B.prototype,`cosmetics`,void 0),T([b({attribute:!1})],B.prototype,`flares`,void 0),T([b({attribute:!1})],B.prototype,`tracker`,void 0),T([b({attribute:!1})],B.prototype,`requestedItem`,void 0),T([b({attribute:!1})],B.prototype,`username`,void 0),T([b({attribute:!1})],B.prototype,`badge`,void 0),T([w()],B.prototype,`selected`,void 0),T([w()],B.prototype,`previewing`,void 0),B=T([v(`card-store-grid`)],B);var V=20,ft=2e3,H=class extends x{constructor(...e){super(...e),this.amount=100,this.currentPlacement=()=>{try{return this.placement?.()}catch{return}},this.buy=async()=>{let e=this.currentPlacement(),t=je(await se({kind:`custom_currency`,hardAmount:this.amount,...e?{placement:e}:{}}),`store.custom_currency_purchase_success`);t!==null&&await ie(t)},this.activateListener={capture:!0,handleEvent:e=>{try{let t=e.target;if(!(t instanceof Element)||t.closest(`purchase-button`)===null)return;this.onActivate?.()}catch{}}}}createRenderRoot(){return this}clamp(e){return Number.isFinite(e)?Math.min(ft,Math.max(V,Math.floor(e))):V}get priceDollars(){return(this.amount/20).toFixed(2)}onSlider(e){this.amount=this.clamp(Number(e.target.value))}onInputChange(e){this.amount=this.clamp(Number(e.target.value))}render(){let e=`$${this.priceDollars}`;return E`
      <article
        data-custom-currency-card
        data-cosmetic-shell
        data-cosmetic-rarity="common"
        style="background:linear-gradient(to top, rgba(80,80,80,0.55) 0%, rgba(15,15,20,0.85) 100%);border-color:rgba(255,255,255,0.15)"
        class="relative flex h-full w-full flex-col items-center overflow-visible rounded-xl border border-white/20 transition-all duration-200 ease-out hover:-translate-y-1 hover:z-10 hover:shadow-[0_0_10px_rgba(255,255,255,0.5)]"
      >
        <span
          data-custom-currency-name
          class="w-full whitespace-normal break-words px-3 pt-3 text-center text-sm font-bold leading-tight text-white"
          >${_(`store.custom_amount`)}</span
        >

        <div
          data-cosmetic-main
          class="group relative flex w-full flex-col items-center gap-2 rounded-xl px-3 pb-3 pt-2"
        >
          <div
            data-custom-currency-preview
            class="relative flex w-full aspect-square flex-col items-center justify-center gap-1 overflow-hidden rounded-lg bg-white/5 p-2"
          >
            <plutonium-icon class="block shrink-0" .size=${64}></plutonium-icon>
            <label for="custom-plutonium-amount" class="sr-only"
              >${_(`store.plutonium_amount`)}</label
            >
            <input
              id="custom-plutonium-amount"
              type="number"
              class="custom-plutonium-input w-full min-w-0 max-w-24 text-center bg-black/30 border border-green-500/30 rounded px-1 py-0.5 text-lg font-black leading-none text-green-400 outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/40"
              aria-label=${_(`store.plutonium_amount`)}
              min=${V}
              max=${ft}
              step="1"
              .value=${String(this.amount)}
              @change=${this.onInputChange}
            />
            <span
              class="text-[10px] font-bold leading-none text-white/50 uppercase"
              >${_(`cosmetics.hard`)}</span
            >
            <span
              data-custom-currency-price
              class="pt-0.5 text-sm font-bold leading-none text-blue-300"
              >${e}</span
            >
          </div>

          <input
            type="range"
            class="w-full accent-green-500 cursor-pointer"
            aria-label=${_(`store.plutonium_amount`)}
            min=${V}
            max=${ft}
            step="1"
            .value=${String(this.amount)}
            @input=${this.onSlider}
          />
        </div>

        <div
          data-cosmetic-action
          class="mt-auto w-full px-3 pb-3 pt-2"
          @click=${this.activateListener}
        >
          <purchase-button
            class="block w-full"
            .dollarPrice=${e}
            .onPurchaseDollar=${this.buy}
            .inlineCheckout=${{request:{kind:`custom_currency`,hardAmount:this.amount},amountCents:this.amount*5,successMessageKey:`store.custom_currency_purchase_success`,placement:this.currentPlacement}}
          ></purchase-button>
        </div>
      </article>
    `}};T([w()],H.prototype,`amount`,void 0),T([b({attribute:!1})],H.prototype,`placement`,void 0),T([b({attribute:!1})],H.prototype,`onActivate`,void 0),H=T([v(`custom-currency-card`)],H);var U=class extends x{constructor(...e){super(...e),this.cosmetics=null,this.userMeResponse=!1,this.mode=`select`,this.affiliateCode=null,this.search=``,this.effectType=null,this.tabbed=!1,this.focusedKey=null,this.activeType=i[0],this.activeNukeType=a[0],this.userSettings=new D,this.renderedItems=[],this.pages=new Ye(this),this._onChange=()=>this.requestUpdate()}connectedCallback(){super.connectedCallback(),window.addEventListener(`${te}:${ee}`,this._onChange)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`${te}:${ee}`,this._onChange)}createRenderRoot(){return this}select(e,t,n){this.userSettings.setSelectedEffectName(e,t??void 0),n!==void 0&&window.dispatchEvent(new CustomEvent(`show-message`,{detail:{message:_(`inventory.selected_cosmetic`,{name:F(n)}),duration:2e3}})),this.requestUpdate()}effectiveEffectType(){return this.tabbed?this.activeType:this.effectType??this.activeType}activeSlot(){let e=this.effectiveEffectType();return e===`nukeExplosion`?this.activeNukeType:e}resolvedItems(){let e=this.resolvedCache;if(e?.cosmetics===this.cosmetics&&e.userMeResponse===this.userMeResponse&&e.affiliateCode===this.affiliateCode)return e.items;let t=k(this.cosmetics,this.userMeResponse,this.affiliateCode);return this.resolvedCache={cosmetics:this.cosmetics,userMeResponse:this.userMeResponse,affiliateCode:this.affiliateCode,items:t},t}emitActiveSlot(e=this.resolvedItems()){let t=this.effectiveEffectType(),n=this.activeSlot(),r=this.userSettings.getSelectedEffectName(n),i=r?e.find(e=>e.type===`effect`&&e.effectType===t&&e.cosmetic?.name===r&&this.slotForTile(t,e)===n)??null:null;this.onActiveSlotChange?.({effectType:t,slot:n,resolved:i})}selectEffectType(e){this.activeType=e;let t=this.resolvedItems();this.emitActiveSlot(t),this.emitVisiblePurchaseItems(t)}selectNukeType(e){this.activeNukeType=e;let t=this.resolvedItems();this.emitActiveSlot(t),this.emitVisiblePurchaseItems(t)}slotForTile(e,t){return e===`nukeExplosion`?this.nukeTypeOf(t)??this.activeNukeType:e}matchesSearch(e){let t=this.search.trim().toLowerCase();if(!t)return!0;let n=e.cosmetic?.name;return n?n.toLowerCase().includes(t)||A(`effects`,n).toLowerCase().includes(t):!1}itemsForType(e,t){let n=e.filter(e=>e.type===`effect`&&e.cosmetic!==null&&e.effectType===t&&this.matchesSearch(e));if(this.mode===`purchase`){let e=j();return n.filter(t=>t.relationship===`purchasable`&&R(t.cosmetic,e))}return n.filter(e=>e.relationship===`owned`)}visiblePurchaseItems(e){let t=this.tabbed?this.activeType:this.effectType;return(t?[t]:i).flatMap(t=>{let n=this.itemsForType(e,t);return t===`nukeExplosion`?n.filter(e=>this.nukeTypeOf(e)===this.activeNukeType):n})}emitVisiblePurchaseItems(e){this.mode===`purchase`&&this.onVisiblePurchaseItemsChange?.(this.visiblePurchaseItems(e??this.resolvedItems()))}updated(e){(e.has(`cosmetics`)||e.has(`userMeResponse`)||e.has(`affiliateCode`)||e.has(`mode`)||e.has(`search`)||e.has(`effectType`)||e.has(`tabbed`))&&this.emitVisiblePurchaseItems(this.renderedItems)}renderTile(e,t){if(this.mode===`purchase`)return E`<cosmetic-card
        data-store-product
        data-cosmetic-key=${t.key}
        class="block h-full min-w-0"
        showNewBadge
        showLeavingFoot
        .season=${this.cosmetics?.season??null}
        .swapBand=${this.swapBandFor?.(t)??null}
        .resolved=${t}
        state=${t.key===this.focusedKey?`focused`:`idle`}
        .onActivate=${()=>this.onPurchaseFocus?.(t)}
        .actionContent=${this.renderPurchaseAction?.(t)??C}
      ></cosmetic-card>`;let n=t.cosmetic?.name??null,r=this.userSettings.getSelectedEffectName(e);return E`<cosmetic-card
      .resolved=${t}
      state=${n===null&&r===null||n!==null&&r===n?`equipped`:`idle`}
      .onActivate=${()=>this.select(e,n,t)}
    ></cosmetic-card>`}nukeTypeOf(e){let t=e.cosmetic;return t&&r(t)?t.attributes.nukeType:null}renderNukeTypeTabBar(){return E`
      <div class="flex items-center justify-center gap-2 px-4 pt-3">
        ${a.map(e=>E`<of-ckey
            class="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-colors ${this.activeNukeType===e?`bg-blue-600 text-white`:`bg-white/5 text-white/50 hover:text-white/80 hover:bg-white/10`}"
            @click=${()=>this.selectNukeType(e)}
          >
            ${_(`effects.nukeType.${e}`)}
          </of-ckey>`)}
      </div>
    `}renderTabBar(){return E`
      <div
        class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-b border-white/10 px-4"
      >
        ${i.map(e=>E`<of-ckey
            class="-mb-px max-w-full shrink-0 whitespace-normal border-b-2 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${this.activeType===e?`border-malibu-blue text-aquarius`:`border-transparent text-white/40 hover:text-white/70`}"
            @click=${()=>this.selectEffectType(e)}
          >
            ${_(`effects.type.${e}`)}
          </of-ckey>`)}
      </div>
    `}renderUnequip(){if(this.mode!==`select`||!this.tabbed&&this.effectType===null)return C;let e=this.activeSlot();return E`<div class="flex justify-end px-4 pt-3">
      <of-ckey
        type="button"
        data-effects-unequip
        ?disabled=${this.userSettings.getSelectedEffectName(e)===null}
        class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        @click=${()=>this.select(e,null)}
      >
        ${_(`inventory.unequip`)}
      </of-ckey>
    </div>`}render(){let e=this.resolvedItems();this.renderedItems=e;let t=this.tabbed?this.activeType:this.effectType,n=t?[t]:i,r=t===`nukeExplosion`,a=n.map(t=>{let n=this.itemsForType(e,t);return t===`nukeExplosion`&&(n=n.filter(e=>this.nukeTypeOf(e)===this.activeNukeType)),{type:t,items:n}}).filter(e=>e.items.length>0),o;o=a.length===0?t&&this.mode===`select`?E`<p
              data-effects-empty=${t}
              class="px-4 pt-4 pb-8 text-center text-sm font-medium text-white/60"
            >
              ${_(`inventory.no_owned_effects_of_type`,{type:_(`effects.type.${t}`)})}
            </p>`:t?E`<div class="p-4"></div>`:E`<div
                class="text-white/40 text-sm font-bold uppercase tracking-wider text-center py-8"
              >
                ${_(`store.no_effects`)}
              </div>`:E`
        <div class="flex flex-col gap-4 p-4">
          ${a.map(e=>{let n=this.pages.page(`effects-${e.type}`,`${this.mode}:${this.activeNukeType}:${this.search}`,e.items);return E`
              <div class="flex flex-col">
                ${t?C:E`<h3
                        class="text-white/70 text-sm font-black uppercase tracking-wider px-2 pb-2 mb-2 border-b border-white/10"
                      >
                        ${_(`effects.type.${e.type}`)}
                      </h3>`}
                ${!t&&e.type===`nukeExplosion`?this.renderNukeTypeTabBar():C}
                <div
                  data-effects-items
                  class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                >
                  ${n.items.map(t=>this.renderTile(this.slotForTile(e.type,t),t))}
                  ${n.more}
                </div>
              </div>
            `})}
        </div>
      `;let s=r?this.renderNukeTypeTabBar():C,c=this.renderUnequip();return this.tabbed?E`${this.renderTabBar()}${s}${c}${o}`:E`${s}${c}${o}`}};T([b({attribute:!1})],U.prototype,`cosmetics`,void 0),T([b({attribute:!1})],U.prototype,`userMeResponse`,void 0),T([b({type:String})],U.prototype,`mode`,void 0),T([b({attribute:!1})],U.prototype,`affiliateCode`,void 0),T([b({type:String})],U.prototype,`search`,void 0),T([b({type:String})],U.prototype,`effectType`,void 0),T([b({type:Boolean})],U.prototype,`tabbed`,void 0),T([b({attribute:!1})],U.prototype,`onActiveSlotChange`,void 0),T([b({attribute:!1})],U.prototype,`swapBandFor`,void 0),T([b({attribute:!1})],U.prototype,`onPurchaseFocus`,void 0),T([b({attribute:!1})],U.prototype,`onVisiblePurchaseItemsChange`,void 0),T([b({attribute:!1})],U.prototype,`renderPurchaseAction`,void 0),T([b({type:String})],U.prototype,`focusedKey`,void 0),T([w()],U.prototype,`activeType`,void 0),T([w()],U.prototype,`activeNukeType`,void 0),U=T([v(`effects-grid`)],U);var W=class extends x{constructor(...e){super(...e),this.linked=null,this._onUserMe=e=>{this.linked=qe(e.detail)}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this._onUserMe);let e=Le();e!==null&&(this.linked=qe(e.response))}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`userMeResponse`,this._onUserMe)}render(){return this.linked===!1?E`<div class="no-game-portal flex items-center">
      <of-ckey
        class="px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-200 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 cursor-pointer hover:bg-red-500/30"
        data-i18n="common.not_logged_in"
        @click=${()=>{window.showPage?.(`page-account`)}}
      >
        ${_(`common.not_logged_in`)}
      </of-ckey>
    </div>`:E``}};T([w()],W.prototype,`linked`,void 0),W=T([v(`not-logged-in-warning`)],W);var G=class extends x{constructor(...e){super(...e),this.pack=null,this.actionContent=C,this.portal=null,this.onKeyDown=e=>{e.key===`Escape`&&this.close()},this.relayPreview=e=>{e.stopPropagation(),this.openPreview(e.detail)}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.portal=document.createElement(`div`),document.body.appendChild(this.portal),window.addEventListener(`keydown`,this.onKeyDown)}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown),this.portal&&=(y(E``,this.portal),this.portal.remove(),null),super.disconnectedCallback()}close(){this.dispatchEvent(new CustomEvent(`close`))}openPreview(e){Ve(e)&&this.dispatchEvent(new CustomEvent(`open-cosmetic-preview`,{bubbles:!0,composed:!0,detail:e}))}render(){return this.portal&&y(this.pack?this.renderOverlay(this.pack):E``,this.portal),E``}renderOverlay(e){let t=e.cosmetic,n=e.packItems??[];return E`<div
      class="fixed inset-0 z-[10020] flex items-center justify-center bg-black/80"
      @click=${e=>{e.target===e.currentTarget&&this.close()}}
      @open-cosmetic-preview=${this.relayPreview}
    >
      <div
        data-pack-contents
        role="dialog"
        aria-label=${t.displayName}
        class="relative mx-4 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-surface p-6 shadow-2xl"
      >
        <of-ckey
          type="button"
          aria-label=${_(`common.close`)}
          @click=${()=>this.close()}
          class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-xl leading-none text-white/50 transition-all hover:bg-white/10 hover:text-white"
        >
          ×
        </of-ckey>
        <h2 class="mb-1 pr-8 text-lg font-bold text-white">
          ${t.displayName}
        </h2>
        ${t.description?E`<p class="mb-4 text-sm text-white/60">
                ${t.description}
              </p>`:E`<div class="mb-4"></div>`}
        ${n.length===0?E`<p class="py-6 text-center text-sm text-white/50">
                ${_(`store.pack_no_items`)}
              </p>`:E`<div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                ${n.map(e=>E`<div
                      data-pack-contents-item=${e.key}
                      class="flex min-w-0 flex-col items-center gap-1"
                    >
                      <cosmetic-card
                        class="block w-full"
                        .resolved=${e}
                        .onActivate=${e=>this.openPreview(e)}
                      ></cosmetic-card>
                      <span
                        data-pack-contents-type
                        class="text-[10px] font-bold uppercase tracking-wider text-white/50"
                        >${me(e)}</span
                      >
                    </div>`)}
              </div>`}
        ${this.actionContent===C?C:E`<div data-pack-contents-action class="mx-auto mt-4 max-w-xs">
                ${this.actionContent}
              </div>`}
      </div>
    </div>`}};T([b({attribute:!1})],G.prototype,`pack`,void 0),T([b({attribute:!1})],G.prototype,`actionContent`,void 0),G=T([v(`pack-contents-dialog`)],G);function pt(e,t,n){return t&&n?[]:e}function mt(e){return pt(e,ne(),new D().hideSaleBanners())}function ht(e,t=null,n=j()){return(e?.promotions??[]).filter(e=>new Date(e.endsAt).getTime()>n&&(t===null||t.has(e.id)))}function gt(e){return[...Object.values(e.patterns??{}),...Object.values(e.flags??{}),...Object.values(e.crowns??{}),...Object.values(e.skins??{}),...Object.values(e.packs??{}),...Object.values(e.effects??{}).flatMap(e=>Object.values(e??{}))]}function _t(e){return[...gt(e),...Object.values(e.currencyPacks??{}),...Object.values(e.subscriptions??{}),...Object.values(e.playerCards??{}),...Object.values(e.cardTrackers??{}),...Object.values(e.cardBackgrounds??{}),...Object.values(e.cardTitles??{}),...Object.values(e.taunts??{}),...Object.values(e.unlistedSubscriptions??{})]}var vt=new Set([`pattern`,`skin`,`flag`,`crown`,`effect`,`cosmeticPack`]),yt=e=>e?.promotion?.id;function bt(e,t,n,r=j()){if(t===null)return e;let i=new Set(_t(t).map(yt)),a=new Set(n.filter(e=>vt.has(e.type)&&I(e.cosmetic,r)!==null).map(e=>yt(e.cosmetic)));return e.filter(e=>!i.has(e.id)||a.has(e.id))}function xt(e,t){if(e===null)return!1;let n=gt(e).filter(e=>e.priceHard!==void 0||e.priceSoft!==void 0);return n.length>0&&n.every(e=>e.promotion?.id===t)}function St(e,t){if(e===null)return null;let n=e=>Object.values(e??{}).find(e=>e.promotion?.id===t),r=n(e.patterns)??n(e.skins);if(r)return A(`territory_patterns.pattern`,r.name);let i=n(e.flags);if(i)return A(`flags`,i.name);let a=n(e.crowns);if(a)return A(`crowns`,a.name);for(let t of Object.values(e.effects??{})){let e=n(t);if(e)return A(`effects`,e.name)}let o=n(e.packs);return o?(o.displayName??o.name).replace(/(^|[\s-])\p{L}/gu,e=>e.toLocaleUpperCase()):null}var Ct=E`<svg
  data-sale-open
  class="h-4 w-4 shrink-0 text-white/80"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="3"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="m9 18 6-6-6-6" />
</svg>`,wt=`overflow-hidden rounded-lg border border-aquarius/40 bg-gradient-to-r from-deep-navy via-malibu-blue/70 to-malibu-blue shadow-[0_4px_20px_rgba(63,169,245,0.3)]`,Tt=`flex w-full items-center gap-3 rounded-lg border border-aquarius/60 bg-gradient-to-r from-deep-navy via-malibu-blue/70 to-malibu-blue px-3 py-2 text-left shadow-[0_4px_20px_rgba(63,169,245,0.3)]`,Et=`flex w-full items-center gap-2 border-t border-white/15 bg-deep-navy/50 px-3 py-1.5 text-left text-xs font-bold text-white`,K=class extends x{constructor(...e){super(...e),this.sales=[],this.cosmetics=null,this.linked=!1}createRenderRoot(){return this}updated(){if(!this.linked)return;let e=this.querySelector(`[data-store-flash-banner]`);e!==null&&oe.observe(e,`home_banner`)}openSale(){this.dispatchEvent(new CustomEvent(`open-sale`,{bubbles:!0}))}render(){let e=this.sales;if(e.length===0)return C;let t=e.find(e=>e.kind===`flash`),n=e.filter(e=>e.kind!==`flash`),r=n.length===0&&t?this.renderFlashLine(t):n.map((e,n)=>this.renderStrip(e,n===0?t:void 0));return this.linked?E`<of-ckey
        data-store-sale-banner
        class="flex w-full flex-col gap-1.5 text-left transition-[filter] hover:brightness-110"
        @click=${()=>this.openSale()}
      >
        ${r}
      </of-ckey>`:E`<div data-store-sale-banner class="flex flex-col gap-1.5">
      ${r}
    </div>`}renderStrip(e,t){let n=new Date(e.endsAt).getTime()-j()<864e5;return E`<div class=${wt}>
      <div class="flex items-center gap-3 px-3 py-2">
        ${this.renderBadge(e)}
        <div class="flex min-w-0 flex-1 flex-col leading-tight">
          <span
            class="flex min-w-0 items-center gap-1.5 text-base font-black uppercase tracking-wide text-white"
          >
            <svg
              class="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"
              />
              <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" />
            </svg>
            <span class="truncate">${e.name}</span>
          </span>
          <span class="truncate text-xs font-semibold text-dawn-blue"
            >${_(xt(this.cosmetics,e.id)?`store.sale_store_wide`:`store.sale_selected_items`,{percent:e.percentOff})}</span
          >
        </div>
        <span
          class="flex shrink-0 items-center gap-1.5 rounded-md bg-deep-navy/60 px-2 py-1 text-xs font-bold tabular-nums ${n?`text-cyber-yellow`:`text-white`}"
          title=${new Date(e.endsAt).toLocaleString(void 0,{dateStyle:`medium`,timeStyle:`short`})}
        >
          <sale-countdown .endsAt=${e.endsAt}></sale-countdown>
        </span>
        ${this.linked?Ct:C}
      </div>
      ${t?this.renderFlashRow(t):C}
    </div>`}renderBadge(e){return E`<span
      class="shrink-0 rounded-md bg-aquarius px-2 py-0.5 text-base font-black tabular-nums text-deep-navy shadow-md shadow-black/40"
      >${_(`store.sale_percent_off`,{percent:e.percentOff})}</span
    >`}flashText(e,t,n){let r=St(this.cosmetics,e.id);return r===null?_(n,{percent:e.percentOff}):_(t,{name:r,percent:e.percentOff})}renderFlashRow(e){let t=E`<span
        class="shrink-0 uppercase tracking-wider text-aquarius"
        >${_(`store.flash_sale`)}</span
      >
      <span class="min-w-0 truncate font-semibold text-dawn-blue"
        >${this.flashText(e,`store.flash_sale_item_row`,`store.flash_sale_row`)}</span
      >
      <span class="ml-auto flex shrink-0 items-center gap-1.5 tabular-nums">
        <span class="hidden font-semibold text-dawn-blue sm:inline"
          >${_(`store.flash_ends_in`)}</span
        >
        <sale-countdown format="clock" .endsAt=${e.endsAt}></sale-countdown>
        <svg
          class="h-3 w-3 text-dawn-blue"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </span>`;return this.linked?E`<div data-store-flash-banner class=${Et}>
          ${t}
        </div>`:E`<of-ckey
          data-store-flash-banner
          class="${Et} transition-colors hover:bg-deep-navy/70"
          @click=${()=>this.openSale()}
        >
          ${t}
        </of-ckey>`}renderFlashLine(e){let t=E`${this.renderBadge(e)}
      <span class="flex min-w-0 flex-1 flex-col leading-tight">
        <span
          class="flex min-w-0 items-center gap-1.5 text-base font-black uppercase tracking-wide text-white"
        >
          <span class="truncate">${_(`store.flash_sale`)}</span>
        </span>
        <span class="truncate text-xs font-semibold text-dawn-blue"
          >${this.flashText(e,`store.flash_sale_item_banner`,`store.flash_sale_banner`)}</span
        >
      </span>
      <span
        class="flex shrink-0 items-center gap-1.5 rounded-md bg-deep-navy/60 px-2 py-1 text-xs font-bold tabular-nums text-white"
      >
        <span class="hidden sm:inline"
          >${_(`store.flash_ends_in`)}</span
        >
        <sale-countdown format="clock" .endsAt=${e.endsAt}></sale-countdown>
      </span>
      ${Ct}`;return this.linked?E`<div data-store-flash-banner class=${Tt}>
          ${t}
        </div>`:E`<of-ckey
          data-store-flash-banner
          class="${Tt} transition-[filter] hover:brightness-110"
          @click=${()=>this.openSale()}
        >
          ${t}
        </of-ckey>`}};T([b({attribute:!1})],K.prototype,`sales`,void 0),T([b({attribute:!1})],K.prototype,`cosmetics`,void 0),T([b({type:Boolean})],K.prototype,`linked`,void 0),K=T([v(`sale-banner`)],K);var q=class extends x{constructor(...e){super(...e),this.tribeName=``,this.stats=null,this.loadSeq=0}createRenderRoot(){return this}updated(e){e.has(`tribeName`)&&this.tribeName!==``&&this.load(this.tribeName)}async load(e){let t=++this.loadSeq;this.stats=null;let n=await d(e);t===this.loadSeq&&(this.stats=n)}renderFigures(e){return E`<div class="grid grid-cols-2 gap-2">
      <div
        class="bg-surface rounded-lg border border-white/10 px-3 py-2 flex flex-col"
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-white/40"
        >
          ${_(`store.tribe_stats_games`)}
        </span>
        <span class="font-mono text-lg text-white">
          ${e.gamesAppeared.toLocaleString()}
        </span>
      </div>
      <div
        class="bg-surface rounded-lg border border-white/10 px-3 py-2 flex flex-col"
        title=${_(`leaderboard_modal.tribes_reach_value_tooltip`,{count:e.playerReach.toLocaleString()})}
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-white/40"
        >
          ${_(`leaderboard_modal.tribes_reach`)}
        </span>
        <span class="font-mono text-lg text-white">
          ${e.playerReach.toLocaleString()}
        </span>
      </div>
    </div>`}renderStats(e){let t=Je(e.window.start),n=Je(e.window.end),r=t!==null&&n!==null?_(`store.tribe_stats_window`,{days:e.window.days,start:t,end:n}):_(`store.tribe_stats_window_short`,{days:e.window.days});return E`<div class="flex flex-col gap-4">
      <div class="flex items-center gap-2 text-sm">
        <span class="text-white/40 font-medium">
          ${_(`store.tribe_stats_owner`)}
        </span>
        <player-name
          class="min-w-0"
          .username=${e.ownerUsername}
          .publicId=${e.ownerPublicId}
        ></player-name>
      </div>
      <section class="flex flex-col gap-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-white/60">
          ${r}
        </h3>
        ${this.renderFigures(e.window)}
      </section>
      <section class="flex flex-col gap-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-white/60">
          ${_(`store.tribe_stats_lifetime`)}
        </h3>
        ${this.renderFigures(e.lifetime)}
      </section>
    </div>`}renderBody(){return this.stats===null?Re():this.stats===!1?E`<p class="text-sm font-medium text-red-400">
        ${_(`store.tribe_stats_failed`)}
      </p>`:this.renderStats(this.stats)}renderBoostedBadge(){if(this.stats===null||this.stats===!1)return C;let e=this.stats.activeBoosts;return e===0?C:E`<span
      class="shrink-0 text-xs font-bold text-amber-300 bg-amber-400/10 border border-amber-400/20 rounded px-2 py-0.5"
    >
      ${_(`store.tribe_stats_boosted`,{multiplier:e+1})}
    </span>`}render(){return E`<div class="flex flex-col gap-4">
      ${Pe({titleContent:E`<span
          class="text-white text-xl font-bold tracking-wide break-words hyphens-auto min-w-0 inline-flex items-center gap-2"
        >
          ${this.stats!==null&&this.stats!==!1?this.stats.name:this.tribeName} ${this.renderBoostedBadge()}
        </span>`,onBack:()=>this.dispatchEvent(new CustomEvent(`back`)),ariaLabel:_(`common.back`),padded:!1,showDivider:!1})}
      ${this.renderBody()}
    </div>`}};T([b({attribute:!1})],q.prototype,`tribeName`,void 0),T([w()],q.prototype,`stats`,void 0),q=T([v(`tribe-stats-view`)],q);var J,Dt=100,Ot={pending:`active`,live:`active`,rejected:`rejected`,revoked:`rejected`},kt={active:{labelKey:`store.tribe_status_active`,classes:`bg-green-500/20 text-green-300 border-green-500/30`},rejected:{labelKey:`store.tribe_status_rejected`,classes:`bg-red-500/20 text-red-300 border-red-500/30`}},Y=J=class extends x{constructor(...e){super(...e),this.userMeResponse=!1,this.data=null,this.purchasing=!1,this.notice=null,this.tribeNamesConfig=null,this.boostingId=null,this.boostNotice=null,this.insufficientInfo=null,this.statsName=null,this.loadStarted=!1,this.submit=async e=>{if(e.preventDefault(),this.purchasing)return;let t=this.input?.value.trim()??``;if(t.length===0){this.notice={kind:`error`,text:_(`store.tribe_name_required`)};return}if(this.hardBalance<0){this.notice={kind:`error`,text:this.debtText(-this.hardBalance)};return}this.purchasing=!0,this.notice=null;let n=await h(t);if(this.purchasing=!1,n.ok){this.input&&(this.input.value=``),this.notice={kind:`success`,text:_(`store.tribe_purchase_live`,{name:n.data.displayName})},await this.refreshAfterPurchase();return}if(n.code===`debt`){this.notice={kind:`error`,text:_(`store.pack_debt`,{debt:n.debt})},await this.refreshAfterPurchase();return}if(n.code===`insufficient_balance`){let e=await this.refreshAfterPurchase(),n=this.price;if(n===null||e===!1){this.notice={kind:`error`,text:_(`store.purchase_failed`)};return}let r=J.hardBalanceOf(e),i=J.balanceOutcome(r,n);if(i!==`shortfall`){this.notice={kind:`error`,text:i===`debt`?this.debtText(-r):_(`store.purchase_failed`)};return}this.showInsufficient(t,n,r);return}if(n.code===`duplicate`){this.notice={kind:`error`,text:_(`store.tribe_duplicate`)};return}if(n.code===`rate_limited`){let e=n.retryAfterSeconds;this.notice={kind:`error`,text:e&&e>0?_(`store.tribe_rate_limited`,{seconds:e}):_(`store.purchase_failed`)};return}this.notice={kind:`error`,text:J.refusalText(n)}},this.boost=async e=>{let t=this.tribeNamesConfig;if(t===null||this.boostingId!==null)return;let n=t.boostPriceHard;if(this.hardBalance<0){this.boostNotice={kind:`error`,text:this.debtText(-this.hardBalance)};return}if(this.hardBalance<n){this.showInsufficient(e.displayName,n,this.hardBalance);return}if(!await re(_(`store.tribe_boost_confirm`,{name:e.displayName,price:n,days:t.boostDurationDays}),{heading:_(`store.tribe_boost_heading`),variant:`warning`}))return;this.boostingId=e.id,this.boostNotice=null;let r=await s(e.id,crypto.randomUUID());if(this.boostingId=null,r.ok){this.boostNotice={kind:`success`,text:_(`store.tribe_boost_success`,{name:e.displayName})},await this.refreshAfterPurchase();return}if(r.code===`debt`){this.boostNotice={kind:`error`,text:_(`store.pack_debt`,{debt:r.debt})},await this.refreshAfterPurchase();return}if(r.code===`insufficient_balance`){let t=await this.refreshAfterPurchase();if(t===!1){this.boostNotice={kind:`error`,text:_(`store.tribe_boost_failed`)};return}let r=J.hardBalanceOf(t),i=J.balanceOutcome(r,n);if(i!==`shortfall`){this.boostNotice={kind:`error`,text:i===`debt`?this.debtText(-r):_(`store.tribe_boost_failed`)};return}this.showInsufficient(e.displayName,n,r);return}if(r.code===`not_found`){this.boostNotice={kind:`error`,text:_(`store.tribe_boost_gone`)},await this.load();return}this.boostNotice={kind:`error`,text:_(`store.tribe_boost_failed`)}}}createRenderRoot(){return this}updated(){!this.loadStarted&&this.userMeResponse!==!1&&(this.loadStarted=!0,this.load())}async load(){let[e,t]=await Promise.all([m(),he()]);this.data=e,this.tribeNamesConfig=t?.tribeNames??null}get price(){return this.tribeNamesConfig?.priceHard??null}get hardBalance(){return this.userMeResponse===!1?0:this.userMeResponse.player.currency?.hard??0}async refreshAfterPurchase(){await this.load(),p();let e=await f();return e===!1?!1:(document.dispatchEvent(new CustomEvent(`userMeResponse`,{detail:e,bubbles:!0,cancelable:!0})),e)}static hardBalanceOf(e){return e===!1?0:e.player.currency?.hard??0}static balanceOutcome(e,t){return e<0?`debt`:t-e<=0?`unexplained`:`shortfall`}static refusalText(e){switch(e.code){case`length`:return _(`store.tribe_name_length`,{min:e.min,max:e.max});case`invalid_charset`:return _(`store.tribe_name_charset`);case`invalid_no_letter`:return _(`store.tribe_name_no_letter`);case`not_allowed`:return _(`store.tribe_name_not_allowed`);default:return _(`store.purchase_failed`)}}debtText(e){return _(`store.pack_debt`,{debt:String(e)})}showInsufficient(e,t,n){this.insufficientInfo={currency:_(`cosmetics.hard`),shortfall:Math.max(1,t-n),item:e,canTopUp:!0}}renderLoginPrompt(){return E`<div
      class="flex flex-col items-center justify-center gap-4 py-16 text-center"
    >
      <p class="text-white/60 font-medium">
        ${_(`store.tribes_login_required`)}
      </p>
      <of-ckey
        class="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-wider text-sm transition-colors cursor-pointer"
        @click=${()=>window.showPage?.(`page-account`)}
      >
        ${_(`main.sign_in`)}
      </of-ckey>
    </div>`}renderPurchaseCard(){let e=this.price;return E`<section
      class="bg-surface rounded-xl border border-white/10 p-6 flex flex-col gap-3"
    >
      <h3 class="text-lg font-bold text-white">
        ${_(`store.tribes_purchase_heading`)}
      </h3>
      <p class="text-white/60 text-sm leading-relaxed">
        ${_(`store.tribes_purchase_description`)}
      </p>
      <form class="flex flex-col sm:flex-row gap-2" @submit=${this.submit}>
        <label for="tribe-name-input" class="sr-only"
          >${_(`store.tribe_name_placeholder`)}</label
        >
        <input
          id="tribe-name-input"
          type="text"
          maxlength=${Dt}
          placeholder=${_(`store.tribe_name_placeholder`)}
          class="flex-1 min-w-0 bg-black/30 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/40"
          ?disabled=${this.purchasing}
        />
        <of-ckey
          type="submit"
          class="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded px-4 py-2 whitespace-nowrap transition-colors cursor-pointer"
          ?disabled=${this.purchasing||e===null}
        >
          ${_(`store.purchase_tribe_button`)}
          ${e===null?``:E`<span class="flex items-center gap-1">
                  <plutonium-icon .size=${18}></plutonium-icon>${e}
                </span>`}
        </of-ckey>
      </form>
      ${this.notice?E`<p
              class="text-sm font-medium ${this.notice.kind===`success`?`text-green-400`:`text-red-400`}"
            >
              ${this.notice.text}
            </p>`:``}
    </section>`}renderBoostStatus(e){let t=e.activeBoosts??0;if(t===0)return C;let n=t===1?_(`store.tribe_boost_count`):_(`store.tribe_boost_count_plural`,{count:t}),r=e.boostExpiresAt?new Date(e.boostExpiresAt):null,i=r!==null&&!Number.isNaN(r.getTime())?r.toLocaleDateString(void 0,{month:`short`,day:`numeric`}):null;return E`<span class="text-xs text-amber-300 mt-0.5">
      ${n}${i?E` ·
            ${_(`store.tribe_boost_next_expiry`,{date:i})}`:``}
    </span>`}renderBoostButton(e){let t=this.tribeNamesConfig;return t===null||Ot[e.status]!==`active`?C:E`<of-ckey
      class="shrink-0 flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider rounded px-2.5 py-1.5 transition-colors cursor-pointer"
      ?disabled=${this.boostingId!==null}
      @click=${()=>this.boost(e)}
    >
      ${_(`store.tribe_boost_button`)}
      <span class="flex items-center gap-0.5 normal-case">
        <plutonium-icon .size=${14}></plutonium-icon>${t.boostPriceHard}
      </span>
    </of-ckey>`}renderStatsButton(e){return Ot[e.status]===`active`?E`<of-ckey
      class="shrink-0 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-bold uppercase tracking-wider rounded px-2.5 py-1.5 transition-colors cursor-pointer"
      @click=${()=>this.statsName=e.displayName}
    >
      ${_(`store.tribe_stats_button`)}
    </of-ckey>`:C}renderTribeRow(e){let t=kt[Ot[e.status]];return E`<div
      class="flex items-center justify-between gap-3 bg-surface rounded-lg border border-white/10 px-4 py-3"
    >
      <div class="flex flex-col min-w-0">
        <span class="font-bold text-white truncate">${e.displayName}</span>
        ${this.renderBoostStatus(e)}
        ${e.reviewReason?E`<span class="text-xs text-white/50 mt-0.5"
                >${e.reviewReason}</span
              >`:``}
      </div>
      <div class="shrink-0 flex items-center gap-2">
        ${this.renderStatsButton(e)} ${this.renderBoostButton(e)}
        <span
          class="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded border ${t.classes}"
        >
          ${_(t.labelKey)}
        </span>
      </div>
    </div>`}renderList(){if(this.data===null)return Re();if(this.data===!1)return E`<p
        class="text-white/40 text-sm font-bold uppercase tracking-wider text-center py-8"
      >
        ${_(`store.tribes_load_failed`)}
      </p>`;let e=[...this.data.names].sort((e,t)=>(t.activeBoosts??0)-(e.activeBoosts??0));return e.length===0?E`<p
        class="text-white/40 text-sm font-bold uppercase tracking-wider text-center py-8"
      >
        ${_(`store.no_tribes`)}
      </p>`:E`<div class="flex flex-col gap-2">
      ${e.map(e=>this.renderTribeRow(e))}
    </div>`}render(){return this.userMeResponse===!1?this.renderLoginPrompt():this.statsName===null?E`<div
      class="p-6 lg:p-8 flex flex-col gap-6 max-w-2xl mx-auto w-full"
    >
      ${this.renderPurchaseCard()}
      <section class="flex flex-col gap-3">
        <h3
          class="text-sm font-bold uppercase tracking-wider text-white/60 px-1"
        >
          ${_(`store.your_tribes_heading`)}
        </h3>
        ${this.boostNotice?E`<p
                class="text-sm font-medium px-1 ${this.boostNotice.kind===`success`?`text-green-400`:`text-red-400`}"
              >
                ${this.boostNotice.text}
              </p>`:``}
        ${this.renderList()}
      </section>
      <insufficient-currency-dialog
        .info=${this.insufficientInfo}
        @close=${()=>this.insufficientInfo=null}
      ></insufficient-currency-dialog>
    </div>`:E`<div
        class="p-6 lg:p-8 flex flex-col gap-6 max-w-2xl mx-auto w-full"
      >
        <tribe-stats-view
          .tribeName=${this.statsName}
          @back=${()=>this.statsName=null}
        ></tribe-stats-view>
      </div>`}};T([b({attribute:!1})],Y.prototype,`userMeResponse`,void 0),T([w()],Y.prototype,`data`,void 0),T([w()],Y.prototype,`purchasing`,void 0),T([w()],Y.prototype,`notice`,void 0),T([w()],Y.prototype,`tribeNamesConfig`,void 0),T([w()],Y.prototype,`boostingId`,void 0),T([w()],Y.prototype,`boostNotice`,void 0),T([w()],Y.prototype,`insufficientInfo`,void 0),T([w()],Y.prototype,`statsName`,void 0),T([S(`#tribe-name-input`)],Y.prototype,`input`,void 0),Y=J=T([v(`tribes-panel`)],Y);function At(e){return Object.values(e?.currencyPacks??{}).flatMap(e=>e.currency===`hard`&&e.googleProductId!==void 0?[e.googleProductId]:[])}function jt(e,t){if(e.type!==`pack`)return null;let n=e.cosmetic;return n.currency!==`hard`||n.googleProductId===void 0?null:t?.get(n.googleProductId)??null}function Mt(e,t){if(!M())return!0;if(e.type===`subscription`)return!1;if(e.type!==`pack`)return!0;let n=e.cosmetic;return jt(e,t)!==null||O(n,`hard`)!==null||O(n,`soft`)!==null}function Nt(e,t,n,r){return k(e,t,n).filter(e=>e.relationship===`purchasable`&&Mt(e,r))}var Pt=new Set([`rotating`,`retired`]),Ft=new Set([`new`,`back`,`classic`]),It=new WeakMap;function Lt(e){let t=e?.catalog;if(!t)return null;let n=It.get(t);return n===void 0&&(n={...t,leaving:t.leaving.filter(e=>Pt.has(e.why)),arrived:t.arrived.filter(e=>Ft.has(e.why))},It.set(t,n)),n}function Rt(e){return`swap:${e.weekKey}`}function zt(e,t){if(e===null)return!1;let n=Date.parse(e.nextSwapAt);return Number.isFinite(n)&&n<=t}function Bt(e,t){let n=new Set(t.map(e=>u(e.key))),r=e.findIndex(e=>n.has(e.key));return r===-1?null:{entry:e[r],index:r}}function Vt(e,t){return e===null?null:Bt(e.arrived,t)}function Ht(e,t){return e===null?null:Bt(e.leaving,t)}function Ut(e,t){return Ht(e,t)!==null}function Wt(e){return e?.classic===!0}function X(e,t){let n=Vt(e,t)?.entry.why;return n===`classic`?`classic`:n===`back`?`back`:null}function Gt(e,t){return X(e,t)===`classic`||t.some(e=>Wt(e.cosmetic))}function Kt(e,t,n){return Ut(e,t)?!1:qt(t,n)||X(e,t)!==null}function qt(e,t){return e.some(e=>Ce(e.cosmetic,t))}function Jt(e,t,n){return qt(t,n)&&!Gt(e,t)}function Yt(e,t,n){let r=et(e).filter(e=>Kt(t,e,n));if(t===null)return Xe(r);let i=Xe(r.filter(e=>qt(e,n)&&!Gt(t,e))),a=r.filter(e=>!i.includes(e)).map(e=>({group:e,index:Vt(t,e)?.index??2**53-1})).sort((e,t)=>e.index-t.index).map(({group:e})=>e);return[...i,...a]}function Z(e,t){return t===null||t.leaving.length===0?[]:et(e).map(e=>({group:e,index:Ht(t,e)?.index??-1})).filter(({index:e})=>e!==-1).sort((e,t)=>e.index-t.index).map(({group:e})=>e)}function Xt(e,t){return t.length>0&&t.every(t=>Ht(e,t)?.entry.why===`rotating`)}function Zt(e){let t=Lt(e);return t===null?null:`${t.weekKey}|${e?.nextChangeAt??``}`}var Qt=new Intl.NumberFormat(`en-US`,{style:`currency`,currency:`USD`});function $t(e){return Qt.format(e/100)}var en=`store_featured_layout`,tn=4,nn=3,rn=4;function Q(e){return new Set(e.flatMap(e=>e.map(e=>e.key)))}function an(){let e=new Date;return new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate()+1)).toISOString()}function on(e,t){let n=2166136261;for(let r of`${e}:${t}`)n=Math.imul(n^r.charCodeAt(0),16777619);return n>>>0}function sn(e){return t.options.includes(e)}function cn(t){return t!==void 0&&e.options.includes(t)}var ln=`[data-store-flash], [data-featured-deal-hero]`,un=`block w-full max-w-xs empty:hidden`,dn=`(min-width: 40rem)`,fn=`(min-width: 80rem)`;function pn(){return typeof window.matchMedia!=`function`||window.matchMedia(fn).matches?4:window.matchMedia(dn).matches?3:2}function mn(e){return new Date(e).toLocaleTimeString(void 0,{hour:`2-digit`,minute:`2-digit`})}function hn(e){return new Date(e).toLocaleString(void 0,{weekday:`short`,day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`})}function gn(e){return new Date(e).toLocaleString(void 0,{weekday:`short`,hour:`2-digit`,minute:`2-digit`})}var _n=[`new`,`sale`,`leaving`,`patterns`,`flags`,`crowns`,`card`];function vn(e){if(e.startsWith(`crown:`))return`crowns`;if(e.startsWith(`flag:`))return`flags`;let t=e.split(`:`)[0];return we(t)?`card`:`patterns`}var yn=15e3,bn=8;function xn(e){let t=j();return(e?.promotions??[]).some(e=>new Date(e.endsAt).getTime()<=t)}var $=class extends Fe{constructor(...e){super(...e),this.routerName=`store`,this.cosmetics=null,this.playPrices=null,this.affiliateCode=null,this.userMeResponse=!1,this.authSettled=!1,this.cosmeticsSubTab=`patterns`,this.requestedItem=null,this.inspected=null,this.previewingCosmetic=null,this.visibleGroups=[],this.openedPack=null,this.pages=new Ye(this),this.featuredVisible=!1,this.featuredRowLength=4,this.rowQueries=[],this.firstOnOpen=!1,this.dealRollover=null,this.shownFlashPromotionId=null,this.featuredNewGroups=[],this.featuredLayoutArm=null,this.featuredLayoutExposed=!1,this.featuredLayoutExposing=!1,this.dailyPicksTimer=null,this.seasonVisible=!1,this.lastChanceVisible=!1,this.seasonDecided=!1,this.wantedSeasonTab=null,this.wantedSeasonFrom=null,this.openSettling=0,this.seasonAtOpen=null,this.catalogEndTimer=null,this.catalogEndAt=0,this.catalogEndOffset=0,this.seasonPlaceholderHeight=null,this.swapPlaceholderHeight=null,this.leavingVisible=!1,this.leavingDecided=!1,this.swapSeenAhead=null,this.seasonSeenAhead=null,this.catalogRefetch=new ot({load:async()=>{_e();let e=Zt(this.cosmetics),t=await this.loadCatalog();return t!==null&&t===Me()&&(this.catalogUpToDate()||Zt(t)!==e)&&Se(t),t},done:()=>this.catalogUpToDate(),redraw:()=>this.redrawForCatalogChange(),signature:()=>Zt(this.cosmetics)}),this.onRowLengthChange=()=>{let e=pn();e!==this.featuredRowLength&&(this.featuredRowLength=e,this.isModalOpen&&this.activeTab===`featured`&&(this.selectVisible(this.groupsForTab(this.activeTab)),this.requestUpdate()))},this.onCosmeticsChanged=e=>{let t=()=>{this.selectVisible(this.groupsForTab(this.activeTab)),this.refreshOpenedPack(),this.requestUpdate()};if(e.detail===this.cosmetics){t();return}this.loadCatalog().then(t)},this.onUserMeEvent=e=>{let t=e;this.onUserMe(t.detail)},this.onOpenCosmeticPreview=e=>{let t=e,n=e.target;n?.closest?.(`pack-contents-dialog`)||this.trackClick(t.detail,n),this.previewingCosmetic=t.detail,this.requestUpdate()},this.rowObserver=null,this.saleEndTimer=null,this.saleEndAt=0,this.newEndTimer=null,this.newEndAt=0,this.newEndOffset=0,this.saleRetryTimer=null,this.saleRefetchGeneration=0,this.catalogRequest=0,this.settledCatalogRequest=0,this.catalogLoad=Promise.resolve(),this.alignFrame=null,this.purchasablesCache=null,this.tracker=null,this.openSource=null,this.openCounted=!1,this.customAmountPlacement=()=>this.placementFor(this.querySelector(`custom-currency-card`)??this),this.trackCustomAmountClick=()=>{try{let e=this.customAmountPlacement();e&&this.tracker?.click(c,e)}catch{}},this.landing=!1}cardBadge(){let e=this.userMeResponse===!1?null:this.userMeResponse.player.progress;return e?{level:e.level,prestige:e.prestige,legend:e.legend}:null}modalConfig(){return this.affiliateCode?{showScrollToTop:!0}:{showScrollToTop:!0,tabs:[...this.featuredVisible?[{key:`featured`,label:_(`store.featured`)}]:[],...this.seasonVisible?[{key:`season`,label:_(`store.season_tab`)}]:[],...this.lastChanceVisible?[{key:`last_chance`,label:_(`store.last_chance`)}]:[],{key:`packs`,label:_(`store.packs`)},{key:`subscriptions`,label:_(`store.subscriptions`)},{key:`bundles`,label:_(`store.bundles`)},{key:`cosmetics`,label:_(`store.cosmetics`)},{key:`effects`,label:_(`store.effects`)},{key:`tribes`,label:_(`store.tribes`)}]}}open(e){this.isModalOpen||(this.cosmetics=Me()??this.cosmetics,this.featuredRowLength=pn(),this.decideSeasonTabs(),this.seasonDecided=this.cosmetics!==null&&!Ee(),this.wantedSeasonTab=null,this.leavingVisible=!1,this.leavingDecided=!1,this.featuredVisible=this.cosmetics===null||Ee()||xn(this.cosmetics)||this.featuredHasContent(),this.firstOnOpen=!0,this.featuredLayoutArm=Te(en),this.featuredLayoutExposed=!1),e?.tab===`season`&&!this.seasonVisible&&this.lastChanceVisible&&(e={...e,tab:`last_chance`}),super.open(e)}decideSeasonTabs(){let e=this.cosmetics?.season??null;this.seasonAtOpen=e,this.seasonVisible=this.cosmetics!==null&&Ne(e,j())&&this.seasonItems().length>0,this.lastChanceVisible=this.cosmetics!==null&&!this.seasonVisible&&this.lastChanceGroups(`all`).length>0}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this.onUserMeEvent),document.addEventListener(pe,this.onCosmeticsChanged);let e=Le();if(e!==null&&this.onUserMe(e.response),this.addEventListener(`open-cosmetic-preview`,this.onOpenCosmeticPreview),typeof ResizeObserver<`u`&&(this.rowObserver??=new ResizeObserver(()=>He(this)),this.rowObserver.observe(this)),typeof window.matchMedia==`function`){this.rowQueries=[dn,fn].map(e=>window.matchMedia(e));for(let e of this.rowQueries)e.addEventListener(`change`,this.onRowLengthChange)}}disconnectedCallback(){document.removeEventListener(`userMeResponse`,this.onUserMeEvent),document.removeEventListener(pe,this.onCosmeticsChanged),this.removeEventListener(`open-cosmetic-preview`,this.onOpenCosmeticPreview),this.rowObserver?.disconnect();for(let e of this.rowQueries)e.removeEventListener(`change`,this.onRowLengthChange);this.rowQueries=[],this.tracker?.dispose(),this.tracker=null,this.alignFrame!==null&&cancelAnimationFrame(this.alignFrame),this.alignFrame=null,this.clearNewEnd(),this.clearDailyPicksRollover(),this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null,this.saleRetryTimer!==null&&clearTimeout(this.saleRetryTimer),this.saleRetryTimer=null,this.saleRefetchGeneration++,this.clearCatalogEnd(),this.catalogRefetch.reset(),this.dealRollover=null,this.shownFlashPromotionId=null,this.requestUpdate(),super.disconnectedCallback()}updated(e){super.updated(e),this.observeProducts(),this.observeFlashExposure(),this.recordFeaturedLayoutExposure(),this.scheduleDailyPicksRollover(),He(this),!(typeof requestAnimationFrame>`u`)&&(this.alignFrame??=requestAnimationFrame(()=>{this.alignFrame=null,He(this)}))}showsTiledFeatured(){return this.featuredLayoutArm!==null&&this.featuredLayoutArm.variant!==`control`}recordFeaturedLayoutExposure(){let e=this.featuredLayoutArm;e===null||this.featuredLayoutExposed||this.featuredLayoutExposing||!this.isModalOpen||this.activeTab!==`featured`||this.querySelector(`[data-featured]`)!==null&&Te(en)?.variant===e.variant&&(this.featuredLayoutExposing=!0,le(en,`ui`).then(t=>{this.featuredLayoutExposing=!1,t&&e===this.featuredLayoutArm&&(this.featuredLayoutExposed=!0)}))}scheduleDailyPicksRollover(){if(this.dailyPicksTimer!==null||!this.isModalOpen||!this.showsTiledFeatured())return;let e=Date.parse(an())-Date.now()+1e3;this.dailyPicksTimer=setTimeout(()=>{this.dailyPicksTimer=null,this.requestUpdate()},e)}clearDailyPicksRollover(){this.dailyPicksTimer!==null&&clearTimeout(this.dailyPicksTimer),this.dailyPicksTimer=null}refreshOpenedPack(){let e=this.openedPack;if(e===null)return;let t=k(this.cosmetics,this.userMeResponse,this.affiliateCode).find(t=>t.type===`cosmeticPack`&&t.key===e.key);t===void 0?this.closePack():this.openedPack=t}async onUserMe(e){this.userMeResponse=e,this.authSettled=!0,this.requestUpdate(),await this.loadCatalog(),this.selectVisible(this.groupsForTab(this.activeTab)),await this.refresh()}renderHeader(){let e=this.userMeResponse===!1?void 0:this.userMeResponse.player.currency;return Pe({title:_(`store.title`),onBack:()=>this.close(),ariaLabel:_(`common.back`),rightContent:E`<div class="flex items-center gap-4">
        ${e?E`<currency-display
                .hard=${e.hard}
                .soft=${e.soft}
              ></currency-display>`:``}
        <not-logged-in-warning></not-logged-in-warning>
      </div>`})}resolvedPurchasables(){let e=this.listedPurchasables(),t=j();return e.every(e=>R(e.cosmetic,t))?e:e.filter(e=>R(e.cosmetic,t))}listedPurchasables(){let e=[this.cosmetics,this.userMeResponse,this.affiliateCode,this.playPrices],t=this.purchasablesCache;if(t&&t.inputs.every((t,n)=>t===e[n]))return t.items;let n=this.resolvePurchasables();return this.purchasablesCache={inputs:e,items:n},n}resolvePurchasables(){return Nt(this.cosmetics,this.userMeResponse,this.affiliateCode,this.playPrices)}sellable(e){return Mt(e,this.playPrices)}playPrice(e){return jt(e,this.playPrices)}cosmeticsGroups(e){let t=this.resolvedPurchasables();if(e===`sale`)return z(t,e);if(e===`new`)return Yt(t,this.swap(),j());if(e===`leaving`)return Z(t,this.swap());let n=N(t.filter(e=>e.type===`pattern`||e.type===`skin`)),r=t.filter(e=>e.type===`flag`).map(e=>[e]),i=t.filter(e=>e.type===`crown`).map(e=>[e]);return e===`card`?[]:Qe(e===`flags`?r:e===`crowns`?i:n)}swap(){return Lt(this.cosmetics)}swapSurfacesEnded(){return zt(this.swap(),j())}featuredSections(){return tt(this.resolvedPurchasables(),this.featuredRowLength,this.todayLists())}todayLists(){let e=this.swap();if(e===null&&!this.lastChanceVisible)return;let t=this.resolvedPurchasables(),n=this.swapSurfacesEnded();return{new:e===null?z(t,`new`):n?[]:Yt(t,e,j()),leaving:e===null||n?[]:Z(t,e),lastChance:this.lastChanceVisible?this.lastChanceGroups(`all`):[]}}featuredHasContent(){let e=this.featuredSections();return e.deal!==void 0||e.new.length>0||e.leaving.length>0||e.lastChance.length>0||e.sale.length>0}ownedFlashDeal(){if(this.userMeResponse===!1)return null;for(let e of k(this.cosmetics,this.userMeResponse,null)){if(e.relationship!==`owned`)continue;let t=I(e.cosmetic);if(t?.kind!==`flash`)continue;let n=e.cosmetic.promotion?.id;if(n===void 0)continue;let r=St(this.cosmetics,n);if(r!==null)return{name:r,endsAt:t.endsAt,promotionId:n}}return null}groupsForTab(e){if(this.affiliateCode)return N(this.resolvedPurchasables().filter(e=>{let t=e.cosmetic;return t!==null&&`affiliateCode`in t&&t.affiliateCode===this.affiliateCode}));if(e===`cosmetics`){let e=this.cosmeticsGroups(this.cosmeticsSubTab);return(this.cosmeticsSubTab===`new`||this.cosmeticsSubTab===`leaving`)&&this.swapSurfacesEnded()?[]:e.length===0&&(this.cosmeticsSubTab===`sale`||this.cosmeticsSubTab===`new`)&&this.cosmetics!==null&&this.settledCatalogRequest===this.catalogRequest?(this.cosmeticsSubTab=`patterns`,this.noteTab(),this.cosmeticsGroups(`patterns`)):e}if(e===`featured`){let e=this.featuredSections();return this.featuredNewGroups=e.new,[...e.deal?[e.deal]:[],...e.new,...e.leaving,...e.lastChance,...e.sale]}if(e===`season`)return[...this.lastChanceGroups(`limited`),...this.seasonTabGroups()];if(e===`last_chance`)return this.lastChanceGroups(`all`);if(e===`effects`)return this.resolvedPurchasables().filter(e=>e.type===`effect`).map(e=>[e]);if(e===`packs`)return this.resolvedPurchasables().filter(e=>e.type===`pack`).map(e=>[e]);if(e===`bundles`){let e=j();return k(this.cosmetics,this.userMeResponse,this.affiliateCode).filter(t=>t.type===`cosmeticPack`&&(t.relationship===`purchasable`?R(t.cosmetic,e):t.relationship!==`blocked`||this.ownedPackItemNames(t).length>0)).map(e=>[e])}return e===`subscriptions`?k(this.cosmetics,this.userMeResponse,this.affiliateCode).filter(e=>e.type===`subscription`&&(e.relationship===`purchasable`&&this.sellable(e)&&R(e.cosmetic,j())||e.relationship===`owned`)).map(e=>[e]):[]}seasonItems(){let e=this.cosmetics?.season;if(!e)return[];let t=this.resolvedPurchasables().filter(t=>We(t.cosmetic,e)),n=this.userMeResponse===!1?[]:k(this.cosmetics,this.userMeResponse,this.affiliateCode).filter(t=>t.relationship===`owned`&&We(t.cosmetic,e));return[...t,...n]}seasonTabGroups(){let e=N(this.seasonItems()),t=e=>e.some(e=>e.relationship===`purchasable`);return[...e.filter(e=>t(e)),...e.filter(e=>!t(e))]}lastChanceGroups(e){let t=this.cosmetics?.season,n=j();return N(this.resolvedPurchasables().filter(r=>Ue(r.cosmetic,t,n)!==null&&(e===`all`||r.cosmetic?.availability===`limited`)))}inspect(e){this.inspected=e,this.requestUpdate()}activate(e){this.trackClick(e,this.productFor(e)),e.type===`cosmeticPack`&&(this.openedPack=e),Ve(e)&&(this.previewingCosmetic=e),this.inspect(e)}placementFor(e){let t=e.closest(`[data-featured-section]`)?.dataset.featuredSection;if(cn(t))return{kind:`featured`,section:t};if(e.closest(`[data-store-flash]`))return{kind:`flash`};if(this.affiliateCode)return{kind:`affiliate`};let n=this.activeTab;if(sn(n))return n===`cosmetics`?{kind:`tab`,tab:n,subTab:this.cosmeticsSubTab}:{kind:`tab`,tab:n}}observeProducts(){if(!(this.tracker===null||typeof IntersectionObserver>`u`)){this.tracker.releaseDetached();for(let e of this.querySelectorAll(`[data-store-product][data-cosmetic-key]`)){let t=e.dataset.cosmeticKey,n=this.placementFor(e);t&&n&&this.tracker.observe(e,t,n)}}}observeFlashExposure(){let e=this.querySelector(ln);e!==null&&this.isModalOpen&&oe.observe(e,`store_flash`,()=>this.cosmetics!==null&&this.cosmetics===Me())}productFor(e){let t=null;for(let n of this.querySelectorAll(`[data-store-product][data-cosmetic-key]`)){let r=n;if(n.dataset.cosmeticKey===e.key||r.resolved?.key===e.key||r.variants?.some(t=>t.key===e.key)){if(n.getClientRects().length>0)return n;t??=n}}return t}trackClick(e,t){try{let n=this.placementFor(t??this);n&&this.tracker?.click(e.key,n)}catch{}}closePack(){this.openedPack=null,this.requestUpdate()}reconcileInspection(e){let t=e.flat(),n=this.requestedItem;if(n!==null){let e=t.find(e=>Ge(e.key,n));if(e!==void 0){this.requestedItem=null,this.inspected=e;return}}let r=t.find(e=>e.key===this.inspected?.key);this.inspected=r??e[0]?.[0]??null}selectVisible(e){this.visibleGroups=e,this.reconcileInspection(e)}onTabEnter(e){this.selectVisible(this.groupsForTab(e)),this.noteTab(),this.requestUpdate()}noteTab(){let e=this.activeTab;e!==``&&this.tracker?.tab(e,e===`cosmetics`?this.cosmeticsSubTab:void 0,this.landing)}land(e){this.landing=!0;try{e()}finally{this.landing=!1}}visibleCosmeticsSubTabs(){let e=this.cosmeticsGroups(`new`).length>0,t=this.cosmeticsGroups(`sale`).length>0,n=dt(this.cosmetics).length>0;return _n.filter(r=>r===`leaving`?this.leavingVisible||!this.leavingDecided&&this.cosmeticsSubTab===`leaving`:r===this.cosmeticsSubTab||(r!==`new`||e||this.swapSurfacesEnded())&&(r!==`sale`||t)&&(r!==`card`||n))}setCosmeticsSubTab(e){this.cosmeticsSubTab=e,this.selectVisible(this.cosmeticsGroups(e)),this.noteTab(),this.requestUpdate()}ownedPackItemNames(e){return ve(e.cosmetic,this.userMeResponse).map(t=>{let n=ye(t,e.packItems??[]);return n?F(n):t.name})}renderStatus(e,t=!1){return E`<span
      data-store-status
      class="mt-2 flex min-h-11 w-full items-center justify-center rounded-lg border px-2 py-1.5 text-center font-bold ${t?`border-white/15 bg-white/5 text-xs text-white/60`:`border-emerald-500/40 bg-emerald-500/15 text-base text-emerald-300`}"
      >${e}</span
    >`}renderCardAction(e,t){if(e.type===`subscription`&&e.relationship===`owned`)return this.renderStatus(_(`store.subscribed`));if(e.relationship===`owned`&&e.type!==`cosmeticPack`&&e.type!==`subscription`)return this.renderStatus(_(`store.pack_owned`));if(e.type===`cosmeticPack`){if(e.relationship===`owned`)return this.renderStatus(_(`store.pack_owned`));if(e.relationship===`blocked`)return this.renderStatus(_(`store.pack_partially_owned`,{items:this.ownedPackItemNames(e).join(`, `)}),!0)}return this.renderPurchaseAction(e,t)}renderColourSetBadge(e,t=``){return e.type!==`pattern`||e.cosmetic===null?C:E`<colour-set-offer-badge
      class=${t}
      .pattern=${e.cosmetic}
      .palettes=${this.cosmetics?.colorPalettes??{}}
    ></colour-set-offer-badge>`}renderCosmeticCards(e=this.visibleGroups,t=!1,n=`block h-full min-w-0`,r=`card`,i=!0,a=!1,o=!0){let s=this.cosmetics?.season??null,c=this.swapSurfacesEnded()?null:this.swap();return E`${e.map(e=>{let l=e.find(e=>e.key===this.inspected?.key),u=l??e[0],d=i?E`${this.renderCardAction(u,t)}${this.renderColourSetBadge(u)}`:C;return E`<cosmetic-card
        data-store-product
        data-cosmetic-key=${e[0].key}
        class=${n}
        previewSize=${r}
        showNewBadge
        ?showLeavingFoot=${o}
        .season=${s}
        .swapBand=${X(c,e)}
        ?tile=${a}
        .resolved=${e[0]}
        .variants=${e.length>1||e[0].type===`pattern`||e[0].type===`skin`?e:[]}
        .activeVariantKey=${u.key}
        .actionContent=${d}
        state=${l?`focused`:`idle`}
        .onActivate=${e=>this.activate(e)}
        .onVariantActivate=${e=>this.inspect(e)}
      ></cosmetic-card>`})}`}renderPurchaseAction(e,t){let n=e.cosmetic,r=e.relationship===`purchasable`,i=M(),a=r?this.playPrice(e):null,o=r&&!i&&(e.type===`pack`||e.type===`subscription`)?n?.product??null:null,s=r&&!i&&e.type===`subscription`&&o===null?$t(e.cosmetic.priceMonthly):``,c=a??s,l=r&&n?O(n,`hard`):null,u=r&&n?O(n,`soft`):null,d=()=>{try{return this.placementFor(this.productFor(e)??this)}catch{return}},f=(t,n)=>ke(e,t,d(),t===`hard`?n??l?.price:t===`soft`?n??u?.price:void 0),p=e.type===`pack`&&o!==null&&n?.name!==void 0?fe(o.price):null;return E`<purchase-button
      .product=${o}
      .dollarPrice=${c}
      .inlineCheckout=${p===null?null:{request:{kind:`currency_pack`,packName:n.name},amountCents:p,successMessageKey:`store.currency_pack_purchase_success`,placement:d}}
      .priceHard=${l?.price??null}
      .priceSoft=${u?.price??null}
      .listPriceHard=${l?.listPrice??null}
      .listPriceSoft=${u?.listPrice??null}
      .promotion=${n?.promotion??null}
      .rarity=${n?.rarity??`common`}
      .itemName=${F(e)}
      .dollarLabelKey=${e.type===`subscription`&&t?`store.switch_button`:``}
      .priceSuffix=${e.type===`subscription`?_(`store.price_per_month`):``}
      .onPurchaseDollar=${o||c?()=>f(`dollar`):void 0}
      .onPurchaseHard=${l===null?void 0:e=>f(`hard`,e)}
      .onPurchaseSoft=${u===null?void 0:e=>f(`soft`,e)}
    ></purchase-button>`}renderBrowserLayout(e,t=`grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4`){return E`<div data-store-browser class="grid grid-cols-1 gap-4 p-3">
      <div data-store-grid class=${t}>${e}</div>
    </div>`}renderBrowser(e,t){let n=this.pages.page(`store-grid`,`${this.affiliateCode??``}:${this.activeTab}:${this.cosmeticsSubTab}`,e),r=e.length===0?t.trailingContent?E``:E`<div
              class=${`${t.emptyClass??`col-span-full`} py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40`}
            >
              ${_(t.emptyTranslationKey)}
            </div>`:this.renderCosmeticCards(n.items,t.userHasSubscription,t.cardClass,t.previewSize,!0,!1,t.leavingFoot??!0);return this.renderBrowserLayout(E`${r}${n.more}${t.trailingContent??``}`,t.gridClass)}renderCosmeticsPanel(){let e=this.visibleCosmeticsSubTabs(),t=this.cosmeticsSubTab===`sale`?Ze(this.visibleGroups):void 0,n=this.cosmeticsSubTab===`flags`?`store.no_flags`:this.cosmeticsSubTab===`crowns`?`store.no_crowns`:this.cosmeticsSubTab===`new`?`store.no_new_items`:this.cosmeticsSubTab===`sale`?`store.no_sale_items`:this.cosmeticsSubTab===`leaving`?`store.leaving_empty`:`store.no_skins`;return E`
      <div
        class="flex flex-nowrap items-center gap-6 overflow-x-auto border-b border-white/10 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button:first-of-type]:ms-auto [&>button:last-of-type]:me-auto"
      >
        ${e.map(e=>E`<of-ckey
            data-store-subtab=${e}
            class="-mb-px flex items-center gap-1.5 shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${this.cosmeticsSubTab===e?`border-malibu-blue text-aquarius`:`border-transparent text-white/40 hover:text-white/70`}"
            @click=${()=>this.setCosmeticsSubTab(e)}
          >
            ${e===`sale`?E`<span
                    class="h-2 w-2 rounded-full bg-aquarius shadow-[0_0_6px_var(--color-aquarius)]"
                    aria-hidden="true"
                  ></span>`:C}${_(e===`sale`?`store.on_sale`:e===`new`?`store.new_tab`:e===`leaving`?`store.leaving_soon`:`store.${e}`)}
          </of-ckey>`)}
      </div>
      ${this.cosmeticsSubTab===`card`?E`<card-store-grid
              .cosmetics=${this.cosmetics}
              .flares=${this.userMeResponse===!1?[]:this.userMeResponse.player.flares??[]}
              .tracker=${this.tracker??null}
              .requestedItem=${this.requestedItem}
              .username=${this.userMeResponse===!1?``:this.userMeResponse.player.username??``}
              .badge=${this.cardBadge()}
              @requested-item-shown=${()=>this.requestedItem=null}
            ></card-store-grid>`:t?E`${this.renderFlashHero(t)}
              ${(()=>{let e=this.visibleGroups.filter(e=>e!==t);return e.length>0?this.renderBrowser(e,{emptyTranslationKey:n}):C})()}`:this.swap()!==null&&(this.cosmeticsSubTab===`new`||this.cosmeticsSubTab===`leaving`)?this.renderSwapView(this.cosmeticsSubTab,n):this.renderBrowser(this.visibleGroups,{emptyTranslationKey:n})}
      ${this.renderPackDialog()}
    `}renderSwapView(e,t){let n=this.swapSurfacesEnded();return E`${this.renderSwapStrip(e,!n)}${this.renderSwapBody(()=>this.renderBrowser(this.visibleGroups,{emptyTranslationKey:t,leavingFoot:e!==`leaving`}))}`}renderSwapBody(e){let t=this.swap();if(t!==null&&this.swapSurfacesEnded()){let e=Rt(t);return this.catalogRefetch.state(e)===`finished`?this.renderSurfaceError(()=>this.catalogRefetch.retry(e)):this.renderSurfacePlaceholder(_(`store.swap_loading`),this.swapPlaceholderHeight)}return E`<div data-store-swap-body>${e()}</div>`}renderSwapStrip(e,t){let n=e===`leaving`,r=n&&Xt(this.swap(),this.visibleGroups);return E`<div
      data-store-surface-strip
      data-store-swap-strip=${e}
      tabindex="-1"
      class="mx-3 mt-3 flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none sm:flex-row sm:items-center sm:gap-3"
    >
      <div class="min-w-0 sm:flex-1">
        <h2 class="break-words text-base font-black text-white">
          ${_(n?`store.leaving_soon`:`store.new_this_week`)}
        </h2>
        <p class="text-xs font-semibold text-dawn-blue">
          ${_(n?`store.leaving_soon_intro`:`store.new_this_week_intro`)}
        </p>
        ${r?E`<p
                data-store-leaving-may-return
                class="text-xs font-semibold text-dawn-blue"
              >
                ${_(`store.leaving_may_return`)}
              </p>`:C}
      </div>
      ${t?this.renderSwapClock():C}
    </div>`}renderSwapClock(e=``){let t=this.swap();return t===null?C:E`<span
      data-store-swap-clock
      class="flex flex-wrap items-baseline gap-x-2 text-xs font-bold uppercase tracking-wider text-dawn-blue ${e}"
    >
      ${_(`store.next_swap_in`)}
      <sale-countdown
        class="text-base font-black normal-case tracking-normal tabular-nums text-white"
        format="duration"
        .endsAt=${t.nextSwapAt}
      ></sale-countdown>
      <span class="font-semibold normal-case"
        >${_(`store.next_swap_at`,{when:gn(t.nextSwapAt)})}</span
      >
    </span>`}renderFlashHero(e,t=!1){let n=e.map(e=>I(e.cosmetic)).find(e=>e!==null);if(!n)return E``;let r=e.find(e=>e.key===this.inspected?.key)??e[0],i=_(`store.flash_sale_hero_title`,{name:F(e[0]),percent:n.percentOff}),a=this.renderCosmeticCards([e],!1,void 0,`card`,!1),o=e=>E`<span
        class="flex items-baseline gap-2 rounded-lg bg-black/30 px-3 py-2 text-xs font-bold uppercase tracking-wider text-dawn-blue"
      >
        ${_(`store.flash_ends_in`)}
        <sale-countdown
          class="${e} font-black normal-case tracking-normal tabular-nums text-white"
          format="clock"
          .endsAt=${n.endsAt}
        ></sale-countdown>
      </span>`;return t?E`<section
        data-featured-section="deal"
        data-featured-deal-hero
        class="mx-3 mt-3 flex min-h-56 flex-row items-center gap-4 rounded-xl border border-aquarius/50 bg-gradient-to-br from-deep-navy via-deep-navy to-malibu-blue/50 p-4 shadow-[0_0_28px_rgba(63,169,245,0.25)] sm:min-h-72 sm:items-stretch"
      >
        <div class="w-32 shrink-0 sm:w-52">${a}</div>
        <div
          class="flex min-w-0 flex-1 flex-col items-start justify-center gap-2 sm:gap-3"
        >
          <span
            class="text-xs font-black uppercase tracking-widest text-aquarius sm:text-sm"
          >
            ${_(`store.flash_sale`)}
          </span>
          <span class="text-lg font-black leading-tight text-white sm:text-2xl"
            >${i}</span
          >
          <span class="hidden max-w-sm text-sm text-dawn-blue sm:block"
            >${_(`store.flash_sale_hero_body`)}</span
          >
          <div
            data-store-flash-buy
            class="w-full max-w-xs [&_button]:min-h-11 [&_button]:text-lg sm:[&_button]:min-h-14 sm:[&_button]:text-2xl [&_s]:text-sm [&_s]:text-white/75 sm:[&_s]:text-base"
          >
            ${this.renderCardAction(r,!1)}
          </div>
          ${this.renderColourSetBadge(r,un)}
          ${o(`text-xl sm:text-2xl`)}
          <span data-featured-deal-at class="text-xs text-dawn-blue"
            >${_(`store.featured_next_deal_at`,{time:mn(n.endsAt)})}</span
          >
        </div>
      </section>`:E`<section
      data-store-flash
      class="mx-3 mt-3 flex flex-col items-center gap-4 rounded-xl border border-aquarius/50 bg-gradient-to-br from-deep-navy via-deep-navy to-malibu-blue/50 p-4 shadow-[0_0_28px_rgba(63,169,245,0.25)] sm:flex-row sm:items-stretch"
    >
      <div class="w-44 shrink-0 sm:w-52">${a}</div>
      <div
        class="flex flex-1 flex-col items-center justify-center gap-3 text-center sm:items-start sm:text-left"
      >
        <span
          class="flex items-center gap-1.5 text-sm font-black uppercase tracking-widest text-aquarius"
        >
          ${_(`store.flash_sale`)}
        </span>
        <span class="text-2xl font-black leading-tight text-white"
          >${i}</span
        >
        <span class="max-w-sm text-sm text-dawn-blue"
          >${_(`store.flash_sale_hero_body`)}</span
        >
        <!-- The price, and the way to pay it, beside the offer at full size
             rather than small on the card: the card above carries none. -->
        <div
          data-store-flash-buy
          class="w-full max-w-xs [&_button]:min-h-14 [&_button]:text-2xl [&_s]:text-base [&_s]:text-white/75"
        >
          ${this.renderCardAction(r,!1)}
        </div>
        <!-- Beside the buy button, not on the card, which has no action. -->
        ${this.renderColourSetBadge(r,un)}
        ${o(`text-2xl`)}
      </div>
    </section>`}renderFeatured(){if(this.cosmetics===null)return this.catalogRequest>0&&this.settledCatalogRequest===this.catalogRequest?this.renderFeaturedError():this.renderFeaturedLoading();let e=this.featuredSections(),t=this.renderFeaturedDeal(e.deal),n=this.swap()!==null&&this.swapSurfacesEnded();return t===C&&!n&&e.new.length===0&&e.leaving.length===0&&e.lastChance.length===0&&e.sale.length===0?this.catalogRequest!==this.settledCatalogRequest||this.saleRetryTimer!==null?this.renderFeaturedLoading():E`<div
        data-featured-empty
        class="py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40"
      >
        ${_(`store.featured_empty`)}
      </div>`:this.showsTiledFeatured()?this.renderTiledFeatured(e):E`<div data-featured class="pb-3">
        ${t} ${this.renderFeaturedNew(e.new)}
        ${this.renderFeaturedRow(`leaving`,e.leaving)}
        ${this.renderFeaturedRow(`last_chance`,e.lastChance)}
        ${this.renderFeaturedRow(`sale`,e.sale)}
      </div>
      ${this.renderPackDialog()}`}renderFeaturedNew(e){return this.swap()!==null&&this.swapSurfacesEnded()?E`<div data-featured-section="arrived">
        ${this.renderFeaturedHeading(`arrived`)}
        ${this.renderSwapBody(()=>E``)}
      </div>`:this.renderFeaturedRow(`new`,e)}renderFeaturedDeal(e){let t=e===void 0?this.ownedFlashDeal():null;if(e===void 0&&t===null&&this.dealRollover!==null){let e=this.dealRollover.height;return E`<div
        data-featured-section="deal"
        data-featured-rollover
        style=${e===null?C:`height: ${e}px`}
        class="mx-3 mt-3 flex flex-col items-center justify-center rounded-xl bg-white/5 ${e===null?`min-h-56 sm:min-h-72`:``}"
      >
        <div
          class="h-28 w-full max-w-md animate-pulse rounded-lg bg-white/5"
        ></div>
        <p
          class="mt-3 text-sm font-bold uppercase tracking-wider text-white/40"
        >
          ${_(`store.featured_next_deal_loading`)}
        </p>
      </div>`}return e===void 0?t===null?C:(this.shownFlashPromotionId=t.promotionId,E`<div
        data-featured-section="deal"
        data-featured-deal-owned
        class="mx-3 mt-3 flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm sm:flex-row sm:items-center sm:gap-3"
      >
        <span class="min-w-0 font-semibold text-dawn-blue sm:flex-1"
          >${_(`store.featured_deal_owned`,{name:t.name})}</span
        >
        <span
          class="flex flex-wrap items-baseline gap-x-2 text-xs font-bold uppercase tracking-wider text-dawn-blue"
        >
          ${_(`store.featured_next_deal_in`)}
          <sale-countdown
            class="text-base font-black normal-case tracking-normal tabular-nums text-white"
            format="clock"
            .endsAt=${t.endsAt}
          ></sale-countdown>
          <span data-featured-deal-at class="font-semibold normal-case"
            >${_(`store.featured_next_deal_at`,{time:mn(t.endsAt)})}</span
          >
        </span>
      </div>`):(this.shownFlashPromotionId=e.map(e=>e.cosmetic?.promotion?.id).find(e=>e!==void 0)??null,this.renderFlashHero(e,!0))}featuredNewSection(){return this.swap()===null?`new`:`arrived`}renderFeaturedHeading(e){let t=`store-featured-${e}-heading`,n=_(e===`new`?`store.new_tab`:e===`arrived`?`store.new_this_week`:e===`leaving`?`store.leaving_soon`:e===`last_chance`?`store.last_chance`:`store.on_sale`),r=e===`leaving`?this.leavingVisible?()=>this.openCosmeticsSubTab(`leaving`):null:e===`last_chance`?()=>this.setActiveTab(`last_chance`):()=>this.openCosmeticsSubTab(e===`sale`?`sale`:`new`);return E`<div
      class=${e===`new`||e===`sale`?`mx-3 mt-4 flex items-center justify-between gap-3 border-b border-white/10 pb-2`:`mx-3 mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/10 pb-2`}
    >
      ${E`<h3
          id=${t}
          tabindex=${e===`arrived`?`-1`:C}
          class="${`text-sm font-black uppercase tracking-wider text-white/70`} outline-none"
        >
          ${n}
        </h3>`}
      ${r===null?C:E`<of-ckey
              data-featured-see-all=${e}
              aria-describedby=${t}
              class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10 sm:order-last"
              @click=${r}
            >
              ${_(`store.see_all`)}
            </of-ckey>`}
      ${e===`leaving`?this.renderSwapClock(`w-full sm:w-auto sm:flex-1 sm:justify-end`):C}
    </div>`}renderFeaturedRow(e,t){if(t.length===0)return C;let n=e===`new`?this.featuredNewSection():e,r=E`<div
      data-featured-grid
      class="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4"
    >
      ${t.map(t=>this.renderCosmeticCards([t],!1,`block h-full min-w-0`,`card`,!0,!1,e!==`leaving`))}
    </div>`;return E`<div data-featured-section=${n}>
      ${this.renderFeaturedHeading(n)}
      ${n===`arrived`?E`<div data-store-swap-body>${r}</div>`:r}
    </div>`}dailyPicks(e,t){let n=[...this.cosmeticsGroups(`patterns`),...this.cosmeticsGroups(`flags`)].filter(t=>t[0].relationship===`purchasable`&&!$e(t)&&!t.some(t=>e.has(t.key))),r=new Date().toISOString().slice(0,10),i=[...n].sort((e,t)=>on(r,e[0].key)-on(r,t[0].key)),a=i.slice(0,t),o=e=>e[0].cosmetic!==null&&O(e[0].cosmetic,`soft`)!==null;if(a.length===t&&!a.some(o)){let e=i.slice(t).find(o);e!==void 0&&(a[t-1]=e)}return a}plutoniumPacks(){let e=e=>{let t=e[0].cosmetic?.product?.price;return t?fe(t)??0:0};return[...this.groupsForTab(`packs`)].filter(e=>e[0].relationship===`purchasable`).sort((t,n)=>e(t)-e(n))}renderTiledHeading(e,t,n){return E`<div
      class="mx-3 mt-5 flex items-center justify-between gap-3 border-b border-white/10 pb-2"
    >
      <h3
        class="flex items-center gap-3 text-base font-black uppercase tracking-wider text-white"
      >
        ${e}
        ${t?E`<sale-countdown
                data-featured-picks-countdown
                class="rounded-full border border-malibu-blue/50 bg-deep-navy px-2.5 py-0.5 text-xs font-bold normal-case tracking-normal text-dawn-blue"
                format="ends-in"
                .endsAt=${t}
              ></sale-countdown>`:C}
      </h3>
      ${n?E`<of-ckey
              data-featured-see-all=${n}
              class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10"
              @click=${()=>this.openCosmeticsSubTab(n)}
            >
              ${_(`store.see_all`)}
            </of-ckey>`:C}
    </div>`}renderJustAddedHero(e){let t=e.find(e=>e.key===this.inspected?.key)??e[0],n=De(t),r=t.cosmetic?.artist,i=this.renderCosmeticCards([e],!1,`block h-full min-w-0 [&_[data-cosmetic-tile-label]]:hidden`,`card`,!1,!0);return E`<section
      data-featured-section=${this.featuredNewSection()}
      data-featured-just-added
      class="mx-3 mt-3 flex flex-col gap-4 rounded-xl border border-cyber-yellow/40 bg-gradient-to-br from-deep-navy via-deep-navy to-amber-500/25 p-4 sm:flex-row sm:items-center"
    >
      <div class="mx-auto w-48 shrink-0 sm:mx-0 sm:w-60">${i}</div>
      <div class="flex min-w-0 flex-1 flex-col items-start gap-2 sm:gap-3">
        <span
          class="text-xs font-black uppercase tracking-widest text-cyber-yellow sm:text-sm"
          >${_(`store.featured_just_added`)}</span
        >
        <span class="text-2xl font-black leading-tight text-white sm:text-4xl"
          >${F(e[0])}</span
        >
        <span class="text-sm text-dawn-blue"
          >${_(`cosmetics.${n}`)}${r?E` · ${_(`cosmetics.artist_label`)} ${r}`:C}</span
        >
        <div
          class="w-full max-w-xs [&_button]:min-h-12 [&_button]:text-xl sm:[&_button]:min-h-14 sm:[&_button]:text-2xl"
        >
          ${this.renderCardAction(t,!1)}
        </div>
      </div>
    </section>`}renderTiledFeatured(e){let t=Q(e.deal?[e.deal]:[]),n=(e,t)=>e.some(e=>t.has(e.key)),r=Q(e.leaving),i=(this.todayLists()?.lastChance??[]).filter(e=>!n(e,t)&&!n(e,r)).slice(0,this.featuredRowLength),a=Q(i),o=(this.todayLists()?.new??z(this.resolvedPurchasables(),`new`)).filter(e=>!n(e,t)&&!n(e,a)),s=[...e.leaving,...i],c=e.deal===void 0&&this.dealRollover!==null,l=j(),u=o.filter(e=>Jt(this.swap(),e,l)),d=c?void 0:e.deal??u.find(e=>e[0].type===`pattern`)??u[0],f=o.filter(e=>e!==d).slice(0,6);this.featuredNewGroups=f;let p=e.deal!==void 0||c||d===void 0?this.renderFeaturedDeal(e.deal):this.renderJustAddedHero(d),m=[],h=0;for(let e of f){if(h+=e[0].type===`cosmeticPack`?2:1,h>nn)break;m.push(e)}let g=Q([...d?[d]:[],...f,...s]),v=Q([...d?[d]:[],...m,...s]),y=z(this.resolvedPurchasables(),`sale`).filter(e=>!n(e,t)),b=y.filter(e=>!n(e,g)).slice(0,rn),x=y.filter(e=>n(e,g)&&!n(e,v)),S=this.dailyPicks(new Set([...g,...Q(b)]),tn),w=this.plutoniumPacks(),T=e=>`flex snap-x scroll-px-3 gap-2 overflow-x-auto p-3 [scrollbar-width:none] lg:grid ${e} lg:overflow-visible`,D=e=>e.map(e=>this.renderCosmeticCards([e],!1,e[0].type===`cosmeticPack`?`block h-full min-w-0 w-[84%] shrink-0 snap-start sm:w-[56%] lg:col-span-2 lg:w-auto [&_[data-cosmetic-tile-art]]:aspect-[2/1]`:`block h-full min-w-0 w-[42%] shrink-0 snap-start sm:w-[28%] lg:w-auto`,`card`,!0,!0));return E`<div data-featured data-featured-layout="tiles" class="pb-3">
        ${p}
        ${S.length>0?E`<div data-featured-section="picks">
                ${this.renderTiledHeading(_(`store.featured_daily_picks`),an())}
                <div class=${T(`lg:grid-cols-4`)}>${D(S)}</div>
              </div>`:C}
        ${this.swap()!==null&&this.swapSurfacesEnded()?this.renderFeaturedNew([]):C}
        ${f.length>0?E`<div data-featured-section=${this.featuredNewSection()}>
                ${this.renderTiledHeading(_(this.swap()===null?`store.new_tab`:`store.new_this_week`),null,`new`)}
                ${(()=>{let e=E`<div class=${T(`lg:grid-cols-3`)}>
                    ${D(m)}
                    ${f.slice(m.length).map(e=>E`<div class="contents lg:hidden">
                            ${D([e])}
                          </div>`)}
                  </div>`;return this.swap()===null?e:E`<div data-store-swap-body>${e}</div>`})()}
              </div>`:C}
        ${this.renderFeaturedRow(`leaving`,e.leaving)}
        ${this.renderFeaturedRow(`last_chance`,i)}
        ${b.length+x.length>0?E`<div
                data-featured-section="sale"
                class=${b.length===0?`hidden lg:block`:``}
              >
                ${this.renderTiledHeading(_(`store.on_sale`),null,`sale`)}
                <div class=${T(`lg:grid-cols-4`)}>
                  ${D(b)}
                  ${x.map(e=>E`<div
                        data-featured-desktop-only
                        class="hidden lg:contents"
                      >
                        ${D([e])}
                      </div>`)}
                </div>
              </div>`:C}
        ${w.length>0?E`<div data-featured-section="packs">
                ${this.renderTiledHeading(_(`store.featured_plutonium`),null)}
                <div
                  class="flex snap-x scroll-px-3 gap-2 overflow-x-auto p-3 [scrollbar-width:thin]"
                >
                  ${w.map(e=>this.renderCosmeticCards([e],!1,`block h-full w-32 min-w-0 shrink-0 snap-start sm:w-36`,`card`,!0,!0))}
                </div>
              </div>`:C}
      </div>
      ${this.renderPackDialog()}`}renderFeaturedLoading(){let e=e=>e===2?`hidden sm:block`:e===3?`hidden xl:block`:``;return E`<div data-featured-loading aria-busy="true">
      <span class="sr-only">${_(`common.loading`)}</span>
      <div
        class="mx-3 mt-3 min-h-56 animate-pulse rounded-xl bg-white/5 sm:min-h-72"
      ></div>
      <div class="mx-3 mt-4 h-6 w-32 animate-pulse rounded bg-white/5"></div>
      <div class="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4">
        ${[0,1,2,3].map(t=>E`<div
              class="${e(t)} aspect-square animate-pulse rounded-xl bg-white/5"
            ></div>`)}
      </div>
    </div>`}renderFeaturedError(){return E`<div
      data-featured-error
      class="flex flex-col items-center gap-4 p-8 text-center text-red-300"
    >
      <p>${_(`store.load_failed`)}</p>
      <of-ckey
        data-featured-retry
        class="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white"
        @click=${()=>void this.retryCatalog()}
      >
        ${_(`store.retry`)}
      </of-ckey>
    </div>`}async retryCatalog(){let e=this.loadCatalog();this.requestUpdate(),await e,this.selectVisible(this.groupsForTab(this.activeTab)),this.requestUpdate()}renderEffectGrid(){return E`<effects-grid
      mode="purchase"
      tabbed
      .cosmetics=${this.cosmetics}
      .userMeResponse=${this.userMeResponse}
      .affiliateCode=${this.affiliateCode}
      .focusedKey=${this.inspected?.key??null}
      .onPurchaseFocus=${e=>this.activate(e)}
      .swapBandFor=${e=>this.swapSurfacesEnded()?null:X(this.swap(),[e])}
      .renderPurchaseAction=${e=>this.renderPurchaseAction(e,!1)}
      .onVisiblePurchaseItemsChange=${e=>{this.selectVisible(e.map(e=>[e])),this.requestUpdate()}}
    ></effects-grid>`}renderPackGrid(){let e=M();return this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_packs`,trailingContent:e?this.cosmetics!==null&&this.playPrices===null?E`<div
              data-store-play-unavailable
              class="w-full py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40"
            >
              ${_(`store.play_unavailable`)}
            </div>`:void 0:E`<custom-currency-card
            data-store-product
            data-cosmetic-key=${c}
            class="block w-[calc(50%-0.5rem)] max-w-48 shrink-0 sm:w-48"
            .placement=${this.customAmountPlacement}
            .onActivate=${this.trackCustomAmountClick}
          ></custom-currency-card>`,gridClass:`flex flex-wrap items-stretch justify-center content-start gap-4 p-4 sm:p-8`,cardClass:`block w-[calc(50%-0.5rem)] max-w-48 shrink-0 sm:w-48`,emptyClass:`w-full py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40`})}renderBundleGrid(){return E`${this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_bundles`})}${this.renderPackDialog()}`}renderPackDialog(){return!this.openedPack||this.previewingCosmetic?``:E`<pack-contents-dialog
      .pack=${this.openedPack}
      .actionContent=${this.renderCardAction(this.openedPack,!1)}
      @close=${()=>this.closePack()}
    ></pack-contents-dialog>`}renderSubscriptionGrid(){let e=this.userMeResponse!==!1&&n(this.userMeResponse.player)!==null,t=this.visibleGroups.length===1;return this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_subscriptions`,userHasSubscription:e,gridClass:`flex flex-wrap items-stretch justify-center content-start gap-4 p-4 sm:p-8`,cardClass:t?`block w-full max-w-xs shrink-0`:`block w-[calc(50%-0.5rem)] max-w-48 shrink-0 sm:w-48`,previewSize:t?`detail`:`card`,emptyClass:`w-full py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40`})}renderSaleBanner(){let e=ht(this.cosmetics);this.scheduleSaleEnd(e),this.scheduleNewEnd();let t=mt(bt(e,this.cosmetics,this.resolvedPurchasables()));return t.length===0?``:E`<sale-banner
      class="block px-3 pt-2"
      .sales=${t}
      .cosmetics=${this.cosmetics}
      @open-sale=${()=>this.openCosmeticsSubTab(`sale`)}
    ></sale-banner>`}openCosmeticsSubTab(e){this.cosmeticsSubTab=e,this.activeTab===`cosmetics`?this.setCosmeticsSubTab(e):this.setActiveTab(`cosmetics`)}scheduleSaleEnd(e){let t=j(),n=this.saleEndTimer!==null&&this.saleEndAt<=t;if(this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null,!this.isModalOpen||!n&&e.length===0)return;let r=n?t:Math.min(...e.map(e=>new Date(e.endsAt).getTime()));this.saleEndAt=r;let i=Math.min(Math.max(r-t,0),2**31-1);this.saleEndTimer=setTimeout(()=>{this.saleEndTimer=null,this.beginDealRollover(),this.refetchAfterSaleEnd(0)},i)}beginDealRollover(){if(!this.isModalOpen||this.affiliateCode!==null)return;let e=j();if(!(this.cosmetics?.promotions??[]).some(t=>t.kind===`flash`&&new Date(t.endsAt).getTime()<=e&&t.id===this.shownFlashPromotionId))return;let t=this.querySelector(`[data-featured-section="deal"]`);this.dealRollover={height:t?t.getBoundingClientRect().height:null},this.requestUpdate()}endDealRollover(){this.dealRollover!==null&&(this.dealRollover=null,this.shownFlashPromotionId=null,this.requestUpdate())}scheduleNewEnd(){let e=j(),t=this.swap(),n=n=>!Kt(t,n,e),r=this.newEndTimer!==null&&this.newEndAt<=e||this.activeTab===`cosmetics`&&this.cosmeticsSubTab===`new`&&this.affiliateCode===null&&this.visibleGroups.some(n)||this.activeTab===`featured`&&this.affiliateCode===null&&this.featuredNewGroups.some(n);if(!this.isModalOpen){this.clearNewEnd();return}let i=this.resolvedPurchasables().flatMap(t=>{let n=be(t.cosmetic);return n!==null&&n>e?[n]:[]});if(!r&&i.length===0){this.clearNewEnd();return}let a=r?0:Math.min(Math.min(...i)-e,2**31-1);!r&&this.newEndTimer!==null&&this.newEndAt===e+a&&!ue(this.newEndOffset)||(this.clearNewEnd(),this.newEndAt=e+a,this.newEndOffset=de(),this.newEndTimer=setTimeout(()=>{this.newEndTimer=null,(this.activeTab===`cosmetics`||this.activeTab===`featured`)&&this.affiliateCode===null&&this.selectVisible(this.groupsForTab(this.activeTab));for(let e of this.querySelectorAll(`cosmetic-card`))e.requestUpdate();this.requestUpdate()},a))}clearNewEnd(){this.newEndTimer!==null&&clearTimeout(this.newEndTimer),this.newEndTimer=null}scheduleCatalogEnd(){if(!this.isModalOpen||this.cosmetics===null){this.clearCatalogEnd();return}this.catalogEndTimer!==null&&this.catalogEndAt<=j()&&(this.clearCatalogEnd(),this.onCatalogEnd(),this.redrawAfterRender());let e=this.affiliateCode!==null;e||this.startOverdueRefetch();let t=j(),{redraw:n,refetch:r}=Ie(e?null:this.cosmetics.season,this.listedPurchasables().map(e=>e.cosmetic),e?void 0:this.cosmetics.nextChangeAt),i=e?NaN:Date.parse(this.swap()?.nextSwapAt??``);Number.isFinite(i)&&r.push(i);let a=Math.min(...[...n,...r].filter(e=>e>t));if(!Number.isFinite(a)){this.clearCatalogEnd();return}if(this.catalogEndTimer!==null&&this.catalogEndAt===a&&!ue(this.catalogEndOffset))return;this.clearCatalogEnd(),this.catalogEndAt=a,this.catalogEndOffset=de();let o=Math.min(a-t,2**31-1);this.catalogEndTimer=setTimeout(()=>{this.catalogEndTimer=null,this.onCatalogEnd()},o)}clearCatalogEnd(){this.catalogEndTimer!==null&&clearTimeout(this.catalogEndTimer),this.catalogEndTimer=null}onCatalogEnd(){if(!this.isModalOpen)return;if(this.affiliateCode!==null){this.redrawForCatalogChange();return}let e=j()-this.catalogEndAt<nt,t=this.cosmetics?.season,n=t&&L(t,j())?t:null;n!==null&&this.prepareSeasonPlaceholder();let r=this.swap(),i=r!==null&&this.swapSurfacesEnded()?r:null;i!==null&&this.prepareSwapPlaceholder(),this.redrawForCatalogChange(),this.catalogUpToDate()||this.catalogRefetch.start([...n===null?[]:[ze(n)],...i===null?[]:[Rt(i)]],e)}prepareSwapPlaceholder(){let e=this.querySelector(`[data-store-swap-body]`);e!==null&&(this.swapPlaceholderHeight=e.getBoundingClientRect().height||null),[e,this.querySelector(`[data-featured-just-added]`)].some(e=>e?.contains(document.activeElement)??!1)&&(this.requestUpdate(),this.updateComplete.then(()=>this.querySelector(`[data-store-surface-strip], [data-featured-section='arrived'] h3`)?.focus()))}prepareSeasonPlaceholder(){let e=this.querySelector(`[data-store-season-body]`);e!==null&&(this.seasonPlaceholderHeight=e.getBoundingClientRect().height||null,e.contains(document.activeElement)&&(this.requestUpdate(),this.updateComplete.then(()=>this.querySelector(`[data-store-surface-strip]`)?.focus())))}startOverdueRefetch(){if(!this.isModalOpen||this.affiliateCode!==null)return;let e=this.cosmetics?.season;if(e){let t=ze(e),n=j();if(!L(e,n))this.seasonSeenAhead=t;else if(this.catalogRefetch.state(t)===`none`){this.prepareSeasonPlaceholder();let r=this.seasonSeenAhead===t&&n-Date.parse(e.endsAt)<3e4;this.catalogRefetch.start([t],r),this.redrawAfterRender()}}let t=this.swap();if(t===null)return;let n=Rt(t),r=j(),i=Date.parse(t.nextSwapAt);if(!zt(t,r)){this.swapSeenAhead=n;return}if(this.catalogRefetch.state(n)===`none`){this.prepareSwapPlaceholder();let e=this.swapSeenAhead===n&&r-i<3e4;this.catalogRefetch.start([n],e),this.redrawAfterRender()}}redrawAfterRender(){this.updateComplete.then(()=>{this.isModalOpen&&this.redrawForCatalogChange()})}catalogUpToDate(){let e=this.cosmetics;if(e===null)return!1;let t=j();if(L(e.season,t)||zt(Lt(e),t)||this.listedPurchasables().some(e=>!R(e.cosmetic,t)))return!1;let n=Date.parse(e.nextChangeAt??``);return!(Number.isFinite(n)&&n<=t)}redrawForCatalogChange(){this.activeTab!==`effects`&&this.selectVisible(this.groupsForTab(this.activeTab));for(let e of this.querySelectorAll(`cosmetic-card`))e.requestUpdate();for(let e of this.querySelectorAll(`effects-grid`))e.requestUpdate();this.requestUpdate()}loadCatalog(){let e=++this.catalogRequest,t=(async()=>{try{return await this.fetchCatalog(e)}finally{e===this.catalogRequest&&(this.settledCatalogRequest=e)}})();return this.catalogLoad=t,t}async catalogSettled(){for(;this.settledCatalogRequest!==this.catalogRequest;)await this.catalogLoad.catch(()=>void 0)}async fetchCatalog(e){let t=await he(),n=M()?await ce(At(t??this.cosmetics)):null;return e===this.catalogRequest&&(this.cosmetics=t??this.cosmetics,this.playPrices=n,t!==null&&!this.seasonDecided&&this.openSettling===0&&(this.land(()=>this.decideColdSeasonTabs()),this.requestUpdate()),this.dealRollover!==null&&(this.featuredSections().deal!==void 0||this.ownedFlashDeal()!==null)&&this.endDealRollover()),t}async refetchAfterSaleEnd(e){let t=this.saleRefetchGeneration;_e();let n=await this.loadCatalog();!this.isModalOpen||t!==this.saleRefetchGeneration||(this.selectVisible(this.groupsForTab(this.activeTab)),this.requestUpdate(),(n===null||xn(this.cosmetics))&&e<bn?(this.saleRetryTimer!==null&&clearTimeout(this.saleRetryTimer),this.saleRetryTimer=setTimeout(()=>{this.saleRetryTimer=null,this.refetchAfterSaleEnd(e+1)},yn)):this.endDealRollover())}renderPreviewAction(e){let t=this.resolvedPurchasables(),n=t.find(t=>t.key===e)??t.flatMap(e=>e.packItems??[]).find(t=>t.key===e&&t.relationship===`purchasable`);return n?this.renderPurchaseAction(n,!1):void 0}renderHeaderSlot(){return E`${this.renderHeader()} ${this.renderSaleBanner()}
    ${this.previewingCosmetic?E`<cosmetic-preview-modal
            .resolved=${this.previewingCosmetic}
            .action=${this.renderPreviewAction(this.previewingCosmetic.key)}
            @close-preview=${()=>{this.previewingCosmetic=null,this.requestUpdate()}}
            @top-up=${()=>{this.previewingCosmetic=null,this.requestUpdate()}}
          ></cosmetic-preview-modal>`:``}`}renderBody(e){if(this.scheduleCatalogEnd(),this.affiliateCode)return this.renderAffiliateGrid();switch(e){case`season`:case`last_chance`:return this.renderSeasonSurface(e);case`featured`:return this.featuredVisible?this.renderFeatured():this.renderPackGrid();case`cosmetics`:return this.renderCosmeticsPanel();case`bundles`:return this.renderBundleGrid();case`effects`:return this.renderEffectGrid();case`subscriptions`:return this.renderSubscriptionGrid();case`tribes`:return this.renderTribeGrid();default:return this.renderPackGrid()}}renderSeasonSurface(e){let t=e===`last_chance`,n=this.cosmetics?.season??null,r=j();if(n!==null&&L(n,r)){let t=ze(n),r=this.catalogRefetch.state(t)===`finished`?this.renderSurfaceError(()=>this.catalogRefetch.retry(t)):this.renderSurfacePlaceholder(_(`store.season_updating`),this.seasonPlaceholderHeight),i=this.lastChanceGroups(`limited`);return E`${this.renderSeasonStrip(e,null)}${i.length>0?E`<div data-store-last-chance-limited>
              ${this.renderSeasonGrid(i,!0)}
            </div>`:C}${r}`}let i=this.seasonAtOpen,a=i!==null&&n?.slug!==i.slug&&Date.parse(i.endsAt)<=r;if(t?a&&this.lastChanceGroups(`all`).length===0:n===null||a&&Date.parse(n.startsAt)>r)return E`${this.renderSeasonStrip(e,null)}${this.renderSurfaceLine(_(`store.season_over`))}`;if(t){let t=this.lastChanceGroups(`all`),i=new Set(t.map(e=>Ue(e[0].cosmetic,n,r))),a=i.size===1?[...i][0]:null;return E`${this.renderSeasonStrip(e,a,i.size>1)}
        <div data-store-season-body>
          ${t.length===0?this.renderSurfaceLine(_(`store.last_chance_empty`)):this.renderSeasonGrid(t,a===null)}
        </div>
        ${this.renderPackDialog()}`}let o=this.lastChanceGroups(`limited`),s=this.seasonTabGroups(),c=s.length>0&&s.every(e=>e.every(e=>e.relationship===`owned`));return E`${this.renderSeasonStrip(e,n.endsAt)}
      <div data-store-season-body>
        ${o.length>0?E`<div data-store-last-chance-section>
                <div class="mx-3 mt-4 border-b border-white/10 pb-2">
                  <h2
                    class="text-sm font-black uppercase tracking-wider text-white/70"
                  >
                    ${_(`store.last_chance`)}
                  </h2>
                </div>
                ${this.renderSeasonGrid(o,!0)}
              </div>`:C}
        ${c?this.renderSurfaceLine(_(`store.season_all_owned`)):C}
        ${s.length>0?this.renderSeasonGrid(s,!1):o.length===0?this.renderSurfaceLine(_(`store.last_chance_empty`)):C}
      </div>
      ${this.renderPackDialog()}`}renderSeasonStrip(e,t,n=!1){let r=e===`last_chance`,i=r?_(`store.last_chance`):this.cosmetics?.season?.name??this.seasonAtOpen?.name??``;return E`<div
      data-store-surface-strip
      data-store-season-header=${e}
      tabindex="-1"
      class="mx-3 mt-3 flex flex-col gap-1 rounded-xl border ${r?`border-white/30`:`border-white/10`} bg-white/5 px-3 py-2 text-sm outline-none sm:flex-row sm:items-center sm:gap-3"
    >
      <div class="min-w-0 sm:flex-1">
        <h2 class="break-words text-base font-black text-white">${i}</h2>
        <p class="font-semibold text-dawn-blue">
          ${_(r?`store.last_chance_intro`:`store.season_intro`)}
        </p>
      </div>
      ${n?E`<span
              data-store-last-chance-mixed
              class="text-xs font-bold uppercase tracking-wider text-dawn-blue"
              >${_(`store.last_chance_mixed`)}</span
            >`:t===null?C:E`<span
                class="flex flex-wrap items-baseline gap-x-2 text-xs font-bold uppercase tracking-wider text-dawn-blue"
              >
                <sale-countdown
                  class="text-base font-black normal-case tracking-normal tabular-nums text-white"
                  format="ends-in"
                  .endsAt=${t}
                ></sale-countdown>
                <span class="font-semibold normal-case"
                  >${_(`store.season_leaves_at`,{date:hn(t)})}</span
                >
              </span>`}
    </div>`}renderSeasonGrid(e,t){return E`<div
      data-store-grid
      class="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      ${this.renderCosmeticCards(e,!1,`block h-full min-w-0`,`card`,!0,!1,t)}
    </div>`}renderSurfaceLine(e){return E`<div
      data-store-surface-line
      class="py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40"
    >
      ${e}
    </div>`}renderSurfacePlaceholder(e,t){return E`<div
      data-store-surface-placeholder
      style=${t===null?C:`height: ${t}px`}
      class="mx-3 mt-3 flex flex-col items-center justify-center gap-3 rounded-xl bg-white/5 p-4 ${t===null?`min-h-56`:``}"
    >
      <div
        aria-busy="true"
        class="h-28 w-full max-w-md animate-pulse rounded-lg bg-white/5"
      ></div>
      <p
        role="status"
        class="text-sm font-bold uppercase tracking-wider text-white/40"
      >
        ${e}
      </p>
    </div>`}renderSurfaceError(e){return E`<div
      data-store-surface-error
      role="alert"
      class="flex flex-col items-center gap-4 p-8 text-center text-red-300"
    >
      <p>${_(`store.load_failed`)}</p>
      <of-ckey
        data-store-surface-retry
        class="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white"
        @click=${()=>{e(),this.requestUpdate()}}
      >
        ${_(`store.retry`)}
      </of-ckey>
    </div>`}renderTribeGrid(){return this.authSettled?E`<tribes-panel
      .userMeResponse=${this.userMeResponse}
    ></tribes-panel>`:E``}renderAffiliateGrid(){return this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_affiliate_items`})}async onOpen(e){this.tracker??=new l,this.tracker.beginPageView(),this.noteOpenSource(e),ae();let t=typeof e?.affiliateCode==`string`?e.affiliateCode:null;this.affiliateCode=t,this.requestedItem=typeof e?.item==`string`?e.item:null,this.requestedItem!==null&&(this.cosmeticsSubTab=vn(this.requestedItem)),(e?.sub===`sale`||e?.sub===`new`)&&(this.cosmeticsSubTab=e.sub);let n=e?.sub===`leaving`;n&&(this.cosmeticsSubTab=`leaving`),e?.sub===`card`&&(this.cosmeticsSubTab=`card`),!this.seasonDecided&&(e?.tab===`season`||e?.tab===`last_chance`)&&(this.wantedSeasonTab=e.tab),this.chooseOpeningTab(e,t),this.noteTab(),this.wantedSeasonTab!==null&&(this.wantedSeasonFrom=this.activeTab);let r=this.settleOpeningCatalog();if(r!==null){this.openSettling++;try{await r}finally{this.openSettling--}}this.land(()=>this.decideColdSeasonTabs()),xn(this.cosmetics)&&this.refetchAfterSaleEnd(0),this.startOverdueRefetch(),this.land(()=>this.decideLeavingTab(n)),this.selectVisible(this.groupsForTab(this.activeTab)),await this.refresh()}settleOpeningCatalog(){let e=Ae()||this.cosmetics===null||M()&&this.playPrices===null?this.loadCatalog():null;return e===null&&this.settledCatalogRequest===this.catalogRequest?null:(async()=>{e!==null&&await e,this.settledCatalogRequest!==this.catalogRequest&&await this.catalogSettled()})()}decideColdSeasonTabs(){if(this.seasonDecided||!this.isModalOpen||this.cosmetics===null)return;this.seasonDecided=!0,this.decideSeasonTabs();let e=this.wantedSeasonTab;this.wantedSeasonTab=null,this.affiliateCode===null&&e!==null&&this.activeTab===this.wantedSeasonFrom&&(e===`season`&&this.seasonVisible?this.setActiveTab(`season`):this.lastChanceVisible&&this.setActiveTab(`last_chance`)),(this.activeTab===`season`&&!this.seasonVisible||this.activeTab===`last_chance`&&!this.lastChanceVisible)&&this.setActiveTab(this.featuredVisible?`featured`:`packs`)}decideLeavingTab(e){!this.leavingDecided&&this.isModalOpen&&(this.leavingDecided=!0,this.leavingVisible=this.affiliateCode===null&&!this.swapSurfacesEnded()&&Z(this.resolvedPurchasables(),this.swap()).length>0),this.cosmeticsSubTab===`leaving`&&!this.leavingVisible&&(this.cosmeticsSubTab=`patterns`,e&&this.activeTab===`cosmetics`&&this.setActiveTab(this.featuredVisible?`featured`:`packs`),this.noteTab())}chooseOpeningTab(e,t){let n=this.firstOnOpen;if(this.firstOnOpen=!1,t===null){let t=this.modalConfig().tabs??[],r=typeof e?.tab==`string`&&t.some(t=>t.key===e.tab),i=typeof e?.sub==`string`||typeof e?.item==`string`;!r&&i?n?this.activeTab=`cosmetics`:this.setActiveTab(`cosmetics`):!r&&n&&(this.activeTab=this.featuredVisible?`featured`:`packs`)}this.activeTab===`featured`&&!this.featuredVisible&&(this.activeTab=`packs`),(this.activeTab===`season`&&!this.seasonVisible||this.activeTab===`last_chance`&&!this.lastChanceVisible)&&(this.activeTab=this.featuredVisible?`featured`:`packs`)}noteOpenSource(e){if(this.openCounted){e?.from!==void 0&&queueMicrotask(()=>this.dropFromParam());return}try{let t=this.openSource!==null;if((!t||e!==void 0)&&(this.openSource=g(e)),t)return;queueMicrotask(()=>{this.openSource===null||this.openCounted||(this.openCounted=!0,this.tracker?.open(this.openSource),this.dropFromParam())})}catch{}}dropFromParam(){try{Be.syncArgs(this.routerName,{from:``})}catch{}}onClose(){this.openSource=null,this.openCounted=!1,this.tracker?.close();let e=this.querySelector(ln);e!==null&&oe.unobserve(e),this.dealRollover=null,this.shownFlashPromotionId=null,this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null,this.clearNewEnd(),this.clearDailyPicksRollover(),this.saleRetryTimer!==null&&clearTimeout(this.saleRetryTimer),this.saleRetryTimer=null,this.saleRefetchGeneration++,this.clearCatalogEnd(),this.catalogRefetch.reset(),this.seasonPlaceholderHeight=null,this.swapPlaceholderHeight=null,this.swapSeenAhead=null,this.seasonSeenAhead=null;for(let e of this.querySelectorAll(`inline-checkout`))e.closeCardModal();this.querySelector(`card-store-grid`)?.closePreview(),this.affiliateCode=null,this.openedPack=null,this.previewingCosmetic=null,this.pages.reset(),this.requestedItem=null,this.selectVisible(this.groupsForTab(this.activeTab))}async refresh(){this.requestUpdate()}};T([w()],$.prototype,`authSettled`,void 0),$=T([v(`store-modal`)],$);export{$ as StoreModal,on as dailyRank,xt as saleCoversEverything,vn as subTabForItem};