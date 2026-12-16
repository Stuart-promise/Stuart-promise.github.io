import{it as e,t}from"./GamePortal-BW28d2IT.js";import{A as n,at as r,k as i,ot as a}from"./Auth-BKoew1iA.js";import{U as o,a as s,i as c,it as l,r as u,t as d,ut as f}from"./decorate-BfJ8604z.js";import{t as p}from"./InGameModal-DIfyC2zU.js";import"./CapIcon-Ba1w7fvr.js";import"./PlutoniumIcon-B-vQ116X.js";import{Sn as m}from"./port-Dgdz_BLL.js";import"./Button-WVcZ3AAr.js";var h=class extends l{constructor(...e){super(...e),this.rewards=[],this.signedIn=!1,this.claiming=!1}createRenderRoot(){return this}emitChanged(e){this.dispatchEvent(new CustomEvent(`rewards-changed`,{detail:e,bubbles:!0,composed:!0}))}async handleClaim(t){if(!this.claiming){this.claiming=!0;try{let i=await n(t.id);if(i===!1){await p(o(`account_modal.claim_failed`));return}if(a(),i!==`not_found`&&`held`in i){let n=await r(),a=n===!1?this.rewards:n.player.rewards??[];this.emitChanged({currency:n===!1?null:n.player.currency??null,rewards:a.map(n=>n.id===t.id&&e(n)?{...n,held:i.held}:n)});return}if(i===`not_found`){let e=await r();this.emitChanged({currency:e===!1?null:e.player.currency??null,rewards:e===!1?this.rewards.filter(e=>e.id!==t.id):e.player.rewards??[]});return}this.emitChanged({currency:i.currency,rewards:this.rewards.filter(e=>e.id!==t.id),claimed:1})}finally{this.claiming=!1}}}async handleClaimAll(){if(!this.claiming){this.claiming=!0;try{let e=await i();if(e===!1){await p(o(`account_modal.claim_failed`));return}a(),this.emitChanged({currency:e.currency,rewards:e.held,claimed:e.claimed.length})}finally{this.claiming=!1}}}formatAmount(e){try{return BigInt(e).toLocaleString()}catch{return e}}rewardLabel(e){let t=m(e.reason);return t===void 0?e.note?e.note:e.reason===`subscription_signup_bonus`?o(`account_modal.reward_signup_bonus`):e.reason===`subscription_monthly_bonus`?o(`account_modal.reward_monthly_bonus`):e.reason===`subscription_daily`?o(`account_modal.reward_daily`):e.reason:o(t)}renderReward(t){let n=t.currencyType===`hard`;return f`
      <div
        class="flex items-center justify-between gap-4 p-3 rounded-lg bg-white/5 border border-white/10"
      >
        <div class="flex items-center gap-3 min-w-0">
          ${n?f`<plutonium-icon .size=${20}></plutonium-icon>`:f`<cap-icon .size=${20}></cap-icon>`}
          <div class="flex flex-col min-w-0">
            <span
              class="text-sm font-bold ${n?`text-green-400`:`text-amber-700`}"
              >+${this.formatAmount(t.amount)}</span
            >
            <span class="text-xs text-white/60 truncate"
              >${this.rewardLabel(t)}</span
            >
          </div>
        </div>
        ${e(t)?f`<o-button
                variant="primary"
                size="xs"
                translationKey="account_modal.claim"
                .disable=${this.claiming}
                @click=${()=>this.handleClaim(t)}
              ></o-button>`:f`<span
                data-reward-held
                class="shrink-0 text-xs font-bold text-white/60 text-right"
                >${t.held===`trust`?o(`account_modal.reward_held_trust`):``}</span
              >`}
      </div>
    `}trustNoteKey(){let e=t.isOnGamePortal();return this.signedIn?e?`account_modal.reward_held_trust_info_crazygames`:`account_modal.reward_held_trust_info`:e?`account_modal.reward_held_trust_info_signed_out_crazygames`:`account_modal.reward_held_trust_info_signed_out`}otherHoldNoteKey(){return`account_modal.reward_held_other_info`}renderHeldNotes(){let t=this.rewards.filter(t=>!e(t)),n=new Set;return t.some(e=>e.held===`trust`)&&n.add(this.trustNoteKey()),t.some(e=>e.held!==`trust`)&&n.add(this.otherHoldNoteKey()),[...n].map(e=>f`<p data-reward-held-note class="mt-3 text-xs text-white/60">
          ${o(e)}
        </p>`)}render(){if(this.rewards.length===0)return f``;let t=this.rewards.filter(e);return f`
      <div class="bg-white/5 rounded-xl border border-white/10 p-6">
        <div class="flex items-center justify-between gap-4 mb-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2">
            <span>🎁</span>
            ${o(`account_modal.unclaimed_rewards`)}
          </h3>
          ${t.length>1?f`<o-button
                  variant="primary"
                  size="xs"
                  translationKey="account_modal.claim_all"
                  .disable=${this.claiming}
                  @click=${this.handleClaimAll}
                ></o-button>`:``}
        </div>
        <div class="flex flex-col gap-2">
          ${this.rewards.map(e=>this.renderReward(e))}
        </div>
        ${this.renderHeldNotes()}
      </div>
    `}};d([c({type:Array})],h.prototype,`rewards`,void 0),d([c({type:Boolean})],h.prototype,`signedIn`,void 0),d([u()],h.prototype,`claiming`,void 0),h=d([s(`rewards-panel`)],h);