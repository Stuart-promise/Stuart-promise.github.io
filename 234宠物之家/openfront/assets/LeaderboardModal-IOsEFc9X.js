import{n as e}from"./chunk-BpQH8Ho1.js";import{T as t}from"./Util-CoKI8pPd.js";import{t as n}from"./AssetUrls-C_SqQLHV.js";import{r}from"./Schemas-DvwFTlpD.js";import{C as i,_ as a,a as o,l as s,o as c,v as l}from"./schemas-ChR65Lna.js";import{H as u,ht as d}from"./GamePortal-BW28d2IT.js";import{B as ee,H as te,K as ne,V as re,Vt as f,Y as ie,a as ae,at as p}from"./Auth-BKoew1iA.js";import{U as m,a as h,i as oe,it as g,n as _,ot as v,r as y,t as b,ut as x}from"./decorate-BfJ8604z.js";import{Fr as se,Ft as S,Ir as ce,zr as le}from"./port-Dgdz_BLL.js";import{l as C,n as w,o as T,t as E}from"./OfstatsCredit-D7OAmBxQ.js";import"./LeaderboardTribeTable-BXoEWEve.js";import{n as ue,t as D}from"./FfaSeason-Bi6C5tRv.js";var O=r.unwrap();c(i());var de=l({clanTag:O,games:a(),wins:a(),losses:a(),playerSessions:a(),weightedWins:a(),weightedLosses:a(),weightedWLRatio:a(),elo:a().nullable().default(null)}),fe=l({start:d(),end:d(),clans:de.array(),total:a().optional(),limit:a().optional()}),k=l({name:i().max(35),tag:O,description:i().max(200),discordUrl:i().max(255).nullable().optional(),isOpen:s(),createdAt:d().optional(),memberCount:a().optional(),softBalance:i().optional(),hardBalance:i().optional(),boosted:s().optional(),boostEndsAt:d().nullable().optional()}),pe=l({guild:l({id:i(),name:i(),icon:i().nullable().optional(),banner:i().nullable().optional(),description:i().nullable().optional()}).optional(),approximate_member_count:a().optional(),approximate_presence_count:a().optional()});o([`random`,`memberCount`,`winScore`,`winScoreLow`,`createdAt`,`softBalance`,`name`]),o([`all`,`open`,`inviteOnly`]);var me=l({results:k.array(),total:a(),page:a(),limit:a(),bucket:a().optional(),boostedBlock:k.array().optional()}),he=l({tiers:l({tier:i(),currency:o([`soft`,`hard`]),price:i(),durationMs:a(),weight:a()}).array(),boostEndsAt:d().nullable(),eligibility:l({eligible:s(),memberCount:a(),minMembers:a(),recentlyActive:s()}),softLimit:l({usedMs:a(),capMs:a(),windowMs:a()}),softBalance:i(),hardBalance:i()}),ge=l({tier:i(),startsAt:d(),endsAt:d()}),A=l({wins:a(),losses:a()}),j=l({total:A,ffa:A,team:A,hvn:A,duos:A,trios:A,quads:A,2:A,3:A,4:A,5:A,6:A,7:A,ranked:A,"1v1":A}),M=[`duos`,`trios`,`quads`,`2`,`3`,`4`,`5`,`6`,`7`],N=[`1v1`],P=l({results:l({role:o([`leader`,`officer`,`member`]),joinedAt:d(),publicId:i(),username:i().nullable().optional(),stats:j.optional(),eloContributed:a().nullable().optional(),...u}).array(),total:a(),page:a(),limit:a(),pendingRequests:a().optional()}),F=l({results:l({publicId:i(),username:i().nullable().optional(),createdAt:d()}).array(),total:a(),page:a(),limit:a()}),I=l({results:l({publicId:i(),username:i().nullable().optional(),bannedBy:i(),bannedByUsername:i().nullable().optional(),reason:i().max(200).nullable(),createdAt:d()}).array(),total:a(),page:a(),limit:a()}),L=l({status:o([`joined`,`requested`])}),_e=l({publicId:i(),username:i(),verified:s().optional(),won:s()}),ve=o([`victory`,`defeat`,`incomplete`]);o([`ffa`,`team`,`hvn`,`ranked`]);var ye=l({results:l({gameId:i(),start:d(),durationSeconds:a().int().nonnegative(),map:i().trim().optional(),mode:i().optional(),playerTeams:i().nullish(),rankedType:i().optional(),result:ve.optional(),totalPlayers:a().int().nonnegative().nullish(),clanPlayers:_e.array()}).array(),nextCursor:i().nullable()}),be=l({results:l({id:i(),currencyType:o([`soft`,`hard`]),amount:i(),reason:i(),note:i().nullable().optional(),createdBy:i().nullable(),createdByUsername:i().nullable().optional(),createdAt:d()}).array(),total:a(),page:a(),limit:a()}),xe=l({id:i(),kind:o([`transfer`,`reversal`]),amount:i(),sender:i().nullable(),senderUsername:i().nullable(),recipient:i().nullable(),recipientUsername:i().nullable(),createdAt:d(),reversedAt:d().nullable().default(null),reversesId:i().nullable().default(null),reversesCreatedAt:d().nullable().default(null)}),Se=l({enabled:s(),frozen:s(),frozenReason:i().nullable().default(null),canSend:s(),leaderEligibleAt:d().nullable().default(null),hardBalance:i(),clanDailyCap:i(),clanSentToday:i(),capResetsAt:d().nullable().default(null),recipientDailyCap:i(),minMembershipDays:a()}),Ce=l({results:xe.array(),total:a(),page:a(),limit:a(),status:Se}),we=l({results:l({publicId:i(),eligible:s(),reason:o([`too_recent`,`not_eligible`,`recipient_cap`,`self`,`not_member`]).nullable(),eligibleAt:d().nullable(),leftToday:i()}).array()});o([`all`,`week`,`month`]);var Te=l({results:l({rank:a(),playerId:i(),username:i().nullable(),total:i(),donations:a()}).array(),total:a(),page:a(),limit:a()});async function R(e,t){let n=`${f()}${e}`;return fetch(n,{...t,headers:{Accept:`application/json`,...t?.headers,Authorization:await ae()}})}async function Ee(){try{let e=await fetch(`${f()}/public/clans/leaderboard`,{headers:{Accept:`application/json`}});if(!e.ok)return console.warn(`fetchClanLeaderboard: unexpected status`,e.status,e.statusText),!1;let t=await e.json(),n=fe.safeParse(t);return n.success?n.data:(console.warn(`fetchClanLeaderboard: Zod validation failed`,n.error.toString()),!1)}catch(e){return console.warn(`fetchClanLeaderboard: request failed`,e),!1}}var z=`clanBrowseSeed`;async function De(){let e=await p();if(e)return e.player.publicId;try{let e=localStorage.getItem(z);if(e)return e;let t=crypto.randomUUID().replace(/-/g,``);return localStorage.setItem(z,t),t}catch{return``}}var B=null,Oe={random:{sortField:`random`},memberCount:{sortField:`memberCount`,sortOrder:`DESC`},winScore:{sortField:`winScore`,sortOrder:`DESC`},winScoreLow:{sortField:`winScore`,sortOrder:`ASC`},createdAt:{sortField:`createdAt`,sortOrder:`ASC`},softBalance:{sortField:`softBalance`,sortOrder:`DESC`},name:{sortField:`name`,sortOrder:`ASC`}},ke={all:void 0,open:`true`,inviteOnly:`false`};async function Ae(e,t=1,n=20,r=`random`,i,a=`all`){try{let o=new URLSearchParams;o.set(`page`,String(t)),o.set(`limit`,String(n));let s=!!e&&e.length>=2;if(s&&o.set(`search`,e),!(s&&r===`random`)){let{sortField:e,sortOrder:t}=Oe[r];o.set(`sortField`,e),t&&o.set(`sortOrder`,t)}let c=ke[a];if(c&&o.set(`open`,c),r===`random`&&!s){(t===1||B===null)&&(B=await De());let e=B;e&&o.set(`seed`,e),i!==void 0&&o.set(`bucket`,String(i))}let l=await R(`/clans?${o}`);if(!l.ok)return!1;let u=await l.json(),d=me.safeParse(u);return d.success?d.data:(console.warn(`fetchClans: Zod validation failed`,d.error),!1)}catch{return!1}}async function je(e){try{let t=await R(`/clans/${encodeURIComponent(e)}`);if(!t.ok)return!1;let n=await t.json(),r=k.safeParse(n);return r.success?r.data:(console.warn(`fetchClanDetail: Zod validation failed`,r.error),!1)}catch{return!1}}async function Me(e,t=1,n=20,r=`default`,i,a){try{let o=new URLSearchParams;o.set(`page`,String(t)),o.set(`limit`,String(n)),r!=="default"&&o.set(`sort`,r),i&&o.set(`order`,i);let s=a?.trim();s&&o.set(`search`,s);let c=await R(`/clans/${encodeURIComponent(e)}/members?${o}`);if(!c.ok)return!1;let l=await c.json(),u=P.safeParse(l);return u.success?u.data:(console.warn(`fetchClanMembers: Zod validation failed`,u.error),!1)}catch{return!1}}async function Ne(e,t){try{let n=t?`?source=${t}`:``,r=await R(`/clans/${encodeURIComponent(e)}/join${n}`,{method:`POST`});if(r.status===409)return{error:((await r.json().catch(()=>({}))).message??``).toLowerCase().includes(`request`)?`clan_modal.error_request_pending`:`clan_modal.error_already_member`};if(r.status===429)return{error:`clan_modal.error_rate_limited_generic`};if(r.status===401)return{error:`clan_modal.sign_in_for_clans`};if(r.status===403){let e=await r.json().catch(()=>({}));return e.code===`BANNED`?{error:e.reason?`clan_modal.error_banned_reason`:`clan_modal.error_banned`,...e.reason?{reason:e.reason}:{}}:{error:`clan_modal.error_failed`}}if(!r.ok)return{error:`clan_modal.error_failed`};let i=await r.json(),a=L.safeParse(i);return a.success?a.data:(console.warn(`joinClan: Zod validation failed`,a.error),{error:`clan_modal.error_failed`})}catch{return{error:`clan_modal.error_network`}}}async function Pe(e){try{return(await R(`/clans/${encodeURIComponent(e)}/leave`,{method:`POST`})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}async function Fe(e,t){try{let n=await R(`/clans/${encodeURIComponent(e)}`,{method:`PATCH`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)});if(n.status===400){let e=(await n.json().catch(()=>({}))).code;return e===`DISCORD_INVALID`?{error:`clan_modal.discord_invalid`}:e===`DISCORD_EXPIRES`?{error:`clan_modal.discord_expires`}:{error:`clan_modal.error_failed`}}if(n.status===429)return{error:`clan_modal.discord_rate_limited`};if(!n.ok)return{error:`clan_modal.error_failed`};let r=await n.json(),i=k.safeParse(r);return i.success?i.data:(console.warn(`updateClan: Zod validation failed`,i.error),{error:`clan_modal.error_failed`})}catch{return{error:`clan_modal.error_network`}}}function V(e,t,n,r=``){return`https://cdn.discordapp.com/${e}/${t}/${n}.${n.startsWith(`a_`)?`gif`:`png`}${r}`}async function Ie(e){let t;try{t=new URL(e).pathname.split(`/`).filter(Boolean)[0]}catch{}if(!t)return{url:e,valid:!0};try{let n=await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(t)}?with_counts=true`,{signal:AbortSignal.timeout(5e3)});if(n.status===404)return{url:e,valid:!1};if(!n.ok)return{url:e,valid:!0};let r=pe.safeParse(await n.json());if(!r.success)return{url:e,valid:!0};let{guild:i,approximate_member_count:a,approximate_presence_count:o}=r.data;return i?{url:e,valid:!0,serverName:i.name,iconUrl:i.icon?V(`icons`,i.id,i.icon):null,bannerUrl:i.banner?V(`banners`,i.id,i.banner,`?size=1024`):null,description:i.description??null,onlineCount:o??null,memberCount:a??null}:{url:e,valid:!0}}catch{return{url:e,valid:!0}}}async function Le(e){try{let t=await R(`/clans/${encodeURIComponent(e)}`,{method:`DELETE`});if(!t.ok){let e=await t.json().catch(()=>({}));return t.status===400&&e.code===`fund_not_empty`?{error:`clan_modal.disband_fund_not_empty`}:{error:`clan_modal.error_failed`}}return!0}catch{return{error:`clan_modal.error_network`}}}async function H(e,t,n){try{return(await R(`/clans/${encodeURIComponent(e)}/${n}`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({targetPublicId:t})})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}var Re=(e,t)=>H(e,t,`kick`),ze=(e,t)=>H(e,t,`promote`),Be=(e,t)=>H(e,t,`demote`),Ve=(e,t)=>H(e,t,`transfer`);async function He(e,t=1,n=20){try{let r=new URLSearchParams;r.set(`page`,String(t)),r.set(`limit`,String(n));let i=await R(`/clans/${encodeURIComponent(e)}/requests?${r}`);if(!i.ok)return!1;let a=await i.json(),o=F.safeParse(a);return o.success?o.data:(console.warn(`fetchClanRequests: Zod validation failed`,o.error),!1)}catch{return!1}}async function Ue(e,t){try{return(await R(`/clans/${encodeURIComponent(e)}/requests/approve`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({targetPublicId:t})})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}async function We(e,t){try{return(await R(`/clans/${encodeURIComponent(e)}/requests/deny`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({targetPublicId:t})})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}async function Ge(e){try{return(await R(`/clans/${encodeURIComponent(e)}/requests/withdraw`,{method:`POST`})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}async function Ke(e,t,n){try{let r={targetPublicId:t};return n&&(r.reason=n),(await R(`/clans/${encodeURIComponent(e)}/ban`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(r)})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}async function qe(e,t){try{return(await R(`/clans/${encodeURIComponent(e)}/unban`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({targetPublicId:t})})).ok?!0:{error:`clan_modal.error_failed`}}catch{return{error:`clan_modal.error_network`}}}async function Je(e,t={}){try{let n=new URLSearchParams;t.filter&&n.set(`filter`,t.filter),t.cursor&&n.set(`cursor`,t.cursor);let r=n.toString(),i=await R(`/clans/${encodeURIComponent(e)}/games${r?`?${r}`:``}`);if(i.status===403)return{error:`forbidden`};if(!i.ok)return{error:`failed`};let a=await i.json(),o=ye.safeParse(a);return o.success?o.data:(console.warn(`fetchClanGames: Zod validation failed`,o.error),{error:`failed`})}catch{return{error:`failed`}}}async function Ye(e,t,n,r){let i;try{i=await R(`/clans/${encodeURIComponent(e)}/donate`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({currencyType:t,amount:n,idempotencyKey:r})})}catch{return{error:`clan_modal.error_network`}}return i.ok?!0:i.status===401?{error:`clan_modal.sign_in_for_clans`}:i.status===403?{error:`clan_modal.donate_not_member`}:i.status===400&&((await i.json().catch(()=>({}))).message??``)===`Insufficient balance`?{error:`clan_modal.donate_insufficient`}:{error:`clan_modal.error_failed`}}async function Xe(e,t){if(t.length===0)return[];try{let n=new URLSearchParams;n.set(`ids`,t.join(`,`));let r=await R(`/clans/${encodeURIComponent(e)}/fund_transfers/eligibility?${n}`);if(!r.ok)return!1;let i=we.safeParse(await r.json());return i.success?i.data.results:(console.warn(`fetchClanFundRecipients: Zod validation failed`,i.error),!1)}catch{return!1}}var Ze={transfers_disabled:`clan_modal.send_funds_error_disabled`,frozen:`clan_modal.send_funds_error_frozen`,not_leader:`clan_modal.send_funds_error_not_leader`,leader_too_recent:`clan_modal.send_funds_error_leader_too_recent`,sender_not_eligible:`clan_modal.send_funds_error_sender_not_eligible`,self_transfer:`clan_modal.send_funds_error_self`,not_member:`clan_modal.send_funds_error_not_member`,membership_too_recent:`clan_modal.send_funds_error_too_recent`,recipient_not_eligible:`clan_modal.send_funds_error_not_eligible`,clan_daily_limit:`clan_modal.send_funds_error_clan_limit`,recipient_daily_limit:`clan_modal.send_funds_error_recipient_limit`,insufficient_balance:`clan_modal.send_funds_error_insufficient`};async function Qe(e,t,n,r){let i={error:`clan_modal.send_funds_error_unknown`,outcome:`unknown`},a;try{a=await R(`/clans/${encodeURIComponent(e)}/fund_transfers`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({recipient:t,amount:n,idempotencyKey:r})})}catch{return i}if(a.ok)return!0;if(a.status>=500)return i;if(a.status===401)return{error:`clan_modal.sign_in_for_clans`,outcome:`unknown`};if(a.status===403)return{error:`clan_modal.send_funds_error_not_leader`,outcome:`unknown`};if(a.status===429)return{error:`clan_modal.send_funds_error_rate_limited`,outcome:`unknown`};let o=await a.json().catch(()=>({}));if(o.code===`idempotency_conflict`)return{error:`clan_modal.send_funds_error_earlier_send`,outcome:`earlier_send`};let s=o.code?Ze[o.code]:void 0;return a.status===400&&s?{error:s,outcome:`refused`}:{...i,error:`clan_modal.error_failed`}}async function $e(e,t={}){try{let n=new URLSearchParams;n.set(`page`,String(t.page??1)),n.set(`limit`,String(t.limit??10));let r=await R(`/clans/${encodeURIComponent(e)}/fund_transfers?${n}`);if(r.status===403)return{error:`forbidden`};if(r.status===404)return{error:`unavailable`};if(!r.ok)return{error:`failed`};let i=Ce.safeParse(await r.json());return i.success?i.data:(console.warn(`fetchClanFundTransfers: Zod validation failed`,i.error),{error:`failed`})}catch{return{error:`failed`}}}async function et(e,t={}){try{let n=new URLSearchParams;n.set(`page`,String(t.page??1)),n.set(`limit`,String(t.limit??10)),t.currencyType&&n.set(`currencyType`,t.currencyType);let r=await R(`/clans/${encodeURIComponent(e)}/donations?${n}`);if(r.status===403)return{error:`forbidden`};if(!r.ok)return{error:`failed`};let i=await r.json(),a=be.safeParse(i);return a.success?a.data:(console.warn(`fetchClanDonations: Zod validation failed`,a.error),{error:`failed`})}catch{return{error:`failed`}}}async function tt(e,t){try{let n=new URLSearchParams;n.set(`currencyType`,t.currencyType),n.set(`period`,t.period??`all`),n.set(`page`,String(t.page??1)),n.set(`limit`,String(t.limit??10));let r=await R(`/clans/${encodeURIComponent(e)}/donations/leaderboard?${n}`);if(r.status===403)return{error:`forbidden`};if(!r.ok)return{error:`failed`};let i=await r.json(),a=Te.safeParse(i);return a.success?a.data:(console.warn(`fetchClanDonationLeaderboard: Zod validation failed`,a.error),{error:`failed`})}catch{return{error:`failed`}}}async function nt(e,t=1,n=20){try{let r=new URLSearchParams;r.set(`page`,String(t)),r.set(`limit`,String(n));let i=await R(`/clans/${encodeURIComponent(e)}/bans?${r}`);if(!i.ok)return!1;let a=await i.json(),o=I.safeParse(a);return o.success?o.data:(console.warn(`fetchClanBans: Zod validation failed`,o.error),!1)}catch{return!1}}async function rt(e){try{let t=await R(`/clans/${encodeURIComponent(e)}/boost`);if(!t.ok)return!1;let n=he.safeParse(await t.json());return n.success?n.data:(console.warn(`fetchClanBoostStatus: Zod validation failed`,n.error),!1)}catch{return!1}}var it={not_enough_members:`clan_modal.boost_error_not_enough_members`,not_recently_active:`clan_modal.boost_error_not_recently_active`,daily_limit:`clan_modal.boost_error_daily_limit`,insufficient_balance:`clan_modal.boost_error_insufficient_balance`,unknown_tier:`clan_modal.boost_error_unknown_tier`,idempotency_conflict:`clan_modal.boost_error_key_conflict`};async function U(e,t,n){try{let r=await R(`/clans/${encodeURIComponent(e)}/boost`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({tier:t,idempotencyKey:n})});if(r.status===403)return{error:`clan_modal.boost_error_forbidden`};if(!r.ok){let e=await r.json().catch(()=>({}));return{error:(e.code&&it[e.code])??`clan_modal.boost_error_failed`}}let i=ge.safeParse(await r.json());return i.success?{endsAt:i.data.endsAt}:{error:`clan_modal.boost_error_failed`}}catch{return{error:`clan_modal.error_network`}}}function W(e){let{level:t,prestige:n,legend:r}=e;if(!(t===void 0||n===void 0||r===void 0))return{level:t,prestige:n,legend:r}}function at(e){return W(e)!==void 0}function G(e){let t=W(e);return t!==void 0&&(t.legend||t.prestige>0)}function K(e,t,n,r=24){let i=t?W(e):void 0;return i===void 0?n?x`<span
    class="shrink-0"
    style="width:${r}px;height:${r}px"
    aria-hidden="true"
    data-level-slot
  ></span>`:v:x`<level-badge
      stagger
      class="shrink-0"
      .level=${i.level}
      .prestige=${i.prestige}
      ?legend=${i.legend}
      size=${r}
    ></level-badge>`}var q=class extends g{constructor(...e){super(...e),this.clanData=null,this.isLoading=!1,this.error=null,this.sortBy=`rank`,this.sortOrder=`asc`,this.hasLoaded=!1}createRenderRoot(){return this}async ensureLoaded(){this.hasLoaded||this.isLoading||await this.loadClanLeaderboard()}async loadClanLeaderboard(){this.isLoading=!0,this.error=null;try{let e=await Ee();if(!e)throw Error(`Failed to load clan leaderboard`);this.clanData=e,this.hasLoaded=!0,this.dispatchEvent(new CustomEvent(`date-range-change`,{detail:{start:e.start,end:e.end},bubbles:!0,composed:!0}))}catch(e){console.warn(`loadClanLeaderboard: request failed`,e),this.error=m(`leaderboard_modal.error`)}finally{this.isLoading=!1}}handleSort(e){this.sortBy===e?this.sortOrder=this.sortOrder===`asc`?`desc`:`asc`:(this.sortBy=e,this.sortOrder=e===`rank`?`asc`:`desc`)}getSortedClans(e){if(this.sortBy===`rank`){let t=[...e];return this.sortOrder===`asc`?t:t.reverse()}let t=[...e];return t.sort((e,t)=>{let n,r;switch(this.sortBy){case`elo`:if(e.elo===null||t.elo===null)return(e.elo===null)-+(t.elo===null);n=e.elo,r=t.elo;break;case`games`:n=e.games,r=t.games;break;case`winScore`:n=e.weightedWins,r=t.weightedWins;break;case`lossScore`:n=e.weightedLosses,r=t.weightedLosses;break;case`ratio`:n=e.weightedWLRatio,r=t.weightedWLRatio;break;default:return 0}return this.sortOrder===`asc`?n-r:r-n}),t}renderLoading(){return x`
      <div
        class="flex flex-col items-center justify-center p-12 text-white h-full"
      >
        <div
          class="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-6"
        ></div>
        <p class="text-blue-200/80 text-sm font-bold tracking-widest uppercase">
          ${m(`common.loading`)}
        </p>
      </div>
    `}renderError(){return x`
      <div
        class="flex flex-col items-center justify-center p-12 text-white h-full"
      >
        <div
          class="bg-red-500/10 p-6 rounded-full mb-6 border border-red-500/20 shadow-lg shadow-red-500/10"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-12 w-12 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <p class="mb-8 text-center text-red-100/80 font-medium">
          ${this.error??m(`leaderboard_modal.error`)}
        </p>
        <of-ckey
          class="px-8 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl text-sm font-bold uppercase transition-all active:scale-95"
          @click=${()=>this.loadClanLeaderboard()}
        >
          ${m(`leaderboard_modal.try_again`)}
        </of-ckey>
      </div>
    `}renderNoData(){return x`
      <div
        class="flex flex-col items-center justify-center p-12 text-white/40 h-full"
      >
        <div class="bg-white/5 p-6 rounded-full mb-6 border border-white/5">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-16 w-16 text-white/20"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <h3 class="text-xl font-bold text-white/60 mb-2">
          ${m(`leaderboard_modal.no_data_yet`)}
        </h3>
        <p class="text-white/30 text-sm">
          ${m(`leaderboard_modal.no_stats`)}
        </p>
      </div>
    `}render(){if(this.isLoading)return this.renderLoading();if(this.error)return this.renderError();if(!this.clanData||this.clanData.clans.length===0)return this.renderNoData();let{clans:e}=this.clanData,t=this.getSortedClans(e),n=Math.max(...e.map(e=>e.games),1);return x`
      <div class="h-full">
        <div class="h-full border border-white/5 bg-black/20">
          <div
            class="h-full overflow-y-auto overflow-x-auto scrollbar-thin scrollbar-thumb-white/20"
          >
            <table class="w-full text-sm border-collapse table-fixed">
              <colgroup>
                <col style="width: 4rem" />
                <col style="width: 5rem" />
                <col style="width: 5rem" />
                <col style="width: 8rem" />
                <col style="width: 6rem" />
                <col style="width: 6rem" />
                <col style="width: 6rem" />
              </colgroup>
              <thead class="sticky top-0 z-10">
                <tr
                  class="text-white/40 text-[10px] uppercase tracking-wider border-b border-white/5 bg-[#1e2433]"
                >
                  <th class="py-4 px-4 text-center font-bold">
                    ${m(`leaderboard_modal.rank`)}
                  </th>
                  <th class="py-4 px-4 text-left font-bold">
                    ${m(`leaderboard_modal.clan`)}
                  </th>
                  <th
                    class="py-4 px-4 text-right font-bold cursor-pointer hover:text-white/60 transition-colors"
                  >
                    <of-ckey
                      class="whitespace-nowrap uppercase"
                      @click=${()=>this.handleSort(`elo`)}
                      aria-sort=${this.sortBy===`elo`?this.sortOrder===`asc`?`ascending`:`descending`:`none`}
                    >
                      ${m(`leaderboard_modal.elo`)}
                      ${this.sortBy===`elo`?this.sortOrder===`asc`?`↑`:`↓`:`↕`}
                    </of-ckey>
                  </th>
                  <th
                    class="py-4 px-4 text-right font-bold cursor-pointer hover:text-white/60 transition-colors"
                  >
                    <of-ckey
                      class="whitespace-nowrap uppercase"
                      @click=${()=>this.handleSort(`games`)}
                      aria-sort=${this.sortBy===`games`?this.sortOrder===`asc`?`ascending`:`descending`:`none`}
                    >
                      ${m(`leaderboard_modal.games`)}
                      ${this.sortBy===`games`?this.sortOrder===`asc`?`↑`:`↓`:`↕`}
                    </of-ckey>
                  </th>
                  <th
                    class="py-4 px-4 text-right font-bold cursor-pointer hover:text-white/60 transition-colors"
                    title=${m(`leaderboard_modal.win_score_tooltip`)}
                  >
                    <of-ckey
                      class="whitespace-nowrap uppercase"
                      @click=${()=>this.handleSort(`winScore`)}
                      aria-sort=${this.sortBy===`winScore`?this.sortOrder===`asc`?`ascending`:`descending`:`none`}
                    >
                      ${m(`leaderboard_modal.win_score`)}
                      ${this.sortBy===`winScore`?this.sortOrder===`asc`?`↑`:`↓`:`↕`}
                    </of-ckey>
                  </th>
                  <th
                    class="py-4 px-4 text-right font-bold cursor-pointer hover:text-white/60 transition-colors"
                    title=${m(`leaderboard_modal.loss_score_tooltip`)}
                  >
                    <of-ckey
                      class="whitespace-nowrap uppercase"
                      @click=${()=>this.handleSort(`lossScore`)}
                      aria-sort=${this.sortBy===`lossScore`?this.sortOrder===`asc`?`ascending`:`descending`:`none`}
                    >
                      ${m(`leaderboard_modal.loss_score`)}
                      ${this.sortBy===`lossScore`?this.sortOrder===`asc`?`↑`:`↓`:`↕`}
                    </of-ckey>
                  </th>
                  <th
                    class="py-4 px-4 text-right font-bold pr-6 cursor-pointer hover:text-white/60 transition-colors"
                  >
                    <of-ckey
                      class="whitespace-nowrap uppercase"
                      @click=${()=>this.handleSort(`ratio`)}
                      aria-sort=${this.sortBy===`ratio`?this.sortOrder===`asc`?`ascending`:`descending`:`none`}
                    >
                      ${m(`leaderboard_modal.win_loss_ratio`)}
                      ${this.sortBy===`ratio`?this.sortOrder===`asc`?`↑`:`↓`:`↕`}
                    </of-ckey>
                  </th>
                </tr>
              </thead>
              <tbody>
                ${t.map((e,t)=>{let r=t+1;return x`
                    <tr
                      class="border-b border-white/5 hover:bg-white/[0.07] transition-colors group"
                    >
                      <td class="py-3 px-4 text-center">
                        <div
                          class="w-10 h-10 mx-auto flex items-center justify-center rounded-lg font-bold font-mono text-lg ${r===1?`text-yellow-400 bg-yellow-400/10 ring-1 ring-yellow-400/20`:r===2?`text-slate-300 bg-slate-400/10 ring-1 ring-slate-400/20`:r===3?`text-amber-600 bg-amber-600/10 ring-1 ring-amber-600/20`:`text-white/40 bg-white/5`}"
                        >
                          ${r===1?`👑`:r===2?`🥈`:r===3?`🥉`:String(r)}
                        </div>
                      </td>
                      <td class="py-3 px-4 font-bold text-blue-300">
                        <div
                          class="px-2.5 py-1 rounded bg-blue-500/10 border border-blue-500/20 inline-block"
                        >
                          ${e.clanTag}
                        </div>
                      </td>
                      <td
                        class="py-3 px-4 text-right font-mono font-bold text-white"
                      >
                        ${e.elo??`—`}
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex flex-col items-end gap-1">
                          <span class="text-white font-mono font-medium"
                            >${e.games.toLocaleString()}</span
                          >
                          <div
                            class="w-24 h-1 bg-white/10 rounded-full overflow-hidden"
                          >
                            <div
                              class="h-full bg-blue-500/50 rounded-full"
                              style="width: ${e.games/n*100}%"
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td
                        class="py-3 px-4 text-right font-mono text-green-400/90"
                      >
                        ${e.weightedWins.toLocaleString(void 0,{maximumFractionDigits:1})}
                      </td>
                      <td
                        class="py-3 px-4 text-right font-mono text-red-400/90"
                      >
                        ${e.weightedLosses.toLocaleString(void 0,{maximumFractionDigits:1})}
                      </td>
                      <td class="py-3 px-4 text-right pr-6">
                        <div class="inline-flex flex-col items-end">
                          <span
                            class="font-mono font-bold ${e.weightedWLRatio>=1?`text-green-400`:`text-red-400`}"
                            >${e.weightedWLRatio.toLocaleString(void 0,{maximumFractionDigits:2})}</span
                          >
                          <span
                            class="text-[10px] uppercase text-white/30 font-bold tracking-wider"
                            >${m(`leaderboard_modal.ratio`)}</span
                          >
                        </div>
                      </td>
                    </tr>
                  `})}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `}};b([y()],q.prototype,`clanData`,void 0),b([y()],q.prototype,`isLoading`,void 0),b([y()],q.prototype,`error`,void 0),b([y()],q.prototype,`sortBy`,void 0),b([y()],q.prototype,`sortOrder`,void 0),q=b([h(`leaderboard-clan-table`)],q);var J=()=>({entries:[],userEntry:null,hasMore:!0,nextPage:1}),Y=[t.OneVOne,t.TwoVTwo,t.FreeForAll],X=()=>({[t.OneVOne]:{entries:[],userEntry:null,hasMore:!0},[t.TwoVTwo]:{entries:[],userEntry:null,hasMore:!0},[t.FreeForAll]:{entries:[],userEntry:null,hasMore:!0}}),Z=e=>({rank:e.rank,playerId:e.public_id,accountUsername:e.accountUsername,elo:e.elo,games:e.total,wins:e.wins,losses:e.losses,winRate:e.total>0?e.wins/e.total:0,level:e.level,prestige:e.prestige,legend:e.legend,uncertainty:e.uncertainty,tier:e.tier}),Q=class extends g{constructor(...e){super(...e),this.rankedType=t.OneVOne,this.ladders=X(),this.showStickyUser=!1,this.isLoading=!1,this.error=null,this.isLoadingMore=!1,this.loadMoreError=null,this.hasLoadedPlayers=!1,this.playerPageSize=50,this.currentPage=1,this.currentUserId=null,this.currentUserIdLoaded=!1,this.ffaCalibration=null,this.ffaHidden=null,this.ffaSeason=null,this.pastSeasonOpen=!1,this.pastSeason=null,this.pastSeasonLoading=!1,this.pastSeasonRequest=0,this.ffaRank=null,this.ffaAllRanks=!1,this.ffaAllRows=[],this.ffaAllPage=1,this.ffaAllHasMore=!0,this.ffaAllLoading=!1,this.ffaAllFailed=!1,this.ffaRankLadders={},this.ffaRanksLoading=new Set,this.ffaRanksFailed=new Set,this.ffaOwnRank=null,this.ffaPositionRow=null,this.ffaGlobalPosition=void 0,this.ffaOwnRow=null,this.ffaRankGeneration=0,this.ffaRatingAnnounced=!1}get ffaRankActive(){return this.rankedType===t.FreeForAll&&this.ffaRatingServed&&!this.ffaAllRanks&&this.ffaRank!==null}get ownFfaGlobalPosition(){return this.rankedType===t.FreeForAll&&!this.ffaAllRanks?this.ffaGlobalPosition:void 0}get ffaAllActive(){return this.rankedType===t.FreeForAll&&this.ffaAllRanks}get activeLadder(){return this.ffaAllActive?{entries:this.ffaAllRows,userEntry:this.ffaOwnRow!==null&&this.ffaGlobalPosition!==void 0?{...this.ffaOwnRow,rank:this.ffaGlobalPosition,globalPosition:this.ffaGlobalPosition}:null,hasMore:this.ffaAllHasMore}:this.ffaRankActive?this.ffaRankLadders[this.ffaRank]??J():this.ladders[this.rankedType]}get playerData(){return this.activeLadder.entries}get currentUserEntry(){return this.activeLadder.userEntry===null?this.ffaRankActive&&this.ffaRank===this.ffaOwnRank?this.ffaPositionRow:null:this.activeLadder.userEntry}get ffaRatingLive(){return this.rankedType===t.FreeForAll&&this.ffaRatingServed}get ffaRatingServed(){return this.ffaHidden!==null||this.ladders[t.FreeForAll].entries.some(e=>e.tier!==void 0)}get hasLoadMoreError(){return this.ffaAllActive?this.ffaAllFailed:this.ffaRankActive?this.ffaRanksFailed.has(this.ffaRank):this.loadMoreError!==null}get playerHasMore(){return this.activeLadder.hasMore}mapLadders(e){let t={...this.ladders};for(let n of Y)t[n]=e(this.ladders[n]);return t}createRenderRoot(){return this}ladderKey(){return this.rankedType===t.TwoVTwo?`2v2`:this.rankedType===t.FreeForAll?`ffa`:`1v1`}togglePastSeason(){if(this.pastSeasonOpen||this.ffaSeason===null){this.pastSeasonOpen=!1,this.pastSeasonLoading=!1,this.pastSeasonRequest++;return}this.pastSeasonOpen=!0,this.loadPastSeason()}async loadPastSeason(){if(this.ffaSeason===null)return;let e=++this.pastSeasonRequest;this.pastSeasonLoading=!0;let t=await ie(this.ffaSeason.number-1,this.ladderKey());e===this.pastSeasonRequest&&(this.pastSeason=t,this.pastSeasonLoading=!1)}renderPastSeason(){return this.pastSeasonLoading?x`<div class="p-6 text-center text-white/60">
        ${m(`leaderboard_modal.loading`)}
      </div>`:this.pastSeason===null?x`<div class="p-6 text-center text-white/60">
        <p>${m(`leaderboard_modal.past_season_error`)}</p>
        <of-ckey
          type="button"
          data-past-season-retry
          class="mt-3 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-bold text-white/80 hover:bg-white/10"
          @click=${()=>void this.loadPastSeason()}
        >
          ${m(`leaderboard_modal.try_again`)}
        </of-ckey>
      </div>`:this.pastSeason.entries.length===0?x`<div class="p-6 text-center text-white/60">
        ${m(`leaderboard_modal.past_season_none`)}
      </div>`:x`<div class="flex-1 min-h-0 overflow-y-auto">
      <h3
        data-past-season-title
        class="px-4 py-3 text-sm font-bold uppercase tracking-wider text-orange-300"
      >
        ${m(`leaderboard_modal.past_season_title`,{n:this.pastSeason.season})}
      </h3>
      <table class="w-full text-sm border-collapse">
        <thead class="sticky top-0 z-10">
          <tr
            class="text-white/40 text-[10px] uppercase tracking-wider border-b border-white/5 bg-[#1e2433]"
          >
            <th class="py-3 px-4 text-center font-bold">
              ${m(`leaderboard_modal.rank`)}
            </th>
            <th class="py-3 px-4 text-left font-bold">
              ${m(`leaderboard_modal.player`)}
            </th>
            <th class="py-3 px-4 text-right font-bold">
              ${m(this.rankedType===t.FreeForAll?`ffa_rating.rating`:`leaderboard_modal.elo`)}
            </th>
            <th class="py-3 px-4 text-right font-bold pr-6">
              ${m(`leaderboard_modal.games`)}
            </th>
          </tr>
        </thead>
        <tbody>
          ${this.pastSeason.entries.map(e=>x`<tr data-past-season-row class="border-b border-white/5">
                <td class="py-2 px-4 text-center tabular-nums">${e.rank}</td>
                <td class="py-2 px-4 truncate">${e.username}</td>
                <td class="py-2 px-4 text-right tabular-nums">
                  ${Math.round(e.rating)}
                </td>
                <td class="py-2 px-4 text-right tabular-nums pr-6">
                  ${e.games}
                </td>
              </tr>`)}
        </tbody>
      </table>
    </div>`}updated(e){(e.has(`ladders`)||e.has(`ffaHidden`))&&!this.ffaRatingAnnounced&&this.ffaRatingServed&&(this.ffaRatingAnnounced=!0,this.dispatchEvent(new CustomEvent(`ffa-rating-live`,{bubbles:!0}))),e.has(`rankedType`)&&this.pastSeasonOpen&&(this.pastSeasonOpen=!1,this.pastSeason=null,this.pastSeasonLoading=!1,this.pastSeasonRequest++),e.has(`rankedType`)&&(this.scrollContainer&&(this.scrollContainer.scrollTop=0),this.scheduleStickyVisibilityCheck(),this.schedulePlayerFillCheck())}async ensureLoaded(){this.hasLoadedPlayers||this.isLoading||await this.loadPlayerLeaderboard(!0)}async loadPlayerLeaderboard(e=!1){if(!e&&this.ffaAllActive){await this.loadFfaAllPage();return}if(!e&&this.ffaRankActive){await this.loadFfaRankPage(this.ffaRank);return}if(e)this.currentPage=1,this.loadMoreError=null,this.ladders=X(),this.showStickyUser=!1,this.ffaRank=null,this.ffaAllRanks=!1,this.ffaAllRows=[],this.ffaAllPage=1,this.ffaAllHasMore=!0,this.ffaAllLoading=!1,this.ffaAllFailed=!1,this.ffaRankLadders={},this.ffaRanksLoading=new Set,this.ffaRanksFailed=new Set,this.ffaPositionRow=null,this.ffaGlobalPosition=void 0,this.currentUserIdLoaded=!1,this.ffaRankGeneration++;else if(!this.playerHasMore)return;if(!(this.isLoading||this.isLoadingMore)){e?(this.isLoading=!0,this.error=null):(this.isLoadingMore=!0,this.loadMoreError=null);try{let n=await ne(this.currentPage);if(n===!1)throw Error(`Failed to load player leaderboard`);if(n===`reached_limit`){this.ladders=this.mapLadders(e=>({...e,hasMore:!1})),this.hasLoadedPlayers=!0;return}this.ffaSeason=n.ffaSeason??(e?null:this.ffaSeason);let r=!this.currentUserIdLoaded;if(!this.currentUserIdLoaded){this.currentUserIdLoaded=!0;let e=await p();this.currentUserId=e?e.player.publicId:null;let t=e?e.player.leaderboard?.ffa:void 0;if(this.ffaOwnRank=t?.tier?C(t.tier)?.base??null:null,this.ffaCalibration=e&&t?.calibrationGames!==void 0&&t.tier===void 0&&await S(e)?{publicId:e.player.publicId,username:e.player.username??null,calibrationGames:t.calibrationGames,games:t.games??0,wins:t.wins??0}:null,this.ffaOwnRow=null,e&&t?.tier!==void 0&&t.elo!==void 0&&t.hiddenByUncertainty!==!0){let n=t.games??0,r=t.wins??0;this.ffaOwnRow={rank:0,playerId:e.player.publicId,accountUsername:e.player.username??null,elo:t.elo,games:n,wins:r,losses:n-r,winRate:n?r/n:0,uncertainty:t.uncertainty,tier:t.tier}}this.ffaHidden=e&&t?.hiddenByUncertainty===!0&&t.elo!==void 0&&t.tier!==void 0&&await S(e)?{rank:0,playerId:e.player.publicId,accountUsername:e.player.username??null,elo:t.elo,games:t.games??0,wins:t.wins??0,losses:(t.games??0)-(t.wins??0),winRate:t.games?(t.wins??0)/t.games:0,uncertainty:t.uncertainty,tier:t.tier}:null}(e||r)&&this.ffaOwnRow!==null&&this.loadFfaPosition(this.ffaOwnRow);let i=!1,a={...this.ladders};for(let e of Y){let t=this.ladders[e],r=(n[e]??[]).map(Z);r.length>0&&(i=!0);let o=new Set(t.entries.map(e=>e.playerId));a[e]={entries:[...t.entries,...r.filter(e=>!o.has(e.playerId))],userEntry:t.userEntry??r.find(e=>e.playerId===this.currentUserId)??null,hasMore:t.hasMore&&r.length>=this.playerPageSize}}if(this.ladders=a,i&&this.currentPage++,this.ffaRank===null&&!this.ffaAllRanks&&this.ffaRatingServed){let e=a[t.FreeForAll].entries[0]?.tier,n=e?C(e)?.base:void 0;this.selectFfaRank(this.ffaOwnRank??n??`grandmaster`)}this.hasLoadedPlayers=!0,this.scheduleStickyVisibilityCheck(),this.schedulePlayerFillCheck()}catch(t){console.warn(`loadPlayerLeaderboard: request failed`,t),e?this.error=m(`leaderboard_modal.error`):this.loadMoreError=m(`leaderboard_modal.error`)}finally{e?this.isLoading=!1:this.isLoadingMore=!1}}}async loadFfaPosition(e){let t=this.ffaRankGeneration,n=await te();n===null||t!==this.ffaRankGeneration||(this.ffaGlobalPosition=n.globalPosition??void 0,n.position!==null&&(this.ffaPositionRow={...e,rank:n.position}),this.scheduleStickyVisibilityCheck())}selectAllFfaRanks(){this.ffaAllRanks||(this.ffaAllRanks=!0,this.ffaRank=null,this.loadMoreError=null,this.ffaAllFailed=!1,this.showStickyUser=!1,this.scrollContainer&&(this.scrollContainer.scrollTop=0),this.ffaAllRows.length===0?this.loadFfaAllPage():this.scheduleStickyVisibilityCheck())}async loadFfaAllPage(){if(!this.ffaAllHasMore||this.ffaAllLoading||this.ffaAllPage>5)return;this.ffaAllLoading=!0,this.ffaAllFailed=!1;let e=this.ffaAllPage,t=this.ffaRankGeneration,n=await ee(e);if(t!==this.ffaRankGeneration)return;if(this.ffaAllLoading=!1,n===!1){this.ffaAllFailed=!0;return}if(n===`reached_limit`){this.ffaAllHasMore=!1;return}let r=new Set(this.ffaAllRows.map(e=>e.playerId)),i=n.players.map(Z).filter(e=>!r.has(e.playerId));this.ffaAllRows=[...this.ffaAllRows,...i],this.ffaAllPage=e+1,this.ffaAllHasMore=e<5&&n.players.length>=this.playerPageSize,this.scheduleStickyVisibilityCheck(),this.schedulePlayerFillCheck()}selectFfaRank(e){e===this.ffaRank&&!this.ffaAllRanks||(this.ffaAllRanks=!1,this.ffaAllFailed=!1,this.ffaRank=e,this.showStickyUser=!1,this.scrollContainer&&(this.scrollContainer.scrollTop=0),this.ffaRankLadders[e]===void 0&&this.loadFfaRankPage(e),this.scheduleStickyVisibilityCheck(),this.schedulePlayerFillCheck())}setFfaRankFailed(e,t){let n=new Set(this.ffaRanksFailed);t?n.add(e):n.delete(e),this.ffaRanksFailed=n}handleRankTabKey(e,t){let n=[...E,`all`],r=n.length,i=n.indexOf(t),a={ArrowRight:(i+1)%r,ArrowLeft:(i-1+r)%r,Home:0,End:r-1}[e.key];if(a===void 0)return;e.preventDefault();let o=n[a];o===`all`?this.selectAllFfaRanks():this.selectFfaRank(o),this.updateComplete.then(()=>this.querySelector(`[role="tab"][data-rank="${o}"]`)?.focus())}async loadFfaRankPage(e){let t=this.ffaRankLadders[e]??J();if(!t.hasMore||this.ffaRanksLoading.has(e))return;let n=this.ffaRankGeneration;this.ffaRanksLoading=new Set([...this.ffaRanksLoading,e]),this.setFfaRankFailed(e,!1);let r=await re(e,t.nextPage);if(n!==this.ffaRankGeneration)return;let i=new Set(this.ffaRanksLoading);if(i.delete(e),this.ffaRanksLoading=i,r===!1){this.setFfaRankFailed(e,!0);return}if(r===`reached_limit`){this.ffaRankLadders={...this.ffaRankLadders,[e]:{...t,hasMore:!1}};return}let a=r.players.map(Z),o=new Set(t.entries.map(e=>e.playerId));this.ffaRankLadders={...this.ffaRankLadders,[e]:{entries:[...t.entries,...a.filter(e=>!o.has(e.playerId))],userEntry:t.userEntry??a.find(e=>e.playerId===this.currentUserId)??null,hasMore:a.length>=this.playerPageSize,nextPage:t.nextPage+1}},this.scheduleStickyVisibilityCheck(),this.schedulePlayerFillCheck()}handleTabActivated(){this.scheduleStickyVisibilityCheck(),this.schedulePlayerFillCheck()}openProfile(e){le(`player-profile-modal`).then(()=>{let t=document.querySelector(`player-profile-modal`);t&&t.openFromLeaderboard(e)},e=>console.error(`player-profile-modal failed to load:`,e))}isVisible(){return this.isConnected&&this.getClientRects().length>0}updateStickyVisibility(){if(!this.currentUserEntry){this.showStickyUser=!1;return}if(!this.scrollContainer||!this.isVisible()){this.showStickyUser=!1;return}let e=this.scrollContainer.querySelector(`[data-current-user="true"]`);if(!e){this.showStickyUser=!0;return}let t=this.scrollContainer.getBoundingClientRect(),n=e.getBoundingClientRect(),r=this.scrollContainer.querySelector(`thead`),i=r?r.getBoundingClientRect().bottom:t.top,a=this.showStickyUser?this.scrollContainer.querySelector(`tfoot`):null,o=a?a.getBoundingClientRect().top:t.top+this.scrollContainer.clientHeight,s=n.top>=i-1&&n.bottom<=o+1;this.showStickyUser=!s}scheduleStickyVisibilityCheck(){this.updateComplete.then(()=>{requestAnimationFrame(()=>this.updateStickyVisibility())})}handleScroll(){this.updateStickyVisibility(),this.maybeLoadMorePlayers()}maybeLoadMorePlayers(){if(this.ffaAllActive){if(this.ffaAllLoading||!this.ffaAllHasMore||this.ffaAllFailed)return}else if(this.isLoading||this.isLoadingMore||!this.playerHasMore||this.error||this.hasLoadMoreError)return;if(!this.scrollContainer||!this.isVisible())return;let e=this.scrollContainer.scrollTop,t=this.scrollContainer.clientHeight,n=this.scrollContainer.scrollHeight,r=e+t>=n-192;t===0||n===0||r&&(this.ffaAllActive?this.loadFfaAllPage():this.loadPlayerLeaderboard())}schedulePlayerFillCheck(){!this.playerHasMore||this.error||this.hasLoadMoreError||this.updateComplete.then(()=>this.maybeLoadMorePlayers())}renderStickyUserRow(e){if(this.rankedType===t.FreeForAll&&this.currentUserEntry===null&&this.ffaCalibration!==null)return this.renderCalibratingRow(this.ffaCalibration);if(this.rankedType===t.FreeForAll&&this.currentUserEntry===null&&this.ffaHidden!==null)return this.renderHiddenRow(this.ffaHidden);if(!this.currentUserEntry||!this.showStickyUser)return v;let n=this.currentUserEntry,r=this.ownFfaGlobalPosition;return x`
      <tfoot class="sticky bottom-0 z-20">
        <tr class="bg-blue-600 border-t border-blue-400/30 shadow-2xl">
          <td class="py-3 ${n.rank>=1e3?`px-1`:`px-4`} text-center">
            <div
              class="min-w-10 h-10 mx-auto flex items-center justify-center rounded-lg font-bold font-mono ${n.rank>=1e3?`text-xs`:`text-lg`} bg-white/20 text-white"
            >
              ${n.rank}
            </div>
          </td>
          <td class="py-3 px-4">
            <div class="flex flex-col">
              <span
                class="text-[10px] uppercase font-bold text-blue-200/80 leading-tight"
                >${m(`leaderboard_modal.your_ranking`)}</span
              >
              <div class="flex items-center gap-2 min-w-0 mt-1">
                ${K(n,G(n),e)}
                <player-name
                  class="min-w-0 flex-1"
                  .username=${n.accountUsername}
                  .publicId=${n.playerId}
                  .nameClass=${`font-bold text-white truncate text-base hover:underline`}
                  .onNameClick=${()=>this.openProfile(n.playerId)}
                ></player-name>
                ${r===void 0?v:x`<span
                        data-global-ffa-position
                        class="shrink-0 inline-flex items-center gap-1 text-sm font-semibold tabular-nums text-white"
                        title=${m(`ffa_rating.global_position`,{position:r})}
                        ><span class="text-base leading-none" aria-hidden="true"
                          >🌍</span
                        >
                        #${r}</span
                      >`}
              </div>
            </div>
          </td>
          <td class="py-3 px-4 text-right">
            ${this.renderRatingCell(n,!0)}
          </td>
          <td class="py-3 px-4 text-right">
            <span class="font-mono text-white font-bold">${n.games}</span>
          </td>
          <td class="py-3 px-4 text-right pr-6">
            <div class="inline-flex flex-col items-end">
              <span class="font-mono font-bold text-white"
                >${(n.winRate*100).toFixed(1)}%</span
              >
              <span
                class="text-[10px] uppercase text-blue-200/80 font-bold tracking-wider"
                >${m(`leaderboard_modal.ratio`)}</span
              >
            </div>
          </td>
        </tr>
      </tfoot>
    `}renderCalibratingRow(e){let t=e.games>0?`${(e.wins/e.games*100).toFixed(1)}%`:`—`;return x`
      <tfoot class="sticky bottom-0 z-20">
        <tr
          data-ffa-calibrating-row
          class="bg-blue-600 border-t border-blue-400/30 shadow-2xl"
        >
          <td class="py-3 px-4 text-center">
            <div
              class="w-10 h-10 mx-auto flex items-center justify-center rounded-lg font-bold font-mono text-lg bg-white/20 text-white"
            >
              —
            </div>
          </td>
          <td class="py-3 px-4">
            <div class="flex flex-col">
              <span
                class="text-[10px] uppercase font-bold text-blue-200/80 leading-tight"
                >${m(`leaderboard_modal.your_ranking`)}</span
              >
              <player-name
                class="min-w-0"
                .username=${e.username}
                .publicId=${e.publicId}
                .nameClass=${`font-bold text-white truncate text-base hover:underline`}
                .onNameClick=${()=>this.openProfile(e.publicId)}
              ></player-name>
            </div>
          </td>
          <td class="py-3 px-4 text-right">
            <ffa-tier-badge
              .calibrationGames=${e.calibrationGames}
            ></ffa-tier-badge>
          </td>
          <td class="py-3 px-4 text-right">
            <span class="font-mono text-white font-bold">${e.games}</span>
          </td>
          <td class="py-3 px-4 text-right pr-6">
            <div class="inline-flex flex-col items-end">
              <span class="font-mono font-bold text-white">${t}</span>
              <span
                class="text-[10px] uppercase text-blue-200/80 font-bold tracking-wider"
                >${m(`leaderboard_modal.ratio`)}</span
              >
            </div>
          </td>
        </tr>
      </tfoot>
    `}renderHiddenRow(e){return x`
      <tfoot class="sticky bottom-0 z-20">
        <tr data-ffa-hidden-row class="bg-blue-600 border-t border-blue-400/30">
          <td class="py-3 px-4 text-center">
            <div
              class="w-10 h-10 mx-auto flex items-center justify-center rounded-lg font-bold font-mono text-lg bg-white/20 text-white"
            >
              —
            </div>
          </td>
          <td class="py-3 px-4">
            <div class="flex flex-col">
              <span
                class="text-[10px] uppercase font-bold text-blue-200/80 leading-tight"
                >${m(`leaderboard_modal.your_ranking`)}</span
              >
              <player-name
                class="min-w-0"
                .username=${e.accountUsername}
                .publicId=${e.playerId}
                .nameClass=${`font-bold text-white truncate text-base hover:underline`}
                .onNameClick=${()=>this.openProfile(e.playerId)}
              ></player-name>
            </div>
          </td>
          <td class="py-3 px-4 text-right">
            ${this.renderRatingCell(e,!0)}
          </td>
          <td class="py-3 px-4 text-right">
            <span class="font-mono text-white font-bold">${e.games}</span>
          </td>
          <td class="py-3 px-4 text-right pr-6">
            <div class="inline-flex flex-col items-end">
              <span class="font-mono font-bold text-white"
                >${(e.winRate*100).toFixed(1)}%</span
              >
              <span
                class="text-[10px] uppercase text-blue-200/80 font-bold tracking-wider"
                >${m(`leaderboard_modal.ratio`)}</span
              >
            </div>
          </td>
        </tr>
        <tr data-ffa-hidden-note class="bg-blue-700 shadow-2xl">
          <td colspan="5" class="py-2 px-4 text-xs text-blue-100">
            <!-- Below 34rem the table scrolls sideways: keep the note in view. -->
            <div class="sticky left-4 max-w-[calc(100vw-2rem)]">
              ${m(`ffa_rating.off_board_note`)}
            </div>
          </td>
        </tr>
      </tfoot>
    `}renderSeasonLabel(){if(this.ffaSeason===null)return v;let{number:e,startDate:t,endDate:n}=this.ffaSeason;if(n&&n<t)return v;let r=n?ue(t,n,new Date):null,i=n?D(n,!0):null,a=D(t),o=r?.daysLeft===0,s=o?`border-orange-400/70 shadow-[0_0_24px_rgba(251,146,60,0.25)]`:`border-aquarius/40 shadow-[0_0_24px_rgba(63,169,245,0.15)]`,c=o?`text-orange-400`:`text-aquarius`,l=o?m(`ffa_rating.season_last_day`):r?m(`ffa_rating.season_days_left`,{days:r.daysLeft}):m(`ffa_rating.season_in_progress`);return x`
      <div data-ffa-season class="shrink-0 px-2 py-2 sm:px-3 sm:pt-3">
        <section
          class="rounded-xl border bg-gradient-to-br from-deep-navy via-[#0b1830] to-[#132644] px-4 py-3 text-white sm:px-5 sm:py-4 ${s}"
        >
          <div
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"
          >
            <h2
              class="text-2xl font-black uppercase italic leading-none tracking-wide sm:text-4xl"
            >
              ${m(`ffa_rating.season`,{n:e})}
            </h2>
            ${e>=2?x`<of-ckey
                    data-past-season
                    class="rounded-md border border-white/20 px-2 py-1 text-xs font-bold uppercase tracking-wide text-white/80 hover:bg-white/10"
                    @click=${()=>this.togglePastSeason()}
                  >
                    ${this.pastSeasonOpen?m(`leaderboard_modal.current_season`):m(`leaderboard_modal.past_season`,{n:e-1})}
                  </of-ckey>`:v}
            <span
              class="text-base font-black uppercase tracking-wide tabular-nums sm:text-2xl ${c}"
              >${l}</span
            >
          </div>
          ${i===null?v:x`<span class="sr-only"
                  >${m(`ffa_rating.season_dates`,{start:a,end:i})}</span
                >`}
          <div
            class="mt-3 flex items-center gap-3 text-xs font-bold tabular-nums sm:mt-4 sm:text-sm [@media(max-height:500px)]:hidden"
          >
            ${r===null||i===null?x`<span class="shrink-0 text-white/80"
                      >${m(`ffa_rating.season_started`,{date:a})}</span
                    >
                    <span
                      aria-hidden="true"
                      class="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-aquarius bg-white"
                    ></span>
                    <div
                      class="-ml-3 h-0 min-w-0 flex-1 border-t-2 border-dashed border-aquarius/50"
                    ></div>
                    <span class="shrink-0 text-white/70"
                      >${m(`ffa_rating.season_no_end_date`)}</span
                    >`:x`<span aria-hidden="true" class="shrink-0 text-white/80"
                      >${a}</span
                    >
                    <div
                      aria-hidden="true"
                      class="h-2 min-w-0 flex-1 rounded-full bg-white/10"
                    >
                      <div
                        data-ffa-season-progress
                        class="relative h-full rounded-full ${o?`bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.7)]`:`bg-aquarius shadow-[0_0_10px_rgba(63,169,245,0.6)]`}"
                        style="width: ${Math.round(r.progress*100)}%"
                      >
                        <span
                          class="absolute -right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 bg-white ${o?`border-orange-400 motion-safe:animate-pulse`:`border-aquarius`}"
                        ></span>
                      </div>
                    </div>
                    ${o?x`<span class="shrink-0 text-orange-400"
                            >${m(`ffa_rating.season_ends_midnight_utc`)}</span
                          >`:x`<span
                            aria-hidden="true"
                            class="shrink-0 text-white/80"
                            >${i}</span
                          >`}`}
          </div>
        </section>
      </div>
    `}renderRankTabs(){let e=(e,t)=>x`
      <img
        src=${n(e===`all`?`images/ofm-trophy.png`:`images/ffa-tiers/compact/${e}.svg`)}
        alt=""
        class=${t}
      />
    `,t=this.ffaRank;return x`
      <div class="shrink-0 px-2 sm:px-3 pb-2">
        <div
          role="tablist"
          aria-label=${m(`ffa_rating.rank_tabs`)}
          class="grid grid-cols-8 gap-0.5 sm:gap-1"
        >
          ${E.map(n=>{let r=m(w[n]),i=n===t&&!this.ffaAllRanks;return x`
              <of-ckey
                type="button"
                role="tab"
                data-rank=${n}
                aria-selected=${i?`true`:`false`}
                tabindex=${i?0:-1}
                aria-label=${r}
                title=${r}
                class="flex flex-col items-center justify-center gap-1 min-w-0 py-1.5 sm:py-2 rounded-lg border transition-colors ${i?`border-blue-400 bg-blue-500/25 text-white`:`border-white/10 bg-white/5 text-white/50 opacity-70 hover:opacity-100 hover:bg-white/10`}"
                @click=${()=>this.selectFfaRank(n)}
                @keydown=${e=>this.handleRankTabKey(e,n)}
              >
                ${e(n,`w-5 h-5 sm:w-7 sm:h-7`)}
                <span
                  class="hidden sm:block w-full truncate text-center text-[10px] font-bold"
                  >${r}</span
                >
              </of-ckey>
            `})}
          <of-ckey
            type="button"
            role="tab"
            data-rank="all"
            aria-selected=${this.ffaAllRanks?`true`:`false`}
            tabindex=${this.ffaAllRanks?0:-1}
            aria-label=${m(`ffa_rating.all_ranks`)}
            title=${m(`ffa_rating.all_ranks`)}
            class="col-span-8 justify-self-center mt-1 flex flex-col items-center justify-center gap-1 w-[calc((100%_-_14px)/8)] sm:w-[calc((100%_-_28px)/8)] py-1.5 sm:py-2 rounded-lg border transition-colors ${this.ffaAllRanks?`border-blue-400 bg-blue-500/25 text-white`:`border-white/10 bg-white/5 text-white/50 opacity-70 hover:opacity-100 hover:bg-white/10`}"
            @click=${()=>this.selectAllFfaRanks()}
            @keydown=${e=>this.handleRankTabKey(e,`all`)}
          >
            ${e(`all`,`w-5 h-5 sm:w-7 sm:h-7 object-contain`)}
            <span class="w-full truncate text-center text-[10px] font-bold"
              >${m(`ffa_rating.all_ranks`)}</span
            >
          </of-ckey>
        </div>
        <div class="sm:hidden flex items-center gap-2 pt-2 px-1">
          ${this.ffaAllRanks?v:e(t,`w-5 h-5`)}
          <span class="text-sm font-bold uppercase tracking-wider text-white"
            >${this.ffaAllRanks?m(`ffa_rating.all_ranks`):m(w[t])}</span
          >
          <span class="ml-auto text-xs text-white/50"
            >${m(`ffa_rating.rank_top_250`)}</span
          >
        </div>
      </div>
    `}renderRatingCell(e,t){let n=t?`font-bold`:`font-medium`;return!this.ffaRatingLive||e.tier===void 0?x`<span class="font-mono text-white ${n}"
        >${this.ffaRatingLive?T(e.elo):e.elo}</span
      >`:x`
      <div
        class="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-end sm:gap-2"
        data-ffa-rating-cell
      >
        <ffa-tier-badge .tier=${e.tier}></ffa-tier-badge>
        <span class="whitespace-nowrap" data-ffa-rating-value>
          <span class="font-mono text-white ${n}"
            >${T(e.elo)}</span
          >
          ${e.uncertainty===void 0?v:x`<span class="font-mono text-white/40"
                  >± ${T(e.uncertainty)}</span
                >`}
        </span>
      </div>
    `}renderPlayerRow(e,t){let n=this.currentUserId!==null&&this.currentUserId===e.playerId,r=e.rank,i=n?this.ownFfaGlobalPosition:void 0,a={1:`text-yellow-400 bg-yellow-400/10 ring-1 ring-yellow-400/20`,2:`text-slate-300 bg-slate-400/10 ring-1 ring-slate-400/20`,3:`text-amber-600 bg-amber-600/10 ring-1 ring-amber-600/20`}[r]??`text-white/40 bg-white/5`,o={1:`👑`,2:`🥈`,3:`🥉`}[r]??String(r);return x`
      <tr
        data-player-id=${e.playerId}
        data-current-user=${n?`true`:`false`}
        class="border-b border-white/5 hover:bg-white/[0.07] transition-colors group ${n?`bg-blue-500/15`:``}"
      >
        <td class="py-3 px-4 text-center">
          <div
            class="w-10 h-10 mx-auto flex items-center justify-center rounded-lg font-bold font-mono text-lg ${a}"
          >
            ${o}
          </div>
        </td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-2 min-w-0">
            ${K(e,G(e),t)}
            <player-name
              class="min-w-0 flex-1"
              .username=${e.accountUsername}
              .publicId=${e.playerId}
              .nameClass=${`font-bold text-blue-300 truncate text-base hover:underline`}
              .onNameClick=${()=>this.openProfile(e.playerId)}
            ></player-name>
            ${i===void 0?v:x`<span
                    data-global-ffa-position
                    class="shrink-0 inline-flex items-center gap-1 text-sm font-semibold tabular-nums text-white"
                    title=${m(`ffa_rating.global_position`,{position:i})}
                    ><span class="text-base leading-none" aria-hidden="true"
                      >🌍</span
                    >
                    #${i}</span
                  >`}
          </div>
        </td>
        <td class="py-3 px-4 text-right">
          ${this.renderRatingCell(e,!1)}
        </td>
        <td class="py-3 px-4 text-right">
          <span class="font-mono text-white font-medium">${e.games}</span>
        </td>
        <td class="py-3 px-4 text-right pr-6">
          <div class="inline-flex flex-col items-end">
            <span
              class="font-mono font-bold ${e.winRate>=.5?`text-green-400`:`text-red-400`}"
              >${(e.winRate*100).toFixed(1)}%</span
            >
            <span
              class="text-[10px] uppercase text-white/30 font-bold tracking-wider"
              >${m(`leaderboard_modal.ratio`)}</span
            >
          </div>
        </td>
      </tr>
    `}renderPlayerFooter(){return(this.ffaAllActive?this.ffaAllLoading:this.ffaRankActive?this.ffaRanksLoading.has(this.ffaRank):this.isLoadingMore)?x`
        <div class="flex items-center justify-center py-4 text-white/50">
          <div
            class="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mr-2"
          ></div>
          <span class="text-[10px] font-bold uppercase tracking-widest">
            ${m(`common.loading`)}
          </span>
        </div>
      `:this.ffaAllActive&&this.ffaAllFailed?x`<div class="py-4 text-center">
        <of-ckey
          class="text-xs text-red-300"
          @click=${()=>this.loadFfaAllPage()}
        >
          ${m(`leaderboard_modal.try_again`)}
        </of-ckey>
      </div>`:this.hasLoadMoreError?x`
        <div class="flex items-center justify-center py-4">
          <of-ckey
            class="px-6 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl text-xs font-bold uppercase transition-all active:scale-95"
            @click=${()=>this.loadPlayerLeaderboard()}
          >
            ${m(`leaderboard_modal.try_again`)}
          </of-ckey>
        </div>
      `:this.ffaRankActive&&this.playerData.length===0&&!this.playerHasMore?x`
        <p class="py-12 text-center text-sm text-white/40">
          ${m(`ffa_rating.rank_empty`)}
        </p>
      `:``}renderLoading(){return x`
      <div
        class="flex flex-col items-center justify-center p-12 text-white h-full"
      >
        <div
          class="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-6"
        ></div>
        <p class="text-blue-200/80 text-sm font-bold tracking-widest uppercase">
          ${m(`common.loading`)}
        </p>
      </div>
    `}renderError(){return x`
      <div
        class="flex flex-col items-center justify-center p-12 text-white h-full"
      >
        <div
          class="bg-red-500/10 p-6 rounded-full mb-6 border border-red-500/20 shadow-lg shadow-red-500/10"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-12 w-12 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <p class="mb-8 text-center text-red-100/80 font-medium">
          ${this.error??m(`leaderboard_modal.error`)}
        </p>
        <of-ckey
          class="px-8 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl text-sm font-bold uppercase transition-all active:scale-95"
          @click=${()=>this.loadPlayerLeaderboard(!0)}
        >
          ${m(`leaderboard_modal.try_again`)}
        </of-ckey>
      </div>
    `}renderNoData(){return x`
      <div
        class="flex flex-col items-center justify-center p-12 text-white/40 h-full"
      >
        <div class="bg-white/5 p-6 rounded-full mb-6 border border-white/5">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-16 w-16 text-white/20"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <h3 class="text-xl font-bold text-white/60 mb-2">
          ${m(`leaderboard_modal.no_data_yet`)}
        </h3>
        <p class="text-white/30 text-sm">
          ${m(`leaderboard_modal.ranked_no_stats`)}
        </p>
      </div>
    `}render(){if(this.isLoading&&this.playerData.length===0)return this.renderLoading();if(this.error)return this.renderError();let e=this.rankedType===t.FreeForAll&&(this.ffaCalibration!==null||this.ffaHidden!==null),n=this.ffaRatingLive,r=this.ffaSeason!==null&&(n||this.rankedType!==t.FreeForAll);if(this.hasLoadedPlayers&&this.playerData.length===0&&!e&&!this.ffaRankActive&&!this.ffaAllActive)return r?x`<div
        class="h-full flex flex-col border-x border-t border-white/5 bg-black/20"
      >
        ${this.renderSeasonLabel()}
        ${this.pastSeasonOpen?this.renderPastSeason():x`<div class="flex-1 min-h-0">${this.renderNoData()}</div>`}
      </div>`:this.renderNoData();let i=this.playerData.some(G),a=n||r;return x`
      <div class="h-full">
        <!--
          No bottom border: the pinned "your ranking" row sits flush against
          this edge, and a dark hairline under a saturated blue row reads as a
          stray outline. The rows above it end on their own border-b.
        -->
        <div
          class="h-full border-x border-t border-white/5 bg-black/20 relative ${a?`flex flex-col`:``}"
        >
          ${r?this.renderSeasonLabel():v}
          ${this.pastSeasonOpen?this.renderPastSeason():v}
          ${n&&!this.pastSeasonOpen&&(this.ffaRank!==null||this.ffaAllRanks)?this.renderRankTabs():v}
          <div
            class="scroll-container ${a?`flex-1 min-h-0`:`h-full`} ${this.pastSeasonOpen?`hidden`:``} overflow-y-auto overflow-x-auto scrollbar-thin scrollbar-thumb-white/20"
            @scroll=${()=>this.handleScroll()}
          >
            <table class="w-full text-sm border-collapse table-fixed">
              <colgroup>
                <col style="width: 4rem" />
                <col style="width: ${n?`16rem`:`12rem`}" />
                ${n?x`<col class="w-32 sm:w-60" />`:x`<col style="width: 6rem" />`}
                <col style="width: 6rem" />
                <col style="width: 6rem" />
              </colgroup>
              <thead class="sticky top-0 z-10">
                <tr
                  class="text-white/40 text-[10px] uppercase tracking-wider border-b border-white/5 bg-[#1e2433]"
                >
                  <th class="py-4 px-4 text-center font-bold">
                    ${m(`leaderboard_modal.rank`)}
                  </th>
                  <th class="py-4 px-4 text-left font-bold">
                    ${m(`leaderboard_modal.player`)}
                  </th>
                  <th class="py-4 px-4 text-right font-bold">
                    ${m(n?`ffa_rating.rating`:`leaderboard_modal.elo`)}
                  </th>
                  <th class="py-4 px-4 text-right font-bold">
                    ${m(`leaderboard_modal.games`)}
                  </th>
                  <th class="py-4 px-4 text-right font-bold pr-6">
                    ${m(`leaderboard_modal.win_loss_ratio`)}
                  </th>
                </tr>
              </thead>
              <tbody>
                ${this.playerData.map(e=>this.renderPlayerRow(e,i))}
              </tbody>
              ${this.renderStickyUserRow(i)}
            </table>
            ${this.renderPlayerFooter()}
          </div>
          ${n?x`<ofstats-credit
                  class="block shrink-0 py-2 text-center"
                ></ofstats-credit>`:v}
        </div>
      </div>
    `}};b([oe({attribute:!1})],Q.prototype,`rankedType`,void 0),b([y()],Q.prototype,`ladders`,void 0),b([y()],Q.prototype,`showStickyUser`,void 0),b([y()],Q.prototype,`isLoading`,void 0),b([y()],Q.prototype,`error`,void 0),b([y()],Q.prototype,`isLoadingMore`,void 0),b([y()],Q.prototype,`loadMoreError`,void 0),b([y()],Q.prototype,`ffaCalibration`,void 0),b([y()],Q.prototype,`ffaHidden`,void 0),b([y()],Q.prototype,`ffaSeason`,void 0),b([y()],Q.prototype,`pastSeasonOpen`,void 0),b([y()],Q.prototype,`pastSeason`,void 0),b([y()],Q.prototype,`pastSeasonLoading`,void 0),b([y()],Q.prototype,`ffaRank`,void 0),b([y()],Q.prototype,`ffaAllRanks`,void 0),b([y()],Q.prototype,`ffaAllRows`,void 0),b([y()],Q.prototype,`ffaAllPage`,void 0),b([y()],Q.prototype,`ffaAllHasMore`,void 0),b([y()],Q.prototype,`ffaAllLoading`,void 0),b([y()],Q.prototype,`ffaAllFailed`,void 0),b([y()],Q.prototype,`ffaRankLadders`,void 0),b([y()],Q.prototype,`ffaRanksLoading`,void 0),b([y()],Q.prototype,`ffaRanksFailed`,void 0),b([y()],Q.prototype,`ffaPositionRow`,void 0),b([y()],Q.prototype,`ffaGlobalPosition`,void 0),b([_(`.scroll-container`)],Q.prototype,`scrollContainer`,void 0),Q=b([h(`leaderboard-player-list`)],Q);var ot=e({LeaderboardModal:()=>$}),st=[`players`,`players2v2`,`playersFfa`,`clans`,`tribes`],ct={players:t.OneVOne,players2v2:t.TwoVTwo,playersFfa:t.FreeForAll},$=class extends ce{constructor(...e){super(...e),this.routerName=`leaderboard`,this.clanDateRange=null,this.ffaRatingLive=!1,this.loadToken=0,this.lastRankedType=t.OneVOne}modalConfig(){return{tabs:[{key:`players`,label:m(`leaderboard_modal.ranked_tab`)},{key:`players2v2`,label:m(`leaderboard_modal.ranked_2v2_tab`)},{key:`playersFfa`,label:m(this.ffaRatingLive?`leaderboard_modal.ffa_rating_tab`:`leaderboard_modal.ranked_ffa_tab`)},{key:`clans`,label:m(`leaderboard_modal.clans_tab`)},{key:`tribes`,label:m(`leaderboard_modal.tribes_tab`)}]}}rankedTypeFor(e){return ct[e]??null}tabComponent(e){return this.rankedTypeFor(e)===null?e===`clans`?this.clanTable:this.tribeTable:this.playerList}onOpen(){this.loadActiveTabData()}onTabEnter(){this.lastRankedType=this.rankedTypeFor(this.activeTab)??this.lastRankedType,this.loadActiveTabData()}loadActiveTabData(){let e=++this.loadToken,t=this.activeTab,n=async()=>{if(e===this.loadToken){if(this.rankedTypeFor(t)!==null){if(await this.playerList?.ensureLoaded(),e!==this.loadToken)return;this.playerList?.handleTabActivated()}else await this.tabComponent(t)?.ensureLoaded();queueMicrotask(()=>{if(e===this.loadToken)for(let e of st)e!==t&&this.tabComponent(e)?.ensureLoaded()})}};(async()=>{this.tabComponent(t)||await this.updateComplete,await n()})()}handleClanDateRangeChange(e){this.clanDateRange=e.detail}renderHeaderSlot(){let e=x``;this.clanDateRange&&(e=x`<span
        class="text-sm font-normal text-white/40 ml-2 wrap-break-words"
        >(${new Date(this.clanDateRange.start).toLocaleDateString()} - ${new Date(this.clanDateRange.end).toLocaleDateString()})</span
      >`);let t=x`<span
      class="text-sm font-normal text-white/40 ml-2 wrap-break-words italic"
      >(${m(`leaderboard_modal.refresh_time`)})</span
    >`;return se({titleContent:x`
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="text-white text-xl sm:text-2xl font-bold uppercase tracking-widest"
          >
            ${m(`leaderboard_modal.title`)}
          </span>
          ${this.activeTab===`clans`?e:``}
          ${this.rankedTypeFor(this.activeTab)!==null||this.activeTab===`tribes`?t:``}
        </div>
      `,onBack:()=>this.close(),ariaLabel:m(`common.close`)})}renderBody(){return x`
      <div class="flex-1 min-h-0 h-full">
        <leaderboard-player-list
          class=${this.rankedTypeFor(this.activeTab)===null?`hidden`:`h-full`}
          .rankedType=${this.rankedTypeFor(this.activeTab)??this.lastRankedType}
          @ffa-rating-live=${()=>this.ffaRatingLive=!0}
        ></leaderboard-player-list>
        <leaderboard-clan-table
          class=${this.activeTab===`clans`?`h-full`:`hidden`}
          @date-range-change=${e=>this.handleClanDateRangeChange(e)}
        ></leaderboard-clan-table>
        <leaderboard-tribe-table
          class=${this.activeTab===`tribes`?`h-full`:`hidden`}
        ></leaderboard-tribe-table>
      </div>
    `}};b([y()],$.prototype,`clanDateRange`,void 0),b([y()],$.prototype,`ffaRatingLive`,void 0),b([_(`leaderboard-player-list`)],$.prototype,`playerList`,void 0),b([_(`leaderboard-clan-table`)],$.prototype,`clanTable`,void 0),b([_(`leaderboard-tribe-table`)],$.prototype,`tribeTable`,void 0),$=b([h(`leaderboard-modal`)],$);export{Fe as A,Ne as C,Qe as D,ze as E,N as M,M as N,Ve as O,Ie as S,Pe as T,$e as _,Ke as a,He as b,We as c,nt as d,rt as f,Xe as g,et as h,Ue as i,Ge as j,qe as k,Le as l,tt as m,at as n,U as o,je as p,K as r,Be as s,ot as t,Ye as u,Je as v,Re as w,Ae as x,Me as y};