const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./PastGameXpCard-CGsT5P2S.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./port-Dgdz_BLL.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css","./XpBar-S-eBIUUa.js"])))=>i.map(i=>d[i]);
import{t as e}from"./AssetUrls-C_SqQLHV.js";import"./Schemas-DvwFTlpD.js";import{U as t}from"./Auth-BKoew1iA.js";import{U as n,a as r,b as i,i as a,it as o,j as s,ot as c,r as l,t as u,ut as d}from"./decorate-BfJ8604z.js";import{t as f}from"./preload-helper-kNaey6uv.js";import{r as p}from"./TerrainMapFileLoader-CrLGqlu5.js";import{Bn as m,Fr as h,Hn as g,Hr as _,In as v,Ir as y,It as b,Ln as x,Lr as S,Ot as C,Pn as w,Rn as T,Un as E,Vn as D,jt as O,zn as k}from"./port-Dgdz_BLL.js";import"./CopyButton-BTtXOCbx.js";function A(e){let t=[];for(let n of e){let e=j(n.start),r=t[t.length-1];r&&r.day===e?r.items.push(n):t.push({day:e,items:[n]})}return t}function j(e){let t=new Date(e);return Number.isFinite(t.getTime())?`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,`0`)}-${String(t.getDate()).padStart(2,`0`)}`:e}var M=[`common.month_jan`,`common.month_feb`,`common.month_mar`,`common.month_apr`,`common.month_may`,`common.month_jun`,`common.month_jul`,`common.month_aug`,`common.month_sep`,`common.month_oct`,`common.month_nov`,`common.month_dec`];function N(e){let t=new Date(`${e}T00:00:00`);if(!Number.isFinite(t.getTime()))return e;let r=new Date,i=new Date(r.getFullYear(),r.getMonth(),r.getDate()),a=new Date(t.getFullYear(),t.getMonth(),t.getDate()),o=Math.round((i.getTime()-a.getTime())/(1440*60*1e3));if(o===0)return n(`clan_modal.history_today`);if(o===1)return n(`clan_modal.history_yesterday`);let s=n(M[t.getMonth()]);return n(`clan_modal.history_date_full`,{day:String(t.getDate()),month:s,year:String(t.getFullYear())})}function P(e){let t=new Date(e);if(!Number.isFinite(t.getTime()))return e;let r=new Date,i=t.toLocaleTimeString(void 0,{hour:`2-digit`,minute:`2-digit`});return t.getFullYear()===r.getFullYear()&&t.getMonth()===r.getMonth()&&t.getDate()===r.getDate()?n(`clan_modal.history_today_at`,{time:i}):n(`clan_modal.history_date_at`,{date:t.toLocaleDateString(),time:i})}var F=function(e){return e.ConquestHumans=`ConquestHumans`,e.ConquestNations=`ConquestNations`,e.ConquestBots=`ConquestBots`,e.Atoms=`Atoms`,e.Hydros=`Hydros`,e.MIRV=`MIRV`,e.TotalGold=`TotalGold`,e.StolenGold=`StolenGold`,e.NavalTrade=`NavalTrade`,e.TrainTrade=`TrainTrade`,e.ConqueredGold=`ConqueredGold`,e.Lifetime=`Lifetime`,e}({}),I={Lifetime:`game_info_modal.survival_time`,ConquestHumans:`game_info_modal.num_of_conquests_humans`,ConquestNations:`game_info_modal.num_of_conquests_nations`,ConquestBots:`game_info_modal.num_of_conquests_bots`,Atoms:`game_info_modal.atoms`,Hydros:`game_info_modal.hydros`,MIRV:`game_info_modal.mirv`,TotalGold:`game_info_modal.all_gold`,StolenGold:`game_info_modal.stolen_gold`,NavalTrade:`game_info_modal.naval_trade`,TrainTrade:`game_info_modal.train_trade`,ConqueredGold:`game_info_modal.conquest_gold`};function L(e){return e.stats!==void 0&&(e.stats.units!==void 0||e.stats.killedAt!==void 0||e.stats.conquests!==void 0)}var R=class{constructor(e){this.duration=e.info.duration,this.players=this.summarizePlayers(e)}get allPlayers(){return this.players}sortedBy(e){return[...this.players].sort((t,n)=>this.getAdjustedScore(n,e)-this.getAdjustedScore(t,e))}score(e,t){return this.getScore(e,t)}summarizePlayers(e){let t={};for(let n of e.info.players){if(n===void 0||!L(n))continue;let e=n.stats,r=(e.gold??[]).map(e=>BigInt(e??0)),i=(e.conquests??[]).map(e=>BigInt(e??0));t[n.clientID]={id:n.clientID,username:n.username,clanTag:n.clanTag,conquests:i,flag:n.cosmetics?.flag??void 0,killedAt:e.killedAt===void 0||e.killedAt===null?void 0:Number(e.killedAt),gold:r,atoms:Number(e.bombs?.abomb?.[0])||0,hydros:Number(e.bombs?.hbomb?.[0])||0,mirv:Number(e.bombs?.mirv?.[0])||0,winner:!1}}let n=e.info.winner;if(n!==void 0&&Array.isArray(n)&&n.length>0){if(n[0]===`player`){let e=n[1];t[e]&&(t[e].winner=!0)}else if(n[0]===`team`)for(let e=2;e<n.length;e++){let r=n[e];t[r]&&(t[r].winner=!0)}}return Object.values(t)}getScore(e,t){switch(t){case`Lifetime`:return e.killedAt===void 0?100:e.killedAt/Math.max(this.duration,1)*10;case`ConquestHumans`:return Number(e.conquests[0]??0n);case`ConquestNations`:return Number(e.conquests[1]??0n);case`ConquestBots`:return Number(e.conquests[2]??0n);case`Atoms`:return e.atoms;case`Hydros`:return e.hydros;case`MIRV`:return e.mirv;case`TotalGold`:return Number(e.gold.reduce((e,t)=>e+t,0n));case`StolenGold`:return Number(e.gold[3]??0n);case`NavalTrade`:return Number(e.gold[2]??0n);case`ConqueredGold`:return Number(e.gold[1]??0n);case`TrainTrade`:{let t=e.gold[4]??0n,n=e.gold[5]??0n;return Number(t+n)}}}getAdjustedScore(e,t){let n=this.getScore(e,t);return e.winner&&(n+=.1),n}},z=e(`images/GoldCoinIcon.svg`),B=class extends o{constructor(...e){super(...e),this.bestScore=1,this.rank=1,this.score=0,this.currentPlayer=!1,this.failedFlag=null}createRenderRoot(){return this}render(){if(!this.player)return d``;let{player:e}=this;return d`
      <li
        data-player-row
        class="group relative grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-3 py-3 transition-colors duration-150 hover:bg-white/[0.055] sm:grid-cols-[2.5rem_minmax(0,1fr)_minmax(13rem,0.9fr)] sm:px-5 sm:py-2.5 ${e.winner?`bg-gradient-to-r from-yellow-400/[0.08] via-yellow-400/[0.025] to-transparent`:this.currentPlayer?`bg-malibu-blue/10`:`bg-transparent`}"
      >
        ${e.winner?d`<div
                class="absolute inset-y-0 left-0 w-0.5 bg-yellow-400/70"
              ></div>`:``}
        ${this.renderRank()} ${this.renderIdentity()}
        <div class="col-start-2 min-w-0 sm:col-start-auto">
          ${this.renderPlayerInfo()}
        </div>
      </li>
    `}willUpdate(e){e.has(`player`)&&e.get(`player`)?.flag!==this.player?.flag&&(this.failedFlag=null)}renderRank(){return d`
      <div
        class="flex size-8 items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums sm:size-9 sm:text-sm ${{1:`border-yellow-400/20 bg-yellow-400/10 text-yellow-300`,2:`border-slate-300/15 bg-slate-300/10 text-slate-300`,3:`border-amber-600/20 bg-amber-600/10 text-amber-500`}[this.rank]??`border-white/[0.06] bg-white/[0.035] text-white/35`}"
        aria-label=${String(this.rank)}
      >
        ${this.rank}
      </div>
    `}renderPlayerIcon(){return d`
      <div class="relative shrink-0">
        ${this.renderIcon()}
        ${this.player.winner?this.renderCrownIcon():this.player.killedAt===void 0?``:this.renderEliminatedIcon()}
      </div>
    `}renderCrownIcon(){return d`
      <span
        data-player-status="winner"
        class="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full border border-yellow-300/40 bg-yellow-400 text-yellow-950 shadow-lg"
        role="img"
        aria-label=${n(`clan_modal.history_result_victory`)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          class="size-3"
          aria-hidden="true"
        >
          <path
            d="m4 7 4.2 3L12 5l3.8 5L20 7l-1.5 10h-13L4 7Zm2 12h12v2H6v-2Z"
          />
        </svg>
      </span>
    `}renderEliminatedIcon(){return d`
      <span
        data-player-status="eliminated"
        class="absolute -bottom-1 -right-1 leading-none drop-shadow-md"
        role="img"
        aria-label=${n(`clan_modal.history_result_defeat`)}
      >
        <span class="text-sm leading-none" aria-hidden="true">💀</span>
      </span>
    `}renderIdentity(){return d`
      <div class="flex min-w-0 items-center gap-3">
        ${this.renderPlayerIcon()}
        <div
          data-player-identity
          class="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          ${this.player.clanTag?d`<div
                  data-player-clan-tag
                  class="inline-flex min-w-0 max-w-[40%] shrink-0 rounded-md border border-malibu-blue/20 bg-malibu-blue/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-aquarius/85"
                >
                  <span class="truncate">${this.player.clanTag}</span>
                </div>`:``}
          <div
            data-player-name
            class="min-w-0 flex-1 truncate text-sm font-semibold tracking-wide text-white/85 sm:text-[15px]"
            title=${this.player.username}
          >
            ${this.player.username}
          </div>
        </div>
      </div>
    `}renderPlayerInfo(){switch(this.rankType){case F.Lifetime:case F.ConquestHumans:case F.ConquestNations:case F.ConquestBots:return this.renderScoreAsBar();case F.Atoms:case F.Hydros:case F.MIRV:return this.renderBombScore();case F.TotalGold:case F.ConqueredGold:case F.StolenGold:return this.renderGoldScore();case F.NavalTrade:case F.TrainTrade:return this.renderTradeScore();default:return d``}}renderScoreAsBar(){let e=this.rankType===F.Lifetime,t=`${Number(this.score).toFixed(0)}${e?`%`:``}`;return d`
      <div class="flex w-full items-center gap-3">
        ${this.renderScoreBar(t)}
        <div
          data-player-score
          aria-hidden="true"
          class="flex min-h-10 shrink-0 items-center justify-end gap-2 px-3 py-2 font-mono text-sm font-bold tabular-nums text-white/75"
        >
          ${t}
        </div>
      </div>
    `}renderScoreBar(e){let t=Math.max(this.bestScore,1),n=Math.max(this.score,0),r=Math.max(t,n),i=Math.min(Math.max(this.score/t*100,0),100);return d`
      <div class="w-full">
        <div
          role="progressbar"
          aria-label=${this.scoreLabel()}
          aria-valuemin="0"
          aria-valuemax=${r}
          aria-valuenow=${n}
          aria-valuetext=${e}
          class="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]"
        >
          <div
            class="h-full rounded-full bg-gradient-to-r from-malibu-blue/65 to-aquarius shadow-[0_0_10px_rgba(63,169,245,0.2)] w-(--width)"
            style="--width: ${i}%;"
          ></div>
        </div>
      </div>
    `}renderBombScore(){return this.renderValueScore(!1)}renderGoldScore(){return this.renderValueScore(!0)}renderTradeScore(){return this.renderValueScore(!0)}renderValueScore(e){let t=_(this.score);return d`
      <div
        data-player-score
        aria-label=${`${this.scoreLabel()}, ${t}`}
        class="flex min-h-10 items-center justify-end gap-2 px-3 py-2 font-mono text-sm font-bold tabular-nums text-white/75"
      >
        ${e?this.renderCoinIcon():``}
        <div>${t}</div>
      </div>
    `}scoreLabel(){return`${this.player.username}: ${n(I[this.rankType])}`}renderIcon(){let e=this.getFlagUrl();return e?d`<img
        data-player-avatar="flag"
        src=${e}
        alt=""
        draggable="false"
        decoding="async"
        @error=${()=>this.handleFlagError()}
        class="size-10 rounded-xl border border-white/10 bg-white/[0.055] object-contain p-1"
      />`:d`
      <div
        data-player-avatar="fallback"
        class="flex size-10 items-center justify-center rounded-xl border border-malibu-blue/15 bg-gradient-to-br from-malibu-blue/20 to-white/[0.04] text-xs font-bold uppercase tracking-wide text-aquarius/80"
        aria-hidden="true"
      >
        ${this.initials()}
      </div>
    `}getFlagUrl(){if(!this.player.flag||this.failedFlag===this.player.flag)return null;try{return e(this.player.flag)}catch{return null}}handleFlagError(){this.failedFlag=this.player.flag??null,this.requestUpdate()}initials(){let e=this.player.username.trim();return e.length>0?e.slice(0,2).toUpperCase():`?`}renderCoinIcon(){return d`<img
      src=${z}
      width="18"
      height="18"
      class="size-[18px] shrink-0"
      alt=""
      aria-hidden="true"
    />`}};u([a({type:Object})],B.prototype,`player`,void 0),u([a({type:String})],B.prototype,`rankType`,void 0),u([a({type:Number})],B.prototype,`bestScore`,void 0),u([a({type:Number})],B.prototype,`rank`,void 0),u([a({type:Number})],B.prototype,`score`,void 0),u([a({type:Boolean})],B.prototype,`currentPlayer`,void 0),B=u([r(`player-row`)],B);var V=[{type:F.ConquestHumans,label:`game_info_modal.num_of_conquests_humans`},{type:F.ConquestNations,label:`game_info_modal.num_of_conquests_nations`},{type:F.ConquestBots,label:`game_info_modal.num_of_conquests_bots`},{type:F.Atoms,label:`game_info_modal.atoms`},{type:F.Hydros,label:`game_info_modal.hydros`},{type:F.MIRV,label:`game_info_modal.mirv`}],H=[{type:F.TotalGold,label:`game_info_modal.total_gold`},{type:F.ConqueredGold,label:`game_info_modal.conquered`},{type:F.StolenGold,label:`game_info_modal.pirate`},{type:F.TrainTrade,label:`game_info_modal.train_trade`},{type:F.NavalTrade,label:`game_info_modal.naval_trade`}],U=(e,t)=>e.some(e=>e.type===t),W=e=>U(H,e),G=e=>U(V,e),K=class extends o{constructor(...e){super(...e),this.rankType=F.Lifetime}onSort(e){this.dispatchEvent(new CustomEvent(`sort`,{detail:e}))}renderMainButtons(){return d`
      <div
        role="group"
        aria-label=${n(`game_list.stats`)}
        class="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1"
      >
        ${this.renderButton(F.Lifetime,this.rankType===F.Lifetime,`game_info_modal.duration`,this.renderClockIcon())}
        ${this.renderButton(F.ConquestHumans,G(this.rankType),`game_info_modal.war`,this.renderWarIcon())}
        ${this.renderButton(F.TotalGold,W(this.rankType),`game_info_modal.economy`,this.renderEconomyIcon())}
      </div>
    `}renderButton(e,t,r,i){return d`
      <of-ckey
        type="button"
        data-ranking-category=${e}
        aria-pressed=${t}
        class="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 sm:gap-2 sm:px-4 sm:text-xs sm:tracking-widest ${t?`border-malibu-blue/30 bg-malibu-blue/20 text-aquarius shadow-(--shadow-malibu-blue-soft)`:`border-transparent text-white/40 hover:bg-white/5 hover:text-white/75`} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aquarius/70"
        @click=${()=>this.onSort(e)}
      >
        <span class="hidden sm:block" aria-hidden="true">${i}</span>
        <span class="truncate">${n(r)}</span>
      </of-ckey>
    `}renderMetricSelector(e,t){let n=e.length===6;return d`
      <div
        role="group"
        aria-label=${t}
        class="mt-2 grid grid-cols-6 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 ${n?`sm:grid-cols-6`:`sm:grid-cols-5`}"
      >
        ${e.map((e,t)=>this.renderMetricButton(e.type,e.label,n?`col-span-2`:t<2?`col-span-3`:`col-span-2`))}
      </div>
    `}renderMetricButton(e,t,r){let i=this.rankType===e;return d`
      <of-ckey
        type="button"
        data-ranking-metric=${e}
        aria-pressed=${i}
        @click=${()=>this.onSort(e)}
        title=${n(t)}
        class="${r} min-h-11 min-w-0 rounded-lg border px-1.5 py-2 text-[10px] font-bold uppercase leading-tight tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aquarius/70 sm:col-span-1 sm:px-2 ${i?`border-malibu-blue/30 bg-malibu-blue/15 text-aquarius`:`border-transparent text-white/40 hover:border-white/10 hover:bg-white/[0.06] hover:text-white/75`}"
      >
        <span class="block min-w-0 break-words">${n(t)}</span>
      </of-ckey>
    `}renderClockIcon(){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class="size-4"
    >
      <circle cx="12" cy="12" r="8.5" stroke-width="1.7" />
      <path d="M12 7.5V12l3 2" stroke-width="1.7" stroke-linecap="round" />
    </svg>`}renderWarIcon(){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class="size-4"
    >
      <path
        d="m6 4 12 12m0-12L6 16m-2 0 4 4m12-4-4 4M5 3l4 1-5 5-1-4 2-2Zm14 0-4 1 5 5 1-4-2-2Z"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>`}renderEconomyIcon(){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class="size-4"
    >
      <ellipse cx="12" cy="7" rx="7.5" ry="3.5" stroke-width="1.6" />
      <path
        d="M4.5 7v5c0 2 3.4 3.5 7.5 3.5s7.5-1.5 7.5-3.5V7m-15 5v5c0 2 3.4 3.5 7.5 3.5s7.5-1.5 7.5-3.5v-5"
        stroke-width="1.6"
      />
    </svg>`}render(){return d`
      ${this.renderMainButtons()}
      ${G(this.rankType)?this.renderMetricSelector(V,n(`game_info_modal.war`)):W(this.rankType)?this.renderMetricSelector(H,n(`game_info_modal.economy`)):``}
    `}createRenderRoot(){return this}};u([a({type:String})],K.prototype,`rankType`,void 0),K=u([r(`ranking-controls`)],K);var q=class extends o{constructor(...e){super(...e),this.gameId=null,this.afterSummary=c,this.rankType=F.Lifetime,this.mapImage=null,this.gameInfo=null,this.rankedPlayers=[],this.isLoadingGame=!0,this.loadFailed=!1,this.ranking=null,this.requestedGameId=null,this.loadGeneration=0}createRenderRoot(){return this}updated(e){e.has(`gameId`)&&this.gameId!==this.requestedGameId&&(this.requestedGameId=this.gameId,this.gameId?this.fetchGame(this.gameId):(++this.loadGeneration,this.isLoadingGame=!1,this.loadFailed=!1,this.mapImage=null,this.gameInfo=null,this.ranking=null,this.rankedPlayers=[]))}render(){return this.gameId?d`
      <div class="w-full max-w-[800px] mx-auto">
        ${this.isLoadingGame?this.renderLoadingAnimation():this.loadFailed?this.renderError():this.renderRanking()}
      </div>
    `:d``}renderRanking(){return this.rankedPlayers.length===0?d`
        ${this.renderGameInfo()}
        <div
          class="mt-5 flex min-h-56 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-white"
        >
          <div
            class="mb-4 flex size-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/35"
            aria-hidden="true"
          >
            ${this.renderTrophyIcon(`size-6`)}
          </div>
          <p class="max-w-md text-sm leading-relaxed text-white/60">
            ${n(`game_info_modal.no_winner`)}
          </p>
        </div>
      `:d`
      ${this.renderGameInfo()}
      <div class="mt-5 flex flex-col gap-3">
        <ranking-controls
          .rankType=${this.rankType}
          @sort=${this.sort}
        ></ranking-controls>
        ${this.renderSummaryTable()}
      </div>
    `}renderError(){return d`
      <div
        role="alert"
        class="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/[0.04] p-8 text-center text-white"
      >
        <div
          class="mb-4 flex size-12 items-center justify-center rounded-xl border border-red-300/15 bg-red-400/10 text-red-200/70"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            class="size-6"
          >
            <path
              d="M12 9v4m0 4h.01M10.3 3.8 2.4 17.5A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.5L13.7 3.8a2 2 0 0 0-3.4 0Z"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <p class="mb-5 text-sm text-white/65">
          ${n(`game_info_modal.load_failed`)}
        </p>
        <of-ckey
          type="button"
          @click=${()=>this.retry()}
          class="rounded-lg border border-malibu-blue/40 bg-malibu-blue/20 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-aquarius transition-colors hover:border-malibu-blue/60 hover:bg-malibu-blue/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aquarius/70"
        >
          ${n(`game_info_modal.retry`)}
        </of-ckey>
      </div>
    `}retry(){this.gameId&&this.fetchGame(this.gameId)}renderLoadingAnimation(){return S(n(`game_info_modal.loading_game_info`))}sort(e){this.rankType=e.detail,this.updateRanking()}updateRanking(){this.ranking&&(this.rankedPlayers=this.ranking.sortedBy(this.rankType))}renderGameInfo(){let e=this.gameInfo;if(!e)return d``;let t=i(e.config.gameMap)??e.config.gameMap,r=new Date(e.start).toISOString();return d`
      <div
        data-game-summary
        class="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] shadow-[0_18px_50px_rgba(0,0,0,0.2)]"
      >
        <div class="grid sm:grid-cols-[240px_minmax(0,1fr)]">
          <div
            class="relative min-h-36 overflow-hidden border-b border-white/10 bg-deep-navy sm:min-h-44 sm:border-b-0 sm:border-r"
          >
            ${this.mapImage?d`<img
                    data-map-image
                    src=${this.mapImage}
                    alt=${t}
                    draggable="false"
                    decoding="async"
                    @error=${()=>this.handleMapImageError()}
                    class="absolute inset-0 h-full w-full object-cover"
                  />`:this.renderMapFallback()}
            <div
              class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-black/10 sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-black/25"
            ></div>
          </div>
          <div class="flex min-w-0 flex-col justify-between p-4 sm:p-5">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h2
                  class="min-w-0 truncate text-xl font-bold tracking-wide text-white sm:text-2xl"
                  title=${t}
                >
                  ${t}
                </h2>
                <div class="flex shrink-0 flex-wrap items-center gap-2">
                  <span class="rounded-md border ${v}">
                    ${k(e.config)}
                  </span>
                  <span class="rounded-md border ${x}">
                    ${this.gameTypeLabel(e.config.gameType,e.visibleAt)}
                  </span>
                </div>
              </div>
              <div
                data-game-date
                class="mt-2 flex items-center gap-1.5 text-xs font-medium tabular-nums text-white/50"
              >
                <span class="text-aquarius/70" aria-hidden="true">
                  ${this.renderCalendarIcon(`size-3.5`)}
                </span>
                <time datetime=${r}
                  >${P(r)}</time
                >
              </div>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-3">
              ${this.renderInfoMetric(this.renderClockIcon(`size-4`),n(`game_info_modal.duration`),s(e.duration))}
              ${this.renderInfoMetric(this.renderPlayersIcon(`size-4`),n(`game_info_modal.players`),String(e.players.length))}
            </div>
          </div>
        </div>
        ${this.renderModifiers(e.config)}
      </div>
      ${this.afterSummary}
    `}renderModifiers(e){let t=E(e,null),n=t.length>0,r=T(e,n?`mt-3`:``,`flat`),i=D(e,n||r!==null?`mt-3`:``,`flat`);return t.length===0&&r===null&&i===null?c:d`
      <div
        data-game-modifiers
        class="border-t border-white/10 bg-black/15 p-4 sm:p-5"
      >
        ${this.renderSettingsTags(t)} ${r??c}
        ${i??c}
      </div>
    `}renderSettingsTags(e){return e.length===0?c:d`
      <div class="flex flex-wrap gap-1.5" data-modifier-tags>
        ${e.map(e=>d`
            <span class=${w}>${g(e)}</span>
          `)}
      </div>
    `}renderInfoMetric(e,t,n){return d`
      <div class="rounded-xl border border-white/[0.08] bg-black/15 p-2.5">
        <div
          class="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/35"
        >
          <span class="text-aquarius/70" aria-hidden="true">${e}</span>
          ${t}
        </div>
        <div class="text-sm font-semibold tabular-nums text-white/85">
          ${n}
        </div>
      </div>
    `}renderMapFallback(){return d`
      <div
        data-map-fallback
        class="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(0,132,209,0.18),transparent_65%)] text-aquarius/35"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          class="size-12"
        >
          <path
            d="m3 6 5-2 8 3 5-2v13l-5 2-8-3-5 2V6Z"
            stroke-width="1.3"
            stroke-linejoin="round"
          />
          <path d="M8 4v13m8-10v13" stroke-width="1.3" />
        </svg>
      </div>
    `}handleMapImageError(){this.mapImage=null}gameTypeLabel(e,t){return m(e,t)}renderSummaryTable(){let e=this.rankedPlayers.reduce((e,t)=>Math.max(e,this.score(t)),0);return d`
      <section
        aria-label=${n(I[this.rankType])}
        class="overflow-hidden rounded-2xl border border-white/10 bg-black/15 shadow-[0_12px_35px_rgba(0,0,0,0.16)]"
      >
        <ol class="divide-y divide-white/[0.06]">
          ${this.rankedPlayers.map((t,n)=>d`
              <player-row
                class="block"
                .player=${t}
                .rank=${n+1}
                .score=${this.ranking?.score(t,this.rankType)??0}
                .rankType=${this.rankType}
                .bestScore=${e}
              ></player-row>
            `)}
        </ol>
      </section>
    `}renderClockIcon(e){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class=${e}
    >
      <circle cx="12" cy="12" r="8.5" stroke-width="1.7" />
      <path
        d="M12 7.5V12l3 2"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>`}renderCalendarIcon(e){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class=${e}
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke-width="1.7" />
      <path
        d="M8 3v4m8-4v4M3.5 9.5h17"
        stroke-width="1.7"
        stroke-linecap="round"
      />
    </svg>`}renderPlayersIcon(e){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class=${e}
    >
      <path
        d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m14-7.8a3 3 0 0 1 2 2.8v1M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6-5.7a3 3 0 0 1 0 5.4"
        stroke-width="1.7"
        stroke-linecap="round"
      />
    </svg>`}renderTrophyIcon(e){return d`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      class=${e}
    >
      <path
        d="M8 4h8v3.5a4 4 0 0 1-8 0V4Zm4 7.5V16m-3 4h6m-5-4h4M8 6H5v1a4 4 0 0 0 4 4m7-5h3v1a4 4 0 0 1-4 4"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>`}score(e){return this.ranking?this.ranking.score(e,this.rankType):0}announceLoaded(e,t){this.dispatchEvent(new CustomEvent(`game-info-loaded`,{detail:{gameId:e,info:t},bubbles:!0}))}async fetchGame(e){let n=++this.loadGeneration;this.isLoadingGame=!0,this.loadFailed=!1,this.mapImage=null,this.gameInfo=null,this.ranking=null,this.rankedPlayers=[],this.rankType=F.Lifetime;try{let r=await t(e);if(n!==this.loadGeneration)return;if(!r){this.loadFailed=!0,this.announceLoaded(e,null);return}this.gameInfo=r.info,this.announceLoaded(e,r.info),this.ranking=new R(r),this.updateRanking();try{let e=r.info.config.gameMap;this.mapImage=p.getMapData(e).webpPath}catch(e){console.warn(`Failed to load map image:`,e)}}catch(t){n===this.loadGeneration&&(console.warn(`Failed to load game:`,t),this.loadFailed=!0,this.announceLoaded(e,null))}finally{n===this.loadGeneration&&(this.isLoadingGame=!1)}}};u([a({type:String})],q.prototype,`gameId`,void 0),u([a({attribute:!1})],q.prototype,`afterSummary`,void 0),u([l()],q.prototype,`rankType`,void 0),u([l()],q.prototype,`mapImage`,void 0),u([l()],q.prototype,`gameInfo`,void 0),u([l()],q.prototype,`rankedPlayers`,void 0),u([l()],q.prototype,`isLoadingGame`,void 0),u([l()],q.prototype,`loadFailed`,void 0),q=u([r(`game-info-view`)],q);var J=10*6e4,Y=null;function X(){return Y??=f(()=>import(`./PastGameXpCard-CGsT5P2S.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32]),import.meta.url).catch(e=>{throw Y=null,e}),Y}var Z=class extends y{constructor(...e){super(...e),this.routerName=`stats`,this.gameId=null,this.xpView={kind:`hidden`},this.gameType=null,this.xpAbort=null,this.openedFrom=null,this.profilePublicId=null,this.gameEnd=null,this.gameEndWaiters=[],this.onGameInfoLoaded=e=>{this.gameEnd={gameId:e.detail.gameId,end:e.detail.info?.end??null},e.detail.gameId===this.gameId&&(this.gameType=e.detail.info?.config.gameType??null);let t=this.gameEndWaiters;this.gameEndWaiters=[];for(let e of t)e()}}modalConfig(){return{maxWidth:`960px`}}renderHeaderSlot(){return h({title:n(`game_list.stats`),onBack:()=>this.back(),ariaLabel:n(`common.back`),rightContent:this.gameId?d`
            <copy-button
              compact
              class="shrink-0"
              .copyText=${this.gameId}
              .displayText=${this.gameId}
              .showVisibilityToggle=${!1}
            ></copy-button>
          `:void 0})}renderBody(){return d`
      <div class="px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <game-info-view
          .gameId=${this.gameId}
          .afterSummary=${d`<past-game-xp-card
            .view=${this.xpView}
            .gameType=${this.gameType}
          ></past-game-xp-card>`}
          @game-info-loaded=${this.onGameInfoLoaded}
        ></game-info-view>
      </div>
    `}onOpen(e){this.gameId=typeof e?.gameID==`string`&&e.gameID.length>0?e.gameID:null,this.gameType=null,this.resetXp(),this.gameId!==null&&(this.xpAbort=new AbortController,this.loadXp(this.gameId,this.xpAbort.signal))}async gameEndedAt(e,t){for(;!t.aborted;){if(this.gameEnd?.gameId===e)return this.gameEnd.end;await new Promise(e=>{let n=()=>{t.removeEventListener(`abort`,n),e()};this.gameEndWaiters.push(n),t.addEventListener(`abort`,n,{once:!0})})}return null}async loadXp(e,t){try{let n=await b();if(t.aborted||n.kind!==`signed_in`||n.me.player.progress===void 0)return;let r=X();r.catch(()=>{});let i=await C(e,t);if(t.aborted)return;if(i.status===`ok`){if(await r,t.aborted||!i.data.eligible&&i.data.reason===`unverified`&&(await this.gameEndedAt(e,t),t.aborted))return;this.xpView={kind:`result`,data:i.data};return}if(i.status===`unavailable`||!(this.openedFrom===`account`||this.openedFrom===`profile`&&this.profilePublicId!==null&&this.profilePublicId===n.me.player.publicId))return;let a=await this.gameEndedAt(e,t);if(t.aborted||a===null||Date.now()-a>6e5||(await r,t.aborted))return;this.xpView={kind:`calculating`};let o=await O(e,{signal:t});if(t.aborted)return;this.xpView=o===null?{kind:`hidden`}:{kind:`result`,data:o}}catch(e){console.warn(`GameStatsModal: XP lookup failed`,e),t.aborted||(this.xpView={kind:`hidden`})}}resetXp(){this.xpAbort?.abort(),this.xpAbort=null,this.xpView={kind:`hidden`}}onClose(){this.resetXp(),this.gameId=null,this.openedFrom=null,this.profilePublicId=null}openFromAccount(e){this.openedFrom=`account`,this.profilePublicId=null,this.open({gameID:e})}openFromClan(e){this.openedFrom=`clan`,this.profilePublicId=null,this.open({gameID:e})}openFromProfile(e,t){this.openedFrom=`profile`,this.profilePublicId=t??null,this.open({gameID:e})}back(){let e=this.openedFrom;this.close(),e===`account`?document.querySelector(`account-modal`)?.returnToGames():e===`profile`?document.querySelector(`player-profile-modal`)?.returnToGames():e===`clan`&&document.querySelector(`clan-modal`)?.returnToGameHistory()}};u([l()],Z.prototype,`gameId`,void 0),u([l()],Z.prototype,`xpView`,void 0),u([l()],Z.prototype,`gameType`,void 0),Z=u([r(`game-stats-modal`)],Z);export{Z as GameStatsModal,J as RECENT_GAME_MS,N as n,A as r,P as t};