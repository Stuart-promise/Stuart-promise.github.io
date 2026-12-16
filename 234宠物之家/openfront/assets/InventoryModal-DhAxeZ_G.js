const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./InventoryMapLook-Dh7_ya3A.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./port-Dgdz_BLL.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css","./loadPreviewMap-Dm8_8Gg4.js"])))=>i.map(i=>d[i]);
import{t as e}from"./AssetUrls-C_SqQLHV.js";import"./GamePortal-BW28d2IT.js";import{S as t,_ as n,i as r,m as i,o as a,p as o,w as s,y as c}from"./CosmeticSchemas-tFOV8YvL.js";import{C as l,Vt as u,a as d,at as ee,d as te,g as ne,n as f,r as re}from"./Auth-BKoew1iA.js";import{U as p,a as m,i as h,it as g,ot as _,r as v,t as y,ut as b}from"./decorate-BfJ8604z.js";import{c as ie,d as ae,m as oe,n as se,r as ce,t as x,u as le}from"./UserSettings-DA60oqhW.js";import{t as S}from"./InGameModal-DIfyC2zU.js";import{C as ue,J as de,U as fe,X as pe,Z as me,b as he,c as ge,d as _e,et as C,f as ve,ft as w,it as ye,k as be,o as xe,r as Se,rt as Ce,v as we,w as Te,x as Ee,y as De}from"./Cosmetics-UusmlCiX.js";import{t as Oe}from"./preload-helper-kNaey6uv.js";import{Fr as ke,Ir as Ae,Nn as je,Rr as Me,bt as Ne,dn as Pe,fn as Fe,gt as Ie,vt as Le,xt as Re,yt as ze}from"./port-Dgdz_BLL.js";import"./Button-WVcZ3AAr.js";import{t as Be}from"./SignedOutNotice-BUzRFRQH.js";import{t as Ve}from"./ProgressiveList-ZRUPJ1Ja.js";import"./CosmeticPreviewModal-QzUCvAPL.js";import{n as T,r as He,t as E}from"./InventoryBuyDialog-Dc8U5K0q.js";var D=0;if(typeof document<`u`){let e=()=>{D++};document.addEventListener(`session-reauth`,e),document.addEventListener(`session-cleared`,e)}function Ue(){return{session:D,sub:re(),publicId:f()}}function O(e,t=e.publicId){let n=f();return e.session===D&&!(e.sub!==null&&te(e.sub))&&!(t!==null&&n!==null&&n!==t)}async function We(e){let t=Ue(),n=await Ie(e);if(!O(t))return{kind:`stale`};switch(n.status){case`ok`:return{kind:`ok`,boosters:n.data.boosters};case`conflict`:case`not_found`:return{kind:`refused`};case`signed_out`:return{kind:`signed_out`};case`error`:return{kind:`error`}}}async function Ge(){let e=Ue(),t=await Se();return t===!1?O(e)?{kind:`failed`}:{kind:`stale`}:O(e,t.player.publicId)?{kind:`loaded`,boosters:t.player.xpBoosters??[]}:{kind:`stale`}}var k={xp:{name:`xp_booster.kind_xp`,explainer:`xp_booster.explainer`,active:`xp_booster.active`},caps:{name:`xp_booster.kind_caps`,explainer:`xp_booster.caps_explainer`,active:`xp_booster.caps_active`}},Ke={xp:{activeBox:`border-malibu-blue/40 bg-malibu-blue/10`,accentText:`text-aquarius`,button:`bg-malibu-blue text-bright-white hover:bg-aquarius`},caps:{activeBox:`border-amber-400/40 bg-amber-400/10`,accentText:`text-amber-300`,button:`bg-amber-400 text-black hover:bg-amber-300`}};function qe(e,t){return e===`caps`?p(`xp_booster.caps_size`,{wins:t}):p(`xp_booster.size`,{matches:t})}var A=class extends g{constructor(...e){super(...e),this.busyId=null,this.notice=null,this.failedId=null,this.activated=null}createRenderRoot(){return this}willUpdate(e){e.has(`boosters`)&&(this.activated=null,this.stillUnused(this.boosters??[])||this.clearNotice())}clearNotice(){this.notice=null,this.failedId=null}async activate(e){if(this.busyId!==null)return;this.busyId=e.id,this.clearNotice();let t=await We(e.id);if(t.kind===`stale`){this.busyId=null;return}if(t.kind===`signed_out`){this.notice=`signed_out`,this.busyId=null;return}t.kind===`error`&&(this.notice=`failed`,this.failedId=e.id),t.kind===`ok`&&!Re(this.boosters,e.id)&&(this.activated=t.boosters),await this.refresh(t.kind===`refused`),this.busyId=null}async retryRefresh(){this.busyId===null&&(this.busyId=`refresh`,this.clearNotice(),await this.refresh(!0),this.busyId=null)}async refresh(e){let t=this.boosters,n=await Ge();if(!(this.boosters!==t||n.kind===`stale`)){if(n.kind===`failed`){e&&(this.notice=`refresh_failed`);return}this.activated=n.boosters,this.stillUnused(n.boosters)||this.clearNotice()}}stillUnused(e){return this.notice===`failed`&&e.some(e=>e.id===this.failedId&&e.state===`unused`)}render(){let e=(this.activated??this.boosters??[]).filter(e=>Le(e)!==null);return e.length===0?_:b`<section
      data-inventory-boosters
      class="mb-4 flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
    >
      <div class="flex flex-wrap items-baseline gap-2">
        <h2 class="text-lg font-black uppercase tracking-wider text-white">
          ${p(`xp_booster.heading`)}
        </h2>
        <span class="text-sm text-white/50"
          >${p(`xp_booster.owned`,{count:e.length})}</span
        >
      </div>
      ${ze(e).map(t=>this.renderKind(t,e.filter(e=>e.kind===t)))}
      ${this.renderNotice()}
    </section>`}renderKind(e,t){let n=k[e],r=t.find(e=>e.state===`active`)??null,i=t.filter(e=>e.state===`queued`),a=t.filter(e=>e.state===`unused`);return b`<div data-booster-kind=${e} class="flex flex-col gap-2">
      <p data-booster-explainer=${e} class="text-sm text-white/60">
        ${p(n.explainer)}
      </p>
      ${r?this.renderActive(r,e):_}
      ${i.length>0?b`<div data-booster-queue=${e} class="text-sm text-white/70">
              ${p(`xp_booster.queued`,{list:i.map(t=>qe(e,t.chargesTotal)).join(`, `)})}
            </div>`:_}
      ${a.length>0?b`<div class="flex flex-wrap gap-2">
              ${a.map(t=>this.renderUnused(t,e,r!==null))}
            </div>`:_}
    </div>`}renderNotice(){switch(this.notice){case null:return _;case`failed`:return b`<p data-booster-error class="text-sm text-red-300">
          ${p(`xp_booster.activate_failed`)}
        </p>`;case`signed_out`:return b`<p data-booster-signed-out class="text-sm text-red-300">
          ${p(`xp_booster.activate_signed_out`)}
        </p>`;case`refresh_failed`:return b`<div
          data-booster-refresh-failed
          class="flex flex-wrap items-center gap-2 text-sm text-red-300"
        >
          <span>${p(`xp_booster.refresh_failed`)}</span>
          <of-ckey
            data-booster-retry
            class="rounded-md border border-white/20 px-2 py-0.5 text-xs font-bold text-white hover:bg-white/10 disabled:opacity-50"
            ?disabled=${this.busyId!==null}
            @click=${()=>void this.retryRefresh()}
          >
            ${p(`xp_booster.retry`)}
          </of-ckey>
        </div>`}}renderActive(e,t){let n=Ke[t];return b`<div
      data-booster-active=${t}
      class="flex items-center gap-3 rounded-lg border px-3 py-2 ${n.activeBox}"
    >
      <span class="text-lg font-black italic ${n.accentText}"
        >${Ne(e.multiplierPermille)}</span
      >
      <span class="text-sm font-bold text-white"
        >${p(k[t].active,{left:e.chargesLeft,total:e.chargesTotal})}</span
      >
    </div>`}renderUnused(e,t,n){let r=this.busyId===e.id;return b`<div
      data-booster-unused=${e.id}
      class="flex items-center gap-3 rounded-lg border border-white/10 bg-black/20 px-3 py-2"
    >
      <div class="flex flex-col">
        <span class="text-sm font-black italic text-white"
          >${Ne(e.multiplierPermille)}
          ${p(k[t].name)}</span
        >
        <span class="text-xs text-white/60"
          >${qe(t,e.chargesTotal)}</span
        >
      </div>
      <of-ckey
        type="button"
        data-booster-activate=${e.id}
        ?disabled=${this.busyId!==null}
        title=${p(`xp_booster.activate_note`)}
        class="rounded-md px-3 py-1 text-xs font-bold uppercase disabled:cursor-not-allowed disabled:opacity-50 ${Ke[t].button}"
        @click=${()=>void this.activate(e)}
      >
        ${p(r?`xp_booster.activating`:n?`xp_booster.queue`:`xp_booster.activate`)}
      </of-ckey>
    </div>`}};y([h({attribute:!1})],A.prototype,`boosters`,void 0),y([v()],A.prototype,`busyId`,void 0),y([v()],A.prototype,`notice`,void 0),y([v()],A.prototype,`activated`,void 0),A=y([m(`inventory-boosters`)],A);async function Je(e,t=()=>!0){try{let n=await d();if(!t())return{ok:!1,error:`cancelled`};let r=await fetch(`${u()}/users/@me/card`,{method:`PUT`,headers:{"Content-Type":`application/json`,Authorization:n},body:JSON.stringify(e)});if(r.status===401)return t()?(await ne(),{ok:!1,error:`logged_out`}):{ok:!1,error:`cancelled`};if(r.status===403){let e=await r.json().catch(()=>null);return e?.error===`no_card`?{ok:!1,error:`no_card`}:e?.error===`not_owned`?{ok:!1,error:`not_owned`,slot:typeof e.slot==`string`?e.slot:``}:{ok:!1,error:`failed`}}if(!r.ok)return{ok:!1,error:`failed`};let i=await r.json();return await Se().catch(()=>!1),{ok:!0,loadout:i}}catch{return{ok:!1,error:`failed`}}}var j={tracker:{section:`cardTrackers`,type:`cardTracker`,rows:3}},M=Object.keys(j);function N(e){return e.kind===`background`||e.kind===`title`}var P={background:`cardBackground`,title:`cardTitle`},Ye={background:`cardBackgrounds`,title:`cardTitles`},F=[`background`,`title`];function Xe(e,t){return e.kind===t.kind?N(e)?!0:e.index===t.index:!1}function Ze(e,t){let n=e.slice(0,t);for(;n.length<t;)n.push(null);return n}function I(e){return{background:e?.background??null,title:e?.title??null,rows:{tracker:Ze((e?.trackers??[]).map(e=>e.stat),j.tracker.rows)}}}function Qe(e,t,n){let r=B(e);for(let e of M){let i=t.rows[e],a=n.rows[e],o=r.rows[e],s=o.map((e,t)=>e!==null&&i.includes(e)&&a.includes(e)?t:-1).filter(e=>e!==-1),c=s.map(e=>o[e]),l=(e,t)=>a.indexOf(e)<a.indexOf(t)&&i.indexOf(e)>i.indexOf(t),u=[...c],d=[];for(;u.length>0;){let e=u.find(e=>!u.some(t=>l(t,e)));d.push(e),u.splice(u.indexOf(e),1)}s.forEach((e,t)=>o[e]=d[t])}return r}function L(e,t,n){return Qe(nt(e,t,n),t,n)}function R(e,t,n){for(let r of F)if(n[r]!==t[r]&&e[r]!==n[r])return!1;let r=e=>e.filter(e=>e!==null);return M.every(i=>z(r(n.rows[i]),r(t.rows[i]))||z(r(e.rows[i]),r(n.rows[i])))}function $e(e,t){let n=Array.isArray(e?.trackers)?e:t;return I({background:n.background??null,title:n.title??null,trackers:n.trackers.map(e=>({stat:e}))})}function z(e,t){return e.length===t.length&&e.every((e,n)=>e===t[n])}function B(e){return{background:e.background,title:e.title,rows:Object.fromEntries(M.map(t=>[t,[...e.rows[t]]]))}}function V(e,t){let n=[];for(let r of F)e[r]!==t[r]&&n.push({slot:{kind:r},from:e[r],to:t[r]});for(let r of M)t.rows[r].forEach((t,i)=>{let a=e.rows[r][i]??null;a!==t&&n.push({slot:{kind:r,index:i},from:a,to:t})});return n}function et(e,t,n){let r=B(e);if(N(t))return r[t.kind]=n,r;let i=r.rows[t.kind],a=i[t.index]??null;if(n!==null){let e=i.indexOf(n);e!==-1&&e!==t.index&&(i[e]=a)}return i[t.index]=n,r}function tt(e,t,n){if(N(t))return null;let r=e.rows[t.kind],i=r.indexOf(n);return i===-1||i===t.index?null:{moved:n,to:t.index,displaced:r[t.index]??null,from:i}}function nt(e,t,n){let r=B(e);for(let e of F)t[e]!==n[e]&&(r[e]=n[e]);for(let i of M){let a=t.rows[i],o=n.rows[i];if(z(e.rows[i],a)){r.rows[i]=[...o];continue}let s=r.rows[i],c=e=>e!==null&&!o.includes(e),l=e=>e!==null&&!a.includes(e),u=[];a.forEach((e,t)=>{if(!c(e))return;let n=s.indexOf(e),r=o[t];l(r)&&n!==-1?s[n]=s.includes(r)?null:r:(n!==-1&&(s[n]=null),l(r)&&u.push(r))}),o.forEach((e,t)=>{l(e)&&!c(a[t])&&u.push(e)});for(let e of u){if(s.includes(e))continue;if(s.includes(null)){rt(s,e,o);continue}let t=s.findIndex(e=>e!==null&&!a.includes(e)&&!o.includes(e));t!==-1&&(s[t]=e)}}return r}function rt(e,t,n){let r=Math.max(-1,...n.slice(0,n.indexOf(t)).map(t=>t===null?-1:e.indexOf(t)))+1,i=e.indexOf(null,r);if(i!==-1){e.splice(i,1),e.splice(r,0,t);return}e.splice(e.lastIndexOf(null),1),e.splice(r-1,0,t)}function it(e,t,n,r){let i=e.rows[t];if(n===r||n<0||n>=i.length||r<0||r>=i.length)return e;let a=B(e),[o]=a.rows[t].splice(n,1);return a.rows[t].splice(r,0,o),a}function at(e,t){return{background:e.background,title:e.title,taunt:t.taunt,trackers:e.rows.tracker.filter(e=>e!==null)}}function ot(e,t){return`${N(e)?P[e.kind]:j[e.kind].type}:${t}`}function st(e,t,n){if(N(t)){let r=e?.[Ye[t.kind]]?.[n];return r?{type:P[t.kind],item:r}:null}let r=j[t.kind],i=e?.[r.section]?.[n];return i?{type:r.type,item:i}:null}var ct=2e3,H=0;if(typeof document<`u`){let e=()=>{H++};document.addEventListener(`session-cleared`,e),document.addEventListener(`session-reauth`,e)}var lt=class{constructor(e=f){this.sessionAccount=e,this.saved=I(null),this.draft=I(null),this.saveState=`idle`,this.held={taunt:null},this.values=new Map,this.flares=[],this.storedBackground=null,this.catalogue=null,this.seededFrom=null,this.savedTimer=null,this.droppedTo=null,this.sending=null,this.inFlight=null,this.queued=null,this.pending=new Map,this.landed=new Map,this.generation=0,this.seen=new WeakSet,this.awaitingProfile=!1,this.listeners=new Set}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(let e of this.listeners)e()}seed(e){if(e===this.seededFrom||e!==null&&this.sessionAccount()===null)return;if(e!==null&&e.player.publicId!==this.sessionAccount()){this.seededFrom!==null&&!this.holdsSessionAccount()&&this.clearToEmpty();return}if(e!==null){if(this.awaitingProfile&&this.seen.has(e))return;this.seen.add(e),this.awaitingProfile=!1}let t=e?.player.publicId??null,n=t!==null&&t===(this.seededFrom?.player.publicId??null);n||this.resetAccount(),this.seededFrom=e;let r=e?.player.card??null,i=this.changeCount()>0,a=this.saved;if(this.flares=e?.player.flares??[],this.saved=I(r),this.storedBackground=this.saved.background,this.saved.background=this.effectiveBackground(),this.held={taunt:r?.taunt??null},this.values=new Map((r?.trackers??[]).map(e=>[e.stat,e.value??null])),t!==null){let e=this.landed.get(t);e!==void 0&&R(this.saved,e.replaced,e.sent)&&this.landed.delete(t)}this.sending!==null||(i?n&&(this.draft=L(this.saved,a,this.draft)):this.draft=B(this.saved)),this.emit()}useCatalogue(e){if(e===this.catalogue||(this.catalogue=e,this.seededFrom===null))return;let t=this.saved.background,n=this.effectiveBackground();n!==t&&(this.saved.background=n,this.draft.background===t&&(this.draft.background=n),this.emit())}effectiveBackground(){let e=this.catalogue,t=e===null?()=>!0:t=>e.cardBackgrounds?.[t]!==void 0;return i(this.storedBackground,this.flares,t)??null}dropAccount(){this.resetAccount(),this.awaitingProfile=!0,this.emit()}holdsSessionAccount(){let e=this.seededFrom?.player.publicId;return e!==void 0&&e===this.sessionAccount()}clearToEmpty(){this.resetAccount(),this.saved=I(null),this.draft=I(null),this.held={taunt:null},this.values=new Map,this.flares=[],this.storedBackground=null,this.emit()}resetAccount(){this.generation++,this.inFlight=null,this.queued=null,this.clearSavedTimer(),this.seededFrom=null,this.draft=B(this.saved),this.droppedTo=null,this.sending=null,this.saveState=`idle`,this.emit()}isSeededWith(e){return e!==!1&&e!==null&&e===this.seededFrom}changes(){return V(this.saved,this.draft)}changeCount(){return this.changes().length}owns(e){return e.startsWith(`cardTracker:`)&&s(e.slice(12))?!0:this.flares.includes(e)}unownedInChanges(){let e=new Set,t=[];for(let n of this.changes()){if(n.to===null)continue;let r=ot(n.slot,n.to);this.owns(r)||e.has(r)||(e.add(r),t.push({slot:n.slot,name:n.to,flare:r}))}return t}pick(e,t){this.draft=et(this.draft,e,t),this.afterEdit()}move(e,t,n){this.draft=it(this.draft,e,t,n),this.afterEdit()}discard(){this.sending===null?(this.draft=B(this.saved),this.dropQueued()):this.dropToSending(this.sending),this.afterEdit()}dropQueued(){this.queued!==null&&(this.queued=null,this.inFlight=null,this.saveState=`idle`)}dropToSending(e){this.draft=B(e),this.droppedTo=B(e)}async whenSaved(){for(;this.inFlight!==null;)await this.inFlight}afterEdit(){(this.saveState===`failed`||this.saveState===`saved`)&&(this.clearSavedTimer(),this.saveState=`idle`),this.emit()}canSave(){return this.saveState!==`saving`&&this.eligible()}eligible(){return!this.awaitingProfile&&this.holdsSessionAccount()&&this.changeCount()>0&&this.unownedInChanges().length===0}captureOwner(){return{generation:this.generation,epoch:H,publicId:this.seededFrom.player.publicId,sub:re()}}ownerNow(e){if(this.generation!==e.generation||H!==e.epoch||e.sub!==null&&te(e.sub))return`gone`;let t=this.sessionAccount();return t===null?`unknown`:t===e.publicId?`ours`:`gone`}endQuietly(e){return this.generation===e.generation&&(this.sending=null,this.droppedTo=null,this.saveState=`idle`,this.emit()),!1}async save(){if(this.inFlight!==null)return await this.inFlight?this.changeCount()===0||this.save():!1;if(!this.canSave())return!1;let e=this.captureOwner(),t=this.pending.get(e.publicId)??null;if(t===null&&this.catchUp(e.publicId)&&!this.eligible())return this.emit(),this.changeCount()===0;let n=t===null?this.store(e):this.storeAfter(t,e);this.inFlight=n,this.pending.set(e.publicId,n);try{return await n}finally{this.inFlight===n&&(this.inFlight=null),this.pending.get(e.publicId)===n&&this.pending.delete(e.publicId)}}async storeAfter(e,t){let n=Symbol(`queued save`);if(this.queued=n,this.saveState=`saving`,this.emit(),await e.catch(()=>void 0),this.queued!==n)return!1;this.queued=null;let r=this.ownerNow(t);return r===`gone`?this.endQuietly(t):(this.catchUp(t.publicId),r===`ours`&&!this.eligible()?(this.endQuietly(t),this.changeCount()===0):this.store(t))}catchUp(e){let t=this.landed.get(e);if(t===void 0||(this.landed.delete(e),R(this.saved,t.replaced,t.sent)))return!1;let n=this.saved;return this.saved=B(t.stored),this.storedBackground=this.saved.background,this.draft=L(this.saved,n,this.draft),!0}async store(e){let t=B(this.draft);this.sending=t,this.clearSavedTimer(),this.saveState=`saving`,this.emit();let n=at(t,this.held),r=this.seededFrom,i=B(this.saved),a=await Je(n,()=>this.ownerNow(e)===`ours`);if(this.ownerNow(e)===`gone`)return a.ok&&this.landed.set(e.publicId,{replaced:i,sent:t,stored:$e(a.loadout,n)}),this.endQuietly(e);if(this.sending=null,!a.ok){let e=this.droppedTo;return this.droppedTo=null,e===null?this.draft=L(this.saved,i,this.draft):this.draft=nt(this.saved,e,this.draft),this.saveState=e===null?`failed`:`idle`,this.emit(),!1}let o=this.seededFrom!==r&&this.seededFrom!==null&&R(this.saved,i,t)?B(this.saved):$e(a.loadout,n);return this.droppedTo=null,this.draft=V(t,this.draft).length===0?B(o):L(o,t,this.draft),this.saved=o,this.storedBackground=this.saved.background,V(this.saved,this.draft).length>0?(this.saveState=`idle`,this.emit(),!0):(this.saveState=`saved`,this.savedTimer=setTimeout(()=>{this.savedTimer=null,this.saveState===`saved`&&(this.saveState=`idle`),this.emit()},ct),this.emit(),!0)}clearSavedTimer(){this.savedTimer!==null&&clearTimeout(this.savedTimer),this.savedTimer=null}settle(){this.clearSavedTimer(),this.sending===null?(this.draft=B(this.saved),this.dropQueued(),this.saveState=`idle`):this.dropToSending(this.sending),this.emit()}};function U(e,t,n){if(n===null)return p(t.kind===`background`?`inventory_card.background_none`:t.kind===`title`?`inventory_card.title_none`:`inventory_card.empty_slot`);let r=st(e,t,n);return r===null?t.kind===`title`?p(`inventory_card.title_none`):t.kind===`tracker`?p(`player_card.tracker_${n}`):n:w(r.type,r.item)}function ut(e){return N(e)?p(`inventory_card.${e.kind}`):p(`inventory_card.slot_${e.kind}`,{slot:e.index+1})}function dt(e,t){return p(`inventory_card.change_line`,{slot:ut(t.slot),from:U(e,t.slot,t.from),to:U(e,t.slot,t.to)})}var W=class extends g{constructor(...e){super(...e),this.count=0,this.lines=[],this.canSave=!0,this.buyFirst=!1,this.saving=!1,this.returnFocusTo=null,this.onKeyDown=e=>{if(e.key===`Tab`){let t=this.buttons();if(t.length===0){e.preventDefault();return}let n=t[0],r=t[t.length-1],i=document.activeElement,a=i instanceof HTMLElement&&this.contains(i);e.shiftKey&&(i===n||!a)?(e.preventDefault(),r.focus()):!e.shiftKey&&(i===r||!a)&&(e.preventDefault(),n.focus());return}e.key===`Escape`&&(e.stopPropagation(),e.preventDefault(),this.onChoose?.(`keep`))}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback();let e=document.activeElement;this.returnFocusTo=e instanceof HTMLElement&&e!==document.body?e:null,window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback(),this.returnFocusTo?.isConnected&&this.returnFocusTo.focus(),this.returnFocusTo=null}firstUpdated(e){super.firstUpdated(e),this.querySelector(`[data-card-guard] button:not([disabled])`)?.focus()}buttons(){return[...this.querySelectorAll(`[data-card-guard] button:not([disabled])`)]}render(){return b`<div
      class="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 p-4"
    >
      <div
        data-card-guard
        data-count=${this.count}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="card-guard-title"
        aria-describedby="card-guard-lines"
        class="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900 p-5 text-white shadow-2xl"
      >
        <h2 id="card-guard-title" class="text-lg font-bold">
          ${p(`inventory_card.guard_title`,{count:this.count})}
        </h2>
        <div id="card-guard-lines" class="flex flex-col gap-1">
          ${this.lines.map(e=>b`<p data-card-guard-line class="text-sm text-white/70">
                ${e}
              </p>`)}
          ${this.buyFirst?b`<p
                  data-card-guard-buy-first
                  class="text-sm text-amber-200"
                >
                  ${p(`inventory_card.guard_buy_first`)}
                </p>`:_}
        </div>
        <div class="flex flex-wrap gap-2">
          <of-ckey
            type="button"
            data-card-guard-save
            ?disabled=${!this.canSave||this.saving}
            class="min-h-11 flex-1 rounded-lg bg-sky-600 px-4 text-sm font-bold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
            @click=${()=>this.onChoose?.(`save`)}
          >
            ${p(this.saving?`inventory_card.saving`:`inventory_card.guard_save`)}
          </of-ckey>
          <of-ckey
            type="button"
            data-card-guard-discard
            ?disabled=${this.saving}
            class="min-h-11 flex-1 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-bold text-white hover:bg-white/10 disabled:opacity-40"
            @click=${()=>this.onChoose?.(`discard`)}
          >
            ${p(`inventory_card.discard`)}
          </of-ckey>
          <of-ckey
            type="button"
            data-card-guard-keep
            ?disabled=${this.saving}
            class="min-h-11 flex-1 rounded-lg px-4 text-sm font-bold text-white/80 hover:text-white disabled:opacity-40"
            @click=${()=>this.onChoose?.(`keep`)}
          >
            ${p(`inventory_card.guard_keep`)}
          </of-ckey>
        </div>
      </div>
    </div>`}};y([h({type:Number})],W.prototype,`count`,void 0),y([h({attribute:!1})],W.prototype,`lines`,void 0),y([h({type:Boolean})],W.prototype,`canSave`,void 0),y([h({type:Boolean})],W.prototype,`buyFirst`,void 0),y([h({type:Boolean})],W.prototype,`saving`,void 0),y([h({attribute:!1})],W.prototype,`onChoose`,void 0),W=y([m(`card-unsaved-dialog`)],W);function ft(e,t,n=!1){return{type:e,cosmetic:t,colorPalette:null,relationship:n?`owned`:`purchasable`,key:`${e}:${t.name}`}}function pt(e){return{...e,leavesGame:!1}}var mt={kind:`inventory`,subTab:`card`},ht=()=>window.showPage?.(`page-account`),G=new Map;async function gt(e,t,n=ht){let r=await xe(e,t);return r.ok&&_t(r)&&(r=await xe(e,t)),r.ok&&_t(r)?(G.delete(e.key),S(p(`inventory_card.server_unreachable`)),{ok:!1}):r.ok?(G.set(e.key,r.publicId??f()),r):(r.reason===`signed_out`?n():r.reason===`unreachable`&&S(p(`inventory_card.server_unreachable`)),r.info?{ok:!1,info:pt(r.info)}:r)}function _t(e){let t=f();return t!==null&&e.publicId!==void 0&&e.publicId!==t}async function vt(e,t,n=ht,r){let i=G.has(e.key)?G.get(e.key):f();G.delete(e.key);let a=await De(e,t,mt,void 0,i,r);switch(a.kind){case`owned`:a.notice&&await S(a.notice);return;case`insufficient`:return pt(a.info);case`signed_out`:n();return;case`unconfirmed`:await S(p(`inventory_card.purchase_unconfirmed`));return;case`failed`:await S(p(`inventory_card.purchase_failed`));return;case`unreachable`:await S(p(`inventory_card.server_unreachable`));return;case`handled`:return;default:return a}}function yt(e){return N(e)?e.kind:`${e.kind}:${e.index}`}var K=class extends g{constructor(...e){super(...e),this.editor=null,this.userMe=null,this.cosmetics=null,this.priceEpoch=0,this.openSlot=null,this.showing=`changes`,this.filter=`owned`,this.hovered=null,this.unlockNote=null,this.previewing=null,this.dragFrom=null,this.unsubscribe=null,this.subscribedTo=null,this.onKeyDown=e=>{if(e.key!==`Escape`)return;let t=this.querySelectorAll(`confirm-dialog`);t.length!==0&&(e.stopPropagation(),e.preventDefault(),t[t.length-1].dispatchEvent(new CustomEvent(`cancel`)))},this.signIn=()=>{this.dispatchEvent(new CustomEvent(`sign-in`,{bubbles:!0,composed:!0}))}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback(),this.unsubscribe?.(),this.unsubscribe=null,this.subscribedTo=null}willUpdate(){if(!this.isConnected)return;let e=this.editor;e!==this.subscribedTo&&(this.unsubscribe?.(),this.subscribedTo=e,this.unsubscribe=e?.subscribe(()=>this.requestUpdate())??null),e?.useCatalogue(this.cosmetics),e?.seed(this.userMe)}itemName(e,t){return U(this.cosmetics,e,t)}slotLabel(e){return ut(e)}view(e){let t=this.userMe,n=t?.player.progress,r=this.editor?.values??new Map;return Pe({username:t?.player.username??t?.player.publicId??``,clanTag:null,badge:n?{level:n.level,prestige:n.prestige,legend:n.legend}:null,card:{background:e.background??void 0,title:e.title??void 0,trackers:e.rows.tracker.filter(e=>e!==null).map(e=>{let t=r.get(e);return{stat:e,value:t===null?void 0:t??NaN}})}},this.cosmetics)}toggleSlot(e){this.openSlot=this.openSlot!==null&&Xe(this.openSlot,e)?null:e,this.hovered=null,this.unlockNote=null,this.filter=`owned`}onPick(e,t){let n=this.editor,r=t.resolved.cosmetic?.name;if(!(!n||r===void 0)){if(t.state===`earned`){this.unlockNote=p(`inventory_card.unlock_note`,{name:this.itemName(e,r),unlock:He(t.resolved)??``});return}this.unlockNote=null,this.hovered=null,n.pick(e,r),this.showing=`changes`}}openStore(e){this.dispatchEvent(new CustomEvent(`open-store`,{detail:e===void 0?{}:{item:e},bubbles:!0,composed:!0}))}singleSwatch(e,t){if(e===`title`){let e=t===null?void 0:this.cosmetics?.cardTitles?.[t];return b`<span
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-black/40 text-lg font-black"
        style=${e?`color: ${e.accent??`#fbbf24`}`:``}
        aria-hidden="true"
        >${e?e.text.slice(0,1):``}</span
      >`}let n=t===null?void 0:this.cosmetics?.cardBackgrounds?.[t]?.url;return b`<span
      class="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-black/40 bg-cover bg-center"
      style=${n?`background-image:url("${n}")`:``}
    ></span>`}titleRowShown(){let e=this.editor;return e.saved.title!==null||e.draft.title!==null?!0:Object.values(this.cosmetics?.cardTitles??{}).some(e=>T(this.resolve(`cardTitle`,e),!1)!==null)}renderSingleRow(e){let t=this.editor,n={kind:e},r=t.draft[e],i=r!==t.saved[e],a=this.openSlot?.kind===e;return b`<of-ckey
      type="button"
      data-card-slot=${e}
      aria-expanded=${a?`true`:`false`}
      class="flex min-h-14 w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors ${i?`border-dashed border-white`:`border-white/10`} ${a?`bg-blue-500/15`:`bg-white/5 hover:bg-white/10`}"
      @click=${()=>this.toggleSlot(n)}
    >
      ${this.singleSwatch(e,r)}
      <span class="flex min-w-0 flex-1 flex-col">
        <span
          class="text-[11px] font-black uppercase tracking-wider text-white/60"
          >${this.slotLabel(n)}</span
        >
        <span class="truncate text-sm font-bold text-white"
          >${this.itemName(n,r)}</span
        >
        ${i?b`<span class="text-[11px] text-white/60"
                >${p(`inventory_card.was`,{name:this.itemName(n,t.saved[e])})}</span
              >`:_}
      </span>
      <span aria-hidden="true" class="text-white/50">›</span>
    </of-ckey>`}renderRow(e,t){let n=this.editor,r={kind:e,index:t},i=n.draft.rows[e],a=i[t]??null,o=n.saved.rows[e][t]??null,s=a!==o,c=this.openSlot!==null&&Xe(this.openSlot,r),l=this.itemName(r,a),u=`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-lg font-bold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30 md:h-9 md:w-9`,d=b`<of-ckey
      type="button"
      data-card-row-up
      ?disabled=${t===0}
      aria-label=${p(`inventory_card.move_up`,{name:l})}
      class=${u}
      @click=${()=>n.move(e,t,t-1)}
    >
      <span aria-hidden="true">↑</span>
    </of-ckey>`,ee=b`<of-ckey
      type="button"
      data-card-row-down
      ?disabled=${t===i.length-1}
      aria-label=${p(`inventory_card.move_down`,{name:l})}
      class=${u}
      @click=${()=>n.move(e,t,t+1)}
    >
      <span aria-hidden="true">↓</span>
    </of-ckey>`;return b`<li
      data-card-slot-row=${yt(r)}
      draggable="true"
      class="flex items-center gap-2 rounded-xl border p-1.5 ${s?`border-dashed border-white`:`border-white/10`} ${c?`bg-blue-500/15`:`bg-white/5`}"
      @dragstart=${n=>{this.dragFrom={kind:e,index:t},n.dataTransfer?.setData(`text/plain`,String(t))}}
      @dragover=${t=>{this.dragFrom?.kind===e&&t.preventDefault()}}
      @drop=${r=>{r.preventDefault();let i=this.dragFrom;this.dragFrom=null,i?.kind===e&&n.move(e,i.index,t)}}
      @dragend=${()=>this.dragFrom=null}
    >
      <span
        data-card-row-grip
        aria-hidden="true"
        title=${p(`inventory_card.drag`)}
        class="cursor-grab select-none px-1 text-white/40"
        >⋮⋮</span
      >
      <of-ckey
        type="button"
        data-card-row-open
        aria-expanded=${c?`true`:`false`}
        class="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-1 text-left"
        @click=${()=>this.toggleSlot(r)}
      >
        <span
          class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white"
          >${t+1}</span
        >
        <span class="flex min-w-0 flex-col">
          <span
            class="truncate text-sm font-bold ${a===null?`text-white/50`:`text-white`}"
            >${l}</span
          >
          ${s?b`<span class="text-[11px] leading-tight text-white/60"
                  >${p(`inventory_card.was`,{name:this.itemName(r,o)})}</span
                >`:_}
        </span>
      </of-ckey>
      ${d} ${ee}
    </li>`}renderRows(e){let t=j[e];return b`<section
      data-card-rows=${e}
      class="flex flex-col gap-2 rounded-xl border border-white/10 bg-black/20 p-2"
    >
      <h3
        class="flex items-baseline justify-between px-1 text-[11px] font-black uppercase tracking-wider text-white/60"
      >
        <span>${p(`inventory_card.rows_${e}`)}</span>
        <span class="font-semibold normal-case tracking-normal text-white/40"
          >${p(`inventory_card.rows_order`)}</span
        >
      </h3>
      <ol class="flex flex-col gap-2">
        ${Array.from({length:t.rows},(t,n)=>this.renderRow(e,n))}
      </ol>
    </section>`}renderPreview(){let e=this.editor,t=e.changeCount()>0,n=t?this.showing:`saved`,r=(e,r)=>b`<of-ckey
        type="button"
        data-card-view=${e}
        aria-pressed=${n===e?`true`:`false`}
        ?disabled=${!t&&e===`changes`}
        class="min-h-11 rounded-md px-3 text-xs font-bold transition-colors disabled:opacity-40 md:min-h-8 ${n===e?`bg-white/15 text-white`:`text-white/60 hover:text-white`}"
        @click=${()=>this.showing=e}
      >
        ${r}
      </of-ckey>`;return b`<div class="flex min-w-0 flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label=${p(`inventory_card.view_label`)}
          class="flex rounded-lg border border-white/10 bg-black/30 p-0.5"
        >
          ${r(`saved`,p(`inventory_card.view_saved`))}
          ${r(`changes`,p(`inventory_card.view_changes`))}
        </div>
        <span class="text-xs text-white/50"
          >${p(`inventory_card.caption`)}</span
        >
      </div>
      <div data-card-preview data-showing=${n} class="min-w-0">
        <player-card
          size="account"
          animated
          .view=${this.view(n===`saved`?e.saved:e.draft)}
        ></player-card>
      </div>
    </div>`}resolve(e,t){let n=`${e}:${t.name}`;return{type:e,cosmetic:t,colorPalette:null,relationship:this.editor?.owns(n)?`owned`:`purchasable`,key:n}}pickerEntries(e){let n=this.editor,r=this.cosmetics?.[N(e)?Ye[e.kind]:j[e.kind].section]??{},i=N(e)?P[e.kind]:j[e.kind].type,a=[],o=[];if(i===`cardTracker`&&this.matchesFilter(`owned`))for(let a of t){let t=r[a]??{name:a,stat:a,rarity:`common`,product:null};o.push(this.entryFor(e,this.resolve(i,t),`owned`,n))}for(let t of Object.values(r)){if(i===`cardTracker`&&s(t.name)||i===`cardTracker`&&t.stat!==t.name)continue;let r=this.resolve(i,t),o=T(r,!1);o===null||!this.matchesFilter(o)||a.push(this.entryFor(e,r,o,n))}return[...o,...a.sort(E)]}entryFor(e,t,n,r){let i=t.cosmetic.name;if(N(e))return r.draft[e.kind]===i?{resolved:t,state:r.saved[e.kind]===i?`equipped`:`unsaved`,note:null}:{resolved:t,state:n,note:null};let a=r.draft.rows[e.kind].indexOf(i);if(a===-1)return{resolved:t,state:n,note:null};let o=r.saved.rows[e.kind][a]!==i;return{resolved:t,state:o?`unsaved`:`equipped`,note:p(o?`inventory_card.not_saved_slot`:`inventory_card.in_slot`,{slot:a+1})}}matchesFilter(e){switch(this.filter){case`owned`:return e===`owned`;case`notOwned`:return e===`forSale`||e===`earned`;case`all`:return!0}}renderFilters(){return b`<div
      role="group"
      aria-label=${p(`inventory.filter_label`)}
      class="flex rounded-lg border border-white/10 bg-black/30 p-0.5"
    >
      ${[[`owned`,`inventory.filter_owned`],[`all`,`inventory.filter_all`],[`notOwned`,`inventory.filter_not_owned`]].map(([e,t])=>b`<of-ckey
            type="button"
            data-card-filter=${e}
            aria-pressed=${this.filter===e?`true`:`false`}
            class="min-h-11 rounded-md px-3 text-xs font-bold transition-colors md:min-h-8 ${this.filter===e?`bg-blue-600/80 text-white`:`text-white/70 hover:text-white`}"
            @click=${()=>this.filter=e}
          >
            ${p(t)}
          </of-ckey>`)}
    </div>`}artwork(e,t){if(N(e))return b`<player-card
        size="thumb"
        .view=${Pe({username:``,clanTag:null,badge:null,card:{[e.kind]:t.name,trackers:[]}},this.cosmetics)}
      ></player-card>`;let n=this.editor?.values.get(t.name);return b`<span class="flex flex-col items-center justify-center">
      <span class="text-xl font-black tabular-nums text-white"
        >${n==null?`—`:Fe(t.name,n,!1)}</span
      >
      <span class="text-[11px] font-bold uppercase tracking-wider text-white/60"
        >${this.itemName(e,t.name)}</span
      >
    </span>`}hint(e){let t=this.editor;if(!N(e)&&this.hovered!==null){let n=tt(t.draft,e,this.hovered);if(n!==null)return n.displaced===null?p(`inventory_card.swap_hint_single`,{a:this.itemName(e,n.moved),to:n.to+1}):p(`inventory_card.swap_hint`,{a:this.itemName(e,n.moved),to:n.to+1,b:this.itemName(e,n.displaced),from:n.from+1})}return N(e)?``:p(`inventory_card.swap_note`)}renderStoreTile(e){return b`<of-ckey
      type="button"
      data-card-store-tile
      class="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/20 p-4 text-center text-sm font-bold text-sky-300 hover:border-white/40 hover:bg-white/5"
      @click=${()=>this.openStore()}
    >
      <span>${p(`inventory_card.store_tile_${e.kind}`)}</span>
      <span aria-hidden="true">→</span>
    </of-ckey>`}renderPicker(){let e=this.openSlot;if(e===null||this.editor===null)return _;let t=this.pickerEntries(e),n=N(e)?p(`inventory_card.pick_${e.kind}`):p(`inventory_card.pick_${e.kind}`,{slot:e.index+1}),r=N(e)?this.editor.draft[e.kind]:this.editor.draft.rows[e.kind][e.index]??null;return b`<section
      data-card-picker=${yt(e)}
      aria-label=${n}
      class="flex flex-col gap-3 border-t border-white/10 pt-4 max-md:max-h-[45vh] max-md:overflow-y-auto max-md:rounded-t-2xl max-md:border max-md:bg-slate-900 max-md:px-3 max-md:pb-3 max-md:shadow-2xl"
    >
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="text-sm font-black uppercase tracking-wider text-white">
          ${n}
        </h3>
        <of-ckey
          type="button"
          data-card-picker-done
          class="ml-auto min-h-11 rounded-lg border border-white/15 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/15 md:hidden"
          @click=${()=>this.openSlot=null}
        >
          ${p(`inventory_card.done`)}
        </of-ckey>
        <p
          data-card-swap-hint
          aria-live="polite"
          class="min-w-0 flex-1 text-xs text-white/60"
        >
          ${this.hint(e)}
        </p>
        ${this.renderFilters()}
        ${e.kind===`background`?_:b`<of-ckey
                type="button"
                data-card-clear-slot
                ?disabled=${r===null}
                class="min-h-11 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-bold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 md:min-h-8"
                @click=${()=>this.editor?.pick(e,null)}
              >
                ${p(e.kind===`title`?`inventory_card.title_none`:`inventory_card.leave_empty`)}
              </of-ckey>`}
      </div>
      ${this.unlockNote===null?_:b`<p
              data-card-unlock-note
              role="status"
              class="rounded-lg border border-dashed border-white/30 px-3 py-2 text-sm text-white/80"
            >
              ${this.unlockNote}
            </p>`}
      ${t.length===0?b`<p data-card-picker-empty class="text-sm text-white/60">
              ${p(`inventory_card.none_${this.filter}`)}
              ${this.filter===`owned`?b`<of-ckey
                      type="button"
                      data-card-show-all
                      class="ml-2 font-bold text-sky-300 hover:underline"
                      @click=${()=>this.filter=`all`}
                    >
                      ${p(`inventory_card.show_all`)}
                    </of-ckey>`:_}
            </p>`:_}
      <div
        data-card-grid
        class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]"
      >
        ${t.map(t=>b`<div
              data-card-pick=${t.resolved.key}
              @mouseenter=${()=>this.hovered=t.resolved.cosmetic?.name??null}
              @mouseleave=${()=>this.hovered=null}
              @focusin=${()=>this.hovered=t.resolved.cosmetic?.name??null}
              @focusout=${()=>this.hovered=null}
            >
              <inventory-item-tile
                .priceEpoch=${this.priceEpoch}
                .resolved=${t.resolved}
                .state=${t.state}
                .note=${t.note}
                .artwork=${this.artwork(e,t.resolved.cosmetic)}
                .onActivate=${()=>this.onPick(e,t)}
                .onPreview=${()=>{this.previewing={slot:e,type:t.resolved.type,item:t.resolved.cosmetic}}}
              ></inventory-item-tile>
            </div>`)}
        ${this.renderStoreTile(e)}
      </div>
    </section>`}renderBuy(e,t){let n=ft(e,t),r=t;return b`<purchase-button
      .priceHard=${t.priceHard??null}
      .priceSoft=${t.priceSoft??null}
      .listPriceHard=${t.listPriceHard??null}
      .listPriceSoft=${t.listPriceSoft??null}
      .promotion=${r.promotion??null}
      .rarity=${String(t.rarity)}
      .itemName=${w(e,t)}
      .busyKey=${n.key}
      .preflight=${e=>gt(n,e,this.signIn)}
      .onPurchaseHard=${e=>vt(n,`hard`,this.signIn,e)}
      .onPurchaseSoft=${e=>vt(n,`soft`,this.signIn,e)}
    ></purchase-button>`}sampleBackground(){let e=Object.values(this.cosmetics?.cardBackgrounds??{}),t=this.userMe?.player.flares??[];return e.find(e=>t.includes(`cardBackground:${e.name}`))?.name??e.find(e=>(e.priceHard??0)>0||(e.priceSoft??0)>0)?.name??null}renderGetCard(){let e=Object.values(this.cosmetics?.playerCards??{})[0],t=e=>b`<li data-card-included=${e} class="flex gap-3">
        <span aria-hidden="true" class="font-bold text-sky-300">✓</span>
        <span class="flex flex-col">
          <span class="text-sm font-bold text-white"
            >${p(`inventory_card.included_${e}`)}</span
          >
          <span class="text-xs text-white/60"
            >${p(e===`trackers`?`inventory_card.included_trackers_free_note`:`inventory_card.included_background_note`)}</span
          >
        </span>
      </li>`;return b`<section
      data-card-get-card
      class="mx-auto flex w-full max-w-2xl flex-col items-center gap-5 py-4 text-center"
    >
      <div class="flex flex-col gap-1">
        <h2 class="text-xl font-black uppercase tracking-wider text-white">
          ${p(`inventory_card.get_background_title`)}
        </h2>
        <p class="text-sm text-white/60">
          ${p(`inventory_card.get_background_subtitle`)}
        </p>
      </div>
      <div class="flex w-full flex-col items-center gap-1">
        <player-card
          size="account"
          class="block w-full"
          .view=${this.view({background:this.sampleBackground(),title:null,rows:{tracker:[]}})}
        ></player-card>
        <span
          class="text-[11px] font-black uppercase tracking-wider text-white/50"
          >${p(`inventory_card.get_sample`)}</span
        >
      </div>
      <ul class="flex flex-col gap-3 self-stretch text-left sm:self-center">
        ${t(`background`)} ${t(`trackers`)}
      </ul>
      ${e===void 0?b`<of-ckey
              type="button"
              data-card-see-store
              class="min-h-11 rounded-lg bg-sky-500 px-5 text-sm font-bold text-white hover:bg-sky-400"
              @click=${()=>this.openStore()}
            >
              ${p(`inventory_card.see_backgrounds`)}
              <span aria-hidden="true">→</span>
            </of-ckey>`:b`<div data-card-get-buy class="w-full max-w-sm">
                ${this.renderBuy(`playerCard`,e)}
              </div>
              <of-ckey
                type="button"
                data-card-see-store
                class="min-h-11 text-sm font-bold text-sky-300 hover:underline"
                @click=${()=>this.openStore(`playerCard:${e.name}`)}
              >
                ${p(`inventory_card.see_in_store`)}
                <span aria-hidden="true">→</span>
              </of-ckey>`}
    </section>`}render(){return this.editor===null||this.userMe===null?_:c(this.userMe.player.flares??[])?b`<div
      data-card-tab
      class="flex flex-col gap-4 ${this.editor.changeCount()>0||this.editor.saveState!==`idle`||this.openSlot!==null?`max-md:pb-28`:``}"
    >
      <div class="@container grid gap-4">
        <div
          class="grid min-w-0 gap-4 @3xl:grid-cols-[17rem_minmax(0,1fr)] @3xl:items-start"
        >
          <div class="order-2 flex min-w-0 flex-col gap-3 @3xl:order-1">
            ${this.renderSingleRow(`background`)}
            ${M.map(e=>this.renderRows(e))}
            ${this.titleRowShown()?this.renderSingleRow(`title`):_}
          </div>
          <div class="order-1 min-w-0 @3xl:order-2">
            ${this.renderPreview()}
          </div>
        </div>
      </div>
      <div
        data-card-sheet
        class="flex flex-col gap-4 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:gap-0 md:contents"
      >
        ${this.renderPicker()} ${this.renderSaveBar()}
      </div>
      ${this.renderLargePreview()}
    </div>`:this.renderGetCard()}renderLargePreview(){let e=this.previewing;return e===null||this.editor===null?_:b`<card-item-preview
      .entry=${{type:e.type,item:e.item}}
      .view=${this.view(et(this.editor.draft,e.slot,e.item.name))}
      .onClose=${()=>this.previewing=null}
    ></card-item-preview>`}save(){this.editor?.save()}renderSaveButton(){let e=this.editor,t=e.saveState,n=t===`saving`?`inventory_card.saving`:t===`saved`?`inventory_card.saved`:t===`failed`?`inventory_card.save_retry`:`inventory_card.save_card`,r=t===`failed`?`border border-rose-400/60 bg-rose-950 text-rose-100 hover:bg-rose-900`:t===`saved`?`border border-white/15 bg-slate-800 text-white`:`bg-sky-600 text-white hover:bg-sky-500`;return b`<of-ckey
      type="button"
      data-card-save
      data-save-state=${t}
      ?disabled=${t===`saving`||t!==`saved`&&!e.canSave()}
      class="flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${r}"
      @click=${()=>{t!==`saved`&&this.save()}}
    >
      ${t===`saving`?b`<span
              aria-hidden="true"
              class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
            ></span>`:t===`saved`?b`<span aria-hidden="true">✓</span>`:_}
      ${p(n)}
    </of-ckey>`}renderSaveBar(){let e=this.editor,t=e.changes();return t.length===0&&e.saveState===`idle`?_:b`<div
      data-card-save-bar
      class="z-30 flex flex-wrap max-md:px-3 md:sticky md:bottom-0 md:-mx-3 items-center gap-3 border-t border-white/10 bg-slate-950 px-3 py-3"
    >
      ${this.renderToast()}
      <div
        class="flex min-w-0 flex-1 basis-auto md:basis-72 items-center gap-3"
      >
        ${t.length>0?b`<span
                data-card-change-count
                class="shrink-0 rounded-md border border-dashed border-white px-2 py-0.5 text-xs font-bold text-white"
                >${p(`inventory_card.changes_not_saved`,{count:t.length})}</span
              >`:_}
        <span
          data-card-changes-summary
          class="hidden min-w-0 truncate text-sm text-white/70 md:inline"
          >${t.map(e=>dt(this.cosmetics,e)).join(` · `)}</span
        >
      </div>
      <div class="flex flex-wrap items-center justify-end gap-2 max-md:ml-auto">
        ${t.length>0?b`<of-ckey
                type="button"
                data-card-discard
                ?disabled=${e.saveState===`saving`}
                class="min-h-11 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-bold text-white hover:bg-white/10 disabled:opacity-50"
                @click=${()=>e.discard()}
              >
                ${p(`inventory_card.discard`)}
              </of-ckey>`:_}
        ${this.renderBuyInBar()} ${this.renderSaveButton()}
      </div>
    </div>`}renderBuyInBar(){return this.editor.unownedInChanges().flatMap(({slot:e,name:t,flare:n})=>{let r=st(this.cosmetics,e,t);return r===null?[]:[b`<div
          data-card-buy=${n}
          role="group"
          aria-label=${p(`inventory_card.buy_item`,{name:w(r.type,r.item)})}
          class="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 py-1 pl-3 pr-1 max-md:w-full max-md:justify-between"
        >
          <span class="text-sm font-bold text-white"
            >${p(`inventory_card.buy_item`,{name:w(r.type,r.item)})}</span
          >
          <div
            class="w-56 [&_.purchase-btn-wrap]:mt-0 [&_.purchase-btn-wrap>div]:flex-row"
          >
            ${this.renderBuy(r.type,r.item)}
          </div>
        </div>`]})}renderToast(){return this.editor?.saveState===`failed`?b`<div
      data-card-save-toast
      role="alert"
      class="flex basis-full items-start gap-3 rounded-xl border border-rose-400/50 bg-rose-950 p-3 text-white md:ml-auto md:max-w-md"
    >
      <span
        aria-hidden="true"
        class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500 text-sm font-black"
        >!</span
      >
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="text-sm font-bold"
          >${p(`inventory_card.save_failed_title`)}</span
        >
        <span class="text-xs text-white/80"
          >${p(`inventory_card.save_failed_body`)}</span
        >
      </div>
      <of-ckey
        type="button"
        data-card-toast-retry
        ?disabled=${!this.editor.canSave()}
        class="min-h-11 shrink-0 rounded-lg border border-white/20 bg-white/10 px-3 text-sm font-bold hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
        @click=${()=>this.save()}
      >
        ${p(`inventory_card.retry`)}
      </of-ckey>
    </div>`:_}};y([h({attribute:!1})],K.prototype,`editor`,void 0),y([h({attribute:!1})],K.prototype,`userMe`,void 0),y([h({attribute:!1})],K.prototype,`cosmetics`,void 0),y([h({type:Number})],K.prototype,`priceEpoch`,void 0),y([v()],K.prototype,`openSlot`,void 0),y([v()],K.prototype,`showing`,void 0),y([v()],K.prototype,`filter`,void 0),y([v()],K.prototype,`hovered`,void 0),y([v()],K.prototype,`unlockNote`,void 0),y([v()],K.prototype,`previewing`,void 0),K=y([m(`inventory-card-tab`)],K);var q=r.flatMap(e=>e===`nukeExplosion`?[...a]:[e]),J=class extends g{constructor(...e){super(...e),this.rows=[],this.openSlot=null}createRenderRoot(){return this}renderChips(){return b`<div
      data-effect-chips
      class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 md:hidden [scrollbar-width:none]"
    >
      ${this.rows.map(e=>{let t=e.slot===this.openSlot;return b`<of-ckey
          type="button"
          data-effect-chip=${e.slot}
          aria-pressed=${t?`true`:`false`}
          class="min-h-11 shrink-0 rounded-full border px-4 text-xs font-bold ${t?`border-blue-400 bg-blue-500/20 text-white`:`border-white/15 bg-white/5 text-white/75`}"
          @click=${()=>this.onToggle?.(e.slot)}
        >
          ${p(`inventory.effect_slot.${e.slot}`)}
        </of-ckey>`})}
    </div>`}renderRow(e){let t=e.slot===this.openSlot;return b`<li
      data-effect-row=${e.slot}
      class="border-b border-white/10 last:border-b-0 ${t?`bg-white/[0.03]`:``}"
    >
      <div class="flex min-h-14 items-center gap-3 px-3 py-2">
        <span
          data-effect-row-item
          class="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white"
        >
          <span
            data-effect-row-name
            class="w-full text-sm font-bold text-white lg:w-36 lg:shrink-0"
            >${p(`inventory.effect_slot.${e.slot}`)}</span
          >
          <span class="flex min-w-0 flex-1 items-center gap-2">
            <span
              class="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-white/15 bg-black/40"
              >${e.item?b`<cosmetic-preview
                      .resolved=${e.item}
                    ></cosmetic-preview>`:_}</span
            >
            <span class="flex min-w-0 flex-col">
              <span class="truncate font-semibold"
                >${e.item?C(e.item):p(`inventory.effect_default`)}</span
              >
              <span class="flex flex-wrap gap-x-2 text-xs text-white/50">
                ${e.item?b`<span
                        class="text-[11px] font-black uppercase tracking-wider"
                        >${Ce(e.item)}</span
                      >`:_}
                <span data-effect-row-owned
                  >${p(`inventory.owned_count`,{count:e.ownedCount})}</span
                >
              </span>
            </span>
          </span>
        </span>
        <of-ckey
          type="button"
          data-effect-row-change
          aria-expanded=${t?`true`:`false`}
          aria-label=${p(t?`inventory.effect_close_slot`:`inventory.effect_change_slot`,{slot:p(`inventory.effect_slot.${e.slot}`)})}
          class="min-h-11 min-w-24 rounded-lg border px-4 text-xs font-bold ${t?`border-blue-400/70 bg-blue-500/15 text-white`:`border-white/15 bg-white/5 text-white hover:bg-white/10`}"
          @click=${()=>this.onToggle?.(e.slot)}
        >
          ${p(t?`common.close`:`inventory.effect_change`)}
        </of-ckey>
      </div>
      ${t&&this.renderGrid?b`<div data-effect-row-grid class="px-3 pb-3">
              ${this.renderGrid(e.slot)}
            </div>`:_}
    </li>`}render(){return b`${this.renderChips()}
      <ul
        data-effect-list
        class="overflow-hidden rounded-xl border border-white/10"
      >
        ${this.rows.map(e=>this.renderRow(e))}
      </ul>`}};y([h({attribute:!1})],J.prototype,`rows`,void 0),y([h({type:String})],J.prototype,`openSlot`,void 0),y([h({attribute:!1})],J.prototype,`onToggle`,void 0),y([h({attribute:!1})],J.prototype,`renderGrid`,void 0),J=y([m(`inventory-effect-list`)],J);var Y=class extends g{constructor(...e){super(...e),this.slots=[],this.effects=[],this.activeCategory=`skins`,this.loadout=null,this.cardThumbnail=null}createRenderRoot(){return this}renderSlot(e,t,n,r,i=_){let a=e===this.activeCategory;return b`<of-ckey
      type="button"
      data-your-look-slot=${e}
      aria-pressed=${a?`true`:`false`}
      class="flex min-h-14 w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${a?`border-blue-400/70 bg-blue-500/15`:`border-transparent hover:bg-white/5`}"
      @click=${()=>this.onSelect?.(e)}
    >
      <span
        class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-black/40 p-1"
        >${r}</span
      >
      <span class="flex min-w-0 flex-col">
        <span
          class="text-[11px] font-black uppercase tracking-wider text-white/50"
          >${t}</span
        >
        <span
          data-your-look-value=${e}
          class="text-sm font-bold leading-tight text-white"
          >${n}</span
        >
        ${i}
      </span>
    </of-ckey>`}renderEffects(){let e=this.effects.filter(e=>e.item!==null).length,t=this.effects.length-e,n=this.effects.find(e=>e.item!==null)?.item??null;return this.renderSlot(`effects`,p(`inventory.slot_effects`),p(`inventory.effects_summary`,{custom:e,defaults:t}),n?b`<cosmetic-preview .resolved=${n}></cosmetic-preview>`:b``,b`<span class="mt-1 flex flex-wrap gap-1" aria-hidden="true">
        ${this.effects.map(e=>e.item?b`<span
                data-your-look-effect-swatch="custom"
                class="h-5 w-5 overflow-hidden rounded border border-white/30 bg-black/40"
                ><cosmetic-preview .resolved=${e.item}></cosmetic-preview
              ></span>`:b`<span
                data-your-look-effect-swatch="default"
                class="h-5 w-5 rounded border border-white/15 bg-white/5 opacity-40"
              ></span>`)}
      </span>`)}render(){return b`<aside
      data-your-look
      aria-label=${p(`inventory.your_look`)}
      class="flex flex-col gap-1"
    >
      <h2
        class="px-1 pb-1 text-xs font-black uppercase tracking-wider text-white/60"
      >
        ${p(`inventory.your_look`)}
      </h2>
      ${this.slots.map(e=>this.renderSlot(e.category,e.label,e.item?C(e.item):p(`inventory.effect_default`),e.item?b`<cosmetic-preview .resolved=${e.item}></cosmetic-preview>`:b``))}
      ${this.renderEffects()}
      <div class="mt-3 border-t border-white/10 pt-3">${this.loadout}</div>
      <of-ckey
        type="button"
        data-your-look-card-link
        class="mt-3 flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-bold text-white/80 hover:bg-white/5 hover:text-white"
        @click=${()=>this.onOpenCard?.()}
      >
        <span
          aria-hidden="true"
          data-your-look-card-thumb
          class="h-6 w-12 shrink-0 rounded border border-white/20 bg-slate-700 bg-cover bg-center"
          style=${this.cardThumbnail?`background-image:url(${JSON.stringify(this.cardThumbnail)})`:_}
        ></span>
        <span class="flex-1 text-left"
          >${p(`inventory.player_card_link`)}</span
        >
        <span aria-hidden="true">→</span>
      </of-ckey>
    </aside>`}};y([h({attribute:!1})],Y.prototype,`slots`,void 0),y([h({attribute:!1})],Y.prototype,`effects`,void 0),y([h({type:String})],Y.prototype,`activeCategory`,void 0),y([h({attribute:!1})],Y.prototype,`loadout`,void 0),y([h({attribute:!1})],Y.prototype,`onSelect`,void 0),y([h({attribute:!1})],Y.prototype,`onOpenCard`,void 0),y([h({type:String})],Y.prototype,`cardThumbnail`,void 0),Y=y([m(`inventory-your-look`)],Y);var X=class extends g{constructor(...e){super(...e),this.entries=[],this.activeCategory=`skins`}createRenderRoot(){return this}renderPreviews(e){let t=e.category===`effects`?e.items.slice(0,3):e.items.slice(0,1),n=e.items.length-t.length;return b`<div
      data-loadout-previews
      class="flex h-10 items-center justify-center ${e.category===`effects`?`-space-x-3`:``}"
    >
      ${t.map((t,n)=>b`<div
            data-loadout-preview
            class="h-10 w-10 overflow-hidden rounded-lg border border-white/20 bg-black/30 p-1 ${e.category===`effects`?`relative`:``}"
            style=${e.category===`effects`?`z-index:${3-n}`:_}
          >
            <cosmetic-preview .resolved=${t}></cosmetic-preview>
          </div>`)}
      ${n>0?b`<span
              data-loadout-more
              class="relative z-10 flex h-7 min-w-7 items-center justify-center rounded-full border border-white/20 bg-slate-800 px-1 text-xs font-black text-white"
              >+${n}</span
            >`:_}
    </div>`}render(){return b`<section
      data-inventory-loadout
      aria-label=${p(`inventory.loadout`)}
    >
      <h2 class="sr-only">${p(`inventory.loadout`)}</h2>
      <div class="overflow-x-auto overflow-y-visible px-3 py-2">
        <div class="mx-auto flex w-max min-w-max gap-3">
          ${this.entries.map(e=>{let t=e.category===this.activeCategory,n=e.category===`effects`?p(`inventory.showing_effects`,{count:e.items.length}):e.summary;return b`<of-ckey
              type="button"
              data-loadout-category=${e.category}
              aria-pressed=${t?`true`:`false`}
              aria-label=${p(`inventory.loadout_category_label`,{category:e.label,summary:n})}
              class="flex min-h-24 min-w-36 flex-col items-center justify-center gap-1 rounded-xl border p-3 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${t?`border-blue-400 bg-blue-500/20 text-white`:`border-white/10 bg-white/5 text-white/75 hover:bg-white/10`}"
              @click=${()=>this.onCategorySelect?.(e.category)}
            >
              ${this.renderPreviews(e)}
              <span class="text-sm font-bold">${e.label}</span>
              <span class="text-xs text-white/60">${e.summary}</span>
            </of-ckey>`})}
        </div>
      </div>
    </section>`}};y([h({attribute:!1})],X.prototype,`entries`,void 0),y([h({type:String})],X.prototype,`activeCategory`,void 0),y([h({attribute:!1})],X.prototype,`onCategorySelect`,void 0),X=y([m(`inventory-loadout-bar`)],X);var Z=class extends g{constructor(...e){super(...e),this.names=[],this.active=``,this.edited=!1,this.canAdd=!0,this.canUnequip=!0}createRenderRoot(){return this}updated(){let e=this.querySelector(`[data-loadout-select]`);e!==null&&(e.value=this.names.includes(this.active)?this.active:``)}label(e){return p(`inventory.loadout_slot`,{name:e})}render(){let e=this.names.includes(this.active)?this.active:``;return b`<section
      data-inventory-loadout-menu
      aria-label=${p(`inventory.loadout_presets`)}
      class="flex flex-col gap-2"
    >
      <div class="flex items-center gap-2">
        <select
          data-loadout-select
          aria-label=${p(`inventory.loadout_presets`)}
          class="min-h-11 min-w-0 flex-1 rounded-lg border border-white/15 bg-black/40 px-3 text-sm font-bold text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          @change=${e=>{let t=e.target.value;t!==``&&this.onSelect?.(t)}}
        >
          ${e===``?b`<option value="" selected disabled>
                  ${p(this.names.length===0?`inventory.loadout_none_saved`:`inventory.loadout_none_active`)}
                </option>`:_}
          ${this.names.map(t=>b`<option
                data-loadout-slot=${t}
                value=${t}
                ?selected=${t===e}
              >
                ${this.label(t)}
              </option>`)}
        </select>
        ${e!==``&&this.edited?b`<of-ckey
                type="button"
                data-loadout-update
                class="min-h-11 shrink-0 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-500"
                @click=${()=>this.onUpdate?.(e)}
              >
                ${p(`inventory.loadout_update`)}
              </of-ckey>`:_}
      </div>
      ${e!==``&&this.edited?b`<span
              data-loadout-edited
              class="px-1 text-xs font-semibold text-amber-200"
              >${p(`inventory.loadout_edited`,{name:this.label(e)})}</span
            >`:_}
      <div class="flex flex-wrap items-center gap-x-3">
        <of-ckey
          type="button"
          data-loadout-add
          ?disabled=${!this.canAdd}
          class="min-h-11 text-left text-xs font-semibold text-white/70 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          @click=${()=>this.onAdd?.()}
        >
          ${p(`inventory.loadout_save_new`)}
        </of-ckey>
        ${e===``?_:b`<of-ckey
                type="button"
                data-loadout-delete=${e}
                aria-label=${p(`inventory.loadout_delete_target`,{name:this.label(e)})}
                class="min-h-11 text-xs font-semibold text-white/50 hover:text-white"
                @click=${()=>this.onDelete?.(e)}
              >
                ${p(`inventory.loadout_delete`)}
              </of-ckey>`}
        <of-ckey
          type="button"
          data-inventory-unequip-all
          ?disabled=${!this.canUnequip}
          class="ml-auto min-h-11 text-xs font-semibold text-white/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          @click=${()=>this.onUnequipAll?.()}
        >
          ${p(`inventory.unequip_all`)}
        </of-ckey>
      </div>
    </section>`}};y([h({attribute:!1})],Z.prototype,`names`,void 0),y([h({type:String})],Z.prototype,`active`,void 0),y([h({type:Boolean})],Z.prototype,`edited`,void 0),y([h({type:Boolean})],Z.prototype,`canAdd`,void 0),y([h({type:Boolean})],Z.prototype,`canUnequip`,void 0),y([h({attribute:!1})],Z.prototype,`onSelect`,void 0),y([h({attribute:!1})],Z.prototype,`onAdd`,void 0),y([h({attribute:!1})],Z.prototype,`onUpdate`,void 0),y([h({attribute:!1})],Z.prototype,`onDelete`,void 0),y([h({attribute:!1})],Z.prototype,`onUnequipAll`,void 0),Z=y([m(`inventory-loadout-select`)],Z);var bt=[`skins`,`flags`,`crowns`,`effects`],Q=`card`,xt=`inventoryView`;function St(e){switch(e.type){case`pattern`:case`skin`:return`skins`;case`flag`:return`flags`;case`crown`:return`crowns`;default:return`effects`}}function Ct(t,n){return{name:t,url:e(`/flags/${n}.svg`),product:null,rarity:`common`,affiliateCode:null}}function wt(e,t){let n=Object.entries(e.effects).sort(),r=Object.entries(t.effects).sort();return e.pattern===t.pattern&&(e.flag===null?null:oe(e.flag))===(t.flag===null?null:oe(t.flag))&&e.crown===t.crown&&JSON.stringify(n)===JSON.stringify(r)}var $=class extends Ae{constructor(...e){super(...e),this.routerName=`inventory`,this.search=``,this.isLoading=!1,this.loadFailed=!1,this.ownershipState=`loading`,this.previewingCosmetic=null,this.filter=`owned`,this.openEffectSlot=null,this.mapView=localStorage.getItem(xt)===`map`,this.mapHover=null,this.mapLookLoaded=!1,this.mapLookFailed=!1,this.undoLooks=[],this.buying=null,this.buyingBought=!1,this.priceEpoch=0,this.saleEndTimer=null,this.catalogFetchedAt=0,this.refetchedForSaleEnd=null,this.statusMessage=``,this.statusTimer=null,this.cosmetics=null,this.cardEditor=new lt,this.cardGuard=null,this.userSettings=new ae,this.userMeResponse=!1,this.catalogLoad=null,this.inventoryLoadId=0,this.ownershipLoadId=0,this.lastInGameTab=`skins`,this.countryFlagTiles=je.filter(e=>e.code!==`xx`&&e.restricted!==!0).map(e=>({type:`flag`,cosmetic:Ct(e.name,e.code),colorPalette:null,relationship:`owned`,key:`country:${e.code}`})),this.pages=new Ve(this),this._onCosmeticSelected=()=>this.updateFromSettings(),this._onUserMe=e=>{this.onUserMe(e.detail)},this.onSessionChange=()=>{this.ownershipLoadId++,this.userMeResponse=!1,this.ownershipState=`loading`,this.buying=null,this.buyingBought=!1,this.cardGuard!==null&&(this.cardGuard.resolve(!1),this.cardGuard=null),this.cardEditor.dropAccount(),this.undoLooks=[]},this.onOpenCosmeticPreview=e=>{let t=e;this.previewingCosmetic=t.detail},this.catalogChangeSeq=0,this.announcedCosmetics=null,this.onCosmeticsChanged=e=>{let t=e.detail;t&&(this.catalogChangeSeq++,this.announcedCosmetics=t,this.cosmetics!==null&&(this.setCatalogue(t),this.catalogFetchedAt=Date.now(),this.priceEpoch++,this.closeBuyIfGone()))}}modalConfig(){return{showScrollToTop:!0,stableScrollbar:!0,hideTabs:!0,tabs:[{key:`skins`,label:p(`store.patterns`)},{key:`flags`,label:p(`store.flags`)},{key:`crowns`,label:p(`store.crowns`)},{key:`effects`,label:p(`store.effects`)},{key:Q,label:p(`inventory.tab_player_card`)}]}}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this._onUserMe),window.addEventListener(`session-reauth`,this.onSessionChange,{capture:!0}),window.addEventListener(`session-cleared`,this.onSessionChange,{capture:!0}),document.addEventListener(fe,this.onCosmeticsChanged),this.addEventListener(`open-cosmetic-preview`,this.onOpenCosmeticPreview);for(let e of[ie,ce,x,se])window.addEventListener(`${le}:${e}`,this._onCosmeticSelected)}disconnectedCallback(){this.clearSaleEndTimer(),this.clearStatus(),this.removeEventListener(`open-cosmetic-preview`,this.onOpenCosmeticPreview),super.disconnectedCallback(),document.removeEventListener(`userMeResponse`,this._onUserMe),window.removeEventListener(`session-reauth`,this.onSessionChange,{capture:!0}),window.removeEventListener(`session-cleared`,this.onSessionChange,{capture:!0}),document.removeEventListener(fe,this.onCosmeticsChanged);for(let e of[ie,ce,x,se])window.removeEventListener(`${le}:${e}`,this._onCosmeticSelected)}updateFromSettings(){this.requestUpdate()}async loadOwnership(e){let t=++this.ownershipLoadId;if(e!==void 0&&e!==!1){this.userMeResponse=e,this.ownershipState=`loaded`;return}try{let n=await l();if(t!==this.ownershipLoadId)return;if(n===!1){this.userMeResponse=!1,this.ownershipState=`guest`;return}let r=e===!1?!1:await ee();if(t!==this.ownershipLoadId)return;if(r===!1){this.userMeResponse=!1,this.ownershipState=`error`;return}this.userMeResponse=r,this.ownershipState=`loaded`}catch{if(t!==this.ownershipLoadId)return;this.userMeResponse=!1,this.ownershipState=`error`}}loadCatalog(){if(this.catalogLoad!==null)return this.catalogLoad;let e=Promise.resolve(ge()).finally(()=>{this.catalogLoad===e&&(this.catalogLoad=null)});return this.catalogLoad=e,e}async loadInventory(e){let t=++this.inventoryLoadId,n=!(this.cosmetics===null||this.ownershipState!==`loaded`||e===!1);n||(this.isLoading=!0,this.ownershipState=`loading`),this.loadFailed=!1;let r=this.catalogChangeSeq;try{let[i]=await Promise.all([this.loadCatalog(),this.loadOwnership(e)]);if(t!==this.inventoryLoadId)return;let a=r!==this.catalogChangeSeq&&this.announcedCosmetics!==null?this.announcedCosmetics:i;if(a===null&&n&&this.cosmetics!==null)return;this.setCatalogue(a),a!==null&&(this.catalogFetchedAt=Date.now()),this.loadFailed=a===null}catch{if(t!==this.inventoryLoadId||n&&this.cosmetics!==null)return;this.setCatalogue(null),this.loadFailed=!0,this.ownershipState===`loading`&&(this.ownershipState=`error`)}finally{t===this.inventoryLoadId&&(this.isLoading=!1,this.resumePendingEquip(),this.updateFromSettings())}}async onUserMe(e){if(e!==!1){let t=f(),n=e.player.publicId;if(t!==null&&n!==void 0&&n!==t)return}if(e!==!1&&this.isModalOpen&&!this.isLoading&&this.ownershipState===`loaded`&&this.cosmetics!==null){this.inventoryLoadId++,this.ownershipLoadId++,this.userMeResponse=e,this.resumePendingEquip(),this.updateFromSettings();return}await this.loadInventory(e)}resumePendingEquip(){if(!this.isModalOpen||this.ownershipState!==`loaded`||this.userMeResponse===!1||this.cosmetics===null)return;let e=pe(this.userMeResponse.player.publicId);if(e===null)return;let t=this.resolvedItems().find(t=>t.key===e&&t.relationship===`owned`);t!==void 0&&(de(),this.buying=t,this.buyingBought=!0)}includedInSearch(e){return e.replace(/_/g,` `).toLowerCase().includes(this.search.toLowerCase())}handleSearch(e){this.search=e.target.value}resolvedItems(){if(this.resolvedCache?.cosmetics===this.cosmetics&&this.resolvedCache.userMeResponse===this.userMeResponse)return this.resolvedCache.items;let e=ue(this.cosmetics,this.userMeResponse,null);return this.resolvedCache={cosmetics:this.cosmetics,userMeResponse:this.userMeResponse,items:e},e}equippedSkin(){let e=this.resolvedItems(),t=this.userSettings.getSelectedSkinName();if(t!==null)return e.find(e=>e.type===`skin`&&e.relationship===`owned`&&e.cosmetic?.name===t)??null;let n=this.userSettings.getSelectedPatternName(this.cosmetics);return n===null?null:e.find(e=>e.type===`pattern`&&e.relationship===`owned`&&e.cosmetic?.name===n.name&&(e.colorPalette?.name??null)===(n.colorPalette?.name??null))??null}equippedFlag(){let e=this.userSettings.getFlag();return e===null?null:this.resolvedItems().find(t=>t.type===`flag`&&t.relationship===`owned`&&t.key===e)??this.countryFlagTiles.find(t=>t.key===e)??null}equippedCrown(){let e=this.userSettings.getSelectedCrownName();return e===null?null:this.resolvedItems().find(t=>t.type===`crown`&&t.relationship===`owned`&&t.cosmetic?.name===e)??null}effectSlotFor(e){if(e.type!==`effect`||e.cosmetic===null)return null;let t=e.cosmetic;return n(t)?t.attributes.nukeType:e.effectType??null}equippedEffects(){let e=this.userSettings.getSelectedEffects();return this.resolvedItems().filter(t=>t.type===`effect`&&t.relationship===`owned`&&t.cosmetic!==null&&this.effectSlotFor(t)!==null&&e[this.effectSlotFor(t)]===t.cosmetic.name)}equippedEffectIn(e){return this.equippedEffects().find(t=>this.effectSlotFor(t)===e)??null}loadoutEntries(){let e=this.equippedEffects();return[...this.lookSlots().map(({category:e,label:t,item:n})=>({category:e,label:t,items:n?[n]:[],summary:n?C(n):``})),{category:`effects`,label:p(`store.effects`),items:e,summary:p(`inventory.showing_effects`,{count:e.length})}]}lookSlots(){return[{category:`skins`,label:p(`inventory.slot_skin`),item:this.equippedSkin()??this.resolvedItems().find(e=>e.key===`pattern:default`)??null},{category:`flags`,label:p(`inventory.slot_flag`),item:this.equippedFlag()},{category:`crowns`,label:p(`inventory.slot_crown`),item:this.equippedCrown()}]}lookEffects(){return q.map(e=>({slot:e,item:this.equippedEffectIn(e)}))}loadoutNames(){return this.userSettings.getLoadouts().map(e=>e.name).sort()}hasEquippedCosmetic(){let e=this.userSettings.captureLoadout(``);return e.pattern!==null||e.flag!==null||e.crown!==null||Object.keys(e.effects).length>0}editedLoadout(){let e=this.userSettings.getActiveLoadout();if(e===null)return null;let t=this.userSettings.getLoadout(e);return t===null||wt(t,this.userSettings.captureLoadout(e))?null:e}renderLoadoutArea(){let e=this.loadoutNames(),t=this.editedLoadout();return b`<section
      data-inventory-loadout-area
      class="flex flex-col gap-2"
    >
      <h3
        class="px-1 text-xs font-black uppercase tracking-wider text-white/60"
      >
        ${p(`inventory.loadout_heading`)}
        <span class="font-semibold normal-case tracking-normal text-white/40"
          >· ${p(`inventory.loadout_on_device`)}</span
        >
      </h3>
      <inventory-loadout-select
        .names=${e}
        .active=${this.userSettings.getActiveLoadout()??``}
        .edited=${t!==null}
        .canAdd=${e.length<10}
        .canUnequip=${this.hasEquippedCosmetic()}
        .onSelect=${e=>this.applyLoadout(e)}
        .onAdd=${()=>this.addLoadout()}
        .onUpdate=${e=>this.updateLoadout(e)}
        .onDelete=${e=>this.deleteLoadout(e)}
        .onUnequipAll=${()=>this.unequipAll()}
      ></inventory-loadout-select>
    </section>`}applyLoadout(e){if(this.userSettings.getActiveLoadout()===e)return;let t=!1;this.recordingLook(()=>{t=this.userSettings.applyLoadout(e)}),t&&(this.showMessage(p(`inventory.loadout_applied`,{name:e})),this.updateFromSettings())}addLoadout(){let e=this.userSettings.addLoadout();if(e===null){this.showMessage(p(`inventory.loadout_limit`,{count:10}));return}this.showMessage(p(`inventory.loadout_saved`,{name:e.name})),this.updateFromSettings()}updateLoadout(e){this.userSettings.saveLoadout(e),this.showMessage(p(`inventory.loadout_saved`,{name:e})),this.updateFromSettings()}deleteLoadout(e){this.userSettings.deleteLoadout(e),this.showMessage(p(`inventory.loadout_deleted`,{name:e})),this.updateFromSettings()}unequipAll(){this.recordingLook(()=>this.userSettings.unequipAll()),this.showMessage(p(`inventory.unequipped_all`)),this.updateFromSettings()}equippedKeyFor(e){switch(e){case`skins`:return this.equippedSkin()?.key??`pattern:default`;case`flags`:return this.equippedFlag()?.key??null;case`crowns`:return this.equippedCrown()?.key??null}}itemsFor(e){let t=this.resolvedItems();if(typeof e==`object`){let n=o(e.slot);return t.filter(t=>t.type===`effect`&&t.cosmetic!==null&&t.effectType===n&&this.effectSlotFor(t)===e.slot)}switch(e){case`skins`:return t.filter(e=>e.type===`pattern`||e.type===`skin`);case`flags`:return t.filter(e=>e.type===`flag`);case`crowns`:return t.filter(e=>e.type===`crown`)}}get activeFilter(){return this.mapView?`owned`:this.filter}matchesFilter(e){switch(this.activeFilter){case`owned`:return e===`equipped`||e===`owned`;case`notOwned`:return e===`forSale`||e===`earned`;case`all`:return!0}}matchesSearch(e){return this.search===``?!0:e.cosmetic===null?!1:e.key.startsWith(`country:`)?this.includedInSearch(e.cosmetic.name)||this.includedInSearch(e.key.slice(8)):this.includedInSearch(e.cosmetic.name)||this.includedInSearch(C(e))}gridEntries(e){let t=typeof e==`object`?this.equippedEffectIn(e.slot)?.key??null:this.equippedKeyFor(e),n=new Map;for(let r of this.itemsFor(e)){let e=T(r,r.key===t);e!==null&&n.set(r,e)}let r=[...n.keys()].filter(e=>this.matchesFilter(n.get(e))&&this.matchesSearch(e)),i=[r.filter(e=>e.relationship===`owned`),r.filter(e=>e.relationship!==`owned`)].flatMap(e=>_e(e).map(e=>{let r=e.find(e=>e.key===t),i=r??e[0];return{resolved:i,variants:e,state:r?`equipped`:n.get(i),free:!1}}));if(i.sort(E),e===`flags`&&this.activeFilter!==`notOwned`){for(let e of this.countryFlagTiles)this.matchesSearch(e)&&i.push({resolved:e,variants:[e],state:e.key===t?`equipped`:`owned`,free:!0});i.sort(E)}return i}ownedCount(e){return _e(this.itemsFor(e).filter(e=>e.relationship===`owned`&&e.cosmetic!==null)).length}categoryWord(e){return p(`inventory.category_word.${e}`)}renderTile(e,t){return b`<inventory-item-tile
      .priceEpoch=${this.priceEpoch}
      .resolved=${e.resolved}
      .variants=${e.variants}
      .activeVariantKey=${e.resolved.key}
      .state=${e.state}
      .free=${e.free}
      .ownedOnly=${this.mapView}
      .footerAction=${e.resolved.type===`pattern`&&e.resolved.cosmetic!==null?b`<colour-set-offer-badge
              class="block px-2 pb-2 empty:hidden"
              .pattern=${e.resolved.cosmetic}
              .palettes=${this.cosmetics?.colorPalettes??{}}
            ></colour-set-offer-badge>`:null}
      .onActivate=${n=>this.activate(n,e.state,t)}
      .onVariantActivate=${n=>this.activate(n,e.state===`equipped`?`owned`:e.state,t)}
    ></inventory-item-tile>`}renderStoreTile(e){return b`<of-ckey
      type="button"
      data-inventory-store-tile
      class="flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/20 p-4 text-center text-sm font-bold text-sky-300 hover:border-white/40 hover:bg-white/5"
      @click=${()=>this.openStore()}
    >
      <span
        >${p(`inventory.store_tile`,{category:this.categoryWord(e)})}</span
      >
      <span aria-hidden="true">→</span>
    </of-ckey>`}renderBrowseStore(){return b`<of-ckey
      type="button"
      data-inventory-browse-store
      class="min-h-11 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-bold text-white hover:bg-white/10"
      @click=${()=>this.openStore()}
    >
      ${p(`inventory.browse_store`)}
    </of-ckey>`}renderEmpty(e,t,n){return this.activeFilter===`owned`&&!n&&this.search===``?e===`skins`?b`<div
          data-inventory-empty="nothing"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
        >
          <p class="text-sm text-white/70">
            ${p(`inventory.no_owned_skins`)}
          </p>
          ${this.renderBrowseStore()}
        </div>`:b`<div
        data-inventory-empty="filter"
        class="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-6 text-center"
      >
        <p class="text-sm text-white/70">
          ${p(`inventory.empty_owned_${e}`)}
        </p>
        <div class="flex flex-wrap justify-center gap-2">
          ${this.mapView?_:b`<of-ckey
                  type="button"
                  data-inventory-show-all
                  class="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-500"
                  @click=${()=>this.setFilter(`all`)}
                >
                  ${p(`inventory.show_all_${e}`)}
                </of-ckey>`}
          ${this.renderBrowseStore()}
        </div>
      </div>`:t.length>0?_:b`<div
      data-inventory-empty="filter"
      class="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-6 text-center"
    >
      <p class="text-sm text-white/70">
        ${p(this.search===``?`inventory.empty_not_owned`:`inventory.no_search_results`)}
      </p>
      ${this.renderBrowseStore()}
    </div>`}renderGrid(e,t){let n=this.gridEntries(t),r=typeof t==`object`?t.slot:void 0,i=`${this.search}|${this.activeFilter}`,a=this.pages.page(`inventory-${r??e}`,i,n);return b`
      ${this.renderEmpty(e,n,e===`flags`||this.ownedCount(t)>0)}
      <div
        data-inventory-grid=${r??e}
        class="grid grid-cols-2 gap-3 pt-3 ${this.mapView?``:`sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]`}"
      >
        ${a.items.map(e=>this.renderTile(e,r))} ${a.more}
        ${n.length>0?this.renderStoreTile(e):_}
      </div>
    `}renderFilters(){return this.mapView?_:b`<div
      role="group"
      aria-label=${p(`inventory.filter_label`)}
      class="flex rounded-lg border border-white/10 bg-black/30 p-0.5"
    >
      ${[[`owned`,`inventory.filter_owned`],[`all`,`inventory.filter_all`],[`notOwned`,`inventory.filter_not_owned`]].map(([e,t])=>b`<of-ckey
            type="button"
            data-inventory-filter=${e}
            aria-pressed=${this.filter===e?`true`:`false`}
            class="min-h-11 rounded-md px-3 text-xs font-bold transition-colors ${this.filter===e?`bg-blue-600/80 text-white`:`text-white/70 hover:text-white`}"
            @click=${()=>this.setFilter(e)}
          >
            ${p(t)}
          </of-ckey>`)}
    </div>`}renderSearch(){return b`<input
      data-inventory-search
      type="search"
      class="order-last min-h-11 w-full min-w-0 basis-full rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white placeholder-white/40 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
      placeholder=${p(`inventory.search_owned`)}
      aria-label=${p(`inventory.search_owned`)}
      .value=${this.search}
      @input=${this.handleSearch}
      @change=${this.handleSearch}
    />`}renderUseDefault(e,t){return b`<of-ckey
      type="button"
      data-inventory-use-default
      ?disabled=${e}
      class="min-h-11 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-bold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
      @click=${t}
    >
      ${p(`inventory.use_default`)}
    </of-ckey>`}renderCategory(e){let t=e===`skins`?this.equippedSkin():e===`flags`?this.equippedFlag():this.equippedCrown();return this.mapView?this.renderMapCategory(e,t):b`<div class="flex flex-col">
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="text-lg font-black uppercase tracking-wider text-white">
          ${p(e===`skins`?`store.patterns`:`store.${e}`)}
        </h2>
        <span data-inventory-owned-count class="text-sm text-white/50"
          >${p(`inventory.owned_count`,{count:this.ownedCount(e)})}</span
        >
        ${t?b`<span
                data-inventory-equipped-chip
                class="flex items-center gap-1 text-xs font-semibold text-sky-300"
                ><span aria-hidden="true">✓</span>${p(`inventory.item_equipped`,{name:ye(t)})}</span
              >`:_}
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        ${this.renderFilters()} ${this.renderSearch()}
        ${this.renderUseDefault(t===null,()=>this.useDefault(e))}
      </div>
      ${this.renderGrid(e,e)}
    </div>`}renderMapCategory(e,t){return b`<div class="flex flex-col">
      ${this.renderMapHeader(p(e===`skins`?`store.patterns`:`store.${e}`),this.ownedCount(e),t===null,()=>this.useDefault(e))}
      ${this.renderGrid(e,e)}
    </div>`}renderMapHeader(e,t,n,r){return b`<div class="flex flex-col gap-2">
      <div class="flex items-baseline gap-2">
        <h2 class="text-base font-black uppercase tracking-wider text-white">
          ${e}
        </h2>
        <span data-inventory-owned-count class="text-xs text-white/50"
          >${t}</span
        >
        <of-ckey
          type="button"
          data-inventory-use-default
          ?disabled=${n}
          class="ml-auto text-xs font-semibold text-white/60 underline-offset-2 hover:text-white hover:underline disabled:cursor-default disabled:text-white/25 disabled:no-underline"
          @click=${r}
        >
          ${p(`inventory.use_default`)}
        </of-ckey>
      </div>
      <input
        data-inventory-search
        type="search"
        class="min-h-9 w-full min-w-0 rounded-md border border-white/10 bg-black/40 px-3 text-sm text-white placeholder-white/40 focus:border-white/30 focus:outline-none"
        placeholder=${p(`inventory.search_owned`)}
        aria-label=${p(`inventory.search_owned`)}
        .value=${this.search}
        @input=${this.handleSearch}
        @change=${this.handleSearch}
      />
    </div>`}effectRows(){return q.map(e=>({slot:e,item:this.equippedEffectIn(e),ownedCount:this.ownedCount({slot:e})}))}renderEffects(){return b`<div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="text-lg font-black uppercase tracking-wider text-white">
          ${p(`store.effects`)}
        </h2>
        <span class="text-sm text-white/50"
          >${p(`inventory.effects_heading`,{count:q.length})}</span
        >
      </div>
      <div class="flex flex-wrap items-center gap-2">
        ${this.renderFilters()} ${this.renderSearch()}
      </div>
      <inventory-effect-list
        .rows=${this.effectRows()}
        .openSlot=${this.openEffectSlot}
        .onToggle=${e=>{this.openEffectSlot=this.openEffectSlot===e?null:e}}
        .renderGrid=${e=>b`
          <div class="flex justify-end pt-1">
            ${this.renderUseDefault(this.equippedEffectIn(e)===null,()=>this.useDefaultEffect(e))}
          </div>
          ${this.renderGrid(`effects`,{slot:e})}
        `}
      ></inventory-effect-list>
    </div>`}setCatalogue(e){this.cosmetics=e,this.cardEditor.useCatalogue(e)}cardThumbnail(){if(this.userMeResponse===!1)return null;let e=this.userMeResponse.player;if(!c(e.flares??[]))return null;let t=this.cardEditor.isSeededWith(this.userMeResponse)?this.cardEditor.saved.background:i(e.card?.background,e.flares??[],e=>this.cosmetics?.cardBackgrounds?.[e]!==void 0);return t?this.cosmetics?.cardBackgrounds?.[t]?.url??null:null}renderTopTabs(){let e=this.activeTab===Q,t=(e,t,n)=>b`<of-ckey
        type="button"
        role="tab"
        data-inventory-top-tab=${e}
        aria-selected=${n?`true`:`false`}
        class="-mb-px min-h-11 border-b-2 px-4 text-sm font-black uppercase tracking-wider transition-colors ${n?`border-sky-400 text-sky-300`:`border-transparent text-white/50 hover:text-white/80`}"
        @click=${()=>this.setActiveTab(e===`card`?Q:this.lastInGameTab)}
      >
        ${t}
      </of-ckey>`;return b`<div
      role="tablist"
      aria-label=${p(`inventory.title`)}
      class="mt-3 flex justify-center gap-2 border-b border-white/10"
    >
      ${t(`ingame`,p(`inventory.tab_in_game`),!e)}
      ${t(`card`,p(`inventory.tab_player_card`),e)}
    </div>`}renderHeaderSlot(){let e=this.userMeResponse!==!1;return b`
      <div class="relative flex shrink-0 flex-col">
        ${ke({title:p(`inventory.title`),onBack:()=>this.leaveThen(()=>this.close()),ariaLabel:p(`common.back`),rightContent:b`<o-button
            data-inventory-header-action
            class="no-game-portal"
            variant=${e?`primary`:`danger`}
            size="sm"
            .translationKey=${e?`main.store`:`common.not_logged_in`}
            @click=${()=>{e?this.openStore():window.showPage?.(`page-account`)}}
          ></o-button>`})}
        ${this.renderTopTabs()}
        <p
          data-inventory-status
          role="status"
          class="md:hidden ${this.statusMessage===``?`sr-only`:``} mx-3 mt-2 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-center text-sm font-semibold text-white"
        >
          ${this.statusMessage}
        </p>
      </div>
      ${this.renderCardGuard()}
      ${this.buying&&this.isModalOpen?b`<inventory-buy-dialog
              .resolved=${this.currentBuying()}
              .bought=${this.buyingBought}
              .priceEpoch=${this.priceEpoch}
              .onPurchase=${(e,t)=>this.purchase(this.currentBuying(),e,t)}
              .onEquip=${()=>this.equipBought()}
              .onPreview=${()=>{this.previewingCosmetic=this.buying}}
              .onClose=${()=>this.closeBuy()}
            ></inventory-buy-dialog>`:_}
      ${this.previewingCosmetic?b`<cosmetic-preview-modal
              .resolved=${this.previewingCosmetic}
              @close-preview=${()=>{this.previewingCosmetic=null}}
            ></cosmetic-preview-modal>`:_}
    `}renderLoading(){return b`<div
      data-inventory-state="loading"
      aria-busy="true"
      class="grid gap-4 p-3 md:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <span class="sr-only">${p(`inventory.loading`)}</span>
      <div
        data-inventory-skeleton="loadout"
        class="h-28 animate-pulse rounded-xl bg-white/5 md:h-96"
      ></div>
      <div
        data-inventory-skeleton="grid"
        class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]"
      >
        ${Array.from({length:6},()=>b`<div
              data-inventory-skeleton-tile
              class="aspect-[3/4] animate-pulse rounded-xl bg-white/5"
            ></div>`)}
      </div>
    </div>`}renderSignIn(){return b`<div data-inventory-sign-in>
      ${Be(()=>window.showPage?.(`page-account`),p(`inventory.sign_in_for_cosmetics`))}
    </div>`}renderBody(e){if(!this.isModalOpen)return b``;if(this.isLoading||this.ownershipState===`loading`)return this.renderLoading();if(this.loadFailed||this.ownershipState===`error`)return b`<div
        data-inventory-state="error"
        class="flex flex-col items-center gap-4 p-8 text-center text-red-300"
      >
        <p>${p(`inventory.load_failed`)}</p>
        <of-ckey
          type="button"
          data-inventory-retry
          ?disabled=${this.isLoading}
          class="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          @click=${e=>{this.isLoading||(e.currentTarget.disabled=!0,this.loadInventory())}}
        >
          ${p(`inventory.retry`)}
        </of-ckey>
      </div>`;if(e===Q)return this.ownershipState===`guest`?this.renderSignIn():b`<inventory-card-tab
        class="block p-3"
        .editor=${this.cardEditor}
        .userMe=${this.userMeResponse===!1?null:this.userMeResponse}
        .cosmetics=${this.cosmetics}
        .priceEpoch=${this.priceEpoch}
        @open-store=${e=>this.openStore(e.detail.item??`card`)}
        @top-up=${e=>this.topUp(e)}
        @sign-in=${()=>this.leaveThen(()=>window.showPage?.(`page-account`))}
      ></inventory-card-tab>`;let t=bt.includes(e)?e:`skins`,n=this.renderLoadoutArea();return this.mapView?this.renderMapView(t,n):b`
      ${this.ownershipState===`guest`?this.renderSignIn():_}
      <div class="flex justify-end px-3 pt-3">${this.renderViewToggle()}</div>
      <div class="md:hidden">
        <inventory-loadout-bar
          .entries=${this.loadoutEntries()}
          .activeCategory=${t}
          .onCategorySelect=${e=>this.setActiveTab(e)}
        ></inventory-loadout-bar>
        <div class="px-3 pb-2">${n}</div>
      </div>
      <div
        class="grid gap-4 p-3 md:grid-cols-[14rem_minmax(0,1fr)] md:items-start"
      >
        <div class="hidden md:block md:border-r md:border-white/10 md:pr-4">
          <inventory-your-look
            .slots=${this.lookSlots()}
            .effects=${this.lookEffects()}
            .activeCategory=${t}
            .loadout=${n}
            .cardThumbnail=${this.cardThumbnail()}
            .onSelect=${e=>this.setActiveTab(e)}
            .onOpenCard=${()=>this.setActiveTab(Q)}
          ></inventory-your-look>
        </div>
        <div class="min-w-0">
          <inventory-boosters
            .boosters=${this.userMeResponse===!1?void 0:this.userMeResponse.player.xpBoosters}
          ></inventory-boosters>
          ${t===`effects`?this.renderEffects():this.renderCategory(t)}
        </div>
      </div>
    `}renderViewToggle(){let e=(e,t)=>b`<of-ckey
        type="button"
        data-inventory-view=${e?`map`:`list`}
        aria-pressed=${this.mapView===e?`true`:`false`}
        class="min-h-9 rounded-md px-3 text-xs font-bold ${this.mapView===e?`bg-blue-700 text-white`:`text-white/70 hover:text-white`}"
        @click=${()=>{this.mapView=e,localStorage.setItem(xt,e?`map`:`list`)}}
      >
        ${t}
      </of-ckey>`;return b`<div
      class="flex gap-1 rounded-lg border border-white/10 bg-white/5 p-1"
    >
      ${e(!0,p(`inventory.view_map`))}
      ${e(!1,p(`inventory.view_list`))}
    </div>`}mapEquipped(){let e={};for(let t of q)e[t]=this.equippedEffectIn(t);return{skin:this.equippedSkin(),effects:e}}mapName(){let e=document.querySelector(`username-input`)?.getUsername?.()??``;return{name:e===``?p(`inventory.map_you`):e,flag:this.equippedFlag(),crown:this.equippedCrown()}}mapHotspots(e,t){let n=e===`effects`?this.openEffectSlot:null,r=(e,n,r)=>({key:e,label:n,x:t[e].x,y:t[e].y,active:r});return[r(`skin`,p(`inventory.slot_skin`),e===`skins`),r(`flag`,p(`inventory.slot_flag`),e===`flags`),r(`crown`,p(`inventory.slot_crown`),e===`crowns`),...[`structures`,`train`,`railroad`,`transportShipTrail`,`warship`,`nukeTrail`,`atom`].map(e=>r(e,p(`inventory.effect_slot.${e}`),n===e))]}pickMapPart(e){e===`skin`?this.setActiveTab(`skins`):e===`flag`?this.setActiveTab(`flags`):e===`crown`?this.setActiveTab(`crowns`):e===`card`?this.setActiveTab(Q):(this.setActiveTab(`effects`),this.openEffectSlot=e),this.updateComplete.then(()=>this.querySelector(`[data-map-items]`)?.scrollIntoView({behavior:`smooth`,block:`nearest`}))}renderMapView(e,t){!this.mapLookLoaded&&!this.mapLookFailed&&(this.mapLookLoaded=!0,Oe(()=>import(`./InventoryMapLook-Dh7_ya3A.js`).then(()=>this.requestUpdate(),e=>{console.warn(`Failed to load the inventory map view:`,e),this.mapLookLoaded=!1,this.mapLookFailed=!0}),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32]),import.meta.url));let n=customElements.get(`inventory-map-look`)?customElements.get(`inventory-map-look`).anchors:null,r=e===`effects`?this.openEffectSlot:null,i=e===`skins`?`skin`:e===`flags`?`flag`:e===`crowns`?`crown`:r===`hydro`||r===`mirvWarhead`?`atom`:r,a=r===`hydro`||r===`mirvWarhead`?r:`atom`;return b`
      ${this.ownershipState===`guest`?this.renderSignIn():_}
      <div class="flex flex-col gap-3 p-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-medium text-white/60"
            >${p(`inventory.map_hint`)}</span
          >
          <span class="ml-auto flex items-center gap-2">
            ${this.renderUndo()} ${this.renderViewToggle()}
          </span>
        </div>
        <div
          class="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-start"
        >
          <div class="flex min-w-0 flex-col gap-3 md:sticky md:top-0">
            <div class="h-[22rem] md:h-[24rem]">
              ${n?b`<inventory-map-look
                      .equipped=${this.mapEquipped()}
                      .nukeSlot=${a}
                      .focusPart=${i}
                      .nameLabel=${this.mapName()}
                      .hotspots=${this.mapHotspots(e,n)}
                      .onPick=${e=>this.pickMapPart(e)}
                      .hoverPart=${this.mapHover}
                      .onHover=${e=>{this.mapHover=e}}
                    ></inventory-map-look>`:this.mapLookFailed?b`<div
                        data-inventory-map-failed
                        class="flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-zinc-950 p-6 text-center text-sm font-semibold text-white/70"
                      >
                        ${p(`store.preview_error`)}
                        <of-ckey
                          type="button"
                          class="min-h-9 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-bold text-white hover:bg-white/10"
                          @click=${()=>{this.mapLookFailed=!1}}
                        >
                          ${p(`inventory.retry`)}
                        </of-ckey>
                      </div>`:b`<div
                        class="h-full w-full animate-pulse rounded-xl bg-white/5"
                      ></div>`}
            </div>
            ${this.renderSlotStrip(e)}
            <div>${t}</div>
          </div>
          <div data-map-items class="min-w-0 scroll-mt-3">
            ${r===null?e===`effects`?this.renderEffects():this.renderCategory(e):this.renderMapEffect(r)}
          </div>
        </div>
      </div>
    `}renderSlotStrip(e){let t=e===`effects`?this.openEffectSlot:null,n=e=>e?C(e):p(`inventory.slot_default`),r=(e,t,n,r,i=!1)=>b`<of-ckey
        type="button"
        data-map-slot=${e}
        aria-pressed=${r?`true`:`false`}
        title=${i?p(`inventory.map_not_on_map`):``}
        class="flex min-w-0 flex-col rounded-md border px-2 py-1 text-left transition-colors ${i?`border-dashed`:``} ${r?`border-sky-400 bg-white/10 ring-1 ring-sky-400`:this.mapHover===e?`border-white/15 bg-white/10`:`border-white/15 hover:bg-white/10`}"
        @click=${()=>this.pickMapPart(e)}
        @mouseenter=${()=>this.mapHover=e}
        @mouseleave=${()=>this.mapHover=null}
        @focus=${()=>this.mapHover=e}
        @blur=${()=>this.mapHover=null}
      >
        <span class="truncate text-[11px] leading-4 text-white/60"
          >${t}</span
        >
        <span class="truncate text-xs font-semibold leading-4 text-white"
          >${n}</span
        >
      </of-ckey>`,i=(e,i=!1)=>r(e,p(`inventory.effect_slot.${e}`),n(this.equippedEffectIn(e)),t===e,i);return b`<div data-map-slots class="flex flex-col gap-2">
      <div class="grid grid-cols-3 gap-1.5">
        ${r(`skin`,p(`inventory.slot_skin`),n(this.equippedSkin()),e===`skins`)}
        ${r(`flag`,p(`inventory.slot_flag`),n(this.equippedFlag()),e===`flags`)}
        ${r(`crown`,p(`inventory.slot_crown`),n(this.equippedCrown()),e===`crowns`)}
        ${[`transportShipTrail`,`warship`,`nukeTrail`,`atom`,`structures`,`train`,`railroad`].map(e=>i(e))}
        ${i(`hydro`,!0)} ${i(`mirvWarhead`,!0)}
      </div>
    </div>`}renderUndo(){let e=this.undoLooks.length;return b`<of-ckey
      type="button"
      data-inventory-undo
      ?disabled=${e===0}
      class="flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold ${e===0?`cursor-default border-white/5 text-white/30`:`border-white/20 text-white hover:bg-white/10`}"
      @click=${()=>this.undoLastChange()}
    >
      <svg
        viewBox="0 0 24 24"
        class="h-4 w-4"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M9 14 4 9l5-5"></path>
        <path d="M4 9h10a6 6 0 0 1 0 12h-3"></path>
      </svg>
      ${e===0?p(`inventory.undo`):p(`inventory.undo_count`,{count:e})}
    </of-ckey>`}renderMapEffect(e){return b`<div class="flex flex-col">
      ${this.renderMapHeader(p(`inventory.effect_slot.${e}`),this.ownedCount({slot:e}),this.equippedEffectIn(e)===null,()=>this.useDefaultEffect(e))}
      ${this.renderGrid(`effects`,{slot:e})}
    </div>`}open(e){let t=this.modalConfig().tabs??[],n=(typeof e?.tab==`string`&&t.some(t=>t.key===e.tab)?e.tab:null)??(this.activeTab||t[0]?.key);super.open({...e,...n?{tab:n}:{}})}async onOpen(){if(this.filter=`owned`,this.ownershipState===`loading`||this.cosmetics===null&&!this.loadFailed){await this.loadInventory();return}this.resumePendingEquip(),this.updateFromSettings();let e=this.endedSaleToRefetch();e===null?Ee():(this.refetchedForSaleEnd=e,ve()),await this.refreshCatalog()}async refreshCatalog(){let e=this.catalogChangeSeq,t=await this.loadCatalog().catch(()=>null);!t||!this.isModalOpen||e===this.catalogChangeSeq&&(this.setCatalogue(t),this.catalogFetchedAt=Date.now(),this.priceEpoch++,this.closeBuyIfGone())}salePromotions(){return this.resolvedItems().map(e=>e.cosmetic).filter(e=>e?.promotion!==void 0)}endedSaleToRefetch(){let e=Date.now(),t=null;for(let n of this.salePromotions()){let r=be(n);r===null||r>e||r<=this.catalogFetchedAt||(t===null||r>t)&&(t=r)}return t!==null&&t!==this.refetchedForSaleEnd?t:null}updated(e){super.updated(e),this.scheduleSaleEnd()}scheduleSaleEnd(){if(this.clearSaleEndTimer(),!this.isModalOpen||this.cosmetics===null)return;let e=Date.now(),t=1/0;for(let n of this.salePromotions()){let r=be(n);r!==null&&r>e&&r<t&&(t=r)}!Number.isFinite(t)||t-e>2**31-1||(this.saleEndTimer=setTimeout(()=>{this.saleEndTimer=null,this.priceEpoch++,this.refetchedForSaleEnd=t,ve(),this.refreshCatalog()},t-e+1))}clearSaleEndTimer(){this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null}onClose(){this.cardGuard!==null&&(this.cardGuard.resolve(!1),this.cardGuard=null),this.cardEditor.settle(),this.clearSaleEndTimer(),this.clearStatus(),this.search=``,this.previewingCosmetic=null,this.buying=null,this.buyingBought=!1,this.openEffectSlot=null,this.undoLooks=[],this.pages.reset()}onTabEnter(e){this.search=``,bt.includes(e)&&(this.lastInGameTab=e)}setFilter(e){this.filter=e}openStore(e){this.leaveThen(()=>{this.close(),window.location.hash=e===void 0?`modal=store&tab=cosmetics&from=inventory`:e===`card`?`modal=store&tab=cosmetics&sub=card&from=inventory`:`modal=store&tab=cosmetics&item=${encodeURIComponent(e)}&from=inventory`})}topUp(e){e.preventDefault();let{remember:t}=e.detail;this.leaveThen(()=>{t(),this.close(),window.location.hash=`modal=store&tab=packs&from=inventory`})}hasCardChanges(){return this.activeTab===Q&&this.cardEditor.changeCount()>0}confirmLeaveCard(){return this.hasCardChanges()?this.cardGuard===null?new Promise(e=>{let t=this.cardEditor.saveState===`saving`;this.cardGuard={resolve:e,saving:t},t&&this.afterBarSave()}):Promise.resolve(!1):Promise.resolve(!0)}async afterBarSave(){let e=this.cardGuard;if(e!==null&&(await this.cardEditor.whenSaved(),this.cardGuard?.resolve===e.resolve)){if(this.cardEditor.changeCount()===0){this.cardGuard=null,e.resolve(!0);return}this.cardGuard={...e,saving:!1}}}leaveThen(e){if(!this.hasCardChanges()){e();return}this.confirmLeaveCard().then(t=>{t&&e()})}async chooseCardGuard(e){let t=this.cardGuard;if(t===null||t.saving)return;if(e===`keep`){this.cardGuard=null,t.resolve(!1);return}if(e===`discard`){this.cardEditor.discard(),this.cardGuard=null,t.resolve(!0);return}this.cardGuard={...t,saving:!0};let n=await this.cardEditor.save();this.cardGuard?.resolve===t.resolve&&(this.cardGuard=null),t.resolve(n)}renderCardGuard(){let e=this.cardGuard;if(e===null)return _;let t=this.cardEditor.changes();return b`<card-unsaved-dialog
      .count=${t.length}
      .lines=${t.map(e=>dt(this.cosmetics,e))}
      .canSave=${e.saving||this.cardEditor.canSave()}
      .buyFirst=${this.cardEditor.unownedInChanges().length>0}
      .saving=${e.saving}
      .onChoose=${e=>void this.chooseCardGuard(e)}
    ></card-unsaved-dialog>`}confirmBeforeClose(){return this.confirmLeaveCard()}confirmRouteLeave(){return this.isModalOpen?this.confirmLeaveCard():Promise.resolve(!0)}setActiveTab(e){if(e===Q||this.activeTab!==Q){super.setActiveTab(e);return}if(!this.hasCardChanges()){super.setActiveTab(e);return}this.confirmLeaveCard().then(t=>{t?super.setActiveTab(e):Me.syncTab(this.routerName,Q)})}activate(e,t,n){if(t===`equipped`||t===`owned`){this.equip(e,n);return}if(this.ownershipState===`guest`||this.userMeResponse===!1){window.showPage?.(`page-account`);return}this.buying=e,this.buyingBought=!1}lookNow(){return this.userSettings.captureLoadout(this.userSettings.getActiveLoadout()??``)}recordingLook(e){let t=this.lookNow();e();let n=this.lookNow();t.name===n.name&&wt(t,n)||(this.undoLooks=[...this.undoLooks.slice(-29),t])}undoLastChange(){let e=this.undoLooks[this.undoLooks.length-1];e!==void 0&&(this.undoLooks=this.undoLooks.slice(0,-1),this.userSettings.applyLook(e),this.userSettings.setActiveLoadout(e.name===``?null:e.name),this.showMessage(p(`inventory.undone`)),this.updateFromSettings())}equip(e,t){let n=!1;this.recordingLook(()=>{n=this.applyEquip(e,t)}),n&&(this.showMessage(p(`inventory.item_equipped`,{name:ye(e)})),this.updateFromSettings())}applyEquip(e,t){switch(e.type){case`pattern`:case`skin`:this.userSettings.setSelectedPatternName(Te(e));break;case`flag`:this.userSettings.setFlag(e.key);break;case`crown`:this.userSettings.setSelectedCrownName(e.cosmetic?.name??void 0);break;case`effect`:{let n=t??this.effectSlotFor(e);if(n===null||e.cosmetic===null)return!1;this.userSettings.setSelectedEffectName(n,e.cosmetic.name);break}default:return!1}return!0}useDefault(e){this.recordingLook(()=>{e===`skins`?this.userSettings.setSelectedPatternName(void 0):e===`flags`?this.userSettings.clearFlag(!0):this.userSettings.setSelectedCrownName(void 0)}),this.updateFromSettings()}useDefaultEffect(e){this.recordingLook(()=>this.userSettings.setSelectedEffectName(e,void 0)),this.updateFromSettings()}async purchase(e,t,n){let r=this.userMeResponse===!1?null:me(this.userMeResponse.player.publicId,e.key);try{return await we(e,t,{kind:`inventory`,subTab:St(e)},n)}finally{!he()&&r!==null&&de(r)}}async equipBought(){let e=this.buying;this.closeBuy(),e!==null&&(this.equip(e),await this.updateComplete,[...this.querySelectorAll(`inventory-item-tile`)].find(t=>t.resolved.key===e.key||t.variants.some(t=>t.key===e.key))?.querySelector(`[data-tile-main]`)?.focus())}currentBuying(){let e=this.buying?.key;return e===void 0?null:this.resolvedItems().find(t=>t.key===e)??this.buying}closeBuy(){this.buying=null,this.buyingBought=!1}closeBuyIfGone(){let e=this.buying?.key;e===void 0||this.buyingBought||this.resolvedItems().some(t=>t.key===e)||this.closeBuy()}clearStatus(){this.statusTimer!==null&&clearTimeout(this.statusTimer),this.statusTimer=null,this.statusMessage=``}showMessage(e){if(window.matchMedia?.(`(max-width: 767px)`).matches){this.statusMessage=e,this.statusTimer!==null&&clearTimeout(this.statusTimer),this.statusTimer=setTimeout(()=>{this.statusTimer=null,this.statusMessage=``},2e3);return}window.dispatchEvent(new CustomEvent(`show-message`,{detail:{message:e,duration:2e3}}))}async refresh(){this.requestUpdate()}};y([v()],$.prototype,`search`,void 0),y([v()],$.prototype,`isLoading`,void 0),y([v()],$.prototype,`loadFailed`,void 0),y([v()],$.prototype,`ownershipState`,void 0),y([v()],$.prototype,`previewingCosmetic`,void 0),y([v()],$.prototype,`filter`,void 0),y([v()],$.prototype,`openEffectSlot`,void 0),y([v()],$.prototype,`mapView`,void 0),y([v()],$.prototype,`mapHover`,void 0),y([v()],$.prototype,`mapLookFailed`,void 0),y([v()],$.prototype,`undoLooks`,void 0),y([v()],$.prototype,`buying`,void 0),y([v()],$.prototype,`buyingBought`,void 0),y([v()],$.prototype,`priceEpoch`,void 0),y([v()],$.prototype,`statusMessage`,void 0),y([v()],$.prototype,`cardGuard`,void 0),$=y([m(`inventory-modal`)],$);export{$ as InventoryModal};