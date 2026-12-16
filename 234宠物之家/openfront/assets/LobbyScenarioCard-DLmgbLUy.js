import{C as e,P as t,S as n,d as r,g as i}from"./Util-CoKI8pPd.js";import{t as a}from"./AssetUrls-C_SqQLHV.js";import{c as o,l as s,n as c}from"./SharedUtil-D9r1ZVmY.js";import{ft as l}from"./GamePortal-BW28d2IT.js";import{it as ee}from"./Auth-BKoew1iA.js";import{E as te,N as ne,U as u,a as d,i as f,it as p,ot as m,r as h,t as g,ut as _}from"./decorate-BfJ8604z.js";import{d as re}from"./UserSettings-DA60oqhW.js";import{d as ie}from"./DesktopShell-CuYiUmo-.js";import{c as ae}from"./Cosmetics-UusmlCiX.js";import{t as oe}from"./CosmeticsCache-CilCRwhh.js";import{Br as v,Dr as y,Mn as se,O as ce,Or as b,d as le,en as ue,f as de,nn as fe,nr as pe,rn as me,tn as he,u as x,v as ge,wr as _e}from"./port-Dgdz_BLL.js";import{a as S,c as ve,i as C,n as w,o as T,s as E,t as D}from"./JingleJamFeed-IcDWgB16.js";import{n as ye}from"./ScenarioName-VEkhBevP.js";var be=!1;function xe(){return be}var Se=10*6e4,O={verifiedAt:`1970-01-01T00:00:00.000Z`,featured:[],live:[]};function k(e,t){let n=Date.parse(e);return Number.isFinite(n)&&t-n<=Se}function A(e){return e.url?e.url:e.platform===`youtube`?`https://www.youtube.com/${e.channel}`:`https://www.twitch.tv/${e.channel}`}var j=new ve({name:`streams-feed`,fetch:ee,empty:O,accept:(e,t)=>k(e.verifiedAt,t)?e:O});function M(e){if(e<1e3)return String(e);if(e<1e6){let t=e/1e3;return t>=999.5?`1.0M`:`${t.toFixed(+(t<9.95))}K`}return`${(e/1e6).toFixed(1)}M`}var N=class extends p{constructor(...e){super(...e),this.streams=[],this.unsubscribe=null,this.compactQuery=null,this.syncSubscription=()=>{if(this.compactQuery?.matches??!1){this.unsubscribe?.(),this.unsubscribe=null,this.show([]);return}this.unsubscribe===null&&(this.unsubscribe=j.subscribe(e=>{this.show([...e.live].sort((e,t)=>t.viewers-e.viewers))}))}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.style.display=`none`,this.compactQuery=pe(),this.compactQuery?.addEventListener(`change`,this.syncSubscription),this.syncSubscription()}disconnectedCallback(){super.disconnectedCallback(),this.compactQuery?.removeEventListener(`change`,this.syncSubscription),this.compactQuery=null,this.unsubscribe?.(),this.unsubscribe=null}show(e){this.streams=e;let t=e.length>0;this.style.display=t?``:`none`,this.classList.toggle(`streaming-live`,t)}render(){if(this.streams.length===0)return m;let e=u(`streaming_now.live_count`,{count:this.streams.length});return _`
      <style>
        .streaming-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
        }
        .streaming-scroll::-webkit-scrollbar {
          height: 6px;
        }
        .streaming-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 9999px;
        }
        .streaming-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.4);
        }
      </style>
      <div
        class="flex flex-col bg-surface px-2 py-2 border-y border-white/10 sm:h-full sm:flex-1 sm:justify-center sm:border-y-0 sm:rounded-xl sm:px-3 sm:py-2"
      >
        <div class="mb-2 flex items-center gap-2">
          <span class="h-2 w-2 animate-pulse rounded-full bg-red-500"></span>
          <span
            class="text-xs font-bold uppercase tracking-wider text-white/70"
          >
            ${u(`streaming_now.title`)}
          </span>
          <span
            class="ml-auto text-[11px] text-white/40"
            title="${e}"
            aria-label="${e}"
            >${e}</span
          >
        </div>
        <div class="streaming-scroll flex snap-x gap-3 overflow-x-auto py-1.5">
          ${this.streams.map(e=>this.renderCard(e))}
        </div>
      </div>
    `}renderCard(e){return _`
      <a
        href="${A(e)}"
        target="_blank"
        rel="noopener noreferrer"
        title="${e.title??m}"
        aria-label="${u(`streaming_now.watch`,{name:e.displayName})}"
        class="group flex w-20 shrink-0 snap-start flex-col items-center gap-1 text-center"
      >
        <div class="relative">
          ${e.avatarUrl?_`<img
                  src="${e.avatarUrl}"
                  alt=""
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  class="h-11 w-11 rounded-full object-cover ring-2 ring-red-500/70"
                />`:_`<div
                  class="h-11 w-11 rounded-full bg-white/10 ring-2 ring-red-500/70"
                ></div>`}
          <span
            class="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-surface"
          >
            ${this.platformIcon(e.platform)}
          </span>
        </div>
        <div
          class="w-full truncate text-[11px] font-medium text-white transition-colors group-hover:text-blue-300"
        >
          ${e.displayName}
        </div>
        <div class="w-full truncate text-[10px] text-white/50">
          ${u(`streaming_now.viewers`,{count:M(e.viewers)})}
        </div>
      </a>
    `}platformIcon(e){let t=`h-2.5 w-2.5`;return e===`youtube`?_`<svg
        viewBox="0 0 24 24"
        fill="currentColor"
        class="${t} text-red-500"
      >
        <path
          d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
        />
      </svg>`:_`<svg
      viewBox="0 0 24 24"
      fill="currentColor"
      class="${t} text-[#9146FF]"
    >
      <path
        d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"
      />
    </svg>`}};g([h()],N.prototype,`streams`,void 0),N=g([d(`streaming-now`)],N);var Ce=6,we=`(max-height: 600px)`,P=`h-[3px] w-full bg-[linear-gradient(90deg,#0084d1_0%,#ffd700_50%,#e5484d_100%)]`,F=`bg-surface bg-[radial-gradient(ellipse_at_0%_0%,rgba(255,215,0,0.12),transparent_55%),radial-gradient(ellipse_at_100%_100%,rgba(229,72,77,0.16),transparent_55%)]`;function I(e){return _`<img
    src="${a(`images/jinglejam/gosh-in-aid-of-white-out.png`)}"
    alt="${u(`jingle_jam.logo_alt`)}"
    width="600"
    height="170"
    class="${e===`md`?`h-7 sm:h-9 lg:h-11`:`h-6 sm:h-8`} w-auto shrink-0 select-none"
    draggable="false"
  />`}function L(e){return _`<img
    src="${a(`images/jinglejam/jingle-jam-red.png`)}"
    alt="${u(`jingle_jam.event_logo_alt`)}"
    width="600"
    height="180"
    class="${e===`md`?`h-7 sm:h-9 lg:h-11`:`h-7`} w-auto shrink-0 select-none"
    draggable="false"
  />`}function R(e,t=!1){return _`<div
    class="${t?`h-1.5`:`h-2.5`} w-full rounded-full bg-white/10 overflow-hidden ring-1 ring-inset ring-white/5"
  >
    <div
      class="h-full rounded-full bg-[linear-gradient(90deg,#0084d1,#3fa9f5_55%,#ffd700)] shadow-[0_0_10px_rgba(63,169,245,0.45)]"
      style="width:${e.toFixed(1)}%"
    ></div>
  </div>`}function z(e,t){if(!e)return m;let n=t===`lg`?`h-10 px-4 text-sm lg:h-11 lg:px-6 lg:text-base rounded-lg bg-[#e5484d] hover:bg-[#f0595e] active:bg-[#d23c41] text-white`:`h-8 px-3 text-xs rounded-lg border border-red-400/60 text-red-300 hover:bg-red-500/10`;return _`<a
    href="${e}"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="${u(`jingle_jam.donate_aria`)}"
    class="${n} jj-donate inline-flex items-center justify-center gap-2 shrink-0 font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors"
    ><svg
      viewBox="0 0 24 24"
      fill="currentColor"
      class="${t===`lg`?`h-4 w-4`:`h-3.5 w-3.5`}"
      aria-hidden="true"
    >
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 4.5 6.6 4.5c2.1 0 3.6 1.1 4.4 2.5.8-1.4 2.3-2.5 4.4-2.5 3.7 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z"
      /></svg
    >${u(`jingle_jam.donate`)}</a
  >`}function Te(e){v(`jj-pack-modal`,()=>{xe()||document.querySelector(`jj-pack-modal`)?.open({tiers:e})})}function B(e,t){let n=E(e);if(!n)return m;let r=t===`lg`?`h-8 px-3 text-xs lg:h-9 lg:text-[13px] rounded-lg border border-cyber-yellow/60 text-cyber-yellow hover:bg-cyber-yellow/10`:`h-8 px-3 text-xs rounded-lg border border-cyber-yellow/50 text-cyber-yellow hover:bg-cyber-yellow/10`,i=u(`jingle_jam.pack_button`),a=u(`jingle_jam.pack_button_short`);return _`<of-ckey
    type="button"
    class="${r} jj-pack inline-flex items-center justify-center gap-1.5 shrink-0 font-bold uppercase tracking-wider whitespace-nowrap bg-transparent transition-colors cursor-pointer"
    aria-label="${i}"
    @click=${()=>Te(n)}
  >
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      class="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path
        d="M20 7h-2.2A3 3 0 0 0 12 4.4 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h7V7.9h2V12h7a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 1-1v1H9zm6 0h-1V6a1 1 0 1 1 1 1zM4 13v6a2 2 0 0 0 2 2h5v-8H4zm9 8h5a2 2 0 0 0 2-2v-6h-7v8z"
      />
    </svg>
    ${t===`lg`?_`<span class="lg:hidden">${a}</span
            ><span class="hidden lg:inline">${i}</span>`:a}
  </of-ckey>`}function V(e,t){return E(e)?_`<p class="jj-pack-statement ${t}">
    ${u(`jingle_jam.charity_statement`)}
  </p>`:m}function Ee(e){return _`<div class="flex flex-col items-stretch gap-1.5">
    ${z(e.donateUrl,`lg`)}${B(e,`lg`)}
  </div>`}function H(e){return(e.totals?.matchCapPence??0)>0}function U(e){return e.copy==="default"?e.totals&&H(e)?u(`jingle_jam.copy_default`,{cap:w(e.totals.matchCapPence)}):u(`jingle_jam.copy_default_nocap`):u(`jingle_jam.copy_${e.copy}`)}var W=(e=!1)=>_`<span
    class="basis-full text-[11px] leading-snug text-white/45 ${e?`lg:hidden`:``}"
    >${u(`jingle_jam.charity_line`)}</span
  >`,G=`text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.12em] leading-none`,De=_`<span class="relative flex h-2 w-2 shrink-0"
  ><span
    class="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60"
  ></span
  ><span class="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span
></span>`,K=`jingleJam.minimised`;function Oe(){try{return localStorage.getItem(K)===`1`}catch{return!1}}function ke(e){try{e?localStorage.setItem(K,`1`):localStorage.removeItem(K)}catch{}}function q(e,t){let n=u(e?`jingle_jam.expand_aria`:`jingle_jam.minimise_aria`);return _`<of-ckey
    type="button"
    class="jj-fold ${e?``:`ml-auto lg:ml-0`} flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
    aria-label="${n}"
    aria-expanded="${e?`false`:`true`}"
    title="${n}"
    @click=${t}
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="h-4 w-4"
      aria-hidden="true"
    >
      <path d="${e?`M6 9l6 6 6-6`:`M6 15l6-6 6 6`}" />
    </svg>
  </of-ckey>`}var J=class extends p{constructor(...e){super(...e),this.feed=D,this.short=!1,this.minimised=Oe(),this.unsubscribe=null,this.shortQuery=null,this.onShort=e=>{this.short=e.matches}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.syncHost(),C()&&(this.shortQuery=typeof window.matchMedia==`function`?window.matchMedia(we):null,this.shortQuery?.addEventListener(`change`,this.onShort),this.short=this.shortQuery?.matches??!1,this.unsubscribe=S.subscribe(e=>{this.feed=e,this.syncHost()}))}disconnectedCallback(){super.disconnectedCallback(),this.shortQuery?.removeEventListener(`change`,this.onShort),this.shortQuery=null,this.unsubscribe?.(),this.unsubscribe=null}syncHost(){this.style.display=this.feed.mode===`off`?`none`:``}setMinimised(e){this.minimised=e,ke(e)}render(){let e=this.feed;if(e.mode===`off`)return m;if(this.minimised)return this.renderMinimised(e);let t=e.mode===`ended`,n=t||this.short?[]:this.streamsOf(e);return _`
      <div
        class="${F} relative overflow-hidden border-y border-white/10 sm:border sm:rounded-xl text-white"
        data-mode="${e.mode}"
      >
        <div class="${P}"></div>
        <div
          class="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1.6px)] bg-[length:16px_16px] opacity-[0.05] [mask-image:radial-gradient(ellipse_at_100%_0%,black,transparent_60%)]"
          aria-hidden="true"
        ></div>
        <!-- Top row: the Jingle Jam logo and year, GOSH's logo and (desktop) the
             charity line. Below: headline over bar | Donate. -->
        <div
          class="relative flex items-center gap-3 px-3 pt-2.5 lg:gap-4 lg:px-4 lg:pt-3"
        >
          ${L(`md`)}
          <!-- The label is what gives way on a narrow phone (it wraps), so neither
               logo is ever pushed into the panel's clipped edge. -->
          <span class="${G} text-cyber-yellow"
            >${u(t?`jingle_jam.thanks`:`jingle_jam.eyebrow`)}</span
          >
          <span class="h-7 w-px shrink-0 bg-white/15" aria-hidden="true"></span>
          ${I(`md`)}
          <span
            class="ml-auto hidden lg:block max-w-[260px] text-right text-[11px] leading-snug text-white/50"
            >${u(`jingle_jam.charity_line`)}</span
          >
          ${q(!1,()=>this.setMinimised(!0))}
        </div>
        <div
          class="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-3 pt-2 pb-2.5 lg:gap-y-2.5 lg:px-4 lg:pb-3"
        >
          <div class="min-w-0">${this.renderHead(e)}</div>
          <div class="lg:row-span-2">
            ${t?m:Ee(e)}
          </div>
          <div class="col-span-2 min-w-0 lg:col-span-1">
            ${this.renderFoot(e)}
          </div>
        </div>
        ${t?m:V(e,`relative m-0 px-3 pb-2.5 text-[10.5px] leading-snug text-white/50 lg:px-4 lg:pb-3 lg:text-[11px]`)}
        ${!t&&e.rewards.length>0?this.renderRewards(e):m}
        ${n.length>0?this.renderStreams(e,n):m}
      </div>
    `}renderMinimised(e){let t=e.totals,n=e.mode===`ended`,r;return r=n?_`<span class="min-w-0 truncate text-[13px] text-white"
        >${t&&!t.approx?u(`jingle_jam.thanks_short`,{amount:w(t.raisedPence)}):u(`jingle_jam.thanks`)}</span
      >`:e.mode===`live`&&t?_`<span
          class="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap"
        >
          ${t.approx?_`<span class="text-[11px] text-white/60"
                  >${u(`jingle_jam.approx`)}</span
                >`:m}
          <b
            class="jj-total text-lg font-black leading-none tabular-nums text-cyber-yellow"
            >${w(t.raisedPence)}</b
          >
          <span class="${G} text-white/55"
            >${u(`jingle_jam.raised`)}</span
          >
        </span>
        ${H(e)?_`<span
                class="hidden min-w-0 flex-1 items-center gap-2 sm:flex"
              >
                <span class="min-w-[80px] flex-1"
                  >${R(T(t.matchPence,t.matchCapPence),!0)}</span
                >
                <span
                  class="whitespace-nowrap text-[11px] tabular-nums text-white/60"
                  >${u(`jingle_jam.matched_short`,{matched:w(t.matchPence),cap:w(t.matchCapPence)})}</span
                >
              </span>`:m}`:_`<span class="min-w-0 truncate text-[13px] text-white"
        >${u(`jingle_jam.tracker_static`)}</span
      >`,_`<div
      class="${F} jj-minimised relative flex min-h-11 items-center gap-3 overflow-hidden border-y border-white/10 px-3 py-1.5 text-white sm:rounded-xl sm:border lg:px-4"
      data-mode="${e.mode}"
    >
      <div class="absolute inset-x-0 top-0 ${P}"></div>
      <span class="hidden shrink-0 sm:contents"
        >${L(`sm`)}</span
      >
      <div class="flex min-w-0 flex-1 items-center gap-3">${r}</div>
      ${n?m:z(e.donateUrl,`sm`)}
      ${q(!0,()=>this.setMinimised(!1))}
    </div>`}streamsOf(e){let t=e.liveStreams.filter(t=>!e.pinned||t.channel!==e.pinned.channel);return[...e.pinned?[e.pinned]:[],...t].slice(0,Ce)}renderHead(e){let t=e.totals,n=e.mode===`ended`,r=e.mode===`live`&&t!==void 0;return _`
      ${t&&(r||n)?_`<div class="flex items-end justify-between gap-4">
              <div class="flex min-w-0 items-baseline gap-2 whitespace-nowrap">
                ${t.approx?_`<span class="text-xs text-white/60"
                        >${u(`jingle_jam.approx`)}</span
                      >`:m}
                <span
                  class="jj-total text-[28px] lg:text-[36px] font-black tracking-tight leading-none tabular-nums text-cyber-yellow drop-shadow-[0_0_18px_rgba(255,215,0,0.3)]"
                  >${w(t.raisedPence)}</span
                >
                <span class="${G} text-white/55"
                  >${u(n?`jingle_jam.raised_for`:`jingle_jam.raised`)}</span
                >
              </div>
              ${r&&H(e)?_`<div class="hidden sm:block shrink-0 text-right">
                      <div class="${G} text-aquarius">
                        ${u(`jingle_jam.match`)}
                      </div>
                      <div class="mt-1 text-sm tabular-nums leading-none">
                        <b class="text-white">${w(t.matchPence)}</b>
                        <span class="text-white/45"
                          >/ ${w(t.matchCapPence)}</span
                        >
                      </div>
                    </div>`:m}
            </div>`:_`<div
              class="text-base lg:text-xl font-black leading-tight tracking-tight"
            >
              ${u(n?`jingle_jam.ended_line`:`jingle_jam.static_line`)}
            </div>`}
    `}renderFoot(e){let t=e.totals;if(e.mode===`live`&&t&&H(e))return _`
        ${R(T(t.matchPence,t.matchCapPence))}
        <div class="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
          <span class="min-w-0 truncate text-xs text-white/70 sm:hidden"
            >${u(`jingle_jam.match_caption_short`,{matched:w(t.matchPence),cap:w(t.matchCapPence)})}</span
          >${e.copy==="default"?m:_`<span
                  class="jj-copy-phone basis-full min-w-0 text-xs font-semibold text-white/90 sm:hidden"
                  >${U(e)}</span
                >`}<span
            class="hidden sm:block min-w-0 truncate text-xs ${e.copy==="default"?`text-white/70`:`font-semibold text-white/90`}"
            >${e.copy==="default"?u(`jingle_jam.match_caption`,{cap:w(t.matchCapPence)}):U(e)}</span
          >${W(!0)}
        </div>
      `;let n;return e.mode===`ended`&&t?n=H(e)?u(`jingle_jam.thanks_line`,{matched:w(t.matchPence)}):u(`jingle_jam.thanks_line_nomatch`):e.mode!==`ended`&&(n=U(e)),_`<div class="flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
      ${n?_`<span class="min-w-0 text-xs lg:text-sm text-white/70"
              >${n}</span
            >`:m}${W(!0)}
    </div>`}renderStreams(e,t){return _`
      <div class="border-t border-white/10 bg-black/25">
        <div
          class="streaming-scroll flex items-center gap-2 overflow-x-auto px-3 py-2 pr-8 lg:px-4 lg:pr-10 [mask-image:linear-gradient(to_right,black_88%,transparent)]"
        >
          <span
            class="flex shrink-0 items-center gap-1.5 pr-1 text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.12em] text-white/75"
            >${De}<span class="hidden sm:inline whitespace-nowrap"
              >${u(`jingle_jam.streams_title`)}</span
            ></span
          >
          ${t.map(t=>this.renderCard(t,e.pinned?.channel===t.channel))}
        </div>
      </div>
    `}renderCard(e,t){let n=e.displayName.charAt(0).toUpperCase();return _`<a
      href="${A(e)}"
      target="_blank"
      rel="noopener noreferrer"
      title="${e.title??m}"
      aria-label="${u(`jingle_jam.watch`,{name:e.displayName})}"
      class="jj-stream group flex shrink-0 items-center gap-2 rounded-lg border py-1 pl-1 pr-3 no-underline text-white transition-colors ${t?`border-cyber-yellow/60 bg-cyber-yellow/10 hover:bg-cyber-yellow/15`:`border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]`}"
    >
      <span class="relative shrink-0">
        ${e.avatarUrl?_`<img
                src="${e.avatarUrl}"
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                class="h-8 w-8 rounded-md object-cover"
              />`:_`<span
                class="flex h-8 w-8 items-center justify-center rounded-md bg-[#9146FF]/80 text-sm font-bold"
                aria-hidden="true"
                >${n}</span
              >`}
      </span>
      <span class="min-w-0 leading-tight">
        <span class="flex items-center gap-1.5">
          ${t?_`<span
                  class="rounded-sm bg-cyber-yellow px-1 text-[9px] font-black uppercase tracking-wider text-surface"
                  >${u(`jingle_jam.featured`)}</span
                >`:m}
          <b class="max-w-[140px] truncate text-[13px] font-semibold"
            >${e.displayName}</b
          >
        </span>
        <span class="flex items-center gap-1 text-[11px] text-white/55"
          ><svg
            viewBox="0 0 24 24"
            fill="currentColor"
            class="h-3 w-3"
            aria-hidden="true"
          >
            <path
              d="M12 5c-5 0-9 4.5-10 7 1 2.5 5 7 10 7s9-4.5 10-7c-1-2.5-5-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"
            /></svg
          >${u(`jingle_jam.viewers`,{count:M(e.viewers)})}</span
        >
      </span>
    </a>`}renderRewards(e){let t=`flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] py-1 pl-1 pr-2 text-xs no-underline text-white/85`;return _`
      <div class="border-t border-cyber-yellow/20 bg-cyber-yellow/[0.04]">
        <div class="flex flex-wrap items-center gap-2 px-3 py-2 lg:px-4">
          <span
            class="pr-1 text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.12em] text-cyber-yellow"
            >${u(`jingle_jam.punishment_menu`)}</span
          >
          ${e.rewards.map(n=>{let r=_`<b
                class="rounded border border-cyber-yellow/60 px-1 font-bold tabular-nums text-cyber-yellow"
                >${w(n.amountPence)}</b
              ><span>${n.name}</span>`;return e.donateUrl?_`<a
                  href="${e.donateUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="${t} transition-colors hover:border-cyber-yellow/50 hover:bg-cyber-yellow/10"
                  >${r}</a
                >`:_`<span class="${t}">${r}</span>`})}
        </div>
      </div>
    `}};g([h()],J.prototype,`feed`,void 0),g([h()],J.prototype,`short`,void 0),g([h()],J.prototype,`minimised`,void 0),J=g([d(`jj-banner`)],J);var Y=class extends p{constructor(...e){super(...e),this.feed=D,this.unsubscribe=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.syncHost(),C()&&(this.unsubscribe=S.subscribe(e=>{this.feed=e,this.syncHost()}))}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe?.(),this.unsubscribe=null}syncHost(){this.style.display=this.feed.mode===`off`?`none`:`block`}render(){let e=this.feed;if(e.mode===`off`)return m;let t=e.totals,n;n=e.mode===`ended`?_`<div class="text-[12.5px] text-white">
        ${t?u(`jingle_jam.thanks_short`,{amount:w(t.raisedPence)}):u(`jingle_jam.thanks`)}
      </div>`:e.mode===`live`&&t?_`<div class="text-[12.5px] leading-tight">
          ${t.approx?_`<span class="text-white/60"
                  >${u(`jingle_jam.approx`)}</span
                >`:m}
          <b class="text-white text-sm font-black tabular-nums"
            >${w(t.raisedPence)}</b
          >
          <span class="text-white/65"
            >${u(`jingle_jam.raised_for`)}</span
          >
        </div>
        ${H(e)?_`<div
                class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5"
              >
                <div class="min-w-[96px] flex-1">
                  ${R(T(t.matchPence,t.matchCapPence),!0)}
                </div>
                <span
                  class="whitespace-nowrap text-[11px] tabular-nums text-white/60"
                  >${u(`jingle_jam.matched_short`,{matched:w(t.matchPence),cap:w(t.matchCapPence)})}</span
                >
              </div>`:m}`:_`<div class="text-[12.5px] text-white">
        ${u(`jingle_jam.tracker_static`)}
      </div>`;let r=B(e,`sm`);return _`<div
      class="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-white/10 border-l-[3px] border-l-cyber-yellow bg-white/[0.03] px-3 py-2 sm:flex-nowrap"
      data-mode="${e.mode}"
    >
      <!-- Phones: logo and buttons on top, the total full width below. -->
      <span class="hidden shrink-0 sm:contents"
        >${L(`sm`)}</span
      >
      ${I(`sm`)}
      <div
        class="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"
      >
        ${n}
        <div class="mt-0.5 text-[10px] leading-snug text-white/45">
          ${u(`jingle_jam.charity_line`)}
        </div>
        ${V(e,`m-0 mt-0.5 text-[10px] leading-snug text-white/45`)}
      </div>
      <span
        class="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 ${r===m?``:`basis-full [&>*]:flex-1 sm:basis-auto sm:[&>*]:flex-none`}"
        >${e.mode===`ended`?m:z(e.donateUrl,`sm`)}${r}</span
      >
    </div>`}};g([h()],Y.prototype,`feed`,void 0),Y=g([d(`jj-tracker`)],Y);function Ae(e,t){return e===t||e!==void 0&&t!==void 0&&e.level===t.level&&e.prestige===t.prestige&&e.legend===t.legend}var X=class extends p{constructor(...e){super(...e),this.gameMode=i.FFA,this.clients=[],this.teamPreview=[],this.teamMaxSize=0,this.lobbyCreatorClientID=``,this.currentClientID=``,this.teamCount=2,this.nameReveals=[],this.anonymizeNames=!1,this.myFriends=[],this.nationCount=0,this.isPublicGame=!1,this.showTeamColors=!1,this._clanUpdateTimeout=null,this._teamClanTags=new Map,this._viewerFriends=new Set,this._ownHiddenBadge=fe(),this._cosmetics=oe(),this._catalogueRequest=new se(()=>ae(),e=>{this._cosmetics=e}),this._onArtLoaded=()=>this.requestUpdate(),this.userSettings=new re}get theme(){return _e.current()}get activePlayers(){return this.clients.filter(e=>!e.spectator)}get spectators(){return this.clients.filter(e=>e.spectator===!0)}get effectiveNationCount(){return this.isPublicGame&&this.teamCount===`Humans Vs Nations`?this.activePlayers.length:this.nationCount}willUpdate(e){if(e.has(`clients`)&&this._cosmetics===null&&this.clients.some(e=>e.cardBackground!==void 0)&&this._catalogueRequest.request(),e.has(`myFriends`)&&(this._viewerFriends=new Set(this.myFriends??[])),(e.has(`currentClientID`)||e.has(`clients`))&&this.currentClientID){let e=this.currentClientID;me().then(t=>{this.currentClientID===e&&(Ae(t,this._ownHiddenBadge)||(this._ownHiddenBadge=t))})}if(e.has(`gameMode`)||e.has(`clients`)||e.has(`teamCount`)||e.has(`nationCount`)||e.has(`isPublicGame`)||e.has(`myFriends`)||e.has(`currentClientID`)||e.has(`anonymizeNames`)){let e=this.getTeamList();this.computeTeamPreview(e),this.showTeamColors=e.length<=7}}disconnectedCallback(){super.disconnectedCallback(),this._clanUpdateTimeout!==null&&(window.clearTimeout(this._clanUpdateTimeout),this._clanUpdateTimeout=null)}render(){return _`
      <div class="border-t border-white/10 pt-6">
        <div class="flex justify-between items-center mb-4">
          <div
            class="text-xs font-bold text-white/40 uppercase tracking-widest"
          >
            ${this.activePlayers.length}
            ${this.activePlayers.length===1?u(`host_modal.player`):u(`host_modal.players`)}
            <span style="margin: 0 8px;">•</span>
            ${this.effectiveNationCount}
            ${this.effectiveNationCount===1?u(`host_modal.nation_player`):u(`host_modal.nation_players`)}
          </div>
        </div>
        <div
          class="players-list block rounded-lg border border-white/10 bg-white/5 p-2"
        >
          ${this.gameMode===i.Team?this.renderTeamMode():this.renderFreeForAll()}
        </div>
        ${this.renderSpectators()}
      </div>
    `}renderSpectators(){let e=this.spectators;return e.length===0?_``:_`
      <div class="mt-4">
        <div
          class="text-xs font-bold text-white/40 uppercase tracking-widest mb-4"
        >
          ${e.length}
          ${e.length===1?u(`host_modal.spectator`):u(`host_modal.spectators`)}
        </div>
        <div
          class="players-list block rounded-lg border border-white/10 bg-white/5 p-2"
        >
          ${y(e,e=>e.clientID??e.username,e=>this.renderPlayerChip(e))}
        </div>
      </div>
    `}createRenderRoot(){return this}renderTeamRowControls(e,t){return _`${this.renderRevealToggle(e.clientID)}${e.clientID===this.lobbyCreatorClientID?_`<span class="ml-2 text-[11px] text-green-300"
            >(${u(`host_modal.host_badge`)})</span
          >`:this.onKickPlayer?_`<of-ckey
              class="remove-player-btn ml-2"
              @click=${()=>this.onKickPlayer?.(e.clientID)}
              aria-label=${u(`host_modal.remove_player`,{username:t})}
            >
              <svg
                class="h-2.5 w-2.5 stroke-white"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
              >
                <line x1="4" y1="4" x2="12" y2="12" />
                <line x1="12" y1="4" x2="4" y2="12" />
              </svg>
            </of-ckey>`:_``}`}renderTeamPlayerRow(e,t,n){let r=this.getClientDisplayName(e),i=this.isCurrentPlayer(e)?`bg-malibu-blue/20 border-sky-500/40`:`bg-gray-700/70 border-transparent`;return n?_`<div
      class="px-2 py-1 rounded-sm mb-1 text-xs text-white border break-words flex items-center justify-between ${i}"
      style=${b(this.tagBackdrop(e))}
    >
      <span class="flex items-center gap-1 min-w-0">
        ${this.renderLevelBadge(e,t)}<span
          class="truncate text-white"
          >${r}</span
        >
        ${this.renderVerifiedBadge(e)} ${this.renderFriendBadge(e)}
      </span>
      ${this.renderTeamRowControls(e,r)}
    </div>`:_`<div
        class="px-2 py-1 rounded-sm mb-1 text-xs text-white border break-words ${i}"
        style=${b(this.tagBackdrop(e))}
      >
        ${this.renderLevelBadge(e,t)}${r}
        ${this.renderVerifiedBadge(e)} ${this.renderFriendBadge(e)}
      </div>`}renderAssignedTeamsColumn(e,t,n){return _`<div class="flex-1 flex flex-col gap-3 md:gap-4 md:pr-1">
      <div>
        <div class="font-semibold text-gray-200 mb-1 text-sm">
          ${u(`host_modal.assigned_teams`)}
        </div>
        ${n?_`<div
                class="bg-gray-800/80 border border-gray-700 rounded-xl p-4 text-xs italic text-gray-400"
              >
                ${u(`host_modal.teams_hidden_anonymized`)}
              </div>`:_`<div
                class="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3"
              >
                ${y(e,e=>e.team,e=>this.renderTeamCard(e,!1))}
              </div>`}
      </div>
      ${!n&&t.length>0?_`<div>
              <div class="font-semibold text-gray-200 mb-1 text-sm">
                ${u(`host_modal.empty_teams`)}
              </div>
              <div
                class="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3"
              >
                ${y(t,e=>e.team,e=>this.renderTeamCard(e,!0))}
              </div>
            </div>`:_``}
    </div>`}renderTeamMode(){let e=this.teamPreview.filter(e=>e.players.length>0||e.team===r.Nations),t=this.teamPreview.filter(e=>e.players.length===0&&e.team!==r.Nations),n=this.anonymizeNames&&this.teamPreview.length===0,i=this.anyVisibleLevelBadge(this.activePlayers);return _` <div
      class="flex flex-col md:flex-row gap-3 md:gap-4 items-stretch"
    >
      <div
        class="w-full md:w-60 bg-gray-800 p-2 border border-gray-700 rounded-lg"
      >
        <div class="font-bold mb-1.5 text-gray-300 text-sm">
          ${u(`host_modal.players`)}
        </div>
        ${y(this.activePlayers,e=>e.clientID??e.username,e=>this.renderTeamPlayerRow(e,i,n))}
      </div>
      ${this.renderAssignedTeamsColumn(e,t,n)}
    </div>`}renderRevealToggle(e){if(!this.onToggleNameReveal||!this.anonymizeNames)return _``;let t=this.nameReveals.includes(e);return _`<of-ckey
      @click=${()=>this.onToggleNameReveal?.(e)}
      title=${u(`host_modal.toggle_name_reveal`)}
      style="background:none;border:none;cursor:pointer;font-size:13px;line-height:1;margin-left:4px;opacity:${t?`1`:`0.35`};"
    >
      👁
    </of-ckey>`}renderPlayerChip(e){let t=this.getClientDisplayName(e);return _`<span
      class="player-tag ${this.isCurrentPlayer(e)?`current-player`:``}"
      style=${b(this.tagBackdrop(e))}
    >
      <span class="text-white"
        >${this.renderLevelBadge(e,!1)}${t}
        ${this.renderVerifiedBadge(e)}
        ${this.renderFriendBadge(e)}</span
      >
      ${this.renderRevealToggle(e.clientID)}
      ${e.clientID===this.lobbyCreatorClientID?_`<span class="host-badge"
              >(${u(`host_modal.host_badge`)})</span
            >`:this.onKickPlayer?_`<of-ckey
                class="remove-player-btn"
                @click=${()=>this.onKickPlayer?.(e.clientID)}
                aria-label=${u(`host_modal.remove_player`,{username:t})}
              >
                <svg
                  class="h-2.5 w-2.5 stroke-white"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                >
                  <line x1="4" y1="4" x2="12" y2="12" />
                  <line x1="12" y1="4" x2="4" y2="12" />
                </svg>
              </of-ckey>`:_``}
    </span>`}renderFreeForAll(){return _`${y(this.activePlayers,e=>e.clientID??e.username,e=>this.renderPlayerChip(e))} `}renderTeamCard(e,t=!1){let n=e.team===r.Nations?this.effectiveNationCount:e.players.length,i=e.team===r.Nations?this.effectiveNationCount:this.teamMaxSize,a=this._teamClanTags.get(e.team)??null,o=te(e.team,a),s=this.anyVisibleLevelBadge(e.players);return _`
      <div
        class="bg-gray-800 border rounded-xl flex flex-col
          ${this.teamContainsCurrentPlayer(e)?`border-sky-500/60`:`border-gray-700`}"
      >
        <div
          class="px-2 py-1 font-bold flex items-center justify-between text-white rounded-t-xl text-[13px] gap-2 bg-gray-700/70"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            ${this.showTeamColors?_` <span
                    class="inline-block w-2.5 h-2.5 rounded-full border-2 border-white/90 shadow-inner bg-(--bg) shrink-0"
                    style="--bg:${this.teamHeaderColor(e.team)};"
                  ></span>`:null}
            <span class="truncate">${o}</span>
          </div>
          <span class="text-white/90 font-bold text-[13px] shrink-0"
            >${n}/${i}</span
          >
        </div>
        <div class="p-2 ${t?``:`flex flex-col gap-1.5`}">
          ${t?_`<div class="text-[11px] italic text-gray-400">
                  ${u(`host_modal.empty_team`)}
                </div>`:y(e.players,e=>e.clientID??e.username,e=>{let t=this.getClientDisplayName(e);return _` <div
                      class="px-2 py-1 rounded-sm text-xs flex items-center justify-between border
                      ${this.isCurrentPlayer(e)?`bg-malibu-blue/20 border-sky-500/40`:`bg-gray-700/70 border-transparent`}"
                      style=${b(this.tagBackdrop(e))}
                    >
                      <span class="flex items-center gap-1 min-w-0">
                        ${this.renderLevelBadge(e,s)}
                        <span class="truncate text-white">${t}</span>
                        ${this.renderVerifiedBadge(e)}
                        ${this.renderFriendBadge(e)}
                      </span>
                      ${this.renderTeamRowControls(e,t)}
                    </div>`})}
        </div>
      </div>
    `}getTeamList(){if(this.gameMode!==i.Team)return[];let e=this.activePlayers.length+this.effectiveNationCount,t=this.teamCount;if(t===`Humans Vs Nations`)return[r.Humans,r.Nations];let n;if(typeof t==`number`)n=Math.max(2,t);else{let r=s(t)??2;n=Math.max(2,Math.ceil(e/r))}for(let e of this.activePlayers)e.teamIndex!==void 0&&e.teamIndex+1>n&&(n=e.teamIndex+1);return n<8?[r.Red,r.Blue,r.Yellow,r.Green,r.Purple,r.Orange,r.Teal].slice(0,n):Array.from({length:n},(e,t)=>`Team ${t+1}`)}teamHeaderColor(e){try{return this.theme.teamColor(e).toHex()}catch{return`#3b3f46`}}clearTeamPreviewState(){this.teamPreview=[],this.teamMaxSize=0,this._teamClanTags.clear(),this._clanUpdateTimeout!==null&&(window.clearTimeout(this._clanUpdateTimeout),this._clanUpdateTimeout=null)}computeTeamPreview(t=[]){if(this.gameMode!==i.Team){this.clearTeamPreviewState();return}if(this.teamCount===`Humans Vs Nations`){this.teamMaxSize=this.activePlayers.length,this.teamPreview=[{team:r.Humans,players:[...this.activePlayers]},{team:r.Nations,players:[]}],this.triggerClanUpdate();return}let a=new Map;for(let e of t)a.set(e,[]);let c=this.activePlayers.some(e=>e.teamIndex!==void 0);if(this.anonymizeNames&&!c){this.clearTeamPreviewState();return}if(c&&!this.anonymizeNames)for(let e of this.activePlayers){if(e.teamIndex===void 0)continue;let n=t[e.teamIndex],r=n===void 0?void 0:a.get(n);r&&r.push(e)}else{let r=o(this.activePlayers.map(t=>new n(t.username,e.Human,t.clientID,t.clientID,!1,t.clanTag,t.clientID===this.currentClientID&&!(this.anonymizeNames||this.userSettings.anonymousNames())?this.myFriends??[]:[],t.teamIndex??null)),t,this.teamCount,this.effectiveNationCount);for(let[e,t]of r.entries()){if(t===`kicked`)continue;let n=a.get(t);if(!n)continue;let r=this.clients.find(t=>t.clientID===e.clientID);r&&n.push(r)}}let l=s(this.teamCount);l===void 0?this.teamMaxSize=Math.max(1,Math.ceil((this.activePlayers.length+this.effectiveNationCount)/t.length)):this.teamMaxSize=l,this.teamPreview=t.map(e=>({team:e,players:a.get(e)??[]})),this.triggerClanUpdate()}triggerClanUpdate(){this._teamClanTags.size===0?this.updateTeamClanTags():this.scheduleClanUpdate()}scheduleClanUpdate(){this._clanUpdateTimeout===null&&(this._clanUpdateTimeout=window.setTimeout(()=>{this.updateTeamClanTags(),this._clanUpdateTimeout=null,this.requestUpdate()},500))}updateTeamClanTags(){this._teamClanTags.clear();for(let e of this.teamPreview){let t=ne(e.players);this._teamClanTags.set(e.team,t)}}isCurrentPlayer(e){return!!this.currentClientID&&e.clientID===this.currentClientID}teamContainsCurrentPlayer(e){return e.players.some(e=>this.isCurrentPlayer(e))}getClientDisplayName(n){let r=t(n.username,n.clanTag);return!this.userSettings.anonymousNames()||this.currentClientID&&n.clientID===this.currentClientID?r:t(c(n.username,e.Human)??n.username,n.clanTag)}tagBackdrop(e){if(this.userSettings.anonymousNames()&&!this.isCurrentPlayer(e))return;let t=ue(e.cardBackground,this._cosmetics,this._onArtLoaded);return t===null?void 0:he(t,this.isCurrentPlayer(e))}renderVerifiedBadge(e){let t=this.userSettings.anonymousNames()&&!this.isCurrentPlayer(e);return e.verified!==!0||t?_``:_`<svg
      viewBox="0 0 24 24"
      class="inline-block w-3.5 h-3.5 align-[-2px] text-blue-400 shrink-0"
      aria-label=${u(`username.verified_heading`)}
    >
      <circle cx="12" cy="12" r="10" fill="currentColor"></circle>
      <path
        d="M7.5 12.5l3 3 6-6.5"
        stroke="white"
        stroke-width="2.2"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      ></path>
    </svg>`}visibleLevelBadge(e){return this.isCurrentPlayer(e)?l(e.levelBadge)??this._ownHiddenBadge:this.userSettings.anonymousNames()?void 0:l(e.levelBadge)}anyVisibleLevelBadge(e){return e.some(e=>this.visibleLevelBadge(e)!==void 0)}renderLevelBadge(e,t){let n=this.visibleLevelBadge(e);return n===void 0?t?_`<span
            class="lobby-level-slot inline-block w-6 h-6 align-[-7px] shrink-0 mr-1.5"
            aria-hidden="true"
          ></span>`:_``:_`<level-badge
      stagger
      class="inline-block align-[-7px] shrink-0 mr-1.5"
      .level=${n.level}
      .prestige=${n.prestige}
      ?legend=${n.legend}
      size="24"
    ></level-badge>`}renderFriendBadge(e){return!this._viewerFriends.has(e.clientID)||this.isCurrentPlayer(e)||this.userSettings.anonymousNames()?_``:_`<svg
      viewBox="0 0 24 24"
      class="lobby-friend-badge inline-block w-4 h-4 align-[-3px] text-emerald-400 shrink-0"
      fill="currentColor"
      aria-label=${u(`friends.lobby_marker`)}
    >
      <title>${u(`friends.lobby_marker`)}</title>
      <circle cx="9" cy="8" r="3.6"></circle>
      <path
        d="M9 13.2c-3.4 0-6.3 1.7-6.3 3.9V20h12.6v-2.9c0-2.2-2.9-3.9-6.3-3.9z"
      ></path>
      <circle cx="17.4" cy="8.6" r="2.9"></circle>
      <path
        d="M17.4 13.4c-.7 0-1.3.06-1.9.18 1.2 1 1.9 2.24 1.9 3.52V20h5.4v-2.6c0-1.9-2.4-4-5.4-4z"
      ></path>
    </svg>`}};g([f({type:String})],X.prototype,`gameMode`,void 0),g([f({type:Array})],X.prototype,`clients`,void 0),g([h()],X.prototype,`teamPreview`,void 0),g([h()],X.prototype,`teamMaxSize`,void 0),g([f({type:String})],X.prototype,`lobbyCreatorClientID`,void 0),g([f({type:String})],X.prototype,`currentClientID`,void 0),g([f({attribute:`team-count`})],X.prototype,`teamCount`,void 0),g([f({type:Function})],X.prototype,`onKickPlayer`,void 0),g([f({type:Function})],X.prototype,`onToggleNameReveal`,void 0),g([f({type:Array})],X.prototype,`nameReveals`,void 0),g([f({type:Boolean})],X.prototype,`anonymizeNames`,void 0),g([f({type:Array})],X.prototype,`myFriends`,void 0),g([f({type:Number})],X.prototype,`nationCount`,void 0),g([f({type:Boolean})],X.prototype,`isPublicGame`,void 0),g([h()],X.prototype,`showTeamColors`,void 0),g([h()],X.prototype,`_ownHiddenBadge`,void 0),g([h()],X.prototype,`_cosmetics`,void 0),X=g([d(`lobby-player-view`)],X);function Z(){return window.openfrontDesktop}var Q=new class{isAvailable(){if(!ie())return!1;let e=Z()?.shell?.api;return typeof e==`number`&&e>=2}set(e){if(this.isAvailable())try{Z()?.presence?.set(e)?.catch(()=>void 0)}catch{}}async consumePendingInvite(){if(!this.isAvailable())return null;try{return await Z()?.invite?.consumePending()??null}catch{return null}}subscribeInvites(e){if(!this.isAvailable())return()=>void 0;try{return Z()?.invite?.subscribe(e)??(()=>void 0)}catch{return()=>void 0}}async openInviteDialog(){if(!this.isAvailable())return!1;try{return await Z()?.invite?.openInviteDialog()??!1}catch{return!1}}};function je(){if(!Q.isAvailable())return;let e=u(`public_lobby.invite_friends`);return _`<of-ckey
    data-test-invite-friends
    type="button"
    @click=${()=>void Q.openInviteDialog()}
    class="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 rounded-lg px-2 py-1 border border-white/10 text-white/60 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors"
    title=${e}
    aria-label=${e}
  >
    <svg
      class="w-4 h-4"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM16 7a1 1 0 00-2 0v2h-2a1 1 0 000 2h2v2a1 1 0 002 0v-2h2a1 1 0 000-2h-2V7z"
      ></path>
    </svg>
    ${e}
  </of-ckey>`}var $=class extends p{constructor(...e){super(...e),this.scenario=null,this.map=!1,this.name=null,this.nameFailed=!1,this.status=`loading`,this.brokenThumb=!1,this.shown=null,this.loads=0}createRenderRoot(){return this}willUpdate(e){if(!e.has(`scenario`)&&!e.has(`map`))return;let t=this.scenario,n=t===null?null:`${this.map}:${t.id}:${t.version}:${t.hash}`;n!==this.shown&&(this.shown=n,this.name=null,this.nameFailed=!1,this.brokenThumb=!1,t!==null&&(this.load(t,!1),ce(t.id).then(e=>{this.shown===n&&(typeof e==`string`?this.nameFailed=!0:this.name=e.name)})))}async load(e,t){let n=++this.loads;this.status=`loading`;try{if(this.map){if(await x(e,t),n!==this.loads)return;this.status=`ready`;return}let{bundle:r}=await le(e,t);if(n!==this.loads)return;this.status={nations:ge(r.header).length}}catch(e){if(n!==this.loads)return;console.warn(`lobby scenario failed to load`,e),this.status={errorKey:de(e)}}}renderStatus(){let e=this.status;if(e===`loading`)return _`<div
        class="flex items-center gap-2 text-sm text-white/50"
        data-scenario-loading
      >
        <div
          class="size-4 shrink-0 rounded-full border-2 border-white/20 border-t-white animate-spin"
        ></div>
        ${u(this.map?`custom_maps.downloading`:`scenario_picker.downloading`)}
      </div>`;if(e===`ready`)return m;if(`nations`in e)return _`<div class="text-sm text-white/70" data-scenario-nations>
        ${u(`scenario_picker.playable_nations`,{count:e.nations})}
      </div>`;let t=this.scenario;return _`<div class="flex items-center gap-3">
      <div class="text-sm text-red-400" data-scenario-error>
        ${u(e.errorKey)}
      </div>
      ${t===null?m:_`<of-ckey
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors bg-white/5 hover:bg-white/10 text-white/80 border border-white/10"
              data-scenario-retry
              @click=${()=>void this.load(t,!0)}
            >
              ${u(`scenario_picker.retry`)}
            </of-ckey>`}
    </div>`}render(){let e=this.scenario;return e===null?m:_`<div
      class="flex items-start gap-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4"
      data-lobby-scenario
    >
      ${this.brokenThumb?m:_`<img
              class="w-32 h-24 shrink-0 rounded-md object-cover bg-black/30 border border-white/10"
              src=${ye(e.id,e.version)}
              alt=""
              @error=${()=>this.brokenThumb=!0}
            />`}
      <div class="flex-1 min-w-0 flex flex-col gap-1">
        <div
          class="text-[11px] font-bold uppercase tracking-wider text-blue-300/80"
        >
          ${u(this.map?`custom_maps.lobby_label`:`scenario_picker.lobby_label`)}
        </div>
        ${this.nameFailed?m:this.name===null?_`<div
                  class="h-7 w-48 max-w-full rounded bg-white/10 animate-pulse"
                  data-scenario-name-loading
                ></div>`:_`<div
                  class="text-lg font-bold text-white truncate"
                  data-scenario-name
                >
                  ${this.name}
                </div>`}
        ${this.renderStatus()}
      </div>
      ${this.onClear===void 0?m:_`<of-ckey
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors bg-white/5 hover:bg-white/10 text-white/80 border border-white/10"
              data-scenario-clear
              @click=${()=>this.onClear?.()}
            >
              ${u(`scenario_picker.remove`)}
            </of-ckey>`}
    </div>`}};g([f({attribute:!1})],$.prototype,`scenario`,void 0),g([f({type:Boolean})],$.prototype,`map`,void 0),g([f({attribute:!1})],$.prototype,`onClear`,void 0),g([h()],$.prototype,`name`,void 0),g([h()],$.prototype,`nameFailed`,void 0),g([h()],$.prototype,`status`,void 0),g([h()],$.prototype,`brokenThumb`,void 0),$=g([d(`lobby-scenario-card`)],$);export{je as t};