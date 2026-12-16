import{Bt as e,R as t,ct as n,n as r}from"./Auth-BKoew1iA.js";import{U as i,a,i as o,it as s,r as c,t as l,ut as u}from"./decorate-BfJ8604z.js";import{t as d}from"./InGameModal-DIfyC2zU.js";import{A as f,D as p,M as m,N as h,P as g,S as _,a as v,h as y,j as b,lt as x,st as S}from"./Cosmetics-UusmlCiX.js";import"./CapIcon-Ba1w7fvr.js";import"./PlutoniumIcon-B-vQ116X.js";import{in as C}from"./port-Dgdz_BLL.js";var w=class extends s{constructor(...e){super(...e),this.palettes={},this.selected=new Set,this.busy=!1,this.quoted=null,this.shownAmount=0,this.onDone=()=>{},this.priceEndTimer=null,this.priceEndOffset=0,this.stopClockWatch=null,this.inFlight=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.selected=new Set(this.offer.remaining),this.stopClockWatch=b(()=>{m(this.priceEndOffset)&&(this.requestUpdate(),this.schedulePriceEnd())})}disconnectedCallback(){super.disconnectedCallback(),this.stopClockWatch?.(),this.stopClockWatch=null,this.clearPriceEnd()}updated(e){super.updated(e),e.has(`pattern`)&&this.schedulePriceEnd()}schedulePriceEnd(){if(this.clearPriceEnd(),!this.isConnected)return;let e=g();this.priceEndOffset=h();let t=Math.min(...[this.pattern.availableUntil,this.pattern.promotion?.endsAt].map(e=>e===void 0?NaN:Date.parse(e)).filter(t=>t>e));Number.isFinite(t)&&(this.priceEndTimer=setTimeout(()=>{this.priceEndTimer=null,this.requestUpdate(),this.schedulePriceEnd()},Math.min(t-e,2**31-1)))}clearPriceEnd(){this.priceEndTimer!==null&&clearTimeout(this.priceEndTimer),this.priceEndTimer=null}get currency(){return this.offer.currencyType}selectionKey(){return[...this.selected].sort().join(`,`)}price(){let e=f(this.pattern,this.currency);if(e===null)return null;let t=e.price,n=e.listPrice??t,r=this.offer.remaining.every(e=>this.selected.has(e)),i=S(n,t,this.selected.size,r);return this.quoted!==null&&this.quoted.key===this.selectionKey()?{...i,amount:this.quoted.amount}:i}toggle(e){if(this.busy)return;let t=new Set(this.selected);t.has(e)?t.delete(e):t.add(e),this.selected=t}finish(e){this.remove(),this.onDone(e)}dismiss(){this.busy||this.finish(`closed`)}async buy(){if(!(this.busy||this.selected.size===0)){if(this.price()===null){this.requestUpdate();return}this.busy=!0,this.inFlight=this.purchase().finally(()=>{this.busy=!1,this.inFlight=null}),await this.inFlight}}async repriceFromCatalog(){let e=(await _())?.patterns[this.pattern.name];e!==void 0&&(this.pattern=e)}async purchase(){let t=this.offer.remaining.filter(e=>this.selected.has(e)),a=this.selectionKey(),o=this.boughtAs,s=await n(this.pattern.name,t,this.currency,{expectedAmount:this.shownAmount,platform:e()},()=>r()===o);if(s.ok){await d(i(`store.colour_set.success`,{count:t.length,name:p(`territory_patterns.pattern`,this.pattern.name)})),this.finish(`bought`);return}switch(s.code){case`price_changed`:{this.quoted=s.amount===void 0?null:{key:a,amount:s.amount};let e=this.repriceFromCatalog();await d(i(`store.price_changed`)),await e;return}case`not_available`:{let e=_();await d(y(s.refusal,p(`territory_patterns.pattern`,this.pattern.name))),await e,this.finish(`closed`);return}case`offer_unavailable`:await d(i(`store.colour_set.expired`)),this.finish(`closed`);return;case`insufficient_balance`:await d(i(`store.colour_set.insufficient`)),this.finish(`closed`);return;case`debt`:await d(i(`store.pack_debt`,{debt:s.debt})),this.finish(`closed`);return;case`cancelled`:{let e=await v(o);await d(i(e)),e===`store.account_changed`?this.finish(`bought`):e===`store.login_required`&&this.finish(`closed`);return}case`unconfirmed`:await d(i(`store.colour_set.unconfirmed`)),this.finish(`bought`);return;case`already_owned`:await d(i(`store.already_owned`)),this.finish(`bought`);return;default:await d(i(`store.purchase_failed`));return}}render(){let e=this.price(),{amount:t,listAmount:n,percentOff:r}=e??{amount:0,listAmount:0,percentOff:0};this.shownAmount=t;let a=this.selected.size,o=this.offer.remaining.every(e=>this.selected.has(e)),s=p(`territory_patterns.pattern`,this.pattern.name),c=this.currency===`hard`?u`<plutonium-icon .size=${20}></plutonium-icon>`:u`<cap-icon .size=${20}></cap-icon>`;return u`
      <div
        class="fixed inset-0 z-[10020] flex items-center justify-center bg-black/80"
        @click=${e=>{e.target===e.currentTarget&&this.dismiss()}}
      >
        <div
          role="dialog"
          aria-modal="true"
          class="relative mx-4 max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-500/50 bg-surface p-6 shadow-2xl"
        >
          <h2 class="mb-1 text-lg font-bold text-white">
            ${i(`store.colour_set.title`,{name:s})}
          </h2>
          <p class="mb-4 text-sm text-white/70">
            ${i(`store.colour_set.subtitle`)}
          </p>
          <div class="mb-4 grid grid-cols-3 gap-2">
            ${this.offer.remaining.map(e=>u`<label
                  class="flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-2 ${this.selected.has(e)?`border-amber-400 bg-amber-400/10`:`border-white/10 bg-white/5`}"
                >
                  ${C({name:this.pattern.name,patternData:this.pattern.pattern,colorPalette:this.palettes[e]},64,64)}
                  <span class="flex items-center gap-1 text-xs text-white">
                    <input
                      type="checkbox"
                      data-offer-colour=${e}
                      .checked=${this.selected.has(e)}
                      ?disabled=${this.busy}
                      @change=${()=>this.toggle(e)}
                    />
                    ${p(`territory_patterns.color_palette`,e)}
                  </span>
                </label>`)}
          </div>
          ${e===null?u`<p
                  data-offer-unavailable
                  class="mb-5 text-sm font-bold text-white/70"
                >
                  ${i(`store.colour_set.unavailable`,{name:s})}
                </p>`:u`<p
                    data-offer-label
                    class="mb-1 text-sm font-bold text-amber-300"
                  >
                    ${o?i(`store.colour_set.all_off`,{count:a,percent:r}):i(`store.colour_set.each_off`,{percent:r})}
                  </p>
                  <p
                    data-offer-price
                    class="mb-5 flex items-center gap-2 text-lg font-black text-white"
                  >
                    ${c}<span>${t.toLocaleString()}</span>
                    ${a>0&&n>t?u`<s
                            class="text-sm font-semibold text-white/55 decoration-aquarius decoration-2"
                            ><span class="sr-only"
                              >${i(`store.sale_was`)} </span
                            >${n.toLocaleString()}</s
                          >`:``}
                  </p>`}
          <div class="flex gap-3">
            <of-ckey
              data-offer-dismiss
              ?disabled=${this.busy}
              @click=${()=>this.dismiss()}
              class="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white/60 transition-all hover:bg-white/10 hover:text-white/80 disabled:pointer-events-none disabled:opacity-50"
            >
              ${i(`store.colour_set.no_thanks`)}
            </of-ckey>
            <of-ckey
              data-offer-buy
              ?disabled=${a===0||this.busy||e===null}
              @click=${()=>void this.buy()}
              class="flex-1 rounded-xl border-0 bg-amber-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-amber-700 disabled:pointer-events-none disabled:opacity-50"
            >
              ${i(`store.colour_set.buy`,{count:a})}
            </of-ckey>
          </div>
        </div>
      </div>
    `}};l([o({attribute:!1})],w.prototype,`offer`,void 0),l([o({attribute:!1})],w.prototype,`pattern`,void 0),l([o({attribute:!1})],w.prototype,`palettes`,void 0),l([o({attribute:!1})],w.prototype,`boughtAs`,void 0),l([c()],w.prototype,`selected`,void 0),l([c()],w.prototype,`busy`,void 0),l([c()],w.prototype,`quoted`,void 0),w=l([a(`colour-set-offer-dialog`)],w);var T=()=>document.querySelector(`colour-set-offer-dialog`);async function E(){for(let e=T();e?.inFlight;e=T())await e.inFlight}async function D(){return await E(),`closed`}async function O(e,t,n,r){await E(),T()?.dismiss();let i=document.createElement(`colour-set-offer-dialog`);return i.offer=e,i.pattern=t,i.palettes=n,i.boughtAs=r,new Promise(e=>{i.onDone=e,document.body.appendChild(i)})}async function k(e,n,r,i,a){let o=await t();if(o===!1)return D();let s=x(o,e.name,i);return s===null||s.currencyType!==n?D():O(s,e,r,a)}export{w as ColourSetOfferDialog,k as offerColourSetAfterPurchase,O as showColourSetOffer};