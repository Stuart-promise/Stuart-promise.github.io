const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./port-Dgdz_BLL.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css","./ScenarioStart-Nk-x8x0r.js"])))=>i.map(i=>d[i]);
import{I as e,M as t,R as n,_ as r,f as i,g as a,h as o,p as s}from"./Util-CoKI8pPd.js";import{t as c}from"./AssetUrls-C_SqQLHV.js";import{a as l,i as u}from"./SharedUtil-D9r1ZVmY.js";import"./Schemas-DvwFTlpD.js";import{n as d,t as f}from"./GamePortal-BW28d2IT.js";import{I as p,U as m,a as h,b as ee,i as g,it as te,j as ne,ot as re,r as _,t as v,tt as y,u as b,ut as x}from"./decorate-BfJ8604z.js";import{d as S,v as ie,y as ae}from"./UserSettings-DA60oqhW.js";import{n as oe,t as C}from"./InGameModal-DIfyC2zU.js";import{_ as w,u as se}from"./Cosmetics-UusmlCiX.js";import{t as T}from"./preload-helper-kNaey6uv.js";import{r as E}from"./TerrainMapFileLoader-CrLGqlu5.js";import{Br as D,Fr as O,Ir as ce,Jn as le,K as k,Kn as ue,Qn as A,Ur as j,W as de,Xn as fe,Yn as pe,Zn as me,b as he,h as ge,t as M,tr as N,y as P}from"./port-Dgdz_BLL.js";import"./Button-WVcZ3AAr.js";import{a as F,i as I}from"./ScenarioPickerPanel-BFa2nuxH.js";import{a as _e,c as L,i as ve,l as R,n as ye,o as z,r as B,s as V,t as be,u as H}from"./GameConfigHelpers-D8_D3Yzp.js";import{n as xe}from"./BrowserPick-DidWB4D5.js";var U=/^[A-Za-z0-9_-]{1,64}$/;function W(e){let t=e.trim();if(U.test(t))return t;try{let e=new URL(t),n=new URLSearchParams(e.hash.slice(1)).get(`save`);return n!==null&&U.test(n)?n:null}catch{return null}}function Se(e){return`${y.shareOrigin()}/#modal=single-player&save=${encodeURIComponent(e)}`}var G=class extends te{constructor(...e){super(...e),this.signedIn=!1,this.sharedId=null,this.busy=!1,this.expanded=!1,this.saves=`loading`,this.shared=null,this.renamingId=null,this.renameValue=``,this.pendingId=null,this.rowError=null,this.codeValue=``,this.codeInvalid=!1}createRenderRoot(){return this}willUpdate(e){e.has(`signedIn`)&&e.get(`signedIn`)!==void 0&&this.refresh(),e.has(`sharedId`)&&(this.sharedId!==null&&this.expand(),this.loadShared())}expand(){this.expanded||(this.expanded=!0,this.refresh())}toggle(){this.expanded?this.expanded=!1:this.expand()}async refresh(){if(!this.signedIn||!this.expanded)return;this.saves=`loading`;let e=await me();this.saves=e===!1?`error`:e}async loadShared(){let e=this.sharedId;if(e===null){this.shared=null;return}this.shared=`loading`;let t=await fe(e);this.sharedId===e&&(this.shared=t)}load(e,t){this.dispatchEvent(new CustomEvent(`load-saved-game`,{detail:{id:e,shared:t},bubbles:!0,composed:!0}))}openCode(e){e?.preventDefault();let t=W(this.codeValue);if(this.codeInvalid=t===null,t!==null){if(this.codeValue=``,t===this.sharedId){this.loadShared();return}this.dispatchEvent(new CustomEvent(`open-shared-save`,{detail:t,bubbles:!0,composed:!0}))}}async pasteCode(){try{this.codeValue=(await navigator.clipboard.readText()).trim(),this.codeInvalid=!1}catch(e){console.warn(`Failed to read clipboard contents: `,e)}}replace(e){Array.isArray(this.saves)&&(this.saves=this.saves.map(t=>t.id===e.id?e:t))}errorText(e,t){return m(e===`rejected`?t?`saved_games.error.name_not_shareable`:`saved_games.error.name_invalid`:e===`not_found`?`saved_games.error.not_found`:`saved_games.error.request_failed`)}async run(e,t,n){this.pendingId=e.id,this.rowError=null;try{let r=await t();return typeof r==`string`?(this.rowError={id:e.id,message:this.errorText(r,n)},!1):(this.replace(r),!0)}finally{this.pendingId=null}}async toggleShared(e){let t=!e.public;await this.run(e,()=>A(e.id,{public:t}),t)&&t&&await this.copyLink(e.id)}async copyLink(e){try{await b(Se(e)),p(m(`saved_games.link_copied`),`green`)}catch{p(m(`saved_games.error.copy_failed`),`red`)}}startRename(e){this.renamingId=e.id,this.renameValue=e.name,this.rowError=null}async submitRename(e){let t=this.renameValue.trim();if(t===``||t===e.name){this.renamingId=null;return}await this.run(e,()=>A(e.id,{name:t}),e.public)&&(this.renamingId=null)}async deleteSave(e){if(await oe(m(`saved_games.delete_confirm`,{name:e.name}))){this.pendingId=e.id,this.rowError=null;try{let t=await le(e.id);if(t===!0||t===`not_found`){Array.isArray(this.saves)&&(this.saves=this.saves.filter(t=>t.id!==e.id));return}this.rowError={id:e.id,message:this.errorText(t,!1)}}finally{this.pendingId=null}}}details(e){return[ee(e.map)??e.map,ne(e.tick/10),new Date(e.createdAt).toLocaleDateString()].join(` · `)}button(e,t,n={}){return x`<of-ckey
      type="button"
      class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${n.primary?`bg-blue-600 hover:bg-blue-500 text-white`:`bg-white/5 hover:bg-white/10 text-white/80 border border-white/10`}"
      data-action=${n.attr??``}
      ?disabled=${n.disabled??!1}
      @click=${t}
    >
      ${e}
    </of-ckey>`}renderCodeForm(){return x`<form class="flex flex-col gap-1" @submit=${this.openCode}>
      <div class="flex gap-2">
        <input
          type="text"
          class="flex-1 min-w-0 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
          placeholder=${m(`saved_games.code_placeholder`)}
          aria-label=${m(`saved_games.code_placeholder`)}
          data-save-code
          aria-invalid=${this.codeInvalid?`true`:`false`}
          aria-errormessage=${this.codeInvalid?`saved-game-code-error`:re}
          .value=${this.codeValue}
          @input=${e=>{this.codeValue=e.target.value,this.codeInvalid=!1}}
        />
        ${this.button(m(`common.paste`),()=>void this.pasteCode(),{attr:`paste-code`})}
        ${this.button(m(`saved_games.open`),()=>this.openCode(),{primary:!0,disabled:this.codeValue.trim()===``,attr:`open-code`})}
      </div>
      ${this.codeInvalid?x`<div
              id="saved-game-code-error"
              class="text-xs text-red-400"
              data-code-error
            >
              ${m(`saved_games.error.code_invalid`)}
            </div>`:null}
    </form>`}renderShared(){let e=this.shared;if(e===null)return null;let t;return t=e===`loading`?x`<div class="text-sm text-white/50">
        ${m(`saved_games.loading`)}
      </div>`:typeof e==`string`?x`<div class="text-sm text-red-400" data-shared-error>
        ${m(e===`not_found`?`saved_games.error.shared_not_found`:`saved_games.error.request_failed`)}
      </div>`:x`<div class="flex items-center gap-3">
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-white truncate">${e.name}</div>
          <div class="text-xs text-white/50">${this.details(e)}</div>
        </div>
        ${this.button(m(`saved_games.play`),()=>this.load(e.id,!0),{primary:!0,disabled:this.busy,attr:`play-shared`})}
      </div>`,x`<div
      class="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4"
      data-shared-save
    >
      <div
        class="mb-2 text-[11px] font-bold uppercase tracking-wider text-blue-300/80"
      >
        ${m(`saved_games.shared_title`)}
      </div>
      ${t}
    </div>`}renderRow(e){let t=this.pendingId===e.id,n=this.renamingId===e.id,r=this.rowError?.id===e.id?this.rowError.message:null;return x`<li
      class="flex flex-col gap-2 rounded-lg bg-white/5 border border-white/10 p-3"
      data-save-id=${e.id}
    >
      <div class="flex items-center gap-3">
        <div class="flex-1 min-w-0">
          ${n?x`<input
                  class="w-full rounded-md bg-black/30 border border-white/20 px-2 py-1 text-sm text-white"
                  maxlength="64"
                  aria-label=${m(`saved_games.rename`)}
                  .value=${this.renameValue}
                  @input=${e=>this.renameValue=e.target.value}
                  @keydown=${t=>{t.key===`Enter`&&this.submitRename(e),t.key===`Escape`&&(t.stopPropagation(),this.renamingId=null)}}
                />`:x`<div class="flex items-center gap-2">
                  <span class="font-semibold text-white truncate"
                    >${e.name}</span
                  >
                  ${e.public?x`<span
                          class="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-green-500/20 text-green-300"
                          >${m(`saved_games.shared_badge`)}</span
                        >`:null}
                </div>`}
          <div class="text-xs text-white/50">${this.details(e)}</div>
        </div>
        ${this.button(m(`saved_games.play`),()=>this.load(e.id,!1),{primary:!0,disabled:this.busy||t,attr:`play`})}
      </div>
      <div class="flex flex-wrap gap-2">
        ${n?x`${this.button(m(`saved_games.rename_save`),()=>void this.submitRename(e),{disabled:t,attr:`rename-save`})}
              ${this.button(m(`common.cancel`),()=>this.renamingId=null,{disabled:t})}`:this.button(m(`saved_games.rename`),()=>this.startRename(e),{disabled:t,attr:`rename`})}
        ${this.button(m(e.public?`saved_games.unshare`:`saved_games.share`),()=>void this.toggleShared(e),{disabled:t,attr:`toggle-share`})}
        ${e.public?this.button(m(`saved_games.copy_link`),()=>void this.copyLink(e.id),{attr:`copy-link`}):null}
        ${this.button(m(`saved_games.delete`),()=>void this.deleteSave(e),{disabled:t,attr:`delete`})}
      </div>
      ${r===null?null:x`<div class="text-xs text-red-400" data-row-error>
              ${r}
            </div>`}
    </li>`}renderOwn(){if(!this.signedIn)return null;let e=this.saves,t;return t=e===`loading`?x`<div class="text-sm text-white/50">
        ${m(`saved_games.loading`)}
      </div>`:e===`error`?x`<div class="text-sm text-red-400">
        ${m(`saved_games.error.list_failed`)}
      </div>`:e.length===0?x`<div class="text-sm text-white/50" data-saves-empty>
        ${m(`saved_games.empty`)}
      </div>`:x`<ul class="flex flex-col gap-2">
        ${e.map(e=>this.renderRow(e))}
      </ul>`,x`<div data-own-saves>${t}</div>`}render(){let e=this.expanded;return x`<div class="w-full">
      <of-ckey
        type="button"
        aria-expanded=${e}
        data-saved-games-toggle
        @click=${this.toggle}
        class="w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-bold text-white uppercase tracking-wider transition-all duration-200 active:scale-[0.99] ${e?`bg-malibu-blue/20 border-malibu-blue/50`:`bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20`}"
      >
        <svg
          class="w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${e?`rotate-90`:``}"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M4 2l5 4-5 4z" />
        </svg>
        ${m(`saved_games.title`)}
      </of-ckey>
      ${e?x`<div class="mt-4 flex flex-col gap-4">
              ${this.renderCodeForm()}${this.renderShared()}${this.renderOwn()}
            </div>`:null}
    </div>`}};v([g({type:Boolean})],G.prototype,`signedIn`,void 0),v([g({attribute:!1})],G.prototype,`sharedId`,void 0),v([g({type:Boolean})],G.prototype,`busy`,void 0),v([_()],G.prototype,`expanded`,void 0),v([_()],G.prototype,`saves`,void 0),v([_()],G.prototype,`shared`,void 0),v([_()],G.prototype,`renamingId`,void 0),v([_()],G.prototype,`renameValue`,void 0),v([_()],G.prototype,`pendingId`,void 0),v([_()],G.prototype,`rowError`,void 0),v([_()],G.prototype,`codeValue`,void 0),v([_()],G.prototype,`codeInvalid`,void 0),G=v([h(`saved-games-panel`)],G);var K=15e3,q=6e4;function J(e,t,n){let r,i=new Promise(e=>{r=setTimeout(()=>e(n()),t)});return Promise.race([e,i]).finally(()=>clearTimeout(r))}var Y=class extends Error{constructor(e){super(e),this.messageKey=e}},Ce=[t.City,t.DefensePost,t.Factory,t.SAMLauncher,t.HydrogenBomb,t.MIRV],X={selectedMap:n.World,selectedDifficulty:s.Easy,bots:400,infiniteGold:!1,infiniteTroops:!1,compactMap:!1,maxTimer:!1,maxTimerValue:void 0,instantBuild:!1,randomSpawn:!1,crowdControl:!1,useRandomMap:!1,gameMode:a.FFA,teamCount:2,goldMultiplier:!1,goldMultiplierValue:void 0,startingGold:!1,startingGoldValue:void 0,disabledUnits:[],customAlliances:!1,customAllianceMinutes:void 0,waterNukes:!1,doomsdayClock:!1,doomsdayClockSpeed:`normal`,overtime:!1,overtimeStartMinutes:void 0},Z=null,Q=null;async function we(){return Z||(Q??=(async()=>{let t=new Set,n=!1;return await Promise.all(e.map(async e=>{try{(await E.getMapData(e.type).manifest()).nations.length>0&&t.add(e.type)}catch{n=!0}})),n?(Q=null,null):(Z=t,t)})(),Q)}var $=class extends ce{constructor(...e){super(...e),this.routerName=`single-player`,this.selectedMap=X.selectedMap,this.selectedDifficulty=X.selectedDifficulty,this.nations=0,this.defaultNationCount=0,this.bots=X.bots,this.infiniteGold=X.infiniteGold,this.infiniteTroops=X.infiniteTroops,this.compactMap=X.compactMap,this.maxTimer=X.maxTimer,this.maxTimerValue=X.maxTimerValue,this.instantBuild=X.instantBuild,this.randomSpawn=X.randomSpawn,this.crowdControl=X.crowdControl,this.crowdControlConnected=j().isConnected(),this.stopWatchingCrowdControl=null,this.useRandomMap=X.useRandomMap,this.gameMode=X.gameMode,this.teamCount=X.teamCount,this.showAchievements=!1,this.mapWins=new Map,this.eligibleMaps=null,this.userMeResponse=!1,this.goldMultiplier=X.goldMultiplier,this.goldMultiplierValue=X.goldMultiplierValue,this.startingGold=X.startingGold,this.startingGoldValue=X.startingGoldValue,this.disabledUnits=[...X.disabledUnits],this.customAlliances=X.customAlliances,this.customAllianceMinutes=X.customAllianceMinutes,this.waterNukes=X.waterNukes,this.doomsdayClock=X.doomsdayClock,this.doomsdayClockSpeed=X.doomsdayClockSpeed,this.overtime=X.overtime,this.overtimeStartMinutes=X.overtimeStartMinutes,this.starting=!1,this.sharedSaveId=null,this.scenarioSelection=null,this.customMap=null,this.customMapPick=0,this.startAttempt=0,this.overlayAttempt=0,this.mapLoader=E,this.userSettings=new S,this.lobbyPresets=[],this.selectedPresetName=``,this.toggleAchievements=()=>{this.showAchievements=!this.showAchievements,this.showAchievements&&this.ensureEligibleMaps()},this.handleUserMeResponse=e=>{this.userMeResponse=e.detail,P(e.detail)||(this.scenarioSelection=null,this.customMap!==null&&(this.clearCustomMap(),this.loadNationCount())),this.applyAchievements(e.detail)},this.handlePresetSelect=e=>{this.selectedPresetName=e.detail},this.handlePresetLoad=async e=>{let t=e.detail,n=this.lobbyPresets.find(e=>e.name.toLowerCase()===t.toLowerCase());n&&(await this.importPresetConfig(n.config),this.selectedPresetName=n.name,p(m(`lobby_config.preset.loaded`),`green`))},this.handlePresetSave=e=>{if(this.customMap!==null){p(m(`lobby_config.preset.no_custom_map`),`red`);return}let t=e.detail,n=ae(t,this.exportPresetConfig(),this.userSettings);if(!n){p(m(`lobby_config.preset.save_failed`),`red`);return}this.lobbyPresets=n;let r=n.find(e=>e.name.toLowerCase()===t.trim().toLowerCase());this.selectedPresetName=r?r.name:t.trim(),p(m(`lobby_config.preset.saved`),`green`)},this.handlePresetDelete=e=>{let t=e.detail,n=ie(t,this.userSettings);if(!n){p(m(`lobby_config.preset.delete_failed`),`red`);return}this.lobbyPresets=n,this.selectedPresetName.toLowerCase()===t.toLowerCase()&&(this.selectedPresetName=``),p(m(`lobby_config.preset.deleted`),`green`)},this.handleConfigRandomMapSelected=()=>{this.handleSelectRandomMap()},this.closeCount=0,this.openBrowser=e=>{let t=e.detail,n=this.closeCount;D(`scenario-browser-modal`,()=>{n===this.closeCount&&this.querySelector(`scenario-browser-picker`)?.open({tab:t})})},this.handleBrowserPick=e=>{e.detail.kind===`map`&&this.querySelector(`game-config-settings`)?.showCustomMap(),this.applyBrowserPick(e.detail)},this.handleCustomMapPick=e=>this.pickCustomMap(e.detail),this.handleConfigMapSelected=e=>{let t=e;this.handleMapSelection(t.detail.map)},this.handleConfigDifficultySelected=e=>{let t=e;this.handleDifficultySelection(t.detail.difficulty)},this.handleConfigDoomsdayClockSpeedSelected=e=>{let t=e;this.doomsdayClockSpeed=t.detail.speed},this.handleConfigGameModeSelected=e=>{let t=e;this.handleGameModeSelection(t.detail.mode)},this.handleConfigTeamCountSelected=e=>{let t=e;this.handleTeamCountSelection(t.detail.count)},this.handleConfigOptionToggleChanged=e=>{let{labelKey:t,checked:n}=e.detail;switch(t){case`game_settings.instant_build`:this.instantBuild=n;break;case`game_settings.random_spawn`:this.randomSpawn=n;break;case`game_settings.crowd_control`:this.crowdControl=n;break;case`game_settings.infinite_gold`:this.infiniteGold=n;break;case`game_settings.infinite_troops`:this.infiniteTroops=n;break;case`game_settings.compact_map`:this.handleCompactMapChange(n);break;case`game_settings.water_nukes`:this.waterNukes=n;break;case`game_settings.doomsday_clock`:this.doomsdayClock=n;break;default:break}},this.handleConfigUnitToggleChanged=e=>{let{unit:t,checked:n}=e.detail;this.disabledUnits=ve(this.disabledUnits,t,n)},this.handleBotsChange=e=>{let t=e.detail.value;isNaN(t)||t<0||t>1e3||(this.bots=t)},this.handleNationsChange=e=>{let t=e.detail.value;isNaN(t)||t<0||t>400||(this.nations=t)},this.handleMaxTimerToggle=(e,t)=>{this.maxTimer=e,this.maxTimerValue=H(t)},this.handleGoldMultiplierToggle=(e,t)=>{this.goldMultiplier=e,this.goldMultiplierValue=H(t)},this.handleStartingGoldToggle=(e,t)=>{this.startingGold=e,this.startingGoldValue=H(t)},this.handleCustomAlliancesToggle=(e,t)=>{this.customAlliances=e,this.customAllianceMinutes=H(t)},this.handleOvertimeToggle=(e,t)=>{this.overtime=e,this.overtimeStartMinutes=H(t)},this.handleOvertimeMinutesKeyDown=e=>{L(e,[`-`,`+`,`e`])},this.handleOvertimeMinutesInput=e=>{let t=e.target,n=V(t,{min:1,max:120,stripPattern:/[e+-]/gi});n!==void 0&&(this.overtimeStartMinutes=n)},this.handleCustomAllianceMinutesKeyDown=e=>{L(e,[`-`,`+`,`e`])},this.handleCustomAllianceMinutesInput=e=>{let t=e.target,n=V(t,{min:0,max:15});n!==void 0&&(this.customAllianceMinutes=n)},this.handleMaxTimerValueKeyDown=e=>{L(e,[`-`,`+`,`e`])},this.handleMaxTimerValueChanges=e=>{let t=e.target,n=V(t,{min:1,max:120,stripPattern:/[e+-]/gi});this.maxTimerValue=n},this.handleGoldMultiplierValueKeyDown=e=>{L(e,[`+`,`-`,`e`,`E`])},this.handleGoldMultiplierValueChanges=e=>{let t=e.target,n=z(t,{min:.1,max:1e3});n===void 0?(this.goldMultiplierValue=void 0,t.value=``):this.goldMultiplierValue=n},this.handleStartingGoldValueKeyDown=e=>{L(e,[`-`,`+`,`e`,`E`])},this.handleStartingGoldValueChanges=e=>{let t=e.target,n=z(t,{min:.1,max:1e3});n===void 0?(this.startingGoldValue=void 0,t.value=``):this.startingGoldValue=n},this.handleLoadSavedGame=e=>{let{id:t,shared:n}=e.detail;this.startSavedGame(t,n)},this.handleScenarioSelection=e=>{e.currentTarget.isConnected&&(this.scenarioSelection=e.detail,this.scenarioSelection!==null&&this.customMap!==null&&(this.clearCustomMap(),this.loadNationCount()))},this.handleStart=()=>{let e=this.scenarioSelection;e!==`pending`&&(e===null?this.startGame():this.startScenario(e.bundle,e.nationID))}}connectedCallback(){super.connectedCallback(),this.stopWatchingCrowdControl=j().onChange(()=>{this.crowdControlConnected=j().isConnected()}),this.lobbyPresets=this.userSettings.getLobbyPresets(),document.addEventListener(`userMeResponse`,this.handleUserMeResponse);let e=ue();e!==null&&(this.userMeResponse=e.response,this.applyAchievements(e.response)),this.loadNationCount()}disconnectedCallback(){this.stopWatchingCrowdControl?.(),this.stopWatchingCrowdControl=null,document.removeEventListener(`userMeResponse`,this.handleUserMeResponse),super.disconnectedCallback()}async ensureEligibleMaps(){if(this.eligibleMaps)return;let e=await we();e&&(this.eligibleMaps=e)}medalCounts(){let e={[s.Easy]:0,[s.Medium]:0,[s.Hard]:0,[s.Impossible]:0};if(!this.eligibleMaps)return e;for(let[t,n]of this.mapWins)if(this.eligibleMaps.has(t))for(let t of n)e[t]++;return e}renderNotLoggedInBanner(){return f.isOnGamePortal()?x``:x`<of-ckey
      class="px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-200 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 whitespace-nowrap shrink-0 cursor-pointer hover:bg-yellow-500/30"
      @click=${()=>{this.close(),window.showPage?.(`page-account`)}}
    >
      ${m(`single_modal.sign_in_for_achievements`)}
    </of-ckey>`}applyAchievements(e){if(!e){this.mapWins=new Map;return}let t=e.player.achievements.singleplayerMap,r=new Map;for(let e of t){let{mapName:t,difficulty:i}=e??{},a=typeof t==`string`&&Object.values(n).includes(t),o=typeof i==`string`&&Object.values(s).includes(i);if(!a||!o)continue;let c=t,l=r.get(c)??new Set;l.add(i),r.set(c,l)}this.mapWins=r}renderHeaderSlot(){let e=N(this.userMeResponse);return O({title:m(`main.solo`)||`Solo`,onBack:()=>this.close(),ariaLabel:m(`common.back`),rightContent:x`<div class="flex flex-wrap items-center gap-2">
          <lobby-preset-controls
            .presets=${this.lobbyPresets}
            .selectedName=${this.selectedPresetName}
            @preset-select=${this.handlePresetSelect}
            @preset-load=${this.handlePresetLoad}
            @preset-save=${this.handlePresetSave}
            @preset-delete=${this.handlePresetDelete}
          ></lobby-preset-controls>
          ${e?x`<of-ckey
                  @click=${this.toggleAchievements}
                  class="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all shrink-0 ${this.showAchievements?`bg-yellow-500/10 border-yellow-500/30 text-yellow-400`:`text-white/60`}"
                >
                  <img
                    src=${c(`images/MedalIconWhite.svg`)}
                    class="w-4 h-4 opacity-80 shrink-0"
                    style="${this.showAchievements?``:`filter: grayscale(1);`}"
                  />
                  <span
                    class="text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                    >${m(`single_modal.toggle_achievements`)}</span
                  >
                </of-ckey>`:this.renderNotLoggedInBanner()}
        </div>
        ${e&&this.showAchievements?this.renderMedalOverview():null}`})}renderMedalOverview(){let e=this.medalCounts(),t=this.eligibleMaps?.size??null;return x`<div class="basis-full w-full">
      <div
        class="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 rounded-xl border border-yellow-500/20 bg-yellow-500/5"
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-yellow-400/80 shrink-0"
        >
          ${m(`single_modal.medals_earned`)}
        </span>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          ${I.map(t=>this.renderMedalStat(t,e[t]))}
        </div>
        <span
          class="ml-auto text-[11px] font-semibold uppercase tracking-wider text-white/40 shrink-0"
        >
          ${m(`single_modal.medals_of_maps`,{total:t??`…`})}
        </span>
      </div>
    </div>`}renderMedalStat(e,t){return x`<div
      class="flex items-center gap-1.5"
      title=${m(`difficulty.${e.toLowerCase()}`)}
    >
      ${F(e,`w-4 h-4`)}
      <span class="text-xs font-medium text-white/50 hidden sm:inline"
        >${m(`difficulty.${e.toLowerCase()}`)}</span
      >
      <span class="text-sm font-bold text-white tabular-nums">${t}</span>
    </div>`}render(){return x`${super.render()}
      <scenario-browser-picker
        @browser-pick=${this.handleBrowserPick}
      ></scenario-browser-picker>`}renderBody(){let e=[x`<toggle-input-card
        .labelKey=${`game_settings.max_timer`}
        .checked=${this.maxTimer}
        .inputId=${`end-timer-value`}
        .inputMin=${1}
        .inputMax=${120}
        .inputValue=${this.maxTimerValue}
        .inputAriaLabel=${m(`game_settings.max_timer`)}
        .inputPlaceholder=${m(`game_settings.mins_placeholder`)}
        .defaultInputValue=${30}
        .minValidOnEnable=${1}
        .onToggle=${this.handleMaxTimerToggle}
        .onInput=${this.handleMaxTimerValueChanges}
        .onKeyDown=${this.handleMaxTimerValueKeyDown}
      ></toggle-input-card>`,x`<toggle-input-card
        .labelKey=${`game_settings.gold_multiplier`}
        .checked=${this.goldMultiplier}
        .inputId=${`gold-multiplier-value`}
        .inputMin=${.1}
        .inputMax=${1e3}
        .inputStep=${`any`}
        .inputValue=${this.goldMultiplierValue}
        .inputAriaLabel=${m(`game_settings.gold_multiplier`)}
        .inputPlaceholder=${`2.0x`}
        .defaultInputValue=${2}
        .minValidOnEnable=${.1}
        .onToggle=${this.handleGoldMultiplierToggle}
        .onChange=${this.handleGoldMultiplierValueChanges}
        .onKeyDown=${this.handleGoldMultiplierValueKeyDown}
      ></toggle-input-card>`,x`<toggle-input-card
        .labelKey=${`game_settings.starting_gold`}
        .checked=${this.startingGold}
        .inputId=${`starting-gold-value`}
        .inputMin=${.1}
        .inputMax=${1e3}
        .inputStep=${`any`}
        .inputValue=${this.startingGoldValue}
        .inputAriaLabel=${m(`game_settings.starting_gold`)}
        .inputPlaceholder=${`5`}
        .defaultInputValue=${5}
        .minValidOnEnable=${.1}
        .onToggle=${this.handleStartingGoldToggle}
        .onChange=${this.handleStartingGoldValueChanges}
        .onKeyDown=${this.handleStartingGoldValueKeyDown}
      ></toggle-input-card>`,x`<toggle-input-card
        .labelKey=${`game_settings.custom_alliances`}
        .checked=${this.customAlliances}
        .inputMin=${0}
        .inputMax=${15}
        .inputStep=${1}
        .inputValue=${this.customAllianceMinutes}
        .inputAriaLabel=${m(`game_settings.custom_alliances`)}
        .inputPlaceholder=${m(`game_settings.mins_placeholder`)}
        .defaultInputValue=${0}
        .minValidOnEnable=${0}
        .zeroLabel=${`(${m(`public_game_modifier.disable_alliances`)})`}
        .onToggle=${this.handleCustomAlliancesToggle}
        .onInput=${this.handleCustomAllianceMinutesInput}
        .onKeyDown=${this.handleCustomAllianceMinutesKeyDown}
      ></toggle-input-card>`,x`<toggle-input-card
        .labelKey=${`game_settings.overtime`}
        .checked=${this.overtime}
        .inputMin=${1}
        .inputMax=${120}
        .inputStep=${1}
        .inputValue=${this.overtimeStartMinutes}
        .inputAriaLabel=${m(`game_settings.overtime`)}
        .inputPlaceholder=${m(`game_settings.mins_placeholder`)}
        .defaultInputValue=${30}
        .minValidOnEnable=${1}
        .onToggle=${this.handleOvertimeToggle}
        .onInput=${this.handleOvertimeMinutesInput}
        .onKeyDown=${this.handleOvertimeMinutesKeyDown}
      ></toggle-input-card>`];return x`
      <div class="flex flex-col h-full">
        <div
          class="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-6 pt-4 pb-6 mr-1 mx-auto w-full max-w-5xl"
        >
          <saved-games-panel
            class="block mb-6"
            .signedIn=${N(this.userMeResponse)}
            .sharedId=${this.sharedSaveId}
            .busy=${this.starting}
            @load-saved-game=${this.handleLoadSavedGame}
            @open-shared-save=${e=>this.sharedSaveId=e.detail}
          ></saved-games-panel>
          ${P(this.userMeResponse)?x`<scenario-picker-panel
                  class="block mb-6"
                  .busy=${this.starting}
                  @scenario-selection=${this.handleScenarioSelection}
                  @open-scenario-browser=${this.openBrowser}
                ></scenario-picker-panel>`:null}
          <game-config-settings
            class="block"
            .sectionGapClass=${`space-y-6`}
            .settings=${{map:{selected:this.customMap===null?this.selectedMap:i,useRandom:this.useRandomMap,showMedals:this.showAchievements,mapWins:this.mapWins,customTab:P(this.userMeResponse)?x`<custom-map-list
                      .busy=${this.starting}
                      .selected=${this.customMap}
                      @custom-map-pick=${this.handleCustomMapPick}
                      @open-scenario-browser=${this.openBrowser}
                    ></custom-map-list>`:void 0},difficulty:{selected:this.selectedDifficulty,disabled:this.nations===0},gameMode:{selected:this.gameMode},teamCount:{selected:this.teamCount},options:{bots:{value:this.bots,labelKey:`game_settings.bots`,disabledKey:`common.disabled`},nations:{value:this.nations,defaultValue:this.defaultNationCount,labelKey:`game_settings.nations`,disabledKey:`common.disabled`},toggles:[{labelKey:`game_settings.instant_build`,checked:this.instantBuild},{labelKey:`game_settings.random_spawn`,checked:this.randomSpawn},...this.crowdControlConnected?[{labelKey:`game_settings.crowd_control`,checked:this.crowdControl}]:[],{labelKey:`game_settings.infinite_gold`,checked:this.infiniteGold},{labelKey:`game_settings.infinite_troops`,checked:this.infiniteTroops},{labelKey:`game_settings.compact_map`,checked:this.compactMap},{labelKey:`game_settings.water_nukes`,checked:this.waterNukes},{labelKey:`game_settings.doomsday_clock`,checked:this.doomsdayClock,doomsdayClockSpeed:this.doomsdayClockSpeed}],inputCards:e},unitTypes:{titleKey:`game_settings.disable_units`,disabledUnits:this.disabledUnits}}}
            @map-selected=${this.handleConfigMapSelected}
            @random-map-selected=${this.handleConfigRandomMapSelected}
            @difficulty-selected=${this.handleConfigDifficultySelected}
            @doomsday-clock-speed-selected=${this.handleConfigDoomsdayClockSpeedSelected}
            @game-mode-selected=${this.handleConfigGameModeSelected}
            @team-count-selected=${this.handleConfigTeamCountSelected}
            @bots-changed=${this.handleBotsChange}
            @nations-changed=${this.handleNationsChange}
            @option-toggle-changed=${this.handleConfigOptionToggleChanged}
            @unit-toggle-changed=${this.handleConfigUnitToggleChanged}
          ></game-config-settings>
        </div>

        <!-- Footer Action -->
        <div
          class="p-6 compact:py-3 border-t border-white/10 bg-black/20 shrink-0"
        >
          ${N(this.userMeResponse)&&this.scenarioSelection===null&&this.hasOptionsChanged()?x`<div
                  class="mb-4 px-4 py-3 rounded-xl bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-bold uppercase tracking-wider text-center"
                >
                  ${m(`single_modal.options_changed_no_achievements`)}
                </div>`:null}
          <o-button
            variant="primary"
            width="block"
            size="lg"
            translationKey=${this.starting?`game_settings.starting`:`game_settings.start`}
            .disable=${this.starting||this.scenarioSelection===`pending`||this.scenarioSelection===null&&!this.customMapReady()}
            @click=${this.handleStart}
          ></o-button>
        </div>
      </div>
    `}hasOptionsChanged(){return this.nations!==this.defaultNationCount||this.bots!==X.bots||this.infiniteGold!==X.infiniteGold||this.infiniteTroops!==X.infiniteTroops||this.compactMap!==X.compactMap||this.maxTimer!==X.maxTimer||this.instantBuild!==X.instantBuild||this.randomSpawn!==X.randomSpawn||this.crowdControl!==X.crowdControl||this.gameMode!==X.gameMode||this.goldMultiplier!==X.goldMultiplier||this.startingGold!==X.startingGold||this.customAlliances!==X.customAlliances||this.customAllianceMinutes!==X.customAllianceMinutes||this.waterNukes!==X.waterNukes||this.doomsdayClock!==X.doomsdayClock||this.doomsdayClock&&this.doomsdayClockSpeed!==X.doomsdayClockSpeed||this.overtime!==X.overtime||this.disabledUnits.length>0}onClose(){if(this.closeCount++,this.startAttempt++,this.overlayAttempt!==0){this.overlayAttempt=0;let e=document.querySelector(`game-starting-modal`);e instanceof M&&e.hide()}this.sharedSaveId=null,this.scenarioSelection=null;let e=this.querySelector(`scenario-browser-picker`);e?.isOpen?.()&&e.close(),this.querySelector(`scenario-picker-panel`)?.reset(),this.resetOptions()}async startTutorial(){w(),!this.starting&&await this.launch(async({resolvedName:e,cosmetics:t},i)=>{let c=l();return{gameID:c,gameStartInfo:{gameID:c,players:[{clientID:u(),username:e.name,clanTag:this.resolveClanTag(i,a.FFA),cosmetics:t}],config:{gameMap:n.Tutorial,gameMapSize:o.Normal,gameType:r.Singleplayer,gameMode:a.FFA,difficulty:s.Easy,bots:0,nations:`default`,infiniteGold:!1,donateGold:!1,donateTroops:!1,infiniteTroops:!1,instantBuild:!1,randomSpawn:!1,disableAlliances:!0,disabledUnits:Ce,startingGold:75e4,tutorial:!0},lobbyCreatedAt:Date.now()},source:`singleplayer`}})}async startSoloWithGuide(){w(),this.resetOptions(),await this.loadNationCount(),new S().setTutorialDismissed(!1),await this.startGame()}resetOptions(){this.starting=!1,this.selectedPresetName=``,this.selectedMap=X.selectedMap,this.clearCustomMap(),this.selectedDifficulty=X.selectedDifficulty,this.gameMode=X.gameMode,this.useRandomMap=X.useRandomMap,this.bots=X.bots,this.nations=0,this.defaultNationCount=0,this.infiniteGold=X.infiniteGold,this.infiniteTroops=X.infiniteTroops,this.compactMap=X.compactMap,this.maxTimer=X.maxTimer,this.maxTimerValue=X.maxTimerValue,this.instantBuild=X.instantBuild,this.randomSpawn=X.randomSpawn,this.crowdControl=X.crowdControl,this.teamCount=X.teamCount,this.disabledUnits=[...X.disabledUnits],this.goldMultiplier=X.goldMultiplier,this.goldMultiplierValue=X.goldMultiplierValue,this.startingGold=X.startingGold,this.startingGoldValue=X.startingGoldValue,this.customAlliances=X.customAlliances,this.customAllianceMinutes=X.customAllianceMinutes,this.waterNukes=X.waterNukes,this.doomsdayClock=X.doomsdayClock,this.doomsdayClockSpeed=X.doomsdayClockSpeed,this.overtime=X.overtime,this.overtimeStartMinutes=X.overtimeStartMinutes}onOpen(e){this.crowdControlConnected=j().isConnected(),this.lobbyPresets=this.userSettings.getLobbyPresets();let t=e?.save;this.sharedSaveId=typeof t==`string`?W(t):null,this.querySelector(`saved-games-panel`)?.refresh(),this.loadNationCount();let n=xe(e);n!==null&&this.applyBrowserPick(n),w()}exportPresetConfig(){return{gameMap:this.selectedMap,useRandomMap:this.useRandomMap,compactMap:this.compactMap,difficulty:this.selectedDifficulty,gameMode:this.gameMode,teamCount:this.teamCount,bots:this.bots,nations:R(this.nations,this.defaultNationCount),infiniteGold:this.infiniteGold,infiniteTroops:this.infiniteTroops,instantBuild:this.instantBuild,randomSpawn:this.randomSpawn,maxTimer:this.maxTimer,maxTimerValue:this.maxTimerValue,disabledUnits:[...this.disabledUnits],goldMultiplier:this.goldMultiplier,goldMultiplierValue:this.goldMultiplierValue,startingGold:this.startingGold,startingGoldValue:this.startingGoldValue,customAlliances:this.customAlliances,customAllianceMinutes:this.customAllianceMinutes,waterNukes:this.waterNukes,doomsdayClock:this.doomsdayClock,doomsdayClockSpeed:this.doomsdayClockSpeed,overtime:this.overtime,overtimeStartMinutes:this.overtimeStartMinutes}}async importPresetConfig(e){this.clearCustomMap(),this.useRandomMap=e.useRandomMap??!1,this.selectedMap=this.useRandomMap?B():e.gameMap,this.compactMap=e.compactMap??!1,this.selectedDifficulty=e.difficulty,this.gameMode=e.gameMode,this.teamCount=e.teamCount,this.bots=e.bots,this.infiniteGold=e.infiniteGold??!1,this.infiniteTroops=e.infiniteTroops??!1,this.instantBuild=e.instantBuild??!1,this.randomSpawn=e.randomSpawn??!1,this.maxTimer=e.maxTimer??!1,this.maxTimerValue=e.maxTimerValue,this.disabledUnits=e.disabledUnits?[...e.disabledUnits]:[],this.goldMultiplier=e.goldMultiplier??!1,this.goldMultiplierValue=e.goldMultiplierValue,this.startingGold=e.startingGold??!1,this.startingGoldValue=e.startingGoldValue,this.customAlliances=e.customAlliances??!1,this.customAllianceMinutes=e.customAllianceMinutes,this.waterNukes=e.waterNukes??!1,this.doomsdayClock=e.doomsdayClock??!1,this.doomsdayClockSpeed=e.doomsdayClockSpeed??`normal`,this.overtime=e.overtime??!1,this.overtimeStartMinutes=e.overtimeStartMinutes,await this.loadNationCount(),e.nations!==void 0&&(this.nations=_e(e.nations,this.defaultNationCount))}handleSelectRandomMap(){this.clearCustomMap(),this.useRandomMap=!0,this.selectedMap=B(),this.loadNationCount()}handleMapSelection(e){this.clearCustomMap(),this.selectedMap=e,this.useRandomMap=!1,this.loadNationCount()}clearCustomMap(){this.customMapPick++,this.customMap=null}customMapReady(){return this.customMap===null||typeof this.customMap.download!=`string`}applyBrowserPick(e){e.kind===`map`?this.pickCustomMap(e.entry):this.updateComplete.then(()=>this.querySelector(`scenario-picker-panel`)?.preselect(e.entry))}async pickCustomMap(e){if(this.starting)return;let t=++this.customMapPick;this.querySelector(`scenario-picker-panel`)?.reset(),this.useRandomMap=!1,this.customMap={entry:e,download:`loading`};let n=await ge(e.id);t===this.customMapPick&&(this.customMap={entry:e,download:n},typeof n!=`string`&&this.setNationCount(n.bundle.files.manifest.nations.length))}handleDifficultySelection(e){this.selectedDifficulty=e}handleCompactMapChange(e){this.compactMap=e,this.bots=be(this.bots,e),this.nations=ye(this.nations,this.defaultNationCount,e)}getEndTimerInput(){return this.renderRoot.querySelector(`#end-timer-value`)??this.querySelector(`#end-timer-value`)}handleGameModeSelection(e){this.gameMode=e}handleTeamCountSelection(e){this.teamCount=e}async resolveNameAndCosmetics(e){let t=()=>e?.resolvedName()??d();return await J((async()=>{await e?.whenSeeded();let t=e?.rerollIfAnonymized()??d(),n=new S().anonymizeToggle();return{resolvedName:t,cosmetics:await se({verified:t.verified,anonymized:n})}})(),K,()=>{console.warn(`Start preparation exceeded its deadline; starting on defaults`);let e=t();return{resolvedName:e,cosmetics:e.verified?{verified:!0}:{}}})}awaitMidgameAd(){return J(f.requestMidgameAd(),q,()=>{console.warn(`Midgame ad never signalled completion; starting anyway`)})}resolveClanTag(e,t){return this.userSettings.anonymizeToggle()&&(t===a.FFA||this.userSettings.anonymizeHideClanTagInTeams())?null:e?.getClanTag()??null}async startGame(){if(this.starting)return;let e;if(this.maxTimer){if(!this.maxTimerValue||this.maxTimerValue<=0){console.error(`Max timer is enabled but no valid value is set`),await C(m(`single_modal.max_timer_invalid`)||`Please enter a valid max timer value (1-120 minutes)`);let e=this.getEndTimerInput();e&&(e.focus(),e.select());return}e=Math.max(1,Math.min(120,this.maxTimerValue))}let s=this.customMap?.download,c=s===void 0||typeof s==`string`?null:s,d=c===null?void 0:()=>k(c.bundle);await this.launch(async({resolvedName:s,cosmetics:d},f)=>{console.log(c===null?`Starting single player game with map: ${n[this.selectedMap]}${this.useRandomMap?` (Randomly selected)`:``}`:`Starting single player game on custom map ${c.customMap.id} v${c.customMap.version}`);let p=u(),m=l();return{gameID:m,gameStartInfo:{gameID:m,players:[{clientID:p,username:s.name,clanTag:this.resolveClanTag(f,this.gameMode),cosmetics:d}],config:{...c===null?{gameMap:this.selectedMap}:{gameMap:i,customMap:c.customMap},gameMapSize:this.compactMap?o.Compact:o.Normal,gameType:r.Singleplayer,gameMode:this.gameMode,playerTeams:this.teamCount,difficulty:this.selectedDifficulty,maxTimerValue:e,bots:this.bots,infiniteGold:this.infiniteGold,donateGold:this.gameMode===a.Team,donateTroops:this.gameMode===a.Team,infiniteTroops:this.infiniteTroops,instantBuild:this.instantBuild,randomSpawn:this.randomSpawn,...this.crowdControl?{crowdControl:!0}:{},disabledUnits:this.disabledUnits.filter(e=>Object.values(t).includes(e)),nations:R(this.nations,this.defaultNationCount),...this.goldMultiplier&&this.goldMultiplierValue?{goldMultiplier:this.goldMultiplierValue}:{},...this.startingGold&&this.startingGoldValue!==void 0?{startingGold:Math.round(this.startingGoldValue*1e6)}:{},...this.customAlliances?{customAllianceDuration:this.customAllianceMinutes??0}:{},...this.waterNukes?{waterNukes:!0}:{},...this.doomsdayClock?{doomsdayClock:{enabled:!0,speed:this.doomsdayClockSpeed}}:{},...this.overtime?{overtime:{enabled:!0,startMinutes:this.overtimeStartMinutes??30}}:{}},lobbyCreatedAt:Date.now()},source:`singleplayer`}},d)}async startSavedGame(e,t){if(!this.starting)try{await this.launch(async({resolvedName:n,cosmetics:i},a)=>{let o=await pe(e,t);if(typeof o==`string`)throw new Y(o===`not_found`?`saved_games.error.not_found`:`saved_games.error.download_failed`);let{readSnapshotHeader:s}=await T(async()=>{let{readSnapshotHeader:e}=await import(`./port-Dgdz_BLL.js`).then(e=>e.i);return{readSnapshotHeader:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30]),import.meta.url),c;try{c=await s(o)}catch(e){throw console.warn(`Saved game is not a snapshot this build reads`,e),new Y(`saved_games.error.unreadable`)}let u=c.humans[0];if(c.gameConfig.gameType!==r.Singleplayer||c.humans.length!==1)throw new Y(`saved_games.error.not_singleplayer`);console.log(`Resuming saved game ${e} on ${c.gameConfig.gameMap} at tick ${c.tick}`);let d=l();return{gameID:d,gameStartInfo:{gameID:d,players:[{clientID:u.clientID,username:n.name,clanTag:this.resolveClanTag(a,c.gameConfig.gameMode),cosmetics:i}],config:c.gameConfig,lobbyCreatedAt:Date.now()},snapshot:o,source:`singleplayer`}})}catch(e){e instanceof Y||console.error(`Failed to start the saved game`,e),await C(m(e instanceof Y?e.messageKey:`saved_games.error.load_failed`))}}async startScenario(e,t){if(this.starting)return;let n=this.startAttempt+1;try{await this.launch(async({resolvedName:n,cosmetics:r},i)=>{let{scenarioBundleGameStart:o}=await T(async()=>{let{scenarioBundleGameStart:e}=await import(`./ScenarioStart-Nk-x8x0r.js`);return{scenarioBundleGameStart:e}},__vite__mapDeps([31,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30]),import.meta.url);return o(e,t,{username:n.name,clanTag:this.resolveClanTag(i,a.FFA),cosmetics:r})},()=>k(e))}catch(e){if(console.error(`Failed to start the scenario`,e),n!==this.startAttempt)return;await C(m(e instanceof de?he(e.problem):`scenario_picker.error.start_failed`))}}async launch(e,t){this.starting=!0;let n=++this.startAttempt,r=document.querySelector(`game-starting-modal`),i=r instanceof M?r:null;this.overlayAttempt=n,i?.show();try{let r=document.querySelector(`username-input`),i=await this.resolveNameAndCosmetics(r);if(n!==this.startAttempt)return;let a=await e(i,r);if(n!==this.startAttempt||(await this.awaitMidgameAd(),n!==this.startAttempt))return;t?.(),this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:a,bubbles:!0,composed:!0,cancelable:!0})),this.overlayAttempt=0,this.close()}finally{n===this.startAttempt&&(this.starting=!1),this.overlayAttempt===n&&(this.overlayAttempt=0,i?.hide())}}async loadNationCount(){let e=this.selectedMap;try{let t=await this.mapLoader.getMapData(e).manifest();this.selectedMap===e&&this.customMap===null&&this.setNationCount(t.nations.length)}catch(e){console.warn(`Failed to load nation count`,e)}}setNationCount(e){this.defaultNationCount=e,this.nations=this.compactMap?Math.max(0,Math.floor(e*.25)):e}};v([_()],$.prototype,`selectedMap`,void 0),v([_()],$.prototype,`selectedDifficulty`,void 0),v([_()],$.prototype,`nations`,void 0),v([_()],$.prototype,`defaultNationCount`,void 0),v([_()],$.prototype,`bots`,void 0),v([_()],$.prototype,`infiniteGold`,void 0),v([_()],$.prototype,`infiniteTroops`,void 0),v([_()],$.prototype,`compactMap`,void 0),v([_()],$.prototype,`maxTimer`,void 0),v([_()],$.prototype,`maxTimerValue`,void 0),v([_()],$.prototype,`instantBuild`,void 0),v([_()],$.prototype,`randomSpawn`,void 0),v([_()],$.prototype,`crowdControl`,void 0),v([_()],$.prototype,`crowdControlConnected`,void 0),v([_()],$.prototype,`useRandomMap`,void 0),v([_()],$.prototype,`gameMode`,void 0),v([_()],$.prototype,`teamCount`,void 0),v([_()],$.prototype,`showAchievements`,void 0),v([_()],$.prototype,`mapWins`,void 0),v([_()],$.prototype,`eligibleMaps`,void 0),v([_()],$.prototype,`userMeResponse`,void 0),v([_()],$.prototype,`goldMultiplier`,void 0),v([_()],$.prototype,`goldMultiplierValue`,void 0),v([_()],$.prototype,`startingGold`,void 0),v([_()],$.prototype,`startingGoldValue`,void 0),v([_()],$.prototype,`disabledUnits`,void 0),v([_()],$.prototype,`customAlliances`,void 0),v([_()],$.prototype,`customAllianceMinutes`,void 0),v([_()],$.prototype,`waterNukes`,void 0),v([_()],$.prototype,`doomsdayClock`,void 0),v([_()],$.prototype,`doomsdayClockSpeed`,void 0),v([_()],$.prototype,`overtime`,void 0),v([_()],$.prototype,`overtimeStartMinutes`,void 0),v([_()],$.prototype,`starting`,void 0),v([_()],$.prototype,`sharedSaveId`,void 0),v([_()],$.prototype,`scenarioSelection`,void 0),v([_()],$.prototype,`customMap`,void 0),v([_()],$.prototype,`lobbyPresets`,void 0),v([_()],$.prototype,`selectedPresetName`,void 0),$=v([h(`single-player-modal`)],$);export{q as MIDGAME_AD_DEADLINE_MS,K as START_PREPARE_DEADLINE_MS,$ as SinglePlayerModal};