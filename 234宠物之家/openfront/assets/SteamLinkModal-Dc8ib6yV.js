const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./port-Dgdz_BLL.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css"])))=>i.map(i=>d[i]);
import{at as e,ot as t,u as n}from"./Auth-BKoew1iA.js";import{I as r,U as i,a,t as o,ut as s}from"./decorate-BfJ8604z.js";import{t as c}from"./preload-helper-kNaey6uv.js";import{Fr as l,Ir as u,tr as d}from"./port-Dgdz_BLL.js";import{a as f,c as p,i as m,l as h,o as g,r as _,s as v,t as y}from"./SteamLink-D9vdDiVz.js";function b(){return c(()=>import(`./port-Dgdz_BLL.js`).then(e=>e.n),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30]),import.meta.url)}var x;function S(){let e=i(`steam_link_modal.login_required`);b().then(()=>customElements.whenDefined(`heads-up-message`)).then(()=>r(e,`red`)).catch(()=>{})}var C={account_already_has_steam:`steam_link_modal.reason_account_already_has_steam`,steam_linked_elsewhere:`steam_link_modal.reason_steam_linked_elsewhere`,steam_has_progress:`steam_link_modal.reason_steam_has_progress`,expired:`steam_link_modal.reason_expired`,rate_limited:`steam_link_modal.reason_rate_limited`,discard_blocked:`steam_link_modal.reason_discard_blocked`,discard_blocked_paid:`steam_link_modal.reason_discard_blocked_paid`,discard_deferred:`steam_link_modal.reason_discard_deferred`,offer_unavailable:`steam_link_modal.reason_offer_unavailable`,offer_invalid:`steam_link_modal.reason_offer_unavailable`,account_is_guest:`steam_link_modal.reason_offer_unavailable`,discard_not_linked:`steam_link_modal.reason_discard_not_linked`},w=`common.error_generic`,T=new Set([`discard_deferred`,`rate_limited`,`failed`]);function E(e){return e!==!1&&!d(e)}function D(e,t){let n=C[e??``]??w;return e===`rate_limited`?i(n,{seconds:t??0}):i(n)}var O=`flex-1 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none border-0`,k=x=class extends u{constructor(...e){super(...e),this.mode=`token`,this.loadState=`loading`,this.redeemState=`idle`,this.failureReason=null,this.retryAfterSeconds=null,this.token=null,this.personaName=null,this.username=null,this.code=null,this.codeDraft=``,this.codeError=null,this.conflict=null,this.conflictAnswered=!1,this.requestId=0}modalConfig(){return{maxWidth:`480px`}}renderHeaderSlot(){return l({title:i(`steam_link_modal.title`),onBack:()=>this.close(),ariaLabel:i(`common.back`)})}async needsAccountLogin(){return await n()?E(await e()):!0}routeToAccountLogin(e){this.requestId++,e.kind===`token`?h(e.token):p(),this.isOpen()&&this.close(),S(),window.location.hash=`modal=account`}async openWithToken(e){if(await this.needsAccountLogin()){this.routeToAccountLogin({kind:`token`,token:e});return}this.mode=`token`,this.token=e,this.open()}async openForCodeEntry(){if(await this.needsAccountLogin()){this.routeToAccountLogin({kind:`code_entry`});return}this.mode=`code`,this.token=null,this.open()}async openForConflict(e){this.mode=`conflict`,this.token=null,this.conflict=e,this.open()}onOpen(){let t=++this.requestId;if(this.mode!==`conflict`&&(this.conflict=null),this.conflictAnswered=!1,this.redeemState=`idle`,this.failureReason=null,this.retryAfterSeconds=null,this.personaName=null,this.username=null,this.mode===`code`){this.loadState=`code_entry`,this.code=null,this.codeDraft=``,this.codeError=null;return}if(this.mode===`conflict`){this.loadState=`loading`,this.personaName=this.conflict?.personaName??null,e().then(e=>{if(t===this.requestId){if(e===!1||E(e)){this.loadState=`load_error`,this.requestUpdate();return}this.username=e.player.username??e.player.publicId,this.loadState=`ready`,this.requestUpdate()}});return}this.loadState=`loading`;let n=this.token;if(n===null){this.loadState=`load_error`;return}Promise.all([_(n),e()]).then(([e,r])=>{if(t===this.requestId){if(E(r)){this.routeToAccountLogin({kind:`token`,token:n});return}if(!e.ok||r===!1){this.loadState=`load_error`,this.requestUpdate();return}this.personaName=e.personaName,this.username=r.player.username??r.player.publicId,this.loadState=`ready`,this.requestUpdate()}})}onClose(){this.conflict!==null&&!this.conflictAnswered&&this.mode!==`conflict`&&y(`cancel`),this.conflict=null,this.conflictAnswered=!1,this.token=null,this.code=null,this.codeDraft=``,this.codeError=null,this.requestId++}handleCodeInput(e){this.codeDraft=e.target.value}handleCodeSubmit(){let t=f(this.codeDraft);if(!m(t)){this.codeError=i(`steam_link_modal.invalid_code`),this.requestUpdate();return}let n=this.requestId;this.code=t,this.codeError=null,this.loadState=`loading`,this.requestUpdate(),e().then(e=>{if(n===this.requestId){if(E(e)){this.routeToAccountLogin({kind:`code_entry`});return}if(e===!1){this.loadState=`load_error`,this.requestUpdate();return}this.personaName=null,this.username=e.player.username??e.player.publicId,this.loadState=`ready`,this.requestUpdate()}})}async handleConfirm(){if(this.loadState!==`ready`||this.redeemState===`redeeming`||this.redeemState===`success`)return;let e;if(this.mode===`code`){let t=this.code;if(t===null)return;e=()=>v(t)}else{let t=this.token;if(t===null)return;e=()=>g(t)}let n=this.requestId;this.redeemState=`redeeming`,this.failureReason=null,this.retryAfterSeconds=null,this.requestUpdate();let r=await e();if(r.ok&&t(),n!==this.requestId)return;if(r.ok){this.redeemState=`success`,this.requestUpdate();return}let i=r.conflict;if(i!==void 0&&i.discardable){this.showConflict(i.account),this.requestUpdate();return}let a=i!==void 0&&!i.discardable?x.blockedReasonKey(i.block):r.reason,o=r.retryAfterSeconds??null;this.mode===`code`?(this.loadState=`code_entry`,this.codeError=D(a,o),this.redeemState=`idle`,this.failureReason=null,this.retryAfterSeconds=null):(this.redeemState=`failed`,this.failureReason=a,this.retryAfterSeconds=o),this.requestUpdate()}static blockedReasonKey(e){return e===`paid`?`discard_blocked_paid`:`discard_blocked`}showConflict(e){this.conflict=e,this.conflictAnswered=!1,this.personaName=e.personaName??this.personaName,this.redeemState=`idle`,this.failureReason=null,this.retryAfterSeconds=null}conflictPhase(){return this.redeemState===`redeeming`?`deleting`:this.conflictAnswered?`spent`:this.loadState===`ready`?`ready`:`naming`}async handleDiscard(){if(this.conflict===null||this.conflictPhase()!==`ready`)return;let e=this.requestId;this.conflictAnswered=!0,this.redeemState=`redeeming`,this.failureReason=null,this.retryAfterSeconds=null,this.requestUpdate();let n=await y(`discard`);if(n.ok&&t(),e!==this.requestId)return;if(n.ok&&n.linked){this.conflict=null,this.redeemState=`success`,this.requestUpdate();return}let r;r=n.ok?`discard_not_linked`:n.reason===`discard_blocked`?x.blockedReasonKey(n.block):n.reason,this.redeemState=`failed`,this.failureReason=r,this.retryAfterSeconds=n.ok?null:n.retryAfterSeconds??null,this.conflictAnswered=!T.has(r),this.requestUpdate()}handleDeclineConflict(){this.conflictAnswered=!0,this.mode!==`conflict`&&y(`cancel`),this.close()}renderBody(){if(this.loadState===`load_error`)return s`
        <div class="flex flex-col gap-4 p-6 text-center">
          <p
            class="steam-link-load-error-text text-red-300 text-sm font-medium"
          >
            ${this.mode===`token`?i(`steam_link_modal.load_error`):i(`steam_link_modal.load_error_code`)}
          </p>
          <of-ckey
            class="${O} bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white/80"
            @click=${()=>this.close()}
          >
            ${i(`common.close`)}
          </of-ckey>
        </div>
      `;if(this.redeemState===`success`)return s`
        <div class="flex flex-col gap-4 p-6 text-center">
          <p class="text-white/90 text-sm font-medium">
            ${i(`steam_link_modal.success`)}
          </p>
          <of-ckey
            class="${O} bg-malibu-blue text-white hover:bg-aquarius"
            @click=${()=>this.close()}
          >
            ${i(`common.close`)}
          </of-ckey>
        </div>
      `;if(this.conflict!==null){let e=this.conflict,t=this.conflictPhase(),n=t===`naming`?`…`:this.username??``,r=e.createdAt===null?null:new Date(e.createdAt),a=r===null||Number.isNaN(r.getTime())?null:r.toLocaleDateString(),o=e.gamesPlayedCapped?i(`steam_link_modal.conflict_games_capped`,{games:e.gamesPlayed}):i(`steam_link_modal.conflict_games`,{games:e.gamesPlayed});return s`
        <div class="flex flex-col gap-4 p-6">
          <p class="text-white text-base font-medium text-center">${e.personaName===null?i(`steam_link_modal.conflict_prompt_no_persona`):i(`steam_link_modal.conflict_prompt`,{persona:e.personaName})}</p>
          <p class="text-white/70 text-sm text-center">
            ${i(`steam_link_modal.conflict_explain`)}
          </p>
          <div
            class="steam-link-conflict-account flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center"
          >
            <span class="text-white text-sm font-semibold"
              >${e.username??e.publicId}</span
            >
            <span class="text-white/50 text-xs">
              ${o}${a===null?``:` · ${a}`}
            </span>
          </div>
          <p class="text-white/70 text-sm text-center">
            ${i(`steam_link_modal.conflict_keep`,{username:n})}
          </p>
          <p class="text-red-400 text-sm text-center font-medium">
            ${i(`steam_link_modal.conflict_warning`)}
          </p>
          ${this.redeemState===`failed`?s`<p class="text-red-400 text-sm text-center">
                  ${D(this.failureReason,this.retryAfterSeconds)}
                </p>`:null}
          <div class="flex gap-3">
            <of-ckey
              class="steam-link-cancel-btn ${O} bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white/80"
              ?disabled=${t===`deleting`}
              @click=${()=>t===`spent`?this.close():this.handleDeclineConflict()}
            >
              ${i(t===`spent`?`common.close`:`common.cancel`)}
            </of-ckey>
            ${t===`spent`?null:s`<of-ckey
                    class="steam-link-discard-btn ${O} bg-red-500/90 text-white hover:bg-red-500"
                    ?disabled=${t!==`ready`}
                    @click=${()=>this.handleDiscard()}
                  >
                    ${i(t===`deleting`?`steam_link_modal.conflict_deleting`:`steam_link_modal.conflict_confirm`)}
                  </of-ckey>`}
          </div>
        </div>
      `}if(this.loadState===`code_entry`)return s`
        <div class="flex flex-col gap-4 p-6">
          <p class="text-white text-sm text-center">
            ${i(`steam_link_modal.code_prompt`)}
          </p>
          <input
            type="text"
            class="steam-link-code-input w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-center tracking-widest uppercase placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-malibu-blue/50 focus:border-malibu-blue/50 transition-all font-medium"
            placeholder=${i(`steam_link_modal.code_placeholder`)}
            .value=${this.codeDraft}
            @input=${e=>this.handleCodeInput(e)}
            @keydown=${e=>{e.key===`Enter`&&this.handleCodeSubmit()}}
          />
          ${this.codeError?s`<p class="text-red-400 text-sm text-center">
                  ${this.codeError}
                </p>`:null}
          <div class="flex gap-3">
            <of-ckey
              class="steam-link-cancel-btn ${O} bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white/80"
              @click=${()=>this.close()}
            >
              ${i(`common.cancel`)}
            </of-ckey>
            <of-ckey
              class="steam-link-code-submit-btn ${O} bg-malibu-blue text-white hover:bg-aquarius"
              @click=${()=>this.handleCodeSubmit()}
            >
              ${i(`steam_link_modal.code_submit`)}
            </of-ckey>
          </div>
        </div>
      `;let e=this.loadState===`ready`,t=e?this.username??``:`…`,n=e&&this.personaName===null?i(`steam_link_modal.confirm_prompt_no_persona`,{username:t}):i(`steam_link_modal.confirm_prompt`,{persona:e?this.personaName:`…`,username:t}),r=!e||this.redeemState===`redeeming`,a=this.redeemState===`redeeming`?i(`steam_link_modal.linking`):i(`steam_link_modal.confirm`);return s`
      <div class="flex flex-col gap-6 p-6">
        <p class="text-white text-lg font-medium text-center">${n}</p>
        ${this.redeemState===`failed`?s`<p class="text-red-400 text-sm text-center">
                ${D(this.failureReason,this.retryAfterSeconds)}
              </p>`:null}
        <div class="flex gap-3">
          <of-ckey
            class="steam-link-cancel-btn ${O} bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white/80"
            ?disabled=${this.redeemState===`redeeming`}
            @click=${()=>this.close()}
          >
            ${i(`common.cancel`)}
          </of-ckey>
          <of-ckey
            class="steam-link-confirm-btn ${O} bg-malibu-blue text-white hover:bg-aquarius"
            ?disabled=${r}
            @click=${()=>this.handleConfirm()}
          >
            ${a}
          </of-ckey>
        </div>
      </div>
    `}};k=x=o([a(`steam-link-modal`)],k);export{k as SteamLinkModal};