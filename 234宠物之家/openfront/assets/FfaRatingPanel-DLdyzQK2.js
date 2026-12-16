import{m as e}from"./GamePortal-BW28d2IT.js";import{Vt as t,a as n}from"./Auth-BKoew1iA.js";import{U as r,a as i,i as a,it as o,ot as s,t as c,ut as l}from"./decorate-BfJ8604z.js";import{Mt as u,Pt as d}from"./port-Dgdz_BLL.js";import{a as f,c as p,i as m,r as h,s as g}from"./OfstatsCredit-D7OAmBxQ.js";async function _(r,i){try{let a=await n();if(a===``)return{status:`unavailable`};let o=await fetch(`${t()}/users/@me/ffa_rating/${encodeURIComponent(r)}`,{headers:{Accept:`application/json`,Authorization:a},signal:d(i)});if(o.status===404)return{status:`pending`,notFound:!0};if(o.status===429)return{status:`pending`,rateLimited:!0};if(o.status===401||o.status===403)return{status:`unavailable`};if(!o.ok)return console.warn(`fetchMyFfaGameRating: unexpected status`,o.status),{status:`pending`};let s=e.safeParse(await o.json());return s.success?{status:`ok`,data:s.data}:(console.warn(`fetchMyFfaGameRating: Zod validation failed`,s.error),{status:`unavailable`})}catch(e){return i?.aborted||console.warn(`fetchMyFfaGameRating: request failed`,e),{status:`pending`}}}function v(e,t={}){return u(n=>(t.fetcher??_)(e,n),t)}var y=10;function b(e){if(e===null)return{kind:`hidden`};if(e.calibrating)return{kind:`calibrating`,calibrationGames:e.calibrationGames};let{ratingBefore:t,ratingAfter:n,uncertaintyAfter:r,tierBefore:i,tierAfter:a,expected:o,deltaResult:s,deltaPlace:c}=e;return e.revealed===!0&&n!==void 0&&r!==void 0&&a!==void 0?{kind:`revealed`,ratingAfter:n,uncertaintyAfter:r,tierAfter:a}:t===void 0||n===void 0||r===void 0||i===void 0||a===void 0||o===void 0||s===void 0||c===void 0?{kind:`hidden`}:{kind:`result`,result:{gameId:e.gameId,calibrating:e.calibrating,calibrationGames:e.calibrationGames,ratingBefore:t,ratingAfter:n,uncertaintyAfter:r,tierBefore:i,tierAfter:a,expected:o,deltaResult:s,deltaPlace:c}}}var x=`ffa-rating-panel-styles`,S=`
@keyframes ffa-tier-up-in {
  from { opacity: 0; transform: scale(0.6); }
  to { opacity: 1; transform: scale(1); }
}

:where(:root:not(.reduce-motion)) .ffa-tier-up {
  animation: ffa-tier-up-in 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) 1 both;
}
`;function C(){if(document.getElementById(x))return;let e=document.createElement(`style`);e.id=x,e.textContent=S,document.head.appendChild(e)}function w(e){let t=Math.round(e);return t>0?`text-green-400`:t<0?`text-red-400`:`text-white/50`}var T=class extends o{constructor(...e){super(...e),this.gameId=``,this.lobbyHumans=0,this.poll=(e,t)=>v(e,{signal:t}),this.view={kind:`hidden`},this.polledGameId=null,this.abort=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.abort?.abort(),this.abort=null,this.polledGameId=null}updated(){if(!this.isConnected||this.gameId===``||this.lobbyHumans<10||this.polledGameId===this.gameId)return;C(),this.abort?.abort();let e=new AbortController;this.abort=e,this.polledGameId=this.gameId,this.view={kind:`pending`},this.requestUpdate(),this.poll(this.gameId,e.signal).then(t=>this.settle(e,b(t)),()=>this.settle(e,{kind:`hidden`}))}settle(e,t){e.signal.aborted||(this.view=t,this.requestUpdate())}render(){let e=this.view;switch(e.kind){case`hidden`:return s;case`pending`:return this.section(`pending`,l`<p class="text-sm text-white/70">
            ${r(`ffa_rating.pending`)}
          </p>`);case`calibrating`:return this.section(`calibrating`,l`<ffa-tier-badge
              size="md"
              .calibrationGames=${e.calibrationGames}
            ></ffa-tier-badge>
            <ofstats-credit></ofstats-credit>`);case`revealed`:return this.section(`revealed`,l`<p data-ffa-calibration-complete class="text-sm text-white/70">
              ${r(`ffa_rating.calibration_complete`)}
            </p>
            <div class="flex items-center gap-2">
              <ffa-tier-badge
                size="md"
                .tier=${e.tierAfter}
              ></ffa-tier-badge>
              <span
                data-ffa-rating-after
                class="text-lg font-bold tabular-nums text-white"
                >${p(e.ratingAfter,e.uncertaintyAfter)}</span
              >
            </div>
            <ofstats-credit></ofstats-credit>`);case`result`:return this.section(`result`,this.renderResult(e.result))}}section(e,t){return l`<section
      data-ffa-rating-panel=${e}
      class="flex flex-col gap-1.5 mb-3 text-center items-center"
    >
      <h3 class="text-xs font-bold uppercase tracking-wide text-white/70">
        ${r(`ffa_rating.title`)}
      </h3>
      ${t}
    </section>`}renderResult(e){let t=e.ratingAfter-e.ratingBefore,n=m(e.tierBefore),i=m(e.tierAfter),a=n!==null&&i!==null&&i>n;return l`<div class="flex items-center gap-2">
        <ffa-tier-badge size="md" .tier=${e.tierAfter}></ffa-tier-badge>
        <span
          data-ffa-rating-after
          class="text-lg font-bold tabular-nums text-white"
          >${p(e.ratingAfter,e.uncertaintyAfter)}</span
        >
        <span
          data-ffa-rating-change
          class="text-sm font-bold tabular-nums ${w(t)}"
          >${g(t)}</span
        >
      </div>
      <span data-ffa-rating-expected class="text-xs text-white/70"
        >${r(`ffa_rating.expected`,{pct:f(e.expected)})}</span
      >
      <div class="flex gap-4 text-xs text-white/70">
        <div data-ffa-rating-result>
          ${r(`ffa_rating.result`)}
          <span class="font-bold tabular-nums ${w(e.deltaResult)}"
            >${g(e.deltaResult)}</span
          >
        </div>
        <div data-ffa-rating-placement>
          ${r(`ffa_rating.placement`)}
          <span class="font-bold tabular-nums ${w(e.deltaPlace)}"
            >${g(e.deltaPlace)}</span
          >
        </div>
      </div>
      ${a?l`<p
              data-ffa-tier-up
              class="ffa-tier-up text-sm font-bold text-yellow-400"
            >
              ${r(`ffa_rating.tier_up`,{tier:h(e.tierAfter)})}
            </p>`:s}
      <ofstats-credit></ofstats-credit>`}};c([a({type:String})],T.prototype,`gameId`,void 0),c([a({type:Number})],T.prototype,`lobbyHumans`,void 0),c([a({attribute:!1})],T.prototype,`poll`,void 0),T=c([i(`ffa-rating-panel`)],T);export{y as FFA_RATING_MIN_HUMANS,T as FfaRatingPanel,b as ffaRatingPanelView};