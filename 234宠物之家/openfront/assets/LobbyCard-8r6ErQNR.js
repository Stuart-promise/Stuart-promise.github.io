import"./Util-CoKI8pPd.js";import{t as e}from"./GamePortal-BW28d2IT.js";import{S as t,U as n,at as r,b as i,lt as a,ot as o,ut as s}from"./decorate-BfJ8604z.js";import"./ConfirmDialog-DjRjQv6A.js";import{r as c}from"./TerrainMapFileLoader-CrLGqlu5.js";import{Un as l,tr as u}from"./port-Dgdz_BLL.js";var d=null,f=null,p=null,m=6,h=8;function g(e,t){d??=document.body.appendChild(document.createElement(`div`)),f=e,r(s`<div
      role="tooltip"
      class="pointer-events-none fixed z-[10030] w-max max-w-64 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-left text-xs normal-case tracking-normal text-white shadow-xl"
    >
      ${t}
    </div>`,d),v()}function _(){p!==null&&cancelAnimationFrame(p),p=null,f=null,d&&r(s``,d)}function v(){let e=d?.firstElementChild;if(!f||!e||!f.isConnected){_();return}let t=f.getBoundingClientRect(),n=e.getBoundingClientRect(),r=t.top-m-n.height,i=r>=h?r:t.bottom+m,a=Math.min(Math.max(h,t.right-n.width),window.innerWidth-n.width-h);e.style.top=`${i}px`,e.style.left=`${a}px`,p=requestAnimationFrame(v)}function y(e){return e!==!1&&e.player.trustTier===`trusted`}function b(e){return u(e)}function x(e,t){return e.gameConfig?.trusted!==!0||t}var S={lobby:{title:`public_lobby.trust_required_title`,body:`public_lobby.trust_required_body`,bodyCrazyGames:`public_lobby.trust_required_body_crazygames`,bodySignedOut:`public_lobby.trust_required_body_signed_out`,bodySignedOutCrazyGames:`public_lobby.trust_required_body_signed_out_crazygames`},ranked:{title:`mode_selector.ranked_trust_required_title`,body:`mode_selector.ranked_trust_required_body`,bodyCrazyGames:`mode_selector.ranked_trust_required_body_crazygames`,bodySignedOut:`mode_selector.ranked_trust_required_body_signed_out`,bodySignedOutCrazyGames:`mode_selector.ranked_trust_required_body_signed_out_crazygames`}};function C(t,r,i=`lobby`){let a=S[i],o=e.isOnGamePortal()?t?a.bodyCrazyGames:a.bodySignedOutCrazyGames:t?a.body:a.bodySignedOut;return s`<confirm-dialog
    .heading=${n(a.title)}
    .message=${n(o)}
    variant="warning"
    .showClose=${!0}
    .buttons=${`confirmOnly`}
    .confirmText=${n(`public_lobby.trust_required_ok`)}
    @cancel=${r}
    @confirm=${r}
  ></confirm-dialog>`}var w=new class{constructor(){this.ratios=new Map,this.pending=new Set}get(e){return e===void 0?void 0:this.ratios.get(e)}ensure(e,t){e===void 0||e===`Custom`||this.ratios.has(e)||this.pending.has(e)||(this.pending.add(e),c.getMapData(e).manifest().then(n=>{n?.map?.width&&n?.map?.height&&(this.ratios.set(e,n.map.width/n.map.height),t())}).catch(t=>console.warn(`Failed to load manifest for ${e}`,t)).finally(()=>this.pending.delete(e)))}},T=`rounded bg-malibu-blue px-2 py-1 text-xs font-bold tracking-widest text-white`,E=`rounded bg-black/70`,D=`rounded bg-orange-500 px-2 py-1 text-xs font-bold tracking-widest text-white`,O=`rounded bg-green-600 px-2 py-1 text-xs font-bold tracking-widest text-white`,k=e=>{e.currentTarget.hidden=!1},A=e=>{e.currentTarget.hidden=!0};function j(e){let t=w.get(e);return t!==void 0&&(t>4||t<.25)}function M({lobby:e,subtitle:r,timeDisplay:a,timeDisplayUppercase:l=!1,onClick:u,disabled:d=!1,blocked:f=!1,viewerTrusted:p=!1,heightClass:m=`h-44 sm:h-full`,scenario:h,customMap:g}){let _=e.gameConfig.gameMap,v=h??g,y=v?.name??i(e.gameConfig?.gameMap),b=(e.featured?e.label:void 0)??y,x=b===y||y===void 0?r:r?s`${y} · ${r}`:y,S=e.gameConfig?.maxPlayers,C=S===void 0?String(e.numClients):`${e.numClients}/${S}`,w=t(e.gameConfig?.publicGameModifiers,e.gameConfig?.doomsdayClock?.speed).sort((e,t)=>t.length-e.length),M=e.gameConfig?.trusted===!0,F=e.custom===!0,I=d?`opacity-50 cursor-not-allowed pointer-events-none`:f?`opacity-50 cursor-not-allowed`:``,L=j(_)?`object-contain group-hover:scale-105`:`object-cover scale-[1.05] group-hover:scale-[1.12]`;return s`
    <of-ckey
      @click=${u}
      ?disabled=${d}
      aria-disabled=${f}
      class="group @container relative block w-full ${m} overflow-hidden rounded-2xl bg-surface text-left uppercase text-white transition-shadow duration-200 hover:shadow-[var(--shadow-lobby-card-hover)] ${I}"
    >
      <img
        src=${v?.thumbnailUrl??c.getMapData(_).webpPath}
        alt=${y??_}
        @load=${k}
        @error=${A}
        draggable="false"
        class="pointer-events-none absolute inset-0 size-full select-none transition-transform duration-200 ${L}"
      />

      <div
        class="absolute inset-x-2 top-2 flex items-start justify-between gap-2"
      >
        <div class="flex min-w-0 flex-col items-start gap-1">
          ${F?s`<span class=${D}
                  >${n(`public_lobby.custom`)}</span
                >`:o}
          ${e.boosted?s`<span
                  class=${O}
                  title=${n(`public_lobby.boosted_tooltip`)}
                  >${n(`public_lobby.boosted`)}</span
                >`:o}
          ${w.map(e=>s`<span class=${T}>${e}</span>`)}
        </div>
        <span
          class="${T} shrink-0 tabular-nums ${l?``:`normal-case`}"
          >${a}</span
        >
      </div>

      <div
        class="absolute inset-x-0 bottom-0 flex flex-col bg-black/65 px-3 py-2 ${M&&F?`pr-20`:M||F?`pr-10`:``}"
      >
        <span
          class="${E} absolute bottom-full right-2 mb-1 flex items-center gap-1 px-2 py-0.5 text-xs font-bold tabular-nums tracking-widest"
        >
          ${C}
          <svg
            class="size-4"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"
            />
          </svg>
        </span>
        ${M?P(p):o}
        ${F?N(e,M,h!==void 0):o}
        ${b?s`<p
                class="text-sm font-bold leading-tight tracking-wider @[20rem]:text-base"
              >
                ${b}
              </p>`:o}
        <h3 class="text-xs tracking-wider text-white/70">${x}</h3>
      </div>
    </of-ckey>
  `}function N(e,t,r){let i=e.gameConfig,a=n(`common.enabled`),o=[];if(i?.maxPlayers!==void 0&&o.push(`${n(`host_modal.list_lobby_max_players`)}: ${i.maxPlayers}`),i&&!r){for(let e of l(i,null)){let t=e.label.replace(/[:\uFF1A\s]+$/u,``);o.push(e.value===a?t:`${t}: ${e.value}`)}(i.disabledUnits?.length??0)>0&&o.push(`${n(`private_lobby.disabled_units`)}: ${i.disabledUnits.length}`)}let c=n(`public_lobby.custom_tooltip_title`),u=s`<div class="flex flex-col gap-0.5">
    <span class="font-bold">${c}</span>
    ${o.length>0?o.map(e=>s`<span class="text-white/80">${e}</span>`):s`<span class="text-white/80"
            >${n(`public_lobby.custom_default_settings`)}</span
          >`}
  </div>`;return s`<span
    class="${E} absolute bottom-2 ${t?`right-11`:`right-2`} flex items-center px-1.5 py-1 text-orange-400"
    aria-label=${c}
    data-custom-info
    @mouseenter=${e=>g(e.currentTarget,u)}
    @mouseleave=${_}
  >
    <svg
      class="size-4"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fill-rule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z"
        clip-rule="evenodd"
      />
    </svg>
  </span>`}function P(e,{tooltipTitle:t=n(`public_lobby.trusted_tooltip_title`),position:r=`bottom-2 right-2`,small:i=!1}={}){let o=n(e?`public_lobby.trusted_unlocked`:`public_lobby.trusted_locked`);return s`<span
    class="${E} group/trust absolute ${r} flex items-center ${i?`px-1 py-0.5`:`px-1.5 py-1`} ${e?`text-green-400`:`text-red-400`}"
    aria-label=${o}
    data-trust=${e?`unlocked`:`locked`}
  >
    <span
      role="tooltip"
      class="pointer-events-none absolute bottom-full right-0 mb-1.5 hidden w-max max-w-48 flex-col gap-0.5 whitespace-normal rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-left text-xs normal-case tracking-normal text-white shadow-xl group-hover/trust:flex"
    >
      <span class="font-bold">${t}</span>
      <span class="text-white/80">${o}</span>
    </span>
    <svg
      class=${i?`size-[11px]`:`size-4`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      ${e?a`<path
            d="M14.5 1A4.5 4.5 0 0 0 10 5.5V9H3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1.5V5.5a3 3 0 1 1 6 0v2.75a.75.75 0 0 0 1.5 0V5.5A4.5 4.5 0 0 0 14.5 1Z"
          />`:a`<path
            fill-rule="evenodd"
            d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
            clip-rule="evenodd"
          />`}
    </svg>
  </span>`}export{C as a,P as i,M as n,b as o,w as r,y as s,x as t};