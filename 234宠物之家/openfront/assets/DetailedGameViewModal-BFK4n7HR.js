import{I as e,g as t,j as n,m as r,w as i}from"./Util-CoKI8pPd.js";import{t as a}from"./GamePortal-BW28d2IT.js";import{Ct as o,Et as s,Ot as c,St as l,bt as ee,jt as te,o as u,yt as ne}from"./Auth-BKoew1iA.js";import{A as re,C as ie,I as ae,U as d,a as oe,c as se,it as ce,j as f,ot as p,r as m,t as h,tt as le,ut as g,v as _,y as ue}from"./decorate-BfJ8604z.js";import{d as v}from"./UserSettings-DA60oqhW.js";import{c as de,d as fe,f as pe,l as y,p as me}from"./DesktopShell-CuYiUmo-.js";import{t as he}from"./InGameModal-DIfyC2zU.js";import{r as ge}from"./ReducedMotion-lPWVZz9_.js";import{Br as b,Dr as _e,Fr as ve,Ir as ye,Kn as be}from"./port-Dgdz_BLL.js";import"./Button-WVcZ3AAr.js";import{t as xe}from"./StyledSelect-CuSJvji-.js";import{t as Se}from"./BrowserPick-DidWB4D5.js";import{n as x,t as S}from"./ScenarioName-VEkhBevP.js";import{t as Ce}from"./LobbySocket-Dr8z2Lvp.js";import{a as we,i as Te,n as Ee,o as C,r as w,s as T,t as E}from"./LobbyCard-8r6ErQNR.js";var De=`bg-malibu-blue hover:bg-aquarius active:bg-malibu-blue/80 text-white hover:scale-y-105 hover:scale-x-[1.01]`,D=`bg-surface hover:brightness-[1.08] active:brightness-[0.95] text-white hover:scale-105 hover:shadow-[var(--shadow-action-card-hover)]`,O=`opacity-50 cursor-not-allowed pointer-events-none`,Oe=`bg-cyber-yellow hover:bg-yellow-300 active:bg-cyber-yellow/80 text-gray-900 hover:scale-y-105 hover:scale-x-[1.01]`,ke=5;function Ae(e){return!e}function k(e,t,n){return e!==null&&!pe(e)||t!==null&&!me(t)||!Ae(n)}function A(e){return e!==null&&!me(e)}function j(e,t){return k(e,t,!1)}function M(e){document.querySelector(`desktop-status-bar`)?.wiggle?.(),!y()&&e&&(o()&&c().catch(e=>{console.warn(`server list retry from a refused click failed`,e)}),ae(d(`common.backend_unreachable`),`red`))}var N=class extends ce{constructor(...e){super(...e),this.lobbies=null,this.inputValid=!0,this.desktopUpdateState=null,this.viewerTrusted=!1,this.viewerSignedIn=!1,this.showTrustRequired=!1,this.desktopSessionState=null,this.backendOutage=!1,this.serverTimeOffset=0,this.defaultLobbyTime=0,this.inLobby=!1,this.joiningLobbyId=null,this.feedWanted=!1,this.feedGaveUp=!1,this.retryCoolingDown=!1,this.updateDeferred=!1,this.lobbySocket=new Ce(e=>this.handleLobbiesUpdate(e),{onUpdateAvailable:()=>this.handleUpdateAvailable(),onGaveUp:()=>{this.feedGaveUp=!0,this.lobbies=null}}),this.onJoinLobby=e=>{if(e?.defaultPrevented)return;this.inLobby=!0;let t=e?.detail;t?.gameID&&(this.joiningLobbyId=t.gameID)},this.onLeaveLobby=()=>{this.inLobby=!1,this.joiningLobbyId=null,this.updateDeferred&&(this.updateDeferred=!1,this.handleUpdateAvailable())},this.handleValidityChange=e=>{this.inputValid=e.detail?.isValid??!0},this.onDesktopUpdateState=e=>{this.desktopUpdateState=e.detail},this.onUserMe=e=>{this.applyUserMe(e.detail)},this.onDesktopSessionState=e=>{let t=e.detail,n=A(this.desktopSessionState);this.desktopSessionState=t;let r=A(t);r===n||!this.feedWanted||(r?this.closeLobbyFeed():(this.feedGaveUp=!1,this.lobbySocket.start()))},this.onBackendReachability=e=>{this.backendOutage=e.detail.confirmed},this.retryLobbies=()=>{if(!this.retryCoolingDown){if(this.retryCoolingDown=!0,this.retryCooldownTimer=window.setTimeout(()=>{this.retryCoolingDown=!1},ne),this.feedGaveUp&&this.feedWanted){this.openLobbyFeed(!0);return}s()}},this.openRankedMenu=()=>{this.inLobby||this.blockedFromApiAction()||this.validateUsername()&&window.showPage?.(`page-ranked`)},this.openDetailedView=()=>{this.inLobby||this.validateUsername()&&window.showPage?.(`page-detailed-view`)},this.openSinglePlayerModal=()=>this.openSinglePlayer(),this.startTutorial=()=>{this.inLobby||this.validateUsername()&&document.dispatchEvent(new CustomEvent(`start-tutorial`))},this.openHostLobby=()=>this.openHost(),this.onPlayScenario=e=>{let{mode:t,pick:n}=e.detail;if(!this.validateUsername()){window.showPage?.(`page-play`);return}t===`solo`?this.openSinglePlayer({pick:n}):this.openHost({pick:n})},this.openJoinLobby=()=>{this.inLobby||this.blockedFromApiAction()||this.validateUsername()&&b(`join-lobby-modal`,()=>{this.inLobby||document.querySelector(`join-lobby-modal`)?.open()})}}handleUpdateAvailable(){if(!y()&&!te(window.location.hostname)&&!l()){if(this.inLobby){this.updateDeferred=!0;return}he(d(`update_available.message`)).then(()=>{re()})}}createRenderRoot(){return this}validateUsername(){let e=document.querySelector(`username-input`);return e?e.canPlay():!0}connectedCallback(){super.connectedCallback(),this.defaultLobbyTime=le.gameCreationRate()/1e3,window.addEventListener(`username-validity-change`,this.handleValidityChange),document.addEventListener(`desktop-update-state`,this.onDesktopUpdateState),document.addEventListener(`userMeResponse`,this.onUserMe),document.addEventListener(Se,this.onPlayScenario);let e=be();e!==null&&this.applyUserMe(e.response),y()&&(this.desktopUpdateState=de()),fe()&&(this.desktopSessionState=u()),this.start(),document.addEventListener(`desktop-session-state`,this.onDesktopSessionState),this.backendOutage=ee(),document.addEventListener(`backend-reachability`,this.onBackendReachability),document.addEventListener(`join-lobby`,this.onJoinLobby),document.addEventListener(`leave-lobby`,this.onLeaveLobby),document.addEventListener(`menu-restored`,this.onLeaveLobby);let t=document.querySelector(`username-input`);t&&(this.inputValid=t.canPlay())}disconnectedCallback(){this.stop(),this.inLobby=!1,this.joiningLobbyId=null,window.clearTimeout(this.retryCooldownTimer),this.retryCoolingDown=!1,window.removeEventListener(`username-validity-change`,this.handleValidityChange),document.removeEventListener(`desktop-update-state`,this.onDesktopUpdateState),document.removeEventListener(`userMeResponse`,this.onUserMe),document.removeEventListener(Se,this.onPlayScenario),document.removeEventListener(`desktop-session-state`,this.onDesktopSessionState),document.removeEventListener(`backend-reachability`,this.onBackendReachability),document.removeEventListener(`join-lobby`,this.onJoinLobby),document.removeEventListener(`leave-lobby`,this.onLeaveLobby),document.removeEventListener(`menu-restored`,this.onLeaveLobby),super.disconnectedCallback()}resetJoinState(){this.inLobby=!1,this.joiningLobbyId=null}releaseRefusedJoin(e){(e===void 0||this.joiningLobbyId===e||this.joiningLobbyId===null)&&(this.inLobby=!1,this.joiningLobbyId=null)}applyUserMe(e){this.viewerSignedIn=C(e),this.viewerTrusted=T(e),a.isOnGamePortal()&&a.getUserProfile().then(e=>{e!==null&&(this.viewerSignedIn=!0)})}stop(){this.feedWanted=!1,this.lobbySocket.stop()}closeLobbyFeed(){this.lobbySocket.stop(),this.lobbies=null}start(){this.inLobby=!1,this.joiningLobbyId=null,this.openLobbyFeed()}openLobbyFeed(e=!1){if(this.feedWanted=!0,this.feedGaveUp=!1,A(this.desktopSessionState)){this.lobbies=null;return}this.lobbySocket.start({refreshList:e})}offlineForLobbies(){return A(this.desktopSessionState)||this.backendOutage||this.feedGaveUp}renderLobbiesUnavailable(){let e=!A(this.desktopSessionState);return g`<div
      class="flex flex-col items-center justify-center gap-3 h-44 sm:h-full rounded-xl bg-surface/60 px-6 text-center text-sm font-medium text-white/60"
    >
      ${d(e?this.backendOutage?`mode_selector.servers_unreachable`:`mode_selector.lobbies_unreachable`:`mode_selector.offline_lobbies`)}
      ${e?g`<of-ckey
              class="px-4 py-2 rounded-md bg-malibu-blue hover:bg-aquarius text-white text-sm font-medium uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-malibu-blue"
              ?disabled=${this.retryCoolingDown}
              @click=${this.retryLobbies}
            >
              ${d(`mode_selector.retry_lobbies`)}
            </of-ckey>`:p}
    </div>`}handleLobbiesUpdate(e){this.lobbies=e,this.feedGaveUp=!1,this.serverTimeOffset=se(e.serverTime),document.dispatchEvent(new CustomEvent(`public-lobbies-update`,{detail:{payload:e}})),this.requestUpdate();let t=Object.values(e.games??{}).flat();for(let e of t)w.ensure(e.gameConfig?.gameMap,()=>this.requestUpdate())}setLobbiesForTest(e){this.lobbies=e,this.requestUpdate()}render(){let e=this.lobbies?.games?.ffa?.[0],t=this.lobbies?.games?.team?.[0],n=this.lobbies?.games?.special?.[0],r=t&&n?{special:`sm:row-start-2`,teams:`sm:row-start-3`}:{special:`sm:row-start-2 sm:row-span-2`,teams:`sm:row-start-2 sm:row-span-2`};return g`
      <div
        class="flex flex-col gap-4 sm:compact:gap-3 w-full px-4 pb-4 mx-auto sm:px-0 sm:pb-0 sm:grid sm:grid-cols-[2fr_1fr] sm:grid-rows-[min(24rem,40vh)_auto_auto] sm:compact:grid-rows-[minmax(min(24rem,40vh),auto)_3.5rem_auto] desktop:sm:grid-rows-[40vh_auto_auto] sm:[reading-flow:grid-rows]"
      >
        <div
          class="flex gap-4 sm:compact:gap-3 h-14 sm:col-span-2 sm:row-start-2 sm:compact:col-span-1!"
        >
          <div class="flex-[2]">
            ${this.renderSmallActionCard(`solo`,d(`main.solo`),this.openSinglePlayerModal,De)}
          </div>
          ${ue()<ke?g`<div class="flex-1">
                  ${this.renderSmallActionCard(`tutorial`,d(`main.tutorial`),this.startTutorial,Oe)}
                </div>`:p}
        </div>
        <div
          class="grid grid-cols-3 gap-4 sm:compact:gap-3 h-14 sm:col-span-2 sm:row-start-3"
        >
          ${this.renderSmallActionCard(`create-lobby`,d(`main.create`),this.openHostLobby,D,void 0,!0)}
          ${this.renderSmallActionCard(`ranked`,d(`mode_selector.ranked_title`),this.openRankedMenu,D,void 0,!0,this.viewerTrusted?Te(!0,{tooltipTitle:d(`mode_selector.ranked_trust_tooltip_title`),position:`top-1 right-1`,small:!0}):p)}
          ${this.renderSmallActionCard(`join-lobby`,d(`main.join`),this.openJoinLobby,D,this.hostedLobbyCount(),!0)}
        </div>

        <div class="min-w-0 sm:col-start-1 sm:row-start-1">
          ${e?.gameConfig?this.renderLobbyCard(e,_(e.gameConfig)):this.offlineForLobbies()?this.renderLobbiesUnavailable():this.lobbies===null?g`<div
                      class="flex items-center justify-center h-44 sm:h-full"
                      role="status"
                      aria-label=${d(`common.loading`)}
                    >
                      <span
                        class="size-24 rounded-full border-[6px] border-blue-500/30 border-t-blue-500 animate-spin"
                      ></span>
                    </div>`:g`<div
                      class="h-44 sm:h-full rounded-2xl bg-surface"
                    ></div>`}
        </div>

        <!-- Always rendered: the heading is the only way into the lobby browser. -->
        <section
          class="flex flex-col gap-4 sm:compact:gap-3 min-w-0 sm:grid sm:grid-rows-[auto_1fr_1fr] sm:row-start-1 sm:min-h-0 sm:[reading-flow:grid-rows] sm:col-start-2 sm:compact:row-end-3 sm:compact:grid-rows-[auto_minmax(7.5rem,1fr)_minmax(7.5rem,1fr)]"
        >
          ${t?g`<div class="min-w-0 sm:min-h-0 ${r.teams}">
                  ${this.renderLobbyCard(t,_(t.gameConfig))}
                </div>`:p}
          ${n?g`<div class="min-w-0 sm:min-h-0 ${r.special}">
                  ${this.renderLobbyCard(n,_(n.gameConfig))}
                </div>`:p}
          ${this.renderUpcomingHeading()}
        </section>

        ${this.showTrustRequired?we(this.viewerSignedIn,()=>this.showTrustRequired=!1):p}
      </div>
    `}blockedFromApiAction(){return k(this.desktopUpdateState,this.desktopSessionState,this.backendOutage)?(M(this.backendOutage),!0):!1}blockedFromLobbyJoin(){return j(this.desktopUpdateState,this.desktopSessionState)?(M(!1),!0):!1}openSinglePlayer(e){this.inLobby||this.validateUsername()&&b(`single-player-modal`,()=>{this.inLobby||document.querySelector(`single-player-modal`)?.open(e)})}openHost(e){this.inLobby||this.blockedFromApiAction()||this.validateUsername()&&b(`host-lobby-modal`,()=>{this.inLobby||document.querySelector(`host-lobby-modal`)?.open(e)})}renderUpcomingHeading(){let e=this.advertisedLobbyCount(),t=!this.inputValid||this.inLobby;return g`
      <h2 class="min-w-0 sm:row-start-1">
        <of-ckey
          @click=${this.openDetailedView}
          ?disabled=${t}
          class="group/upcoming flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 pl-2.5 pr-1.5 transition-colors hover:border-malibu-blue/50 hover:bg-malibu-blue/15 ${t?O:``}"
        >
          <span
            class="truncate text-sm font-bold uppercase tracking-widest text-white/70 group-hover/upcoming:text-white"
            >${d(`public_lobby.upcoming`)}</span
          >
          <span
            class="flex shrink-0 items-center gap-0.5 rounded bg-malibu-blue py-0.5 pl-2 pr-1 text-xs font-bold uppercase tracking-wider text-white group-hover/upcoming:bg-aquarius"
          >
            ${e>0?d(`public_lobby.see_all`,{count:e}):p}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              class="size-4"
              aria-hidden="true"
            >
              <path
                fill-rule="evenodd"
                d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z"
                clip-rule="evenodd"
              />
            </svg>
          </span>
        </of-ckey>
      </h2>
    `}advertisedLobbyCount(){return Object.values(this.lobbies?.games??{}).flat().length}hostedLobbyCount(){return this.lobbies?.games?.hosted?.length??0}renderSmallActionCard(e,t,n,r=D,i,a=!1,o=p){let s=a&&k(this.desktopUpdateState,this.desktopSessionState,this.backendOutage),c=!this.inputValid||this.inLobby;return g`
      <of-ckey
        data-action=${e}
        @click=${n}
        ?disabled=${c}
        aria-disabled=${s||this.inLobby}
        class="relative flex items-center justify-center w-full h-full rounded-lg ${r} transition-all duration-200 text-sm lg:text-base font-medium uppercase tracking-wider text-center ${c?O:s?`opacity-50 cursor-not-allowed`:``}"
      >
        ${t}
        ${i?g`<span
                data-lobby-badge
                class="absolute -top-2 -right-2 min-w-[1.375rem] h-[1.375rem] px-1.5 flex items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold tracking-normal"
                >${i}</span
              >`:p}
        ${o}
      </of-ckey>
    `}isJoining(e){if(!this.inLobby)return!1;if(this.joiningLobbyId)return this.joiningLobbyId===e.gameID;let t=this.lobbies?.games?.ffa?.[0];return e.gameID===t?.gameID}getLobbyTimeDisplay(e,t){if(t)return{text:d(`public_lobby.connecting`),uppercase:!0};let n=e.startsAt?ie(e.startsAt,this.serverTimeOffset):void 0;return n===void 0?{text:f(this.defaultLobbyTime),uppercase:!1}:n>0?{text:f(n),uppercase:!1}:{text:d(`public_lobby.starting_game`),uppercase:!0}}renderLobbyCard(e,t){let n=this.isJoining(e),r=this.getLobbyTimeDisplay(e,n),i=Ee({lobby:e,subtitle:t,timeDisplay:r.text,timeDisplayUppercase:r.uppercase,disabled:!this.inputValid||this.inLobby,blocked:j(this.desktopUpdateState,this.desktopSessionState),viewerTrusted:this.viewerTrusted,onClick:()=>this.validateAndJoin(e),scenario:e.scenario&&{name:S(e.scenario.id,()=>this.requestUpdate())??d(`scenario_picker.lobby_label`),thumbnailUrl:x(e.scenario.id,e.scenario.version)},customMap:e.gameConfig?.customMap&&{name:S(e.gameConfig.customMap.id,()=>this.requestUpdate())??d(`custom_maps.lobby_label`),thumbnailUrl:x(e.gameConfig.customMap.id,e.gameConfig.customMap.version)}});return n?g`
      <div class="relative w-full h-44 sm:h-full">
        ${i}
        <div
          class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-2xl bg-black/60 backdrop-blur-[2px] pointer-events-none ring-2 ring-malibu-blue"
          role="status"
          aria-live="polite"
        >
          <span
            class="size-8 rounded-full border-[3px] border-white/20 border-t-white animate-spin"
          ></span>
          <span class="text-xs font-bold uppercase tracking-widest text-white">
            ${d(`public_lobby.connecting`)}
          </span>
        </div>
      </div>
    `:i}validateAndJoin(e){if(!this.inLobby&&!this.blockedFromLobbyJoin()&&this.validateUsername()){if(!E(e,this.viewerTrusted)){this.showTrustRequired=!0;return}this.inLobby=!0,this.joiningLobbyId=e.gameID;try{this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:{gameID:e.gameID,source:`public`,publicLobbyInfo:e},bubbles:!0,composed:!0,cancelable:!0}))||(this.inLobby=!1,this.joiningLobbyId=null)}catch{this.inLobby=!1,this.joiningLobbyId=null}}}};h([m()],N.prototype,`lobbies`,void 0),h([m()],N.prototype,`inputValid`,void 0),h([m()],N.prototype,`desktopUpdateState`,void 0),h([m()],N.prototype,`viewerTrusted`,void 0),h([m()],N.prototype,`viewerSignedIn`,void 0),h([m()],N.prototype,`showTrustRequired`,void 0),h([m()],N.prototype,`desktopSessionState`,void 0),h([m()],N.prototype,`backendOutage`,void 0),h([m()],N.prototype,`inLobby`,void 0),h([m()],N.prototype,`joiningLobbyId`,void 0),h([m()],N.prototype,`feedGaveUp`,void 0),h([m()],N.prototype,`retryCoolingDown`,void 0),N=h([oe(`game-mode-selector`)],N);var je=[`ffa`,`teams`,`hvn`],Me=[`public`,`hosted`],Ne=[r,n,i],Pe=[`2`,`3`,`4`,`5`,`6`,`7`,`8`],Fe=[...Ne,...Pe],Ie=e.map(e=>e.type),P={modes:[],sources:[],maps:[],teamConfigs:[],hideEmpty:!1,minJoined:null,maxJoined:null,minCapacity:null,maxCapacity:null,minTeamSize:null,maxTeamSize:null},Le={[r]:2,[n]:3,[i]:4};function Re(e){let n=e.gameConfig,r=n?.maxPlayers??null,i=n?.playerTeams,a=e.publicGameType===`hosted`?`hosted`:`public`,o=e.numClients??0;if(n?.gameMode!==t.Team)return{mode:`ffa`,source:a,joined:o,capacity:r,teamConfig:null,teamCount:null,teamSize:null};if(i===`Humans Vs Nations`)return{mode:`hvn`,source:a,joined:o,capacity:r,teamConfig:null,teamCount:null,teamSize:null};let s=null,c=null,l=null;if(typeof i==`number`)s=String(i),c=i,l=r!==null&&i>0?Math.floor(r/i):null;else if(typeof i==`string`){let e=Le[i];e!==void 0&&(s=i,l=e,c=r===null?null:Math.floor(r/e))}return{mode:`teams`,source:a,joined:o,capacity:r,teamConfig:s,teamCount:c,teamSize:l}}function F(e){return e?Object.values(e).flat().filter(e=>e!==void 0):[]}function I(e,t,n){return t===null&&n===null?!0:!(e===null||t!==null&&e<t||n!==null&&e>n)}function ze(e,t){let n=Re(e);return!(t.modes.length>0&&!t.modes.includes(n.mode)||t.sources.length>0&&!t.sources.includes(n.source)||t.maps.length>0&&!t.maps.includes(e.gameConfig?.gameMap??``)||t.teamConfigs.length>0&&(n.teamConfig===null||!t.teamConfigs.includes(n.teamConfig))||t.hideEmpty&&n.joined===0||!I(n.joined,t.minJoined,t.maxJoined)||!I(n.capacity,t.minCapacity,t.maxCapacity)||!I(n.teamSize,t.minTeamSize,t.maxTeamSize))}function Be(e,t){return e.startsAt===void 0&&t.startsAt===void 0?0:e.startsAt===void 0?1:t.startsAt===void 0?-1:e.startsAt-t.startsAt}function Ve(e,t){return e.filter(e=>ze(e,t)).sort(Be)}function L(e){let t=v.currentPlayerId();return t===null?e:`${e}:${t}`}function He(){if(v.currentPlayerId()===null)return;let e=L(R);if(localStorage.getItem(e)!==null)return;let t=localStorage.getItem(R);if(t===null)return;let n=localStorage.getItem(z),r=L(z);try{localStorage.setItem(e,t),n!==null&&localStorage.setItem(r,n)}catch(t){throw localStorage.removeItem(e),n!==null&&localStorage.removeItem(r),t}localStorage.removeItem(R),n!==null&&localStorage.removeItem(z)}var R=`detailed-view-filter-profiles`,z=`detailed-view-default-filter-profile`,Ue=32;function B(e,t){return Array.isArray(e)?[...new Set(e.filter(e=>typeof e==`string`))].filter(e=>t.includes(e)).sort((e,n)=>t.indexOf(e)-t.indexOf(n)):[]}function V(e){if(typeof e!=`number`||!Number.isFinite(e))return null;let t=Math.floor(e);return t<0?null:t}function We(e){if(typeof e!=`object`||!e)return{...P};let t=e;return{modes:B(t.modes,je),sources:B(t.sources,Me),maps:B(t.maps,Ie),teamConfigs:B(t.teamConfigs,Fe),hideEmpty:t.hideEmpty===!0,minJoined:V(t.minJoined),maxJoined:V(t.maxJoined),minCapacity:V(t.minCapacity),maxCapacity:V(t.maxCapacity),minTeamSize:V(t.minTeamSize),maxTeamSize:V(t.maxTeamSize)}}function H(){return Object.create(null)}function U(e,t){return Object.prototype.hasOwnProperty.call(e,t)}function W(){let e;try{He();let t=localStorage.getItem(L(R));if(t===null)return H();e=JSON.parse(t)}catch(e){return console.warn(`Failed to read saved lobby filter profiles`,e),H()}if(typeof e!=`object`||!e||Array.isArray(e))return H();let t=H();for(let[n,r]of Object.entries(e))t[n]=We(r);return t}function Ge(e){try{localStorage.setItem(L(R),JSON.stringify(e))}catch(e){console.warn(`Failed to save lobby filter profiles`,e)}}function Ke(e,t){let n=e.trim().slice(0,Ue),r=W();return n===``||!U(r,n)&&Object.keys(r).length>=20?r:(r[n]=We(t),Ge(r),r)}function qe(e){let t=W();return U(t,e)?(delete t[e],Ge(t),Je()===e&&Ye(``),t):t}function Je(){try{return He(),localStorage.getItem(L(`detailed-view-default-filter-profile`))??``}catch(e){return console.warn(`Failed to read default lobby filter profile`,e),``}}function G(e){let t=Je();return U(e,t)?t:``}function Ye(e){try{e===``?localStorage.removeItem(L(z)):localStorage.setItem(L(z),e)}catch(e){console.warn(`Failed to save default lobby filter profile`,e)}}var Xe=[`ffa`,`team`,`special`],Ze=12,K=`all`,Qe=`h-40`,$e=160,q=20,et=`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider border transition-colors`,tt=`bg-malibu-blue text-white border-malibu-blue`,nt=`bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white`,rt=`block text-sm font-bold uppercase tracking-widest text-white`,J=`block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1.5`,Y=`px-2 py-1.5 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:outline-none focus:border-malibu-blue`,X=`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-colors`,Z=class extends ye{constructor(){super(),this.routerName=`detailed-view`,this.lobbies=null,this.filters={...P},this.showFilters=!1,this.mapQuery=``,this.profiles={},this.selectedProfile=``,this.defaultProfile=``,this.profileName=``,this.desktopUpdateState=null,this.viewerTrusted=!1,this.viewerSignedIn=!1,this.showTrustRequired=!1,this.desktopSessionState=null,this.serverTimeOffset=0,this.countdownTimer=null,this.lobbySocket=new Ce(e=>{this.lobbies=e,this.serverTimeOffset=se(e.serverTime);for(let t of F(e.games))w.ensure(t.gameConfig?.gameMap,()=>this.requestUpdate())}),this.appliedForAccount=void 0,this.onDesktopUpdateState=e=>{this.desktopUpdateState=e.detail},this.onUserMe=e=>{this.applyUserMe(e.detail)},this.onDesktopSessionState=e=>{this.desktopSessionState=e.detail},this.slotTops=new Map,this.id=`page-detailed-view`,this.activeTab=K}modalConfig(){return{tabs:[...Xe.map(e=>({key:e,label:d(`detailed_view.pane_${e}`)})),{key:K,label:d(`detailed_view.tab_all`)}]}}loadAccountProfiles(){this.profiles=W(),this.defaultProfile=G(this.profiles);let e=v.currentPlayerId();this.appliedForAccount!==e&&(this.appliedForAccount=e,this.filters={...P},this.selectedProfile=``,this.profileName=``,this.applyProfile(this.defaultProfile))}onOpen(){this.loadAccountProfiles(),this.lobbySocket.start(),this.countdownTimer??=window.setInterval(()=>this.requestUpdate(),1e3)}onClose(){this.lobbySocket.stop(),this.lobbies=null,this.countdownTimer!==null&&(clearInterval(this.countdownTimer),this.countdownTimer=null)}connectedCallback(){super.connectedCallback(),document.addEventListener(`desktop-update-state`,this.onDesktopUpdateState),document.addEventListener(`userMeResponse`,this.onUserMe);let e=be();e!==null&&this.applyUserMe(e.response),y()&&(this.desktopUpdateState=de()),fe()&&(this.desktopSessionState=u()),document.addEventListener(`desktop-session-state`,this.onDesktopSessionState)}disconnectedCallback(){document.removeEventListener(`desktop-update-state`,this.onDesktopUpdateState),document.removeEventListener(`userMeResponse`,this.onUserMe),document.removeEventListener(`desktop-session-state`,this.onDesktopSessionState),this.onClose(),super.disconnectedCallback()}applyUserMe(e){this.viewerSignedIn=C(e),this.viewerTrusted=T(e),this.loadAccountProfiles(),a.isOnGamePortal()&&a.getUserProfile().then(e=>{e!==null&&(this.viewerSignedIn=!0)})}slotElements(){return Array.from(this.querySelectorAll(`[data-lobby-slot]`))}willUpdate(e){super.willUpdate(e),this.slotTops=new Map(this.slotElements().map(e=>[e.dataset.lobbySlot??``,e.getBoundingClientRect().top]))}updated(){if(!ge())for(let e of this.slotElements()){let t=this.slotTops.get(e.dataset.lobbySlot??``);if(t===void 0)continue;let n=t-e.getBoundingClientRect().top;Math.abs(n)<1||(e.style.transition=`none`,e.style.transform=`translateY(${n}px)`,requestAnimationFrame(()=>{e.style.transition=`transform ${$e}ms ease-out`,e.style.transform=``}))}}createRenderRoot(){return this}renderHeaderSlot(){let e=this.activeFilterCount();return ve({title:d(`detailed_view.title`),onBack:()=>this.close(),ariaLabel:d(`common.back`),rightContent:g`<o-button
        variant=${this.showFilters?`primary`:`secondary`}
        size="sm"
        title=${e>0?d(`detailed_view.filters_with_count`,{count:e}):d(`detailed_view.filters`)}
        @click=${()=>this.showFilters=!this.showFilters}
      ></o-button>`})}renderBody(e){if(this.lobbies===null)return this.renderLoadingSpinner();let t=F(this.lobbies.games),n=Ve(t,this.filters),r=(e,t)=>e.filter(e=>e.publicGameType===t);return g`
      <div class="custom-scrollbar p-4 lg:p-6 flex flex-col gap-4">
        ${this.showTrustRequired?we(this.viewerSignedIn,()=>this.showTrustRequired=!1):p}
        ${this.showFilters?this.renderFilterPanel():p}
        ${n.length===0?g`<p class="py-12 text-center text-sm text-white/50">
                ${d(`detailed_view.no_lobbies`)}
              </p>`:e===K?g`
                  <!-- One pane per scheduled bucket, cards stacked within it. -->
                  <div
                    class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start"
                  >
                    ${Xe.map(e=>this.renderPane(d(`detailed_view.pane_${e}`),r(n,e),r(t,e).length))}
                  </div>
                  ${this.renderHostedPane(r(n,`hosted`))}
                `:this.renderTypeTab(r(n,e),r(t,e).length)}
      </div>
    `}renderTypeTab(e,t){let n=Math.max(0,Ze-t);return e.length===0&&n===0?g`<p class="py-12 text-center text-sm text-white/50">
        ${d(`detailed_view.pane_empty`)}
      </p>`:g`
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${this.renderSlots(e,n)}
      </div>
    `}paneHeading(e,t){return d(`detailed_view.pane_heading`,{name:e,count:t})}renderPane(e,t,n){let r=Math.max(0,Ze-n);return g`
      <section class="flex flex-col gap-2 min-w-0">
        <h3 class="${rt}">
          ${this.paneHeading(e,t.length)}
        </h3>
        <div class="flex flex-col gap-4">
          ${t.length===0&&r===0?g`<p
                  class="py-6 text-center text-xs text-white/30 rounded-xl border border-dashed border-white/10"
                >
                  ${d(`detailed_view.pane_empty`)}
                </p>`:p}
          ${this.renderSlots(t,r)}
        </div>
      </section>
    `}renderSlots(e,t){return g`
      ${_e(e,e=>e.gameID,e=>g`<div class="${Qe}" data-lobby-slot=${e.gameID}>
            ${this.renderCard(e)}
          </div>`)}
      ${Array.from({length:t},()=>this.renderSpawningSlot())}
    `}renderSpawningSlot(){return g`
      <div
        class="${Qe} flex flex-col items-center justify-center gap-3 rounded-2xl bg-surface border border-white/10"
      >
        <span
          class="w-8 h-8 border-[3px] border-blue-500/30 border-t-blue-500 rounded-full animate-spin"
        ></span>
        <span class="text-xs uppercase tracking-widest text-white/50">
          ${d(`detailed_view.spawning`)}
        </span>
      </div>
    `}renderHostedPane(e){return e.length===0?p:g`
      <section class="flex flex-col gap-2">
        <h3 class="${rt}">
          ${this.paneHeading(d(`detailed_view.pane_hosted`),e.length)}
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${this.renderSlots(e,0)}
        </div>
      </section>
    `}renderCard(e){let t=e.gameConfig;if(!t)return p;let n=e.startsAt??e.autoStartAt;return Ee({lobby:e,subtitle:_(t),timeDisplay:this.timeDisplay(e,n),timeDisplayUppercase:n===void 0,heightClass:`h-full`,blocked:j(this.desktopUpdateState,this.desktopSessionState),viewerTrusted:this.viewerTrusted,onClick:()=>this.join(e),scenario:e.scenario&&{name:S(e.scenario.id,()=>this.requestUpdate())??d(`scenario_picker.lobby_label`),thumbnailUrl:x(e.scenario.id,e.scenario.version)},customMap:e.gameConfig?.customMap&&{name:S(e.gameConfig.customMap.id,()=>this.requestUpdate())??d(`custom_maps.lobby_label`),thumbnailUrl:x(e.gameConfig.customMap.id,e.gameConfig.customMap.version)}})}timeDisplay(e,t){if(t===void 0)return e.publicGameType===`hosted`?d(`public_lobby.waiting_for_players`):d(`detailed_view.queue_position`,{position:((this.lobbies?.games[e.publicGameType]?.filter(e=>e.startsAt===void 0))?.findIndex(t=>t.gameID===e.gameID)??-1)+1});let n=ie(t,this.serverTimeOffset);return n>0?f(n):d(`public_lobby.starting_game`)}renderFilterPanel(){return g`
      <div
        class="flex flex-col gap-4 p-4 rounded-2xl bg-black/20 border border-white/10"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${this.renderChipGroup(d(`detailed_view.mode`),je.map(e=>({value:e,label:d(`detailed_view.mode_${e}`),active:this.filters.modes.includes(e)})),e=>this.patchFilters({modes:Q(this.filters.modes,e)}))}
          ${this.renderChipGroup(d(`detailed_view.source`),Me.map(e=>({value:e,label:d(`detailed_view.source_${e}`),active:this.filters.sources.includes(e)})),e=>this.patchFilters({sources:Q(this.filters.sources,e)}))}
        </div>

        ${this.renderMapFilter()}

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${this.renderChipGroup(d(`detailed_view.per_team`),Ne.map(e=>({value:e,label:d(`detailed_view.layout_${e.toLowerCase()}`),active:this.filters.teamConfigs.includes(e)})),e=>this.toggleTeamConfig(e))}
          ${this.renderChipGroup(d(`detailed_view.team_count`),Pe.map(e=>({value:e,label:e,active:this.filters.teamConfigs.includes(e)})),e=>this.toggleTeamConfig(e))}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${this.renderRange(d(`detailed_view.joined_players`),`minJoined`,`maxJoined`)}
          ${this.renderRange(d(`detailed_view.capacity`),`minCapacity`,`maxCapacity`)}
          ${this.renderRange(d(`detailed_view.team_size`),`minTeamSize`,`maxTeamSize`)}
        </div>

        <div class="flex items-center justify-between gap-3 flex-wrap">
          <label
            class="flex items-center gap-2 text-xs text-white/70 cursor-pointer"
          >
            <input
              type="checkbox"
              class="w-4 h-4 accent-malibu-blue"
              .checked=${this.filters.hideEmpty}
              @change=${e=>this.patchFilters({hideEmpty:e.target.checked})}
            />
            ${d(`detailed_view.hide_empty`)}
          </label>
          <of-ckey @click=${()=>this.resetFilters()} class="${X}">
            ${d(`detailed_view.reset`)}
          </of-ckey>
        </div>

        ${this.renderProfiles()}
      </div>
    `}renderChipGroup(e,t,n){return g`
      <div>
        <span class="${J}">${e}</span>
        <div class="flex flex-wrap gap-1.5">
          ${t.map(e=>g`<of-ckey
                @click=${()=>n(e.value)}
                aria-pressed=${e.active?`true`:`false`}
                class="${et} ${e.active?tt:nt}"
              >
                ${e.label}
              </of-ckey>`)}
        </div>
      </div>
    `}renderMapFilter(){let t=this.filters.maps.map(t=>e.find(e=>e.type===t)).filter(e=>e!==void 0).sort((e,t)=>$(e).localeCompare($(t))),n=this.mapQuery.trim().toLowerCase(),r=n===``?[]:it(n),i=d(`detailed_view.maps`);return g`
      <div>
        <span class="${J}">${i}</span>
        <div class="flex flex-col gap-2">
          ${t.length>0?g`<div class="flex flex-wrap gap-1.5">
                  ${t.map(e=>this.renderMapChip(e,!0))}
                </div>`:p}
          <input
            type="text"
            class="${Y} w-full sm:w-64"
            placeholder=${d(`map_component.search_maps`)}
            aria-label=${i}
            .value=${this.mapQuery}
            @input=${e=>this.mapQuery=e.target.value}
          />
          ${n===``?p:r.length===0?g`<p class="text-xs text-white/40">
                    ${d(`map_component.no_results`)}
                  </p>`:g`<div class="flex flex-wrap items-center gap-1.5">
                    ${r.slice(0,q).map(e=>this.renderMapChip(e,!1))}
                    ${r.length>q?g`<span class="text-xs text-white/40">
                            ${d(`detailed_view.more_maps`,{count:r.length-q})}
                          </span>`:p}
                  </div>`}
        </div>
      </div>
    `}renderMapChip(e,t){let n=this.filters.maps.includes(e.type);return g`<of-ckey
      @click=${()=>this.patchFilters({maps:Q(this.filters.maps,e.type)})}
      aria-pressed=${n?`true`:`false`}
      class="${et} ${n?tt:nt}"
    >
      ${$(e)}${t?g`<span class="ml-1.5" aria-hidden="true">×</span>`:p}
    </of-ckey>`}renderRange(e,t,n){return g`
      <div>
        <span class="${J}">${e}</span>
        <div class="flex items-center gap-2">
          <input
            type="number"
            min="0"
            class="${Y} w-full min-w-0 text-center"
            aria-label="${e} ${d(`detailed_view.min`)}"
            placeholder=${d(`detailed_view.min`)}
            .value=${at(this.filters[t])}
            @change=${e=>this.setBound(t,e)}
          />
          <span class="text-xs text-white/30">–</span>
          <input
            type="number"
            min="0"
            class="${Y} w-full min-w-0 text-center"
            aria-label="${e} ${d(`detailed_view.max`)}"
            placeholder=${d(`detailed_view.max`)}
            .value=${at(this.filters[n])}
            @change=${e=>this.setBound(n,e)}
          />
        </div>
      </div>
    `}renderProfiles(){let e=Object.keys(this.profiles).sort((e,t)=>e.localeCompare(t));return g`
      <div class="pt-3 border-t border-white/10">
        <span class="${J}"
          >${d(`detailed_view.profiles`)}</span
        >
        <div class="flex flex-wrap items-center gap-2">
          ${xe({options:[{value:``,label:d(`detailed_view.no_profile`)},...e.map(e=>({value:e,label:e}))],value:this.selectedProfile,onChange:e=>this.applyProfile(e),ariaLabel:d(`detailed_view.profiles`),className:`flex-1 min-w-[8rem]`})}
          <input
            type="text"
            maxlength="32"
            class="${Y} flex-1 min-w-[8rem]"
            placeholder=${d(`detailed_view.profile_name`)}
            aria-label=${d(`detailed_view.profile_name`)}
            .value=${this.profileName}
            @input=${e=>this.profileName=e.target.value}
          />
          <of-ckey @click=${()=>this.saveProfile()} class="${X}">
            ${d(`detailed_view.save_profile`)}
          </of-ckey>
          <of-ckey
            @click=${()=>this.deleteProfile()}
            ?disabled=${this.selectedProfile===``}
            class="${X} ${this.selectedProfile===``?`opacity-40 cursor-not-allowed`:``}"
          >
            ${d(`detailed_view.delete_profile`)}
          </of-ckey>
        </div>
        <span class="${J} mt-3"
          >${d(`detailed_view.default_profile`)}</span
        >
        ${xe({options:[{value:``,label:d(`detailed_view.no_default_profile`)},...e.map(e=>({value:e,label:e}))],value:this.defaultProfile,onChange:e=>this.setDefaultProfile(e),ariaLabel:d(`detailed_view.default_profile`),className:`w-full sm:w-1/2`})}
      </div>
    `}activeFilterCount(){let e=this.filters,t=[e.minJoined,e.maxJoined,e.minCapacity,e.maxCapacity,e.minTeamSize,e.maxTeamSize];return+(e.modes.length>0)+ +(e.sources.length>0)+ +(e.maps.length>0)+ +(e.teamConfigs.length>0)+ +!!e.hideEmpty+t.filter(e=>e!==null).length}toggleTeamConfig(e){this.patchFilters({teamConfigs:Q(this.filters.teamConfigs,e)})}patchFilters(e){this.filters={...this.filters,...e}}setBound(e,t){let n=t.target.value.trim();if(n===``){this.patchFilters({[e]:null});return}let r=Number(n);this.patchFilters({[e]:Number.isFinite(r)&&r>=0?Math.floor(r):null})}resetFilters(){this.filters={...P},this.selectedProfile=``,this.mapQuery=``}applyProfile(e){if(this.selectedProfile=e,e===``)return;let t=U(this.profiles,e)?this.profiles[e]:void 0;t&&(this.filters={...t},this.profileName=e)}saveProfile(){let e=this.profileName.trim();e!==``&&(this.profiles=Ke(e,this.filters),this.selectedProfile=U(this.profiles,e)?e:this.selectedProfile)}deleteProfile(){this.selectedProfile!==``&&(this.profiles=qe(this.selectedProfile),this.selectedProfile=``,this.defaultProfile=G(this.profiles))}setDefaultProfile(e){Ye(e),this.defaultProfile=G(this.profiles)}canPlay(){let e=document.querySelector(`username-input`);return e?e.canPlay():!0}blockedFromLobbyJoin(){return j(this.desktopUpdateState,this.desktopSessionState)?(M(!1),!0):!1}join(e){if(this.canPlay()&&!this.blockedFromLobbyJoin()){if(!E(e,this.viewerTrusted)){this.showTrustRequired=!0;return}if(this.close(),e.publicGameType===`hosted`){b(`join-lobby-modal`,()=>document.querySelector(`join-lobby-modal`)?.open({lobbyId:e.gameID}));return}this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:{gameID:e.gameID,source:`public`,publicLobbyInfo:e},bubbles:!0,composed:!0,cancelable:!0}))}}};h([m()],Z.prototype,`lobbies`,void 0),h([m()],Z.prototype,`filters`,void 0),h([m()],Z.prototype,`showFilters`,void 0),h([m()],Z.prototype,`mapQuery`,void 0),h([m()],Z.prototype,`profiles`,void 0),h([m()],Z.prototype,`selectedProfile`,void 0),h([m()],Z.prototype,`defaultProfile`,void 0),h([m()],Z.prototype,`profileName`,void 0),h([m()],Z.prototype,`desktopUpdateState`,void 0),h([m()],Z.prototype,`viewerTrusted`,void 0),h([m()],Z.prototype,`viewerSignedIn`,void 0),h([m()],Z.prototype,`showTrustRequired`,void 0),h([m()],Z.prototype,`desktopSessionState`,void 0),Z=h([oe(`detailed-view-modal`)],Z);function Q(e,t){return e.includes(t)?e.filter(e=>e!==t):[...e,t]}function $(e){return d(e.translationKey)}function it(t){return e.map(e=>({map:e,name:$(e)})).filter(({map:e,name:n})=>n.toLowerCase().includes(t)||e.id.toLowerCase().includes(t)).sort((e,n)=>Number(!e.name.toLowerCase().startsWith(t))-Number(!n.name.toLowerCase().startsWith(t))||e.name.localeCompare(n.name)).map(({map:e})=>e)}function at(e){return e===null?``:String(e)}export{Z as DetailedGameViewModal};