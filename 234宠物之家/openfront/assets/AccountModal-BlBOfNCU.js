const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./PrestigeFlow-DwvPyG5P.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./port-Dgdz_BLL.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css","./PlayerProfileModal-BmnLIRc_.js","./LeaderboardModal-IOsEFc9X.js","./LeaderboardTribeTable-BXoEWEve.js","./CopyButton-BTtXOCbx.js","./FfaSeason-Bi6C5tRv.js","./OfstatsCredit-D7OAmBxQ.js","./GameStatsModal-BPPMAcHH.js","./RewardClaims-DA24gVmo.js","./XpBar-S-eBIUUa.js","./Button-WVcZ3AAr.js","./SignedOutNotice-BUzRFRQH.js","./Ceremony-CKufgCJi.js"])))=>i.map(i=>d[i]);
import{t as e}from"./AssetUrls-C_SqQLHV.js";import{K as t,_ as n,t as r,v as i}from"./GamePortal-BW28d2IT.js";import{m as a,y as o}from"./CosmeticSchemas-tFOV8YvL.js";import{G as s,H as c,Q as l,Vt as u,a as d,at as f,d as ee,g as te,h as ne,i as re,j as ie,l as ae,m as oe,n as se,ot as p,pt as ce,r as le,tn as ue,v as de,w as fe,x as pe,y as me}from"./Auth-BKoew1iA.js";import{I as m,U as h,_ as he,a as g,f as ge,i as _,it as v,lt as _e,ot as y,r as b,t as x,tt as S,ut as C}from"./decorate-BfJ8604z.js";import{d as w,i as T,l as ve,t as ye}from"./DesktopShell-CuYiUmo-.js";import{n as be,t as E}from"./InGameModal-DIfyC2zU.js";import{c as xe}from"./Cosmetics-UusmlCiX.js";import{t as Se}from"./preload-helper-kNaey6uv.js";import{$n as Ce,Bt as we,Et as Te,Fr as Ee,Ir as De,Kn as Oe,Rr as ke,St as Ae,Tt as D,Vr as je,dn as Me,ln as Ne,qn as O,tr as Pe,xn as Fe,zt as Ie}from"./port-Dgdz_BLL.js";import"./CopyButton-BTtXOCbx.js";import"./Button-WVcZ3AAr.js";import"./Difficulties-0FTbjlBF.js";import{r as Le}from"./XpBar-S-eBIUUa.js";import{n as Re,t as ze}from"./LinkResult-DkPfxgPl.js";import"./RewardsPanel-DxOIUpLv.js";import"./GameStatsModal-BPPMAcHH.js";import{c as Be,l as k,n as A,s as j}from"./PlayerProfileModal-BmnLIRc_.js";var Ve=`https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js`,He={"openfront.io":`io.openfront.web`,"openfront.dev":`io.openfront.web.staging`};function Ue(){if(ve())return null;let e=window.location.hostname,t=He[e];return t===void 0||window.location.origin!==`https://${e}`||S.jwtAudience()!==e?null:t}var M=null;function We(){return window.AppleID?Promise.resolve():(M??=new Promise((e,t)=>{let n=document.createElement(`script`);n.src=Ve,n.async=!0,n.onload=()=>e(),n.onerror=()=>{M=null,n.remove(),t(Error(`Failed to load Sign in with Apple`))},document.head.appendChild(n)}),M)}var Ge=new Set([`popup_closed_by_user`,`user_cancelled_authorize`]);async function Ke(e){try{await We();let t=window.AppleID;if(!t)return{status:`failed`};t.auth.init({clientId:e,scope:`email`,redirectURI:`https://${S.jwtAudience()}/`,usePopup:!0});let n=await t.auth.signIn();return{status:`ok`,code:n.authorization.code,hiddenEmail:qe(n.authorization.id_token),firstTime:n.user!==void 0}}catch(e){let t=e?.error;return typeof t==`string`&&Ge.has(t)?{status:`cancelled`}:(console.warn(`Sign in with Apple failed`,e),{status:`failed`})}}function qe(e){try{let t=ue(e).is_private_email;return t===!0||t===`true`}catch{return!1}}function N(){let e=ye();if(e!==null)return{client:`ios`,signIn:async()=>{let t=await e();return t.status===`ok`?{status:`ok`,code:t.authorizationCode,hiddenEmail:t.idToken!==void 0&&qe(t.idToken),firstTime:t.firstTime}:t.status===`cancelled`?{status:`cancelled`}:{status:`failed`}}};let t=Ue();return t===null?null:{client:`web`,signIn:()=>Ke(t)}}function P(){return N()!==null}async function F(e){return(await e.json().catch(()=>null))?.reason}async function Je(){let e=N();if(e===null)return;let t=await e.signIn();if(t.status!==`cancelled`){if(t.status===`failed`){E(h(`account_modal.apple_sign_in_failed`));return}try{let n=await fetch(`${u()}/auth/apple`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({code:t.code,client:e.client}),credentials:`include`});if(n.ok){t.hiddenEmail&&t.firstTime&&await E(h(`account_modal.apple_hidden_email_new_account`)),window.location.reload();return}console.error(`Apple sign-in failed`,n.status),E(h(n.status===409&&await F(n)===`email_exists`?`account_modal.login_email_exists`:`account_modal.apple_sign_in_failed`))}catch(e){console.warn(`Apple sign-in failed`,e),E(h(`account_modal.apple_sign_in_failed`))}}}async function Ye(){let e=N();if(e===null)return!1;let t=await d();if(t===``)return!1;let n=await e.signIn();if(n.status===`cancelled`)return!0;if(n.status===`failed`)return E(h(`account_modal.link_apple_error`)),!0;try{let r=await fetch(`${u()}/auth/apple/link`,{method:`POST`,headers:{Authorization:t,"Content-Type":`application/json`},body:JSON.stringify({code:n.code,client:e.client})});if(r.ok){let e=new URLSearchParams(window.location.hash.slice(1));return e.set(`link`,`apple`),history.replaceState(null,``,`#${e}`),window.location.reload(),!0}console.error(`Apple link failed`,r.status),E(h(r.status===409&&await F(r)===`already_linked`?`account_modal.link_apple_already_linked`:`account_modal.link_apple_error`))}catch(e){console.warn(`Apple link failed`,e),E(h(`account_modal.link_apple_error`))}return!0}var I=class extends v{constructor(...e){super(...e),this._data=null}createRenderRoot(){return this}get data(){return this._data}set data(e){this._data=e,this.requestUpdate()}get avatarUrl(){let e=this._data;return e?he(e):null}get discordDisplayName(){return this._data?.username??``}render(){let e=`https://cdn.discordapp.com/embed/avatars/0.png`,t=this.avatarUrl??e;return C`
      <div class="flex items-center gap-2">
        ${this._data?C`
                <div class="p-[3px] rounded-full bg-gray-500">
                  <img
                    class="w-12 h-12 rounded-full block"
                    src="${t}"
                    alt="${h(`discord_user_header.avatar_alt`)}"
                    @error=${t=>{t.target.src=e}}
                  />
                </div>
              `:null}
        <span class="font-semibold text-white">${this.discordDisplayName}</span>
      </div>
    `}};x([b()],I.prototype,`_data`,void 0),x([_({attribute:!1})],I.prototype,`data`,null),I=x([g(`discord-user-header`)],I);var L=class extends v{constructor(...e){super(...e),this._data=null,this._avatarError=!1}createRenderRoot(){return this}get data(){return this._data}set data(e){this._data=e,this._avatarError=!1,this.requestUpdate()}render(){if(!this._data)return C``;let e=this._data.personaName?.trim()?this._data.personaName:h(`steam_user_header.default_name`),t=this._data.avatarUrl;return C`
      <div class="flex items-center gap-2">
        ${t&&!this._avatarError?C`
                <div class="p-[3px] rounded-full bg-gray-500">
                  <img
                    class="w-12 h-12 rounded-full block"
                    src="${t}"
                    alt="${h(`steam_user_header.avatar_alt`)}"
                    @error=${()=>{this._avatarError=!0}}
                  />
                </div>
              `:null}
        <span class="font-semibold text-white">${e}</span>
      </div>
    `}};x([b()],L.prototype,`_data`,void 0),x([b()],L.prototype,`_avatarError`,void 0),x([_({attribute:!1})],L.prototype,`data`,null),L=x([g(`steam-user-header`)],L);var Xe=/^[A-Z0-9_-]{3,22}$/;function R(e){let t=e.trim().toUpperCase();return Xe.test(t)?t:null}var z=class extends v{constructor(...e){super(...e),this.creator=void 0,this.draft=``,this.busy=!1,this.error=``,this.armed=null}createRenderRoot(){return this}willUpdate(e){if(e.has(`creator`)||e.has(`prefillCode`)){if(this.creator||this.prefillCode===void 0)this.draft=this.creator?``:this.prefillCode??``,this.error=``;else{let e=R(this.prefillCode);this.draft=e??this.prefillCode,this.error=e===null?h(`creator_code.errors.invalid`):``}this.armed=null}}cooldownEnd(){if(!this.creator)return null;let e=this.creator.canChangeAt;if(!e)return null;let t=new Date(e);return t.getTime()>Date.now()?t:null}daysUntil(e){return Math.max(1,Math.ceil((e.getTime()-Date.now())/864e5))}formatDate(e){return e.toLocaleDateString(void 0,{year:`numeric`,month:`short`,day:`numeric`})}handleInput(e){this.draft=e.target.value,this.armed=null;let t=this.draft.trim();if(t.length===0){this.error=``;return}this.error=R(t)===null?h(`creator_code.errors.invalid`):``}async handleSet(){if(this.busy||this.cooldownEnd()!==null)return;let e=R(this.draft);if(e===null){this.error=h(`creator_code.errors.invalid`);return}if(this.armed!==`set`){this.armed=`set`;return}this.armed=null,this.busy=!0;let t=await ce(e);if(t.ok){await this.refreshAfterChange(),this.busy=!1;return}this.busy=!1,this.error=this.errorMessage(t)}async handleUnsupport(){if(this.busy)return;if(this.armed!==`unsupport`){this.armed=`unsupport`;return}this.armed=null,this.busy=!0;let e=await ie();if(e.ok){await this.refreshAfterChange(),this.busy=!1;return}this.busy=!1,this.error=h(e.code===`rate_limited`?`creator_code.errors.rate_limited`:`creator_code.errors.failed`)}async refreshAfterChange(){let e=await f();e!==!1&&this.dispatchEvent(new CustomEvent(`creator-changed`,{detail:{creator:e.player.creator??null},bubbles:!0,composed:!0}))}errorMessage(e){switch(e.code){case`invalid`:return h(`creator_code.errors.invalid`);case`not_found`:return h(`creator_code.errors.not_found`);case`self_referral`:return h(`creator_code.errors.self_referral`);case`rate_limited`:return h(`creator_code.errors.rate_limited`);case`cooldown`:return e.retryAfterSeconds===null?h(`creator_code.errors.cooldown`):h(`creator_code.cooldown_days`,{days:Math.max(1,Math.ceil(e.retryAfterSeconds/86400))});default:return h(`creator_code.errors.failed`)}}renderStatus(e,t){return C`
      <div class="flex flex-col gap-1">
        <div class="text-xl font-bold text-white leading-tight break-all">
          ${h(`creator_code.supporting`,{name:e.displayName,code:e.code})}
        </div>
        <div class="text-xs text-white/50">
          ${h(`creator_code.since`,{date:this.formatDate(new Date(e.sinceAt))})}
        </div>
        ${t?C`<div class="text-xs text-amber-300">
                ${h(`creator_code.cooldown_days`,{days:this.daysUntil(this.cooldownEnd())})}
              </div>`:y}
      </div>
    `}render(){if(this.creator===void 0)return y;let e=this.cooldownEnd()!==null,t=R(this.draft),n=!e&&!this.busy&&t!==null,r=this.armed===`set`,i=this.armed===`unsupport`;return C`
      <div
        class="rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-5 flex flex-col gap-4"
      >
        <div class="flex flex-col gap-1">
          <span
            class="text-[10px] uppercase tracking-widest text-white/40 font-bold"
          >
            ${h(`creator_code.title`)}
          </span>
          ${this.creator?this.renderStatus(this.creator,e):y}
        </div>

        <div
          class="${this.creator?`border-t border-white/10 pt-4`:``} flex flex-col gap-2"
        >
          <label
            for="creator-code-panel-input"
            class="text-[10px] uppercase tracking-widest text-white/40 font-bold"
          >
            ${h(`creator_code.input_label`)}
          </label>
          <div data-creator-code-row class="flex items-stretch gap-2">
            <input
              id="creator-code-panel-input"
              type="text"
              .value=${this.draft}
              @input=${this.handleInput}
              @keydown=${e=>{e.key===`Enter`&&n&&this.handleSet()}}
              placeholder=${h(`creator_code.input_placeholder`)}
              ?disabled=${e||this.busy}
              class="w-full px-4 py-3 bg-white/5 border rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 transition-all font-medium hover:bg-white/10 disabled:opacity-50 disabled:hover:bg-white/5 ${this.error?`border-red-500/50 focus:ring-red-500/40 focus:border-red-500/50`:`border-white/10 focus:ring-malibu-blue/50 focus:border-malibu-blue/50`}"
            />
            <o-button
              variant=${r?`warning`:`primary`}
              width="auto"
              size="md"
              translationKey=${r?`creator_code.confirm_lock`:this.creator?`creator_code.change`:`creator_code.support`}
              .disable=${!n}
              @click=${this.handleSet}
            ></o-button>
          </div>
          <div class="text-sm text-red-400 min-h-[1.25rem]">${this.error}</div>
        </div>

        ${this.creator?C`<o-button
                class="self-start"
                variant=${i?`warning`:`dangerLink`}
                width="auto"
                size="sm"
                translationKey=${i?`creator_code.confirm_unsupport`:`creator_code.unsupport`}
                .disable=${this.busy}
                @click=${this.handleUnsupport}
              ></o-button>`:y}
      </div>
    `}};x([_({attribute:!1})],z.prototype,`creator`,void 0),x([_({attribute:!1})],z.prototype,`prefillCode`,void 0),x([b()],z.prototype,`draft`,void 0),x([b()],z.prototype,`busy`,void 0),x([b()],z.prototype,`error`,void 0),x([b()],z.prototype,`armed`,void 0),z=x([g(`creator-code-panel`)],z);var B=`friend-requests-updated`,Ze=0;function V(){return++Ze}function H(e,t){document.dispatchEvent(new CustomEvent(B,{detail:{...e,seq:t}}))}async function U(e,t){return fetch(`${u()}${e}`,{...t,headers:{Accept:`application/json`,...t?.headers,Authorization:await d()}})}async function W(){try{let e=await U(`/friends/requests`);if(!e.ok)return!1;let t=n.safeParse(await e.json());return t.success?t.data:(console.warn(`fetchFriendRequests: zod failed`,t.error),!1)}catch(e){return console.warn(`fetchFriendRequests: request failed`,e),!1}}async function G(e,t){try{let n=new URL(`${u()}/friends`);n.searchParams.set(`page`,String(e)),n.searchParams.set(`limit`,String(t));let r=await fetch(n.toString(),{headers:{Accept:`application/json`,Authorization:await d()}});if(!r.ok)return!1;let a=i.safeParse(await r.json());return a.success?a.data:(console.warn(`fetchFriends: zod failed`,a.error),!1)}catch(e){return console.warn(`fetchFriends: request failed`,e),!1}}async function Qe(e){try{let n=await U(`/friends/requests/${encodeURIComponent(e)}`,{method:`POST`});if(n.status===404)return`not_found`;if(n.status===409)return`conflict`;if(n.status===400)return`bad_request`;if(!n.ok)return`request_failed`;let r=t.safeParse(await n.json());return r.success?r.data:`request_failed`}catch(e){return console.warn(`sendFriendRequest: request failed`,e),`request_failed`}}async function $e(e){try{let t=await U(`/friends/requests/${encodeURIComponent(e)}/accept`,{method:`POST`});return t.status===404?`not_found`:t.ok?!0:`request_failed`}catch(e){return console.warn(`acceptFriendRequest: request failed`,e),`request_failed`}}async function et(e){try{let t=await U(`/friends/requests/${encodeURIComponent(e)}`,{method:`DELETE`});return t.status===404?`not_found`:t.ok?!0:`request_failed`}catch(e){return console.warn(`deleteFriendRequest: request failed`,e),`request_failed`}}async function tt(e){try{let t=await U(`/friends/${encodeURIComponent(e)}`,{method:`DELETE`});return t.status===404?`not_found`:t.ok?!0:`request_failed`}catch(e){return console.warn(`removeFriend: request failed`,e),`request_failed`}}var K=20;function q(e){if(!/^https?:\/\//i.test(e))return e;let t;try{t=new URL(e)}catch{return e}let n=Ie(t.pathname);if(n!==null)return n;let r=new URLSearchParams(t.hash.replace(/^#/,``)).get(`publicID`);return r===null||r===``?e:r}var J=class extends v{constructor(...e){super(...e),this.myPublicId=``,this.loading=!0,this.actionPending=!1,this.friends=[],this.friendsTotal=0,this.friendsPage=0,this.incoming=[],this.outgoing=[],this.addInput=``,this.requestsSeq=0,this.handleRequestsUpdated=e=>{let t=e.detail;t.seq<=this.requestsSeq||(this.requestsSeq=t.seq,this.incoming=t.incoming,this.outgoing=t.outgoing)}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),document.addEventListener(B,this.handleRequestsUpdated),this.loadAll()}disconnectedCallback(){document.removeEventListener(B,this.handleRequestsUpdated),super.disconnectedCallback()}async loadAll(){this.loading=!0;try{let e=O(),t=V(),[n,r]=await Promise.all([W(),G(1,K)]);if(await this.resyncIfAccountChanged(e))return;n&&H(n,t),r&&(this.friends=r.results,this.friendsTotal=r.total,this.friendsPage=r.page)}finally{this.loading=!1}}async resyncIfAccountChanged(e){return e===O()?!1:(await this.loadAll(),!0)}async loadMore(){if(!this.actionPending){this.actionPending=!0;try{let e=await G(this.friendsPage+1,K);if(!e){m(h(`friends.load_failed`),`red`);return}this.friends=[...this.friends,...e.results],this.friendsPage=e.page,this.friendsTotal=e.total}finally{this.actionPending=!1}}}async refreshFriends(){let e=Math.max(1,this.friendsPage),t=[],n=this.friendsTotal,r=0;for(let i=1;i<=e;i++){let e=await G(i,K);if(!e)return;if(t.push(...e.results),n=e.total,r=e.page,e.results.length<K)break}this.friends=t,this.friendsTotal=n,this.friendsPage=r}async handleSend(){let e=q(this.addInput.trim()).trim().replace(/\s*#\s*/g,`.`);if(e){if(e===this.myPublicId){m(h(`friends.cannot_friend_self`),`red`);return}if(!this.actionPending){this.actionPending=!0;try{let t=await Qe(e);if(typeof t==`string`){m(h(this.errorKey(t)),`red`);return}if(this.addInput=``,t.status===`accepted`)m(h(`friends.request_auto_accepted`),`green`),await this.loadAll();else{m(h(`friends.request_sent`),`green`);let e=O(),t=V(),n=await W();if(await this.resyncIfAccountChanged(e))return;n&&H(n,t)}}finally{this.actionPending=!1}}}}async handleAccept(e){if(!this.actionPending){this.actionPending=!0;try{let t=O(),n=await $e(e);if(await this.resyncIfAccountChanged(t))return;if(n!==!0){m(h(this.errorKey(n)),`red`);return}this.incoming=this.incoming.filter(t=>t.publicId!==e),H({incoming:this.incoming,outgoing:this.outgoing},V()),this.friends=[{publicId:e,createdAt:new Date().toISOString()},...this.friends],this.friendsTotal++,m(h(`friends.request_accepted`),`green`),await this.refreshFriends()}finally{this.actionPending=!1}}}async handleDenyOrWithdraw(e,t){if(!this.actionPending){this.actionPending=!0;try{let n=O(),r=await et(e);if(await this.resyncIfAccountChanged(n))return;if(r!==!0){m(h(this.errorKey(r)),`red`);return}t===`incoming`?(this.incoming=this.incoming.filter(t=>t.publicId!==e),H({incoming:this.incoming,outgoing:this.outgoing},V()),m(h(`friends.request_denied`),`green`)):(this.outgoing=this.outgoing.filter(t=>t.publicId!==e),H({incoming:this.incoming,outgoing:this.outgoing},V()),m(h(`friends.request_withdrawn`),`green`))}finally{this.actionPending=!1}}}async handleRemove(e){if(!this.actionPending&&await be(h(`friends.confirm_remove`,{publicId:e}))){this.actionPending=!0;try{let t=await tt(e);if(t!==!0){m(h(this.errorKey(t)),`red`);return}this.friends=this.friends.filter(t=>t.publicId!==e),this.friendsTotal=Math.max(0,this.friendsTotal-1),m(h(`friends.friend_removed`),`green`),await this.refreshFriends()}finally{this.actionPending=!1}}}errorKey(e){switch(e){case`not_found`:return`friends.error_not_found`;case`conflict`:return`friends.error_conflict`;case`bad_request`:return`friends.error_bad_request`;default:return`common.error_generic`}}formatDate(e){return new Date(e).toLocaleDateString()}render(){return this.loading?C`
        <div class="flex items-center justify-center p-12">
          <div
            class="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"
          ></div>
        </div>
      `:C`
      <div class="flex flex-col gap-6">
        ${this.renderTeamInfo()} ${this.renderAddSection()}
        ${this.renderRequestsSection()} ${this.renderFriendsSection()}
      </div>
    `}renderTeamInfo(){return C`
      <div
        class="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 flex items-center gap-3"
      >
        <span class="text-blue-400 text-lg shrink-0">🛡️</span>
        <p class="text-sm text-white/80">
          ${h(`friends.team_info`)}
        </p>
      </div>
    `}renderAddSection(){return C`
      <div class="bg-white/5 rounded-xl border border-white/10 p-6">
        <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span class="text-blue-400">➕</span>
          ${h(`friends.add_friend`)}
        </h3>
        <div class="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            .value=${this.addInput}
            @input=${e=>this.addInput=q(e.target.value)}
            @keydown=${e=>{e.key===`Enter`&&this.handleSend()}}
            class="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-malibu-blue/50 focus:border-malibu-blue/50 transition-all font-mono text-sm"
            placeholder=${h(`friends.public_id_placeholder`)}
            maxlength="200"
            ?disabled=${this.actionPending}
          />
          <of-ckey
            @click=${()=>void this.handleSend()}
            ?disabled=${this.actionPending||this.addInput.trim().length===0}
            class="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors disabled:opacity-50 disabled:pointer-events-none"
          >
            ${h(`friends.send_request`)}
          </of-ckey>
        </div>
      </div>
    `}renderRequestsSection(){return this.incoming.length===0&&this.outgoing.length===0?``:C`
      <div class="bg-white/5 rounded-xl border border-white/10 p-6">
        <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span class="text-blue-400">✉️</span>
          ${h(`friends.pending_requests`)}
        </h3>
        ${this.incoming.length>0?C`
                <div
                  class="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-2"
                >
                  ${h(`friends.incoming`)}
                </div>
                <div class="space-y-2 mb-4">
                  ${this.incoming.map(e=>this.renderRequestRow(e,`incoming`))}
                </div>
              `:``}
        ${this.outgoing.length>0?C`
                <div
                  class="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-2"
                >
                  ${h(`friends.outgoing`)}
                </div>
                <div class="space-y-2">
                  ${this.outgoing.map(e=>this.renderRequestRow(e,`outgoing`))}
                </div>
              `:``}
      </div>
    `}renderRequestRow(e,t){return C`
      <div
        class="flex items-center gap-3 bg-white/5 rounded-lg border border-white/10 p-3"
      >
        <div class="flex-1 min-w-0">
          ${j(this,e.username,e.publicId)}
          <div class="text-white/30 text-[10px] mt-0.5">
            ${this.formatDate(e.createdAt)}
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          ${t===`incoming`?C`
                  <of-ckey
                    @click=${()=>void this.handleAccept(e.publicId)}
                    ?disabled=${this.actionPending}
                    class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-all disabled:opacity-50 disabled:pointer-events-none"
                  >
                    ${h(`friends.accept`)}
                  </of-ckey>
                  <of-ckey
                    @click=${()=>void this.handleDenyOrWithdraw(e.publicId,`incoming`)}
                    ?disabled=${this.actionPending}
                    class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all disabled:opacity-50 disabled:pointer-events-none"
                  >
                    ${h(`friends.deny`)}
                  </of-ckey>
                `:C`
                  <of-ckey
                    @click=${()=>void this.handleDenyOrWithdraw(e.publicId,`outgoing`)}
                    ?disabled=${this.actionPending}
                    class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-white/10 text-white/70 border border-white/10 hover:bg-white/20 transition-all disabled:opacity-50 disabled:pointer-events-none"
                  >
                    ${h(`friends.withdraw`)}
                  </of-ckey>
                `}
        </div>
      </div>
    `}renderFriendsSection(){if(this.friendsTotal===0)return C`
        <div
          class="bg-white/5 rounded-xl border border-white/10 p-12 flex flex-col items-center justify-center text-center"
        >
          <div class="text-4xl mb-3">👥</div>
          <p class="text-white/60 text-sm">
            ${h(`friends.no_friends`)}
          </p>
        </div>
      `;let e=this.friends.length<this.friendsTotal;return C`
      <div class="bg-white/5 rounded-xl border border-white/10 p-6">
        <h3 class="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span class="text-blue-400">👥</span>
          ${h(`friends.your_friends`)}
          <span class="text-xs text-white/40 font-medium">
            (${this.friendsTotal})
          </span>
        </h3>
        <div class="space-y-2">
          ${this.friends.map(e=>C`
              <div
                class="flex items-center gap-3 bg-white/5 rounded-lg border border-white/10 p-3"
              >
                <div class="flex-1 min-w-0">
                  ${j(this,e.username,e.publicId)}
                  <div class="text-white/30 text-[10px] mt-0.5">
                    ${h(`friends.friends_since`,{date:this.formatDate(e.createdAt)})}
                  </div>
                </div>
                <of-ckey
                  @click=${()=>void this.handleRemove(e.publicId)}
                  ?disabled=${this.actionPending}
                  class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all disabled:opacity-50 disabled:pointer-events-none shrink-0"
                >
                  ${h(`friends.remove`)}
                </of-ckey>
              </div>
            `)}
        </div>
        ${e?C`
                <div class="flex justify-center mt-4">
                  <of-ckey
                    @click=${()=>void this.loadMore()}
                    ?disabled=${this.actionPending}
                    class="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg bg-white/10 text-white/80 border border-white/10 hover:bg-white/20 transition-all disabled:opacity-50 disabled:pointer-events-none"
                  >
                    ${h(`friends.load_more`)}
                  </of-ckey>
                </div>
              `:``}
      </div>
    `}};x([_({type:String})],J.prototype,`myPublicId`,void 0),x([b()],J.prototype,`loading`,void 0),x([b()],J.prototype,`actionPending`,void 0),x([b()],J.prototype,`friends`,void 0),x([b()],J.prototype,`friendsTotal`,void 0),x([b()],J.prototype,`friendsPage`,void 0),x([b()],J.prototype,`incoming`,void 0),x([b()],J.prototype,`outgoing`,void 0),x([b()],J.prototype,`addInput`,void 0),J=x([g(`friends-list`)],J);var nt=`M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z`,Y=e=>C`
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    class=${e}
    aria-hidden="true"
  >
    ${_e`<path d=${nt}></path>`}
  </svg>
`,X=(e,t,n=`small`)=>C`
  <of-ckey
    @click=${e}
    class="w-full px-6 ${n===`large`?`py-4`:`py-3`} text-white bg-black hover:bg-[#1a1a1a] border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition-colors duration-200 flex items-center justify-center gap-3 shadow-lg"
  >
    ${Y(n===`large`?`w-6 h-6 shrink-0`:`w-5 h-5 shrink-0`)}
    <span class="font-bold tracking-wide">${h(t)}</span>
  </of-ckey>
`,Z=e=>C`
  <svg
    class=${e}
    viewBox="0 0 91.05 91.21"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      d="M45.45,0C21.49,0,1.87,18.47,0,41.95l24.44,10.11c2.07-1.42,4.57-2.24,7.27-2.24,.24,0,.48,0,.72,.02l10.87-15.76c0-.07,0-.15,0-.22,0-9.48,7.72-17.2,17.2-17.2s17.2,7.72,17.2,17.2-7.72,17.2-17.2,17.2c-.13,0-.26,0-.39,0l-15.5,11.06c0,.2,.01,.41,.01,.61,0,7.12-5.79,12.91-12.91,12.91-6.25,0-11.47-4.46-12.66-10.37L1.57,58.03c5.41,19.14,23,33.18,43.88,33.18,25.19,0,45.6-20.42,45.6-45.6S70.63,0,45.45,0Z"
    />
    <path
      d="M28.58,69.2l-5.6-2.31c.99,2.07,2.71,3.8,4.99,4.75,4.93,2.05,10.61-.29,12.67-5.22,.99-2.39,1-5.02,.01-7.41-.98-2.39-2.84-4.26-5.23-5.25-2.37-.99-4.91-.95-7.14-.11l5.79,2.39c3.64,1.52,5.36,5.69,3.84,9.33-1.51,3.64-5.69,5.36-9.33,3.84Z"
    />
    <path
      d="M71.96,33.85c0-6.32-5.14-11.46-11.46-11.46s-11.46,5.14-11.46,11.46,5.14,11.46,11.46,11.46,11.46-5.14,11.46-11.46Zm-20.05-.02c0-4.75,3.86-8.61,8.61-8.61s8.61,3.85,8.61,8.61-3.85,8.61-8.61,8.61-8.61-3.85-8.61-8.61Z"
    />
  </svg>
`,rt=(e,t=`account_modal.link_steam`)=>C`
  <of-ckey
    @click=${e}
    class="w-full px-6 py-3 text-white bg-[#1b2838] hover:bg-[#2a475e] border border-[#66c0f4]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#66c0f4] transition-colors duration-200 flex items-center justify-center gap-3 shadow-lg"
  >
    ${Z(`w-5 h-5 shrink-0`)}
    <span class="font-bold tracking-wide">${h(t)}</span>
  </of-ckey>
`,it=[`email_exists`,`deleted`,`error`,`no_account`];function at(e){let t=typeof e?.login==`string`?e.login:void 0;if(t===void 0)return;let n=new URLSearchParams(window.location.hash.slice(1));n.delete(`login`);let r=n.toString();return history.replaceState(null,``,r?`#${r}`:window.location.pathname+window.location.search),it.includes(t)?t:void 0}var ot={email_exists:`account_modal.login_email_exists`,deleted:`account_modal.login_deleted`,error:`account_modal.login_error`,no_account:`account_modal.login_no_account`},Q=null;function st(){return Q??=Se(()=>import(`./PrestigeFlow-DwvPyG5P.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43]),import.meta.url).catch(e=>{throw Q=null,e}),Q}var ct=0,$=class extends De{constructor(){super(),this.routerName=`account`,this.email=``,this.isLoadingUser=!1,this.profileLoad=0,this.openCount=0,this.loadPrestigeFlow=st,this.progression=null,this.progressionFor=null,this.progressionLoad=0,this.requestedTab=null,this.portalUser=null,this.ffaGlobalPosition=null,this.userMeResponse=null,this.statsTree=null,this.displayClanTag=null,this.gameHistoryCache=null,this.gamesScrollTop=0,this.restoreGamesScrollAfterOpen=!1,this.cardCosmetics=null,this.cardCosmeticsRequested=!1,this.handleTrackRewardsChanged=e=>{this.handleRewardsChanged(e),this.refreshUserMe().then(()=>this.requestUpdate())},this.handleRewardsChanged=e=>{this.userMeResponse&&(this.userMeResponse.player.rewards=e.detail.rewards,e.detail.currency&&(this.userMeResponse.player.currency=e.detail.currency),this.requestUpdate())},this.handleCreatorChanged=e=>{this.userMeResponse&&(this.userMeResponse.player.creator=e.detail.creator,this.prefillCreatorCode=void 0,this.requestUpdate())},this.handlePrestigeRequest=()=>this.openPrestigeFlow(),this.handlePrestiged=e=>{if(!this.userMeResponse)return;let t=this.userMeResponse.player;t.progress=e.detail.progress;let n=new Set((t.rewards??[]).map(e=>e.id)),r=e.detail.rewards.filter(e=>!n.has(e.id));r.length>0&&(t.rewards=[...t.rewards??[],...r]),this.dropProgression(),this.requestUpdate(),this.refreshUserMe()},this.handlePrestigeStale=async()=>{await E(await this.refreshUserMe()===!1?h(`prestige.stale_failed`):h(`prestige.stale`))},this.handleLinkSteam=async()=>{await ne()||await E(h(`account_modal.link_steam_failed`))},this.handleLinkApple=async()=>{await Ye()||await E(h(`account_modal.link_apple_error`))},this.handleLinkGoogle=async()=>{await oe()||await E(h(`account_modal.link_google_failed`))},document.addEventListener(Ae,e=>{Te(e).length>0&&this.rereadProgression(),this.requestUpdate()}),document.addEventListener(`userMeResponse`,e=>{this.refreshPortalUser();let t=e;if(t.detail){let e=this.userMeResponse?.player?.publicId;this.userMeResponse=t.detail,this.prefetchPrestigeFlow(),this.userMeResponse?.player?.publicId!==e&&(this.resetPlayerData(),this.requestUpdate())}else this.resetPlayerData(),this.requestUpdate()})}refreshPortalUser(){return r.isOnGamePortal()?r.getUserProfile().then(e=>{this.portalUser=e,this.requestUpdate()}):Promise.resolve()}hasAnyStats(){return this.statsTree?Object.keys(this.statsTree).length>0&&Object.values(this.statsTree).some(e=>e&&Object.keys(e).length>0):!1}renderHeaderSlot(){let e=!!this.userMeResponse?.user,t=this.userMeResponse?.player?.publicId??``;return Ee({title:h(`account_modal.title`),onBack:()=>this.close(),ariaLabel:h(`common.back`),rightContent:e&&!this.isLoadingUser&&t&&r.name()!==`poki`?C`
              <copy-button
                class="shrink-0"
                .copyText=${we(t)}
                .displayText=${h(`player_profile.share`)}
                .showVisibilityToggle=${!1}
              ></copy-button>
            `:void 0})}isLinkedAccount(){return Ce(this.userMeResponse?.user)||!!this.portalUser&&this.userMeResponse!==null}modalConfig(){return this.isLoadingUser||!this.isLinkedAccount()?{}:{tabs:[{key:`account`,label:h(`account_modal.tab_account`)},{key:`stats`,label:h(`account_modal.tab_stats`)},{key:`games`,label:h(`account_modal.tab_games`)},...this.hasProgress()?[{key:`progression`,label:h(`account_modal.tab_progression`)}]:[],{key:`friends`,label:h(`account_modal.tab_friends`)}]}}hasProgress(){let e=this.userMeResponse?.player;return!!e?.publicId&&!!e.progress}renderBody(e){return this.isLoadingUser?this.renderLoadingSpinner(h(`account_modal.fetching_account`)):this.isLinkedAccount()?C`
      <div class="custom-scrollbar mr-1">
        <div class="p-6">${this.renderTab(e)}</div>
      </div>
      <prestige-flow
        .publicId=${this.userMeResponse?.player?.publicId??``}
        @prestiged=${this.handlePrestiged}
        @prestige-stale=${this.handlePrestigeStale}
      ></prestige-flow>
    `:C`<div class="custom-scrollbar mr-1">
        ${r.isOnGamePortal()?this.renderPortalSignIn():this.renderLoginOptions()}
      </div>`}renderTab(e){switch(e){case`stats`:return this.renderStatsTab();case`games`:return this.renderGamesTab();case`progression`:return this.renderProgressionTab();case`friends`:return this.renderFriendsTab();default:return this.renderAccountTab()}}renderEmailField(){return C`
      <input
        type="email"
        .value=${this.email}
        @input=${this.handleEmailInput}
        placeholder=${h(`account_modal.email_placeholder`)}
        class="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-malibu-blue/50 focus:border-malibu-blue/50 transition-all font-medium hover:bg-white/10"
      />
      <o-button
        variant="primary"
        width="block"
        size="md"
        translationKey="account_modal.get_magic_link"
        @click=${this.handleSubmit}
      ></o-button>
    `}renderFriendsTab(){return C`<friends-list
      .myPublicId=${this.userMeResponse?.player?.publicId??``}
      @view-profile=${e=>this.openPlayerProfile(e.detail.publicId)}
    ></friends-list>`}openPlayerProfile(e){document.querySelector(`player-profile-modal`)?.openFromAccount(e)}returnToFriends(){this.open({tab:`friends`})}editCard(){window.location.hash=je}renderAccountTab(){return this.portalUser?this.renderPortalAccount(this.portalUser):C`
      <div class="flex flex-col gap-6">
        ${this.renderAccountHeader()}
        <div
          data-account-panels
          class="grid gap-6 md:grid-cols-2 md:items-start"
        >
          <div class="flex flex-col gap-6">
            <div class="bg-white/5 rounded-xl border border-white/10 p-6">
              <div class="flex flex-col items-center gap-4">
                <div
                  class="text-xs text-white/40 uppercase tracking-widest font-bold border-b border-white/5 pb-2 px-8"
                >
                  ${h(`account_modal.connected_as`)}
                </div>
                <div class="flex items-center gap-8 justify-center flex-wrap">
                  <discord-user-header
                    .data=${this.userMeResponse?.user?.discord??null}
                  ></discord-user-header>
                  ${this.userMeResponse?.user?.steam?C`<steam-user-header
                          .data=${this.userMeResponse.user.steam}
                        ></steam-user-header>`:null}
                  ${this.renderLoggedInAs()}
                </div>
              </div>
            </div>
            ${this.renderRewardsPanel()} ${this.renderDesktopLinkGateAction()}
          </div>
          ${this.renderCreatorCodePanel()}
        </div>
      </div>
    `}headerCosmetics(){return this.cardCosmeticsRequested||(this.cardCosmeticsRequested=!0,xe().then(e=>{this.cardCosmetics=e,this.requestUpdate()}).catch(()=>{})),this.cardCosmetics}renderAccountHeader(){let e=this.userMeResponse?.player;if(!e||!o(e.flares??[]))return C`<div class="flex flex-col gap-1.5">
        ${this.renderProfileCard(`compact`)}
        <of-ckey
          type="button"
          data-account-get-card
          class="self-end text-xs font-bold text-sky-300 hover:underline"
          @click=${()=>this.editCard()}
        >
          ${h(`account_modal.get_card_background`)}
        </of-ckey>
      </div>`;let t=e.progress&&e.publicId?D(e.publicId,e.progress):null,n=t?.progress??e.progress,r=this.headerCosmetics(),i=e.card??{trackers:[]},s={...i,background:a(i.background,e.flares??[],e=>r?.cardBackgrounds?.[e]!==void 0)},c=Me({username:e.username??e.publicId??``,clanTag:this.displayClanTag,badge:n?{level:n.level,prestige:n.prestige,legend:n.legend}:null,card:s},r),l=(n?.canPrestige===!0&&!t?.provisional?C`<of-ckey
            type="button"
            data-account-prestige
            class="self-end rounded-xl border border-yellow-300/70 bg-gradient-to-b from-yellow-300 to-amber-500 px-6 py-2.5 text-sm font-black uppercase tracking-widest text-zinc-900 transition-transform hover:-translate-y-0.5"
            @click=${this.handlePrestigeRequest}
          >
            ${h(`prestige.button`)}
          </of-ckey>`:null)??(n?.xpInLevel!==void 0&&n.xpForNext!==void 0?C`<div class="flex items-center gap-3 text-xs font-bold">
            <span class="shrink-0 uppercase text-white/60"
              >${h(`progression.level`,{level:n.level})}</span
            >
            ${Ne(n.legend?1:Fe(n.xpInLevel,n.xpForNext),!0)}
            <span class="shrink-0 tabular-nums text-white/60"
              >${Le(n.xpInLevel,n.xpForNext)}</span
            >
          </div>`:y),u=t?.provisional?C`<div
          data-account-provisional
          class="text-xs font-semibold text-amber-200/80"
        >
          ${h(`progression.provisional_label`)}
        </div>`:y;return C`<div data-account-card-header class="flex flex-col gap-2">
      <of-ckey
        type="button"
        data-account-edit-card
        class="self-end text-xs font-bold text-sky-300 hover:underline"
        @click=${()=>this.editCard()}
      >
        ${h(`account_modal.edit_card`)}
      </of-ckey>
      <player-card size="account" animated .view=${c}></player-card>
      ${l} ${u}
    </div>`}renderDesktopLinkGateAction(){return T()===null?y:C`
      <o-button
        variant="secondary"
        width="block"
        size="md"
        translationKey="account_modal.link_existing_account"
        @click=${this.handleShowLinkGate}
      ></o-button>
    `}handleShowLinkGate(){T()?.showLinkGate().catch(e=>{console.error(`AccountModal: showLinkGate failed`,e)})}renderPortalAccount(e){return C`
      <div class="flex flex-col gap-6">
        ${this.renderProfileCard(`compact`)}
        <div class="bg-white/5 rounded-xl border border-white/10 p-6">
          <div class="flex flex-col items-center gap-4">
            <div
              class="text-xs text-white/40 uppercase tracking-widest font-bold border-b border-white/5 pb-2 px-8"
            >
              ${h(`account_modal.connected_as`)}
            </div>
            <div class="flex flex-col items-center gap-3">
              ${e.profilePictureUrl===null?y:C`<img
                      src=${e.profilePictureUrl}
                      alt=${e.username}
                      class="w-16 h-16 rounded-full object-cover"
                      referrerpolicy="no-referrer"
                    />`}
              <div class="text-white text-lg font-medium">${e.username}</div>
              ${this.renderCurrency()}
            </div>
          </div>
        </div>
        ${this.renderRewardsPanel()}
      </div>
    `}renderPortalSignIn(){return C`
      <div class="flex items-center justify-center p-6 min-h-full">
        <div
          class="w-full max-w-md bg-white/5 rounded-2xl border border-white/10 p-8 text-center"
        >
          <p class="text-white/50 text-sm font-medium mb-6">
            ${h(`account_modal.sign_in_desc`)}
          </p>
          <o-button
            variant="primary"
            width="block"
            size="md"
            translationKey=${r.name()===`viverse`?`account_modal.sign_in_viverse`:`main.sign_in`}
            @click=${this.handlePortalSignIn}
          ></o-button>
        </div>
      </div>
    `}renderStatsTab(){return C`
      ${this.renderProfileCard(`full`)}
      ${this.hasAnyStats()?C`<player-stats-tree-view
              .statsTree=${this.statsTree}
            ></player-stats-tree-view>`:this.renderEmptyState(`📊`,h(`account_modal.no_stats`))}
    `}renderGamesTab(){let e=this.userMeResponse?.player?.publicId??``;return e?C`
      <player-game-history-view
        .publicId=${e}
        .cachedState=${this.gameHistoryCache?.publicId===e?this.gameHistoryCache:null}
        @history-updated=${e=>{this.gameHistoryCache=e.detail}}
        @view-stats=${e=>this.openGameStats(e.detail.gameId)}
        @view-game=${e=>void this.viewGame(e.detail.gameId)}
      ></player-game-history-view>
    `:this.renderEmptyState(`🎮`,h(`account_modal.no_games`))}renderProgressionTab(){let e=this.userMeResponse?.player?.publicId;if(!e||!this.hasProgress())return this.renderAccountTab();if(this.progression===null)return this.renderLoadingSpinner(h(`common.loading`));let t=D(e,this.progression);return C`<profile-progression
      .progress=${t.progress}
      .confirmedLevel=${t.confirmedLevel}
      .provisional=${t.provisional}
      .publicId=${e}
      .popKey=${`account-${this.openCount}`}
      @rewards-changed=${this.handleTrackRewardsChanged}
    ></profile-progression>`}updated(e){super.updated(e),this.ensureProgression()}ensureProgression(){if(this.activeTab!==`progression`||this.isLoadingUser||!this.isOpen()||!this.hasProgress())return;let e=this.userMeResponse.player.publicId;if(this.progressionFor===e)return;this.progressionFor=e,this.progression=null;let t=++this.progressionLoad;A(e).then(e=>{t===this.progressionLoad&&(this.progression=e??this.userMeResponse?.player?.progress??null)})}dropProgression(){this.progressionLoad++,this.progressionFor=null,this.progression=null}rereadProgression(){let e=this.progressionFor;if(e===null||this.progression===null||!this.isConnected||!this.isOpen())return;let t=++this.progressionLoad;A(e).then(e=>{t!==this.progressionLoad||e===null||(this.progression=e)})}renderEmptyState(e,t){return C`
      <div
        class="bg-white/5 rounded-xl border border-white/10 p-12 flex flex-col items-center justify-center text-center"
      >
        <div class="text-4xl mb-3">${e}</div>
        <p class="text-white/60 text-sm">${t}</p>
      </div>
    `}renderRewardsPanel(){let e=this.userMeResponse?.player?.rewards??[];return e.length===0?``:C`<rewards-panel
      .rewards=${e}
      .signedIn=${Pe(this.userMeResponse??!1)||this.portalUser!==null}
      @rewards-changed=${this.handleRewardsChanged}
    ></rewards-panel>`}renderCreatorCodePanel(){return C`<creator-code-panel
      .creator=${this.userMeResponse?.player?.creator}
      .prefillCode=${this.prefillCreatorCode}
      @creator-changed=${this.handleCreatorChanged}
    ></creator-code-panel>`}renderProfileCard(e){let t=this.userMeResponse?.player,n=k(t?.leaderboard?.ffa),r=n?.kind===`rated`?{...n,globalPosition:this.ffaGlobalPosition}:n;if(t?.publicId&&!t.progress)return e===`full`?C`${r===null?y:C`<ffa-rating-summary
              class="mb-4 block"
              .rating=${r}
            ></ffa-rating-summary>`}
      ${Be(t.seasonResults??[],`mb-4`)}`:y;if(!t?.publicId||!t.progress)return y;let i=D(t.publicId,t.progress);return C`<profile-card
      class=${e===`full`?`mb-4 block`:`block`}
      .variant=${e}
      .username=${t.username??t.publicId}
      .clanTag=${this.displayClanTag}
      .progress=${i.progress}
      .provisional=${i.provisional}
      .ffaRating=${r}
      .seasonResults=${t?.seasonResults??[]}
      .openKey=${`account-${this.openCount}`}
      prestigeable
      @prestige-request=${this.handlePrestigeRequest}
    ></profile-card>`}prefetchPrestigeFlow(){this.userMeResponse?.player?.progress?.canPrestige&&this.loadPrestigeFlow().catch(e=>console.warn(`AccountModal: prestige flow failed to load`,e))}async openPrestigeFlow(e,t=()=>!0){if(!e&&!this.userMeResponse?.player?.progress)return;try{await this.loadPrestigeFlow()}catch(e){if(console.warn(`AccountModal: prestige flow failed to load`,e),!t())return;await E(h(`prestige.load_failed`));return}if(!t())return;let n=e??this.userMeResponse?.player?.progress;n&&this.querySelector(`prestige-flow`)?.open(n)}async refreshUserMe(){p();let e=await f();return e===!1?!1:(document.dispatchEvent(new CustomEvent(`userMeResponse`,{detail:e,bubbles:!0,cancelable:!0})),e)}confirmBeforeClose(){return this.querySelector(`prestige-flow`)?.isOpen?!1:super.confirmBeforeClose()}renderCurrency(){let e=this.userMeResponse?.player?.currency;return e?C`
      <currency-display
        .hard=${e.hard}
        .soft=${e.soft}
      ></currency-display>
    `:C``}renderLoggedInAs(){let e=this.userMeResponse?.user;return e?.discord?C`
        <div class="flex flex-col items-center gap-3 w-full">
          ${this.renderCurrency()} ${this.renderGoogleLink()}
          ${this.renderAppleLink()} ${this.renderSteamLink()}
        </div>
      `:e?.google?C`
        <div class="flex flex-col items-center gap-3 w-full">
          <div class="text-white text-lg font-medium">
            ${h(`account_modal.linked_account`,{account_name:e.google.email})}
          </div>
          ${this.renderCurrency()} ${this.renderAppleLink()}
          ${this.renderSteamLink()}
        </div>
      `:e?.email?C`
        <div class="flex flex-col items-center gap-3 w-full">
          <div class="text-white text-lg font-medium">
            ${h(`account_modal.linked_account`,{account_name:e.email})}
          </div>
          ${this.renderCurrency()} ${this.renderGoogleLink()}
          ${this.renderAppleLink()} ${this.renderSteamLink()}
        </div>
      `:e?.apple?C`
        <div class="flex flex-col items-center gap-3 w-full">
          <div class="text-white text-lg font-medium">
            ${h(`account_modal.signed_in_with_apple`)}
          </div>
          ${this.renderCurrency()} ${this.renderGoogleLink()}
          ${this.renderSteamLink()}
        </div>
      `:e?.steam?C`
        <div class="flex flex-col items-center gap-3 w-full">
          ${this.renderCurrency()}
        </div>
      `:C``}renderGoogleLink(){let t=this.userMeResponse?.user?.google;if(t){let n=t.email?h(`account_modal.linked_to_google_email`,{email:t.email}):h(`account_modal.linked_to_google`);return C`
        <div class="flex items-center gap-2 text-white/70 text-sm">
          <img
            src=${e(`images/GoogleLogo.svg`)}
            alt=${h(`account_modal.google_alt`)}
            class="w-4 h-4"
          />
          <span>${n}</span>
        </div>
      `}return this.renderLinkGoogleButton()}renderLinkGoogleButton(){return this.userMeResponse?.user?.google?C``:Re(this.handleLinkGoogle,w()?`account_modal.link_google_on_web`:`account_modal.link_google`)}renderAppleLink(){return this.userMeResponse?.user?.apple?C`
        <div class="flex items-center gap-2 text-white/70 text-sm">
          ${Y(`w-4 h-4`)}
          <span>${h(`account_modal.linked_to_apple`)}</span>
        </div>
      `:P()?X(this.handleLinkApple,`account_modal.link_apple`):C``}renderSteamLink(){return w()?C``:this.userMeResponse?.user?.steam?C`
        <div class="flex flex-col items-center gap-1">
          <div class="flex items-center gap-2 text-white/70 text-sm">
            ${Z(`w-4 h-4 shrink-0`)}
            <span>${h(`account_modal.linked_to_steam`)}</span>
          </div>
          <span class="text-white/40 text-xs text-center">
            ${h(`account_modal.link_steam_permanent`)}
          </span>
        </div>
      `:C`
      <div class="w-full flex flex-col gap-1">
        ${rt(this.handleLinkSteam)}
        <span class="text-white/40 text-xs text-center">
          ${h(`account_modal.link_steam_permanent`)}
        </span>
      </div>
    `}async viewGame(e){this.close();let t=encodeURIComponent(e),n=ge(S.gamePath(e));history.pushState({join:e},``,n),window.dispatchEvent(new CustomEvent(`join-changed`,{detail:{gameId:t}}))}openGameStats(e){this.gamesScrollTop=this.modalEl?.getScrollTop()??0,document.querySelector(`game-stats-modal`)?.openFromAccount(e)}returnToGames(){this.restoreGamesScrollAfterOpen=!0,this.open({tab:`games`})}async restoreGamesScroll(){await this.updateComplete,await this.modalEl?.updateComplete,await this.querySelector(`player-game-history-view`)?.updateComplete,this.modalEl?.setScrollTop(this.gamesScrollTop)}finishLoadingUser(e){if(e!==this.openCount)return;this.isLoadingUser=!1,this.requestUpdate();let t=this.requestedTab;this.requestedTab=null,t!==null&&this.isOpen()&&this.setActiveTab(t),this.restoreGamesScrollAfterOpen&&(this.restoreGamesScrollAfterOpen=!1,this.restoreGamesScroll())}resetPlayerData(){this.profileLoad++,this.statsTree=null,this.displayClanTag=null,this.dropProgression(),this.gameHistoryCache=null,this.gamesScrollTop=0,this.restoreGamesScrollAfterOpen=!1}renderLoginError(){return this.loginError===void 0?C``:C`
      <div
        class="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4"
      >
        <span class="text-red-400 text-lg leading-none" aria-hidden="true">
          &#9888;
        </span>
        <p class="flex-1 text-sm text-red-200">
          ${h(ot[this.loginError])}
        </p>
        <of-ckey
          class="text-red-200/60 hover:text-red-200 text-lg leading-none"
          aria-label=${h(`common.close`)}
          @click=${()=>this.loginError=void 0}
        >
          &times;
        </of-ckey>
      </div>
    `}renderLoginOptions(){let t=w();return C`
      <div class="flex items-center justify-center p-6 min-h-full">
        <div
          class="w-full max-w-md bg-white/5 rounded-2xl border border-white/10 p-8"
        >
          <div class="text-center mb-8">
            <div
              class="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-inner"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-8 h-8 text-blue-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                <polyline points="10 17 15 12 10 7"></polyline>
                <line x1="15" y1="12" x2="3" y2="12"></line>
              </svg>
            </div>
            <p class="text-white/50 text-sm font-medium">
              ${h(`account_modal.sign_in_desc`)}
            </p>
            ${t?C`<p class="text-white/40 text-xs">
                    ${h(`account_modal.desktop_sign_in_desc`)}
                  </p>`:y}
            ${this.renderCurrency()}
          </div>

          ${this.renderLoginError()}

          <div class="space-y-6">
            <!-- Discord Login Button -->
            <of-ckey
              @click="${this.handleDiscordLogin}"
              class="w-full px-6 py-4 text-white bg-[#5865F2] hover:bg-[#4752C4] border border-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#5865F2] transition-colors duration-200 flex items-center justify-center gap-3 group relative overflow-hidden shadow-lg hover:shadow-[#5865F2]/20"
            >
              <img
                src=${e(`images/DiscordLogo.svg`)}
                alt="Discord"
                class="w-6 h-6 relative z-10"
              />
              <span class="font-bold relative z-10 tracking-wide"
                >${t?h(`account_modal.desktop_login_discord`):h(`main.login_discord`)||h(`account_modal.link_discord`)}</span
              >
            </of-ckey>

            <!-- Google Login Button (Google brand guidelines: white surface,
                 dark text, the multicolor "G" mark) -->
            <of-ckey
              @click="${this.handleGoogleLogin}"
              class="w-full px-6 py-4 text-[#1f1f1f] bg-white hover:bg-[#f7f8f8] border border-[#dadce0] rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4285F4] transition-colors duration-200 flex items-center justify-center gap-3 group relative overflow-hidden shadow-lg"
            >
              <img
                src=${e(`images/GoogleLogo.svg`)}
                alt=${h(`account_modal.google_alt`)}
                class="w-6 h-6 relative z-10"
              />
              <span class="font-bold relative z-10 tracking-wide"
                >${h(t?`account_modal.desktop_login_google`:`main.login_google`)}</span
              >
            </of-ckey>

            <!-- Sign in with Apple: on the website and in the iOS app only
                 (appleSignInAvailable). -->
            ${P()?X(this.handleAppleLogin,`main.login_apple`,`large`):y}

            <!-- Sign in through Steam. Hidden inside the desktop shell: the
                 player is already signed in there through the native Steam
                 ticket, so the button would be a no-op that looks like an
                 option. -->
            ${t?y:C`<of-ckey
                    @click="${this.handleSteamLogin}"
                    class="w-full px-6 py-4 text-white bg-[#1b2838] hover:bg-[#2a475e] border border-[#66c0f4]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#66c0f4] transition-colors duration-200 flex items-center justify-center gap-3 shadow-lg"
                  >
                    ${Z(`w-6 h-6 shrink-0`)}
                    <span class="font-bold tracking-wide"
                      >${h(`main.login_steam`)}</span
                    >
                  </of-ckey>`}

            <!-- Divider -->
            <div class="flex items-center gap-4 py-2">
              <div class="h-px bg-white/10 flex-1"></div>
              <span
                class="text-[10px] uppercase tracking-widest text-white/30 font-bold"
              >
                ${h(`account_modal.or`)}
              </span>
              <div class="h-px bg-white/10 flex-1"></div>
            </div>

            <!-- Email Recovery -->
            <div class="space-y-3">${this.renderEmailField()}</div>
          </div>

          <!-- Not on Steam: the Steam ticket re-creates the session on reload. -->
          ${fe.isOnSteam()?y:C`<div
                  class="mt-8 text-center border-t border-white/10 pt-6"
                >
                  <of-ckey
                    @click="${this.handleLogout}"
                    class="text-[10px] font-bold text-white/20 hover:text-red-400 transition-colors uppercase tracking-widest pb-0.5"
                  >
                    ${h(`account_modal.clear_session`)}
                  </of-ckey>
                </div>`}
        </div>
      </div>
    `}handleEmailInput(e){let t=e.target;this.email=t.value}async handleSubmit(){if(!this.email){await E(h(`account_modal.enter_email_address`));return}await E(await me(this.email)?h(`account_modal.recovery_email_sent`,{email:this.email}):h(`account_modal.failed_to_send_recovery_email`))}async handlePortalSignIn(){await r.showAuthPrompt();let e=await r.getUserProfile();if(!e)return;p(),await de();let t=await f();t&&(this.userMeResponse=t,this.prefetchPrestigeFlow()),this.portalUser=e,this.requestUpdate()}handleDiscordLogin(){re()}handleGoogleLogin(){ae()}handleSteamLogin(){pe()}handleAppleLogin(){Je()}consumeCreatorCodeArg(e){let t=typeof e?.creatorCode==`string`?e.creatorCode:void 0;if(t)return ke.dropArg(`creatorCode`),t}consumePrestigeArg(e){return e?.prestige===void 0?!1:(ke.dropArg(`prestige`),e.prestige===`1`)}async openRequestedPrestige(e,t){let n=O(),r=le(),i=await l();if(i===!1)return;let{publicId:a,progress:o}=i.player,s=()=>{if(r!==null&&ee(r))return!0;let e=se();if(e!==null&&e!==a)return!0;if(n===O())return!1;let t=Oe()?.response;return!t||t.player.publicId!==a},c=()=>this.isOpen()&&e===this.openCount&&!s();c()&&(this.adoptUserMe(i,n===O()),o?.canPrestige&&(a&&D(a,o).provisional||(await t.catch(()=>void 0),await this.updateComplete,!(!c()||!this.isLinkedAccount())&&await this.openPrestigeFlow(o,c))))}onOpen(e){let t=this.openCount=++ct;this.dropProgression(),this.cardCosmetics===null&&(this.cardCosmeticsRequested=!1),this.isLoadingUser=!0,this.requestedTab=typeof e?.tab==`string`?e.tab:null,ze(e),this.loginError=at(e),this.prefillCreatorCode=this.consumeCreatorCodeArg(e);let n=this.consumePrestigeArg(e),r=this.refreshPortalUser();f().then(e=>{e&&this.adoptUserMe(e),this.finishLoadingUser(t),n&&this.openRequestedPrestige(t,r)}).catch(e=>{console.warn(`Failed to fetch user info in AccountModal.open():`,e),this.finishLoadingUser(t)}),this.requestUpdate()}adoptUserMe(e,t=!1){t&&document.dispatchEvent(new CustomEvent(`userMeResponse`,{detail:e,bubbles:!0,cancelable:!0})),this.userMeResponse=e,this.prefetchPrestigeFlow();let n=++this.profileLoad,r=e.player?.publicId;r&&(this.loadPlayerProfile(r,n),this.loadFfaGlobalPosition(e,n))}async loadFfaGlobalPosition(e,t){if(this.ffaGlobalPosition=null,k(e.player.leaderboard?.ffa)?.kind!==`rated`)return;let n=await c();t!==this.profileLoad||this.userMeResponse?.player?.publicId!==e.player.publicId||(this.ffaGlobalPosition=n?.globalPosition??null)}onClose(){this.dispatchEvent(new CustomEvent(`close`,{bubbles:!0,composed:!0}))}async handleLogout(){await te(),this.close(),window.location.reload()}async loadPlayerProfile(e,t){try{let n=await s(e);if(t!==this.profileLoad)return;if(!n){this.requestUpdate();return}this.statsTree=n.stats,this.displayClanTag=n.displayClanTag??null,this.requestUpdate()}catch(e){console.warn(`Failed to load player data:`,e),this.requestUpdate()}}};x([b()],$.prototype,`email`,void 0),x([b()],$.prototype,`isLoadingUser`,void 0),x([b()],$.prototype,`progression`,void 0),x([b()],$.prototype,`portalUser`,void 0),x([b()],$.prototype,`loginError`,void 0),x([b()],$.prototype,`prefillCreatorCode`,void 0),x([b()],$.prototype,`ffaGlobalPosition`,void 0),x([b()],$.prototype,`userMeResponse`,void 0),$=x([g(`account-modal`)],$);export{$ as AccountModal};