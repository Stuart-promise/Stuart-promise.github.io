import{E as e,T as t}from"./GamePortal-BW28d2IT.js";import{C as n,Vt as r,b as i,f as a,g as o}from"./Auth-BKoew1iA.js";import{U as s,a as c,ot as l,r as u,t as d,ut as f}from"./decorate-BfJ8604z.js";import{d as p}from"./DesktopShell-CuYiUmo-.js";import{r as m}from"./Cosmetics-UusmlCiX.js";import{Fr as h,Ir as g}from"./port-Dgdz_BLL.js";import{r as _}from"./JingleJamFeed-IcDWgB16.js";var v=1e4;async function y(e,t={}){let s=await n();if(!s)return i()?`unreachable`:`signed_out`;let c=await fetch(`${r()}${e}`,{...t,headers:{...t.headers,Authorization:`Bearer ${s.jwt}`},signal:AbortSignal.timeout(v)});return c.status===401?(a(s.claims.sub)&&await o(),`signed_out`):c}var b=[`pattern`,`title`,`bundle`];function x(e){try{let t=new URL(e);return t.protocol===`https:`&&(t.hostname===`tiltify.com`||t.hostname.endsWith(`.tiltify.com`))}catch{return!1}}function S(e){return e.has(`bundle`)&&e.add(`pattern`).add(`title`),e.has(`pattern`)&&e.has(`title`)&&e.add(`bundle`),e}function C(e){let t=e=>new Set(e.map(e=>e.tier).filter(e=>b.includes(e))),n=S(t(e.granted)),r=S(new Set([...n,...t(e.pending)]));for(let e of n)r.delete(e);return{received:n,pending:r}}async function w(){try{let e=await y(`/jinglejam/rewards/@me`);if(e===`signed_out`)return{kind:`signed_out`};if(e===`unreachable`)return{kind:`error`};if(!e.ok)return console.error(`getMyPackRewards: request failed`,e.status),{kind:`error`};let n=t.safeParse(await e.json());return n.success?{kind:`ok`,...C(n.data)}:(console.error(`getMyPackRewards: Zod validation failed`,n.error),{kind:`error`})}catch(e){return console.error(`getMyPackRewards: request failed`,e),{kind:`error`}}}async function T(t){try{let n=await y(`/jinglejam/relay`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({tier:t})});if(n===`signed_out`)return{kind:`signed_out`};if(n===`unreachable`)return{kind:`error`};if(n.status===409)return{kind:`unavailable`};if(n.status===429)return(await n.json().catch(()=>null))?.reason===`too_many_links`?{kind:`too_many`}:(console.error(`startPackRelay: rate limited`),{kind:`error`});if(n.status===502)return{kind:`tiltify`};if(!n.ok)return console.error(`startPackRelay: request failed`,n.status),{kind:`error`};let r=e.safeParse(await n.json());return!r.success||!x(r.data.url)?(console.error(`startPackRelay: unexpected response`),{kind:`error`}):{kind:`ok`,url:r.data.url}}catch(e){return console.error(`startPackRelay: request failed`,e),{kind:`error`}}}var E=[`pattern`,`title`,`bundle`],D=15e3,O=30*6e4,k=class extends g{constructor(...e){super(...e),this.tiers=[],this.status={kind:`loading`},this.busy=null,this.notice=null,this.blockedUrl=null,this.waiting=new Map,this.thanks=null,this.poll=null,this.request=0,this.session=0,this.onFocus=()=>{this.status.kind!==`signed_out`&&this.load()},this.onSessionChange=()=>this.reset(),this.onPoll=()=>{let e=Date.now(),t=new Map([...this.waiting].filter(([,t])=>t.until>e));t.size!==this.waiting.size&&(this.waiting=t,this.syncPoll()),t.size>0&&this.load()}}modalConfig(){return{maxWidth:`520px`}}renderHeaderSlot(){return h({title:s(`jingle_jam.pack_title`),onBack:()=>this.close(),ariaLabel:s(`common.back`)})}onOpen(e){let t=e?.tiers??[];this.tiers=[...t].sort((e,t)=>E.indexOf(e.id)-E.indexOf(t.id)),this.reset(),window.addEventListener(`focus`,this.onFocus),window.addEventListener(`session-reauth`,this.onSessionChange,{capture:!0}),window.addEventListener(`session-cleared`,this.onSessionChange,{capture:!0})}onClose(){window.removeEventListener(`focus`,this.onFocus),window.removeEventListener(`session-reauth`,this.onSessionChange,{capture:!0}),window.removeEventListener(`session-cleared`,this.onSessionChange,{capture:!0}),this.request++,this.session++,this.stopWaiting()}reset(){this.session++,this.busy=null,this.notice=null,this.blockedUrl=null,this.thanks=null,this.stopWaiting(),this.status={kind:`loading`},this.load()}stopWaiting(){this.waiting=new Map,this.syncPoll()}setWaiting(e,t,n=!1){let r=new Map(this.waiting);t===null?r.delete(e):r.set(e,{url:t,until:Date.now()+O,known:n}),this.waiting=r,this.syncPoll()}syncPoll(){this.waiting.size>0&&this.poll===null?this.poll=setInterval(this.onPoll,D):this.waiting.size===0&&this.poll!==null&&(clearInterval(this.poll),this.poll=null)}async load(){let e=++this.request,t=await w();e===this.request&&(t.kind===`error`&&this.status.kind===`ok`||(this.status=t,t.kind===`signed_out`&&this.stopWaiting(),t.kind===`ok`&&this.thankFor(t.received)))}thankFor(e){let t=[],n=!1,r=new Map(this.waiting);for(let[i,a]of this.waiting)e.has(i)?(r.delete(i),n=!0,a.known&&t.push(i)):a.known||r.set(i,{...a,known:!0});if(this.waiting=r,this.syncPoll(),n&&m(),t.length===0)return;let i=new Set(t);this.thanks!==null&&i.add(this.thanks),this.thanks=i.has(`bundle`)||i.has(`pattern`)&&i.has(`title`)?`bundle`:[...i][0]}async donate(e){if(this.busy!==null)return;let t=p(),n=t?null:window.open(``,`_blank`);n&&(n.opener=null);let r=this.session,i=this.status.kind===`ok`;this.busy=e,this.notice=null,this.blockedUrl=null;let a=await T(e);if(r!==this.session){n?.close();return}if(this.busy=null,a.kind===`ok`){t?window.open(a.url,`_blank`,`noopener,noreferrer`):n&&!n.closed?n.location.href=a.url:this.blockedUrl=a.url,this.setWaiting(e,a.url,i);return}switch(n?.close(),a.kind){case`signed_out`:this.request++,this.status={kind:`signed_out`},this.stopWaiting();return;case`unavailable`:this.notice=`pack_error_unavailable`;return;case`tiltify`:this.notice=`pack_error_tiltify`;return;case`too_many`:this.notice=`pack_error_too_many`;return;default:this.notice=`pack_error_failed`}}openInventory(){this.close(),window.showPage?.(`page-inventory`)}signIn(){this.close(),window.showPage?.(`page-account`)}inLobby(){return[`join-lobby-modal`,`host-lobby-modal`].some(e=>document.querySelector(e)?.isOpen?.()===!0)}updated(e){super.updated(e),e.has(`thanks`)&&this.thanks!==null&&this.querySelector(`.jj-pack-thanks h2`)?.focus()}renderBody(){if(this.thanks!==null)return this.renderThanks(this.thanks);let e=this.status;return f`
      <div class="flex flex-col gap-5 p-6 text-white">
        <p class="text-sm text-white/80">
          ${s(`jingle_jam.pack_intro`)}
        </p>
        ${e.kind===`signed_out`?this.renderSignIn():l}
        <ul
          class="jj-pack-tiers flex flex-col gap-2"
          data-state="${e.kind}"
          aria-busy="${e.kind===`loading`||this.busy!==null}"
        >
          ${this.tiers.map(e=>this.renderTier(e))}
        </ul>
        ${this.renderNotice()}
        <p class="jj-pack-statement m-0 text-xs leading-snug text-white/60">
          ${s(`jingle_jam.charity_statement`)}
        </p>
        <p
          class="jj-pack-note rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/60"
        >
          ${s(`jingle_jam.pack_note`)}
        </p>
      </div>
    `}renderThanks(e){return f`
      <div
        class="jj-pack-thanks flex flex-col items-center gap-4 p-6 text-center text-white"
        data-tier="${e}"
      >
        <span
          class="flex size-12 items-center justify-center rounded-full bg-emerald-400/15 text-2xl text-emerald-400"
          aria-hidden="true"
          >✓</span
        >
        <h2 class="text-xl font-bold outline-none" tabindex="-1">
          ${s(`jingle_jam.pack_thanks_heading`)}
        </h2>
        <p class="text-sm text-white/85">
          ${s(`jingle_jam.pack_thanks_${e}`)}
        </p>
        <p class="text-xs text-white/60">
          ${s(e===`bundle`?`jingle_jam.pack_thanks_inventory_both`:`jingle_jam.pack_thanks_inventory_one`)}
        </p>
        <div class="flex flex-wrap justify-center gap-2">
          ${this.inLobby()?l:f`<of-ckey
                  type="button"
                  class="jj-pack-open-inventory rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-blue-500 cursor-pointer"
                  @click=${()=>this.openInventory()}
                >
                  ${s(`jingle_jam.pack_open_inventory`)}
                </of-ckey>`}
          <of-ckey
            type="button"
            class="jj-pack-done rounded-lg border border-white/20 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10 cursor-pointer"
            @click=${()=>this.thanks=null}
          >
            ${s(`jingle_jam.pack_done`)}
          </of-ckey>
        </div>
      </div>
    `}renderSignIn(){let e=this.inLobby();return f`<div
      class="jj-pack-sign-in-box flex flex-col gap-2 rounded-xl border border-cyber-yellow/30 bg-cyber-yellow/[0.05] px-4 py-3"
    >
      <span class="text-sm text-white/80"
        >${s(e?`jingle_jam.pack_sign_in_lobby`:`jingle_jam.pack_sign_in_prompt`)}</span
      >
      ${e?l:f`<of-ckey
              type="button"
              class="jj-pack-sign-in self-start rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-blue-500 cursor-pointer"
              @click=${()=>this.signIn()}
            >
              ${s(`main.sign_in`)}
            </of-ckey>`}
    </div>`}renderTier(e){let t=this.status,n=t.kind===`ok`&&t.received.has(e.id),r=t.kind===`ok`&&t.pending.has(e.id),i=e.id===`bundle`&&t.kind===`ok`&&!n&&!r&&[`pattern`,`title`].some(e=>t.received.has(e)||t.pending.has(e)),a=_(e.amountPence),o=s(`jingle_jam.pack_tier_${e.id}`),c=this.waiting.get(e.id),u=l,d=l;if(n)u=f`<span
        class="jj-pack-received shrink-0 rounded-sm bg-emerald-400/90 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-surface"
        >${s(`jingle_jam.pack_received`)}</span
      >`;else if(r)d=this.renderProgress(`jj-pack-pending`,`pack_confirming`);else if(c)d=f`${this.renderProgress(`jj-pack-waiting`,`pack_waiting`)}
        <span class="flex flex-wrap gap-x-4 gap-y-1 pl-6 text-xs">
          ${x(c.url)?f`<a
                  href="${c.url}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="jj-pack-reopen font-bold text-cyber-yellow underline"
                  aria-label="${s(`jingle_jam.pack_open_tiltify_again_aria`,{tier:o})}"
                  >${s(`jingle_jam.pack_open_tiltify_again`)}</a
                >`:l}
          <of-ckey
            type="button"
            class="jj-pack-cancel text-white/60 underline hover:text-white cursor-pointer"
            aria-label="${s(`jingle_jam.pack_cancel_waiting_aria`,{tier:o})}"
            @click=${()=>this.setWaiting(e.id,null)}
          >
            ${s(`common.cancel`)}
          </of-ckey>
        </span>`;else{let n=t.kind===`signed_out`||t.kind===`loading`||this.busy!==null;u=f`<of-ckey
        type="button"
        class="jj-pack-donate h-9 min-w-[124px] shrink-0 rounded-lg bg-[#e5484d] px-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap text-white transition-colors hover:bg-[#f0595e] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        aria-label="${s(`jingle_jam.pack_donate_tier_aria`,{amount:a,tier:o})}"
        ?disabled=${n}
        @click=${()=>void this.donate(e.id)}
      >
        ${s(this.busy===e.id?`jingle_jam.pack_opening`:`jingle_jam.pack_donate_tier`,{amount:a})}
      </of-ckey>`}return f`<li
      class="jj-pack-tier flex flex-col rounded-lg border px-3 py-2.5 ${n?`border-emerald-400/40 bg-emerald-400/[0.06]`:`border-white/10 bg-white/[0.04]`}"
      data-tier="${e.id}"
    >
      <div class="flex items-center gap-3">
        <span class="min-w-0 flex-1 leading-tight">
          <b class="block text-sm"
            >${o}
            <span class="tabular-nums text-cyber-yellow">${a}</span></b
          >
          <span class="text-xs text-white/60"
            >${s(`jingle_jam.pack_tier_${e.id}_desc`)}</span
          >
          ${i?f`<span
                  class="jj-pack-partial block text-xs text-cyber-yellow/90"
                  >${s(`jingle_jam.pack_bundle_partial`)}</span
                >`:l}
        </span>
        ${u}
      </div>
      <div aria-live="polite">
        ${d===l?l:f`<div class="mt-2 flex flex-col gap-1">${d}</div>`}
      </div>
    </li>`}renderProgress(e,t){return f`<span
      class="${e} flex items-center gap-2 text-sm text-cyber-yellow"
    >
      <span
        class="size-4 shrink-0 animate-spin rounded-full border-2 border-cyber-yellow/30 border-t-cyber-yellow"
        aria-hidden="true"
      ></span>
      ${s(`jingle_jam.${t}`)}
    </span>`}renderNotice(){if(this.blockedUrl)return f`<div
        class="jj-pack-blocked flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80"
        role="status"
      >
        <span>${s(`jingle_jam.pack_popup_blocked`)}</span>
        <a
          href="${this.blockedUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="font-bold text-cyber-yellow underline"
          @click=${()=>this.blockedUrl=null}
          >${s(`jingle_jam.pack_open_tiltify`)}</a
        >
      </div>`;let e=[];return this.notice&&e.push(s(`jingle_jam.${this.notice}`)),this.status.kind===`error`&&e.push(s(`jingle_jam.pack_status_error`)),e.length===0?l:f`<div
      class="jj-pack-notice flex flex-col gap-1 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-white/85"
      role="alert"
    >
      ${e.map(e=>f`<span>${e}</span>`)}
    </div>`}};d([u()],k.prototype,`tiers`,void 0),d([u()],k.prototype,`status`,void 0),d([u()],k.prototype,`busy`,void 0),d([u()],k.prototype,`notice`,void 0),d([u()],k.prototype,`blockedUrl`,void 0),d([u()],k.prototype,`waiting`,void 0),d([u()],k.prototype,`thanks`,void 0),k=d([c(`jj-pack-modal`)],k);export{k as JingleJamPackModal};