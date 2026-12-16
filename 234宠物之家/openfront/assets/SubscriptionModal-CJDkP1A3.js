import{at as e,ct as t,lt as n,nt as r,rt as i}from"./GamePortal-BW28d2IT.js";import{D as a,ot as o,st as s}from"./Auth-BKoew1iA.js";import{U as c,a as l,i as u,it as d,ot as f,r as p,t as m,ut as h}from"./decorate-BfJ8604z.js";import{d as g,l as _}from"./DesktopShell-CuYiUmo-.js";import{n as v,t as y}from"./InGameModal-DIfyC2zU.js";import{D as b,E as x,V as S,c as C}from"./Cosmetics-UusmlCiX.js";import"./PlutoniumIcon-B-vQ116X.js";import"./Button-WVcZ3AAr.js";import{t as w}from"./ProfileMenuModal-CUupYoUk.js";var T=[`free_play.full_game`,`free_play.ranked`,`free_play.custom_lobbies`,`free_play.account`];function E(e,t=!1){let n=[...T,...t?[`free_play.licence_public_lobbies`,`free_play.licence_verified_name`]:[],...g()?[`free_play.ad_free_steam`]:[]];return h`
    <div class="flex flex-col gap-1.5">
      <div class="text-[10px] uppercase tracking-wider text-white/50">
        ${c(e)}
      </div>
      <ul class="flex flex-col gap-1 text-sm text-white/70">
        ${n.map(e=>h`
            <li class="flex gap-2 leading-snug">
              <span class="text-emerald-400 shrink-0" aria-hidden="true"
                >✓</span
              >
              <span>${c(e)}</span>
            </li>
          `)}
      </ul>
    </div>
  `}var D=new Set([`canceled`,`expired`,`incomplete`,`incomplete_expired`,`past_due`,`paused`,`unpaid`]),O=class extends d{constructor(...e){super(...e),this.cosmetic=null,this.steamLicence=!1,this.stacked=null,this.handleManage=async()=>{let e=await s();if(e===!1){await y(c(`account_modal.subscription_portal_failed`));return}window.open(e,`_blank`,`noopener,noreferrer`)},this.handleChangeTier=()=>{this.dispatchEvent(new CustomEvent(`request-close`,{bubbles:!0,composed:!0})),window.location.hash=`modal=store&tab=subscriptions&from=subscription`},this.handleCancel=async()=>{if(await v(this.isSteam()?this.steamText(`account_modal.cancel_subscription_confirm_steam`,`account_modal.cancel_subscription_confirm_steam_no_date`):c(`account_modal.cancel_subscription_confirm`),{heading:c(`account_modal.cancel_subscription`)})){if(!await a()){await y(c(`account_modal.cancel_subscription_failed`));return}await y(this.isSteam()?this.steamText(`account_modal.cancel_subscription_success_steam`,`account_modal.cancel_subscription_success_steam_no_date`):c(`account_modal.cancel_subscription_success`)),o(),this.reloadPage()}},this.reloadPage=()=>{window.location.reload()}}createRenderRoot(){return this}steamText(e,t){let n=this.periodEnd();return n?c(e,{date:n}):c(t)}periodEnd(){return this.sub.currentPeriodEnd?this.sub.currentPeriodEnd.toLocaleDateString(void 0,{year:`numeric`,month:`short`,day:`numeric`}):null}isGranted(){return i(this.sub)}isSteam(){return this.sub.provider===`steam`}renderStatusPill(){let e=`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider border`;if(this.sub.cancelAtPeriodEnd)return h`<span
        class="${e} bg-amber-500/10 border-amber-500/30 text-amber-300"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
        ${c(`account_modal.sub_status_canceling`)}
      </span>`;let t=!D.has(this.sub.status),n=c(`account_modal.sub_status_${this.sub.status}`),r=n.startsWith(`account_modal.sub_status_`)?this.sub.status:n;return h`<span
      class="${e} ${t?`bg-green-500/10 border-green-500/30 text-green-300`:`bg-white/5 border-white/15 text-white/60`}"
    >
      <span
        class="w-1.5 h-1.5 rounded-full ${t?`bg-green-400`:`bg-white/40`}"
      ></span>
      ${r}
    </span>`}renderPeriodLine(e){let t=this.periodEnd();if(!t)return f;if(this.isGranted())return this.renderDateLine(c(`account_modal.sub_granted_perks_end_on`,{tier:e,date:t}),!1);if(!this.sub.cancelAtPeriodEnd){let e=this.pushedLine(t);if(e!==null)return this.renderDateLine(e,!1)}let n=this.sub.cancelAtPeriodEnd?`account_modal.sub_status_canceling_on`:`account_modal.sub_renews_on`;return this.renderDateLine(c(n,{date:t}),this.sub.cancelAtPeriodEnd)}pushedLine(e){switch(n(this.sub)){case`dlc`:return c(`account_modal.sub_next_payment_pushed_dlc`,{date:e});case`base`:return c(`account_modal.sub_next_payment_pushed_base`,{date:e});case`gift`:return c(`account_modal.sub_next_payment_pushed_gift`,{date:e});case null:return null}}renderDateLine(e,t){return h`<div
      class="flex items-center gap-2 text-sm ${t?`text-amber-200/80`:`text-white/50`}"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="8" y1="3" x2="8" y2="7" />
        <line x1="16" y1="3" x2="16" y2="7" />
      </svg>
      <span>${e}</span>
    </div>`}renderPerk(e,t){return h`
      <div
        class="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2.5"
      >
        <plutonium-icon .size=${24}></plutonium-icon>
        <div class="flex flex-col min-w-0">
          <span class="text-sm font-bold text-white leading-tight"
            >${e.toLocaleString()}</span
          >
          <span
            class="text-[10px] uppercase tracking-wider text-white/50 leading-tight"
            >${c(t)}</span
          >
        </div>
      </div>
    `}renderManageOnWeb(){return h`
      <p class="text-[11px] text-center text-white/40 leading-snug">
        ${c(`account_modal.manage_subscription_on_web`)}
      </p>
    `}renderGrantedNote(t){return e(this.sub)?h`
      <div class="flex flex-col gap-3">
        <p class="text-[11px] text-center text-white/40 leading-snug">
          ${c(`account_modal.sub_granted_from_purchase`,{tier:t})}
        </p>
        ${E(`free_play.after_grant_heading`,this.steamLicence)}
      </div>
    `:h`
        <p class="text-[11px] text-center text-white/40 leading-snug">
          ${c(`account_modal.sub_granted_indefinite`)}
        </p>
      `}renderSteamActions(){let e=h`<o-button
      class="flex-1 min-w-[8rem]"
      variant="secondary"
      width="block"
      size="md"
      translationKey="account_modal.manage_subscription"
      @click=${this.handleManage}
    ></o-button>`;return this.sub.cancelAtPeriodEnd?h`<div class="flex flex-col gap-2">
        ${e}
        <p class="text-[11px] text-center text-white/40 leading-snug">
          ${this.steamText(`account_modal.manage_subscription_on_steam_ending`,`account_modal.manage_subscription_on_steam_ending_no_date`)}
        </p>
      </div>`:h`
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          ${f}
          ${e}
        </div>
        ${h`<p
      class="text-[11px] text-center text-white/40 leading-snug"
    >
      ${c(`account_modal.manage_subscription_on_steam_no_tier_change`)}
    </p>`}
        <of-ckey
          @click=${this.handleCancel}
          class="self-center text-[11px] font-bold uppercase tracking-widest text-white/30 hover:text-red-400 transition-colors py-1 cursor-pointer"
        >
          ${c(`account_modal.cancel_subscription`)}
        </of-ckey>
      </div>
    `}billingHidden(){return!this.isGranted()&&S()}renderActions(e){if(this.isGranted())return this.renderGrantedNote(e);if(this.isSteam())return this.renderSteamActions();let t=_();return this.sub.status===`past_due`?h`
        <div class="flex flex-col gap-2">
          <p class="text-sm text-amber-200/80 leading-snug">
            ${c(`account_modal.sub_past_due_note`,{tier:e})}
          </p>
          ${t?this.renderManageOnWeb():h`<o-button
                  variant="primary"
                  width="block"
                  size="md"
                  translationKey="store.manage_billing"
                  @click=${this.handleManage}
                ></o-button>`}
        </div>
      `:this.sub.cancelAtPeriodEnd?t?this.renderManageOnWeb():h`
        <o-button
          variant="primary"
          width="block"
          size="md"
          translationKey="account_modal.reactivate_subscription"
          @click=${this.handleManage}
        ></o-button>
      `:h`
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          <o-button
            class="flex-1 min-w-[8rem]"
            variant="primary"
            width="block"
            size="md"
            translationKey="account_modal.change_tier"
            @click=${this.handleChangeTier}
          ></o-button>
          ${t?f:h`<o-button
                  class="flex-1 min-w-[8rem]"
                  variant="secondary"
                  width="block"
                  size="md"
                  translationKey="account_modal.manage_subscription"
                  @click=${this.handleManage}
                ></o-button>`}
        </div>
        ${t?this.renderManageOnWeb():f}
        <of-ckey
          @click=${this.handleCancel}
          class="self-center text-[11px] font-bold uppercase tracking-widest text-white/30 hover:text-red-400 transition-colors py-1 cursor-pointer"
        >
          ${c(`account_modal.cancel_subscription`)}
        </of-ckey>
      </div>
    `}paidSummary(e){let t=this.periodEnd();if(t===null||this.sub.cancelAtPeriodEnd||D.has(this.sub.status)||n(this.sub)!==null)return null;let r=S()?void 0:this.cosmetic?.product?.price;return[e,c(`account_modal.sub_next_payment`,{date:t}),...r?[c(`account_modal.sub_price_monthly`,{price:r})]:[]].join(` · `)}giftSummary(t){let n=this.periodEnd(),r=this.cosmetic?.dailyHardCurrency??0;return[e(this.sub)?c(`account_modal.sub_gift_from_steam`,{tier:t}):c(`account_modal.sub_gift_free`,{tier:t}),...n?[c(`account_modal.sub_gift_ends`,{date:n})]:[],...r>0?[c(`account_modal.sub_gift_daily`,{amount:r.toLocaleString()})]:[]].join(` · `)}renderStacked(e){let t=this.stacked===`paid`?this.paidSummary(e):this.giftSummary(e);return h`
      <div
        class="rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-5 flex flex-col gap-4"
      >
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div class="text-base font-bold text-white leading-snug min-w-0">
            ${t??e}
          </div>
          ${this.renderStatusPill()}
        </div>
        ${t===null?this.renderPeriodLine(e):f}
        ${this.stacked===`paid`&&!this.billingHidden()?h`<div class="border-t border-white/10 pt-4">
                ${this.renderActions(e)}
              </div>`:f}
      </div>
    `}render(){let{sub:e,cosmetic:t}=this,n=b(`subscriptions`,t?.name??e.tier);return this.stacked===null?h`
      <div class="flex flex-col gap-4">
        <div
          class="rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-5 flex flex-col gap-4"
        >
          <div class="flex items-start justify-between gap-3 flex-wrap">
            <div class="flex flex-col gap-1 min-w-0">
              <div class="text-xl font-bold text-white leading-tight">
                ${n}
              </div>
              ${t?.product?.price&&!S()?h`<div class="text-sm text-white/50">
                      ${c(`account_modal.sub_price_monthly`,{price:t.product.price})}
                    </div>`:``}
            </div>
            ${this.renderStatusPill()}
          </div>

          ${t?.description?h`<p class="text-sm text-white/70 leading-relaxed">
                  ${t.description}
                </p>`:``}
          ${t?h`<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${this.renderPerk(t.hardCurrencySignupBonus,`cosmetics.per_month`)}
                  ${this.renderPerk(t.dailyHardCurrency,`cosmetics.per_day`)}
                </div>`:``}
          ${this.renderPeriodLine(n)}
          ${this.billingHidden()?f:h`<div class="border-t border-white/10 pt-4">
                  ${this.renderActions(n)}
                </div>`}
        </div>
      </div>
    `:this.renderStacked(n)}};m([u({type:Object})],O.prototype,`sub`,void 0),m([u({type:Object})],O.prototype,`cosmetic`,void 0),m([u({type:Boolean})],O.prototype,`steamLicence`,void 0),m([u({type:String})],O.prototype,`stacked`,void 0),O=m([l(`subscription-panel`)],O);var k=class extends w{constructor(...e){super(...e),this.routerName=`subscription`,this.titleKey=`subscription_modal.title`,this.cosmetics=null}renderSignedIn(e){let n=e.player.pastDueSubscription,i=t(e.player)??(n?{tier:n.tier,status:`past_due`,currentPeriodEnd:null,cancelAtPeriodEnd:!1,provider:`stripe`}:null),a=r(e.player);if(!i&&!a)return h`
        <div class="p-6">
          <div
            class="bg-white/5 rounded-xl border border-white/10 p-8 text-center flex flex-col items-center gap-4"
          >
            <p class="text-white/60 text-sm">
              ${c(`subscription_modal.none`)}
            </p>
            <div class="w-full text-left rounded-lg bg-white/5 px-4 py-3">
              ${e.steamLicence?E(`free_play.licence_heading`,!0):E(`free_play.free_heading`)}
            </div>
            ${S()?f:h`<o-button
                    variant="primary"
                    size="md"
                    translationKey="subscription_modal.browse"
                    @click=${()=>{this.close(),window.location.hash=`modal=store&tab=subscriptions&from=subscription`}}
                  ></o-button>`}
          </div>
        </div>
      `;let o=i!==null&&a!==null,s=(t,n)=>h`
      <subscription-panel
        .sub=${t}
        .cosmetic=${x(this.cosmetics,t.tier)}
        .steamLicence=${e.steamLicence}
        .stacked=${o?n:null}
        @request-close=${()=>this.close()}
      ></subscription-panel>
    `;return h`
      <div class="custom-scrollbar mr-1">
        <div class="p-6 flex flex-col gap-4">
          ${i?s(i,`paid`):``} ${a?s(a,`gift`):``}
        </div>
      </div>
    `}onOpenExtra(){C().then(e=>{this.cosmetics=e})}};m([p()],k.prototype,`cosmetics`,void 0),k=m([l(`subscription-modal`)],k);export{k as SubscriptionModal};