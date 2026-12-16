import{U as e,a as t,r as n,t as r,ut as i}from"./decorate-BfJ8604z.js";import{A as a,C as o,D as s,E as c,F as l,Fr as u,H as d,I as f,Ir as p,Kn as m,M as h,O as g,P as _,R as v,S as y,U as b,V as x,_ as S,b as C,k as w,w as T,z as E}from"./port-Dgdz_BLL.js";import{t as D}from"./BrowserPick-DidWB4D5.js";import{n as O}from"./ScenarioName-VEkhBevP.js";import{i as k,n as A,r as j,t as M}from"./NewFeatures-CQ9nTib0.js";var N=class{constructor(e){this.host=e,this.refresh=()=>this.host.requestUpdate(),this.handleStorage=e=>{j(e)&&this.refresh()},e.addController(this)}hostConnected(){document.addEventListener(M,this.refresh),window.addEventListener(`storage`,this.handleStorage)}hostDisconnected(){document.removeEventListener(M,this.refresh),window.removeEventListener(`storage`,this.handleStorage)}};function P(t=``){return i`<span
    data-new-badge
    class="new-badge-flash pointer-events-none shrink-0 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-white ${t}"
    >${e(`main.new_badge`)}</span
  >`}var F=`https://store.steampowered.com/app/5037540/`,I=24,L=300,R={small:{maxTiles:5e5},medium:{minTiles:500001,maxTiles:2e6},large:{minTiles:2000001}},z={few:{maxNations:10},some:{minNations:11,maxNations:40},many:{minNations:41}},B=class extends p{constructor(...e){super(...e),this.routerName=`scenarios`,this.picker=!1,this.featureSeenController=new N(this),this.search=``,this.size=``,this.nationCount=``,this.sort=`newest`,this.cards=[],this.listState=`loading`,this.detail=null,this.myVote=null,this.vote=`idle`,this.report=`closed`,this.remixing=!1,this.remixError=null,this.userMe=!1,this.brokenThumbs=new Set,this.nextPage=1,this.generation=0,this.detailLoad=0,this.voteLoad=0,this.voteSent=0,this.countsFrom=new Map,this.votesInFlight=new Map,this.searchTimer=null,this.onUserMe=e=>{let t=this.userMe===!1?!1:this.userMe.player.publicId;this.userMe=e.detail;let n=this.userMe===!1?!1:this.userMe.player.publicId;t!==n&&this.isModalOpen&&this.tab===`mine`?(this.closeDetail(),this.reload()):t!==n&&this.detail!==null&&this.tab!==`mine`&&this.loadMyVote(this.detail.card.id)}}connectedCallback(){super.connectedCallback(),this.userMe=m()?.response??!1,document.addEventListener(`userMeResponse`,this.onUserMe)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`userMeResponse`,this.onUserMe),this.clearSearchTimer()}modalConfig(){return{tabs:[{key:`scenarios`,label:e(`scenario_browser.tab_scenarios`)},{key:`maps`,label:e(`scenario_browser.tab_maps`)},{key:`mine`,label:e(`scenario_browser.tab_mine`)}]}}onOpen(){k(`scenarios`)}onTabEnter(){this.closeDetail(),this.reload()}onClose(){this.clearSearchTimer(),this.closeDetail()}get tab(){return this.activeTab}clearSearchTimer(){this.searchTimer!==null&&clearTimeout(this.searchTimer),this.searchTimer=null}reload(){this.generation++,this.cards=[],this.nextPage=1,this.tab===`mine`?this.loadMine():this.loadPage()}query(){return{...this.tab===`maps`?{kind:`map`}:{},...this.search.trim()===``?{}:{search:this.search},...this.sort===`newest`?{}:{sort:this.sort},...this.size===``?{}:R[this.size],...this.nationCount===``?{}:z[this.nationCount]}}async loadPage(){let e=this.generation;this.listState=`loading`;let t=await a(this.nextPage,I,this.query());if(e!==this.generation)return;if(typeof t==`string`){this.listState=t;return}let n=new Set(this.cards.map(e=>e.id));this.cards=[...this.cards,...t.filter(e=>!n.has(e.id)).map(e=>({...e,version:e.latestVersion}))],this.nextPage++,this.listState=t.length<I?`done`:`more`}async loadMine(){let e=this.generation;this.listState=`loading`;let t=await w();if(e===this.generation){if(typeof t==`string`){this.listState=t;return}this.cards=t.flatMap(e=>e.latestVersion===null?[]:[{...e,version:e.latestVersion}]),this.listState=`done`}}shown(){let e=this.search.trim().toLowerCase();return this.tab!==`mine`||e===``?this.cards:this.cards.filter(t=>t.name.toLowerCase().includes(e))}onSearchInput(e){this.search=e.target.value,this.tab!==`mine`&&(this.generation++,this.listState=`loading`,this.clearSearchTimer(),this.searchTimer=setTimeout(()=>{this.searchTimer=null,this.reload()},L))}setFilter(e){e(),this.reload()}openDetail(e){let t=++this.detailLoad;this.report=`closed`,this.vote=`idle`,this.myVote=null,this.remixing=!1,this.remixError=null;let n=this.tab===`mine`;this.detail={card:e,kind:n?`loading`:this.tab===`maps`?`map`:`scenario`,info:null},n||this.loadMyVote(e.id),g(e.id).then(e=>{if(t!==this.detailLoad||this.detail===null)return;let{card:r}=this.detail;if(typeof e==`string`){n&&(this.detail={card:r,kind:e,info:null});return}let i=r,a=this.detail.kind;if(n){let t=S(e);i={...r,version:t.version},a=y(t)}this.detail={card:i,kind:a,info:e}})}loadMyVote(e,t=null){let n=this.detailLoad,r=++this.voteLoad;this.vote=`idle`,this.myVote=`loading`,s(e).then(e=>{n!==this.detailLoad||r!==this.voteLoad||(this.myVote=e===`up`||e===`down`||e===null?e:t)})}closeDetail(){this.detailLoad++,this.detail=null,this.report=`closed`}choose(e){this.dispatchEvent(new CustomEvent(`browser-pick`,{detail:e,bubbles:!0,composed:!0})),this.close()}play(e,t){document.dispatchEvent(new CustomEvent(D,{detail:{mode:e,pick:t}}))}remixVersion(){let{card:e,info:t}=this.detail,n=t?.versions.find(t=>t.version===e.version);return n?.hasDocument===!0?n.version:null}async remix(t,n){if(this.remixing)return;let r=this.detailLoad,i=()=>r===this.detailLoad;this.remixing=!0,this.remixError=null;try{let r=await c(t,n);if(r===null||typeof r==`string`){i()&&(this.remixError=e(`scenario_browser.remix_failed`));return}let a=await T(r.meta,{scenarioId:t,version:n});if(typeof a==`string`){i()&&(this.remixError=v(a));return}if(E({id:a.id,doc:r}),i()&&this.isModalOpen)window.location.hash=b(a.id);else{let e=await l(a.id,r);typeof e==`string`&&console.warn(`scenario browser: saving the remix failed:`,e)}}catch(t){console.error(`scenario browser: remixing failed:`,t),i()&&(this.remixError=e(`scenario_browser.remix_failed`))}finally{i()&&(this.remixing=!1)}}async castVote(e,t){let n=this.detailLoad,r=this.voteLoad,i=()=>n===this.detailLoad&&r===this.voteLoad,a=this.myVote===t?null:t,o=++this.voteSent;this.votesInFlight.set(e.id,o),this.vote=`sending`;let s=await f(e.id,a);if(this.votesInFlight.get(e.id)===o&&this.votesInFlight.delete(e.id),typeof s==`string`){if(!i())return;this.detail?.card.id===e.id&&this.loadMyVote(e.id,this.myVote===`loading`?null:this.myVote),this.vote=s===`own_scenario`?`own`:s===`unauthorized`?`sign_in`:`failed`;return}if((this.countsFrom.get(e.id)??0)<o){this.countsFrom.set(e.id,o);let t={upvotes:s.upvotes,downvotes:s.downvotes};this.cards=this.cards.map(n=>n.id===e.id?{...n,...t}:n),this.detail?.card.id===e.id&&(this.detail={...this.detail,card:{...this.detail.card,...t}})}if(!i()){!this.votesInFlight.has(e.id)&&this.detail?.card.id===e.id&&this.loadMyVote(e.id);return}this.myVote=s.vote,this.vote=`idle`}async sendReport(e,t){let n=this.detailLoad;this.report=`sending`;let r=await _(e.id,t,e.version);n===this.detailLoad&&(this.report=r===!0?`sent`:r===`own_scenario`?`own`:r===`unauthorized`?`sign_in`:`failed`)}renderHeaderSlot(){return u({title:e(`scenario_browser.title`),onBack:()=>this.detail===null?this.close():this.closeDetail(),ariaLabel:e(`common.back`),rightContent:this.renderEditorButton()})}renderEditorButton(){if(!(this.picker||!x(this.userMe)))return i`<of-ckey
      type="button"
      class="relative px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-colors bg-blue-600 hover:bg-blue-500 text-white"
      data-open-editor
      @click=${()=>window.location.hash=`modal=scenario-editor`}
    >
      ${e(`scenario_browser.open_editor`)}
      ${A(`scenario-editor`)?null:P(`absolute -top-2 -right-2`)}
    </of-ckey>`}renderBody(){return i`<div class="flex flex-col gap-4 p-4 lg:p-6">
      ${this.detail===null?this.renderBrowse():this.renderDetail()}
    </div>`}renderBrowse(){return i`${this.renderFilters()}
      <div class="flex flex-col gap-3" data-scenario-list>
        ${this.renderCards()} ${this.renderListFooter()}
      </div>`}select(t,n,r,a){return i`<select
      class="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
      aria-label=${t}
      .value=${n}
      @change=${e=>a(e.target.value)}
    >
      ${r.map(([t,r])=>i`<option
            class="bg-gray-900"
            value=${t}
            ?selected=${t===n}
          >
            ${e(r)}
          </option>`)}
    </select>`}renderFilters(){let t=e(`scenario_browser.search_placeholder`);return i`<div class="flex flex-wrap gap-2" data-filters>
      <input
        type="search"
        class="flex-1 min-w-48 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white placeholder-white/40"
        placeholder=${t}
        aria-label=${t}
        maxlength="64"
        .value=${this.search}
        @input=${e=>this.onSearchInput(e)}
        data-search
      />
      ${this.tab===`mine`?null:i`${this.select(e(`scenario_browser.size_any`),this.size,[[``,`scenario_browser.size_any`],[`small`,`scenario_browser.size_small`],[`medium`,`scenario_browser.size_medium`],[`large`,`scenario_browser.size_large`]],e=>this.setFilter(()=>this.size=e))}
            ${this.select(e(`scenario_browser.nations_any`),this.nationCount,[[``,`scenario_browser.nations_any`],[`few`,`scenario_browser.nations_few`],[`some`,`scenario_browser.nations_some`],[`many`,`scenario_browser.nations_many`]],e=>this.setFilter(()=>this.nationCount=e))}
            ${this.select(e(`scenario_browser.sort_newest`),this.sort,[[`newest`,`scenario_browser.sort_newest`],[`played`,`scenario_browser.sort_played`],[`rated`,`scenario_browser.sort_rated`]],e=>this.setFilter(()=>this.sort=e))}`}
    </div>`}message(t){return i`<div class="text-sm text-white/50">${e(t)}</div>`}renderCards(){let e=this.shown();return e.length>0?i`<ul
        class="grid gap-3 grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]"
      >
        ${e.map(e=>this.renderCard(e))}
      </ul>`:this.listState===`loading`?this.message(`scenario_picker.loading`):this.listState===`done`?this.message(this.tab===`mine`&&this.cards.length===0?`scenario_picker.mine_empty`:`scenario_browser.empty`):null}renderListFooter(){let t=this.listState;if(t===`done`)return null;let n=t!==`loading`&&t!==`more`;if(!n&&this.cards.length===0)return null;let r=n&&t!==`unauthorized`;return i`${n?i`<div class="text-sm text-red-400" data-scenario-error>
            ${e(C(t))}
          </div>`:null}
    ${n&&!r?null:i`<of-ckey
            type="button"
            class="self-center px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 disabled:opacity-50"
            data-load-more
            ?disabled=${t===`loading`}
            @click=${()=>this.cards.length===0||this.tab===`mine`?this.reload():void this.loadPage()}
          >
            ${e(t===`loading`?`scenario_picker.loading`:r?`scenario_picker.retry`:`scenario_picker.load_more`)}
          </of-ckey>`}`}thumbnail(e,t){let n=`${e.id}:${e.version}`;return this.brokenThumbs.has(n)?i`<div
        class="${t} rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-white/30"
        data-thumbnail-placeholder
      >
        <svg
          class="w-8 h-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />
        </svg>
      </div>`:i`<img
      class="${t} rounded-md object-cover bg-black/30 border border-white/10"
      src=${O(e.id,e.version)}
      alt=""
      loading="lazy"
      @error=${()=>{this.brokenThumbs=new Set(this.brokenThumbs).add(n)}}
    />`}facts(t){let n=[];if(t.mapWidth&&t.mapHeight&&n.push(`${t.mapWidth}×${t.mapHeight}`),typeof t.nations==`number`&&n.push(e(`scenario_browser.nation_count`,{count:t.nations})),typeof t.players==`number`&&n.push(e(`scenario_browser.player_count`,{count:t.players})),typeof t.upvotes==`number`&&typeof t.downvotes==`number`){let r=h(t.upvotes,t.downvotes);n.push(r===null?e(`scenario_browser.not_rated`):e(`scenario_browser.rating`,{percent:r}))}return t.publishedAt&&n.push(e(`scenario_browser.published`,{date:new Date(t.publishedAt).toLocaleDateString()})),n}badges(t){return(t.kinds??[]).filter(e=>e===`scenario`||e===`map`).map(t=>i`<span
            class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${t===`map`?`bg-emerald-500/20 text-emerald-300`:`bg-sky-500/20 text-sky-300`}"
            data-kind=${t}
            >${e(`scenario_browser.badge_${t}`)}</span
          >`)}author(t){return t.author===void 0?null:i`<div class="text-xs text-white/60 truncate">
      ${t.author===null?e(`scenario_browser.unknown_author`):e(`scenario_browser.by_author`,{author:t.author})}
    </div>`}renderCard(e){return i`<li>
      <of-ckey
        type="button"
        class="w-full h-full flex flex-col gap-2 rounded-lg bg-white/5 border border-white/10 p-3 text-left transition-colors hover:bg-white/10"
        data-scenario-id=${e.id}
        @click=${()=>this.openDetail(e)}
      >
        ${this.thumbnail(e,`w-full aspect-[16/9]`)}
        <div class="flex items-center gap-2 min-w-0">
          <div class="flex-1 font-semibold text-white truncate">
            ${e.name}
          </div>
          ${this.badges(e)}
        </div>
        ${this.author(e)}
        <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/50">
          ${this.facts(e).map(e=>i`<span>${e}</span>`)}
        </div>
      </of-ckey>
    </li>`}renderDetail(){let{card:t,kind:n,info:r}=this.detail;return i`<div class="flex flex-col gap-4" data-scenario-detail>
      <div class="flex flex-col lg:flex-row gap-4">
        ${this.thumbnail(t,`w-full lg:w-96 aspect-[16/9] shrink-0`)}
        <div class="flex flex-col gap-2 min-w-0">
          <div class="flex items-center gap-2">
            <h2 class="text-xl font-bold text-white break-words">
              ${t.name}
            </h2>
            ${this.badges(t)}
          </div>
          ${this.author(t)}
          ${r?.remixedFrom?i`<div
                  class="text-xs text-white/60 truncate"
                  data-remixed-from
                >
                  ${e(`scenario_browser.remixed_from`,{name:r.remixedFrom.name})}
                </div>`:null}
          ${t.description===``?null:i`<p class="text-sm text-white/70 whitespace-pre-line">
                  ${t.description}
                </p>`}
          <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/50">
            ${this.facts(t).map(e=>i`<span>${e}</span>`)}
          </div>
        </div>
      </div>
      ${n===`loading`?this.message(`scenario_picker.loading`):n===`scenario`||n===`map`?this.renderPlay(t,n):this.renderLookupError(t,n)}
      ${this.tab===`mine`?null:this.renderVote(t)}
      ${this.tab===`mine`?null:this.renderReport(t)}
    </div>`}renderLookupError(t,n){return i`<div class="flex flex-wrap items-center gap-3">
      <div class="text-sm text-red-400" data-scenario-error>
        ${e(C(n))}
      </div>
      <of-ckey
        type="button"
        class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors bg-white/5 hover:bg-white/10 text-white/80 border border-white/10"
        data-retry-detail
        @click=${()=>this.openDetail(t)}
      >
        ${e(`scenario_picker.retry`)}
      </of-ckey>
    </div>`}renderPlay(t,n){if(!d(this.userMe))return i`<div
        class="flex flex-wrap items-center gap-3 rounded-lg bg-amber-500/10 border border-amber-500/30 p-3"
        data-dlc-offer
      >
        <div class="flex-1 text-sm text-amber-100">
          ${e(`scenario_browser.dlc_needed`)}
        </div>
        <a
          class="px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider bg-amber-500 hover:bg-amber-400 text-black"
          href=${F}
          target="_blank"
          rel="noopener"
          >${e(`scenario_browser.get_dlc`)}</a
        >
      </div>`;let r={kind:n,entry:{id:t.id,name:t.name,description:t.description,version:t.version}},a=`px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-colors`;return this.picker?i`<of-ckey
        type="button"
        class="${a} self-start bg-blue-600 hover:bg-blue-500 text-white"
        data-select
        @click=${()=>this.choose(r)}
      >
        ${e(`scenario_browser.select`)}
      </of-ckey>`:i`<div class="flex flex-wrap gap-2">
      <of-ckey
        type="button"
        class="${a} bg-blue-600 hover:bg-blue-500 text-white"
        data-play-solo
        @click=${()=>this.play(`solo`,r)}
      >
        ${e(`scenario_browser.play_solo`)}
      </of-ckey>
      <of-ckey
        type="button"
        class="${a} bg-white/10 hover:bg-white/20 text-white border border-white/10"
        data-host
        @click=${()=>this.play(`host`,r)}
      >
        ${e(`scenario_browser.host`)}
      </of-ckey>
      ${this.renderRemix(t,a)}
    </div>`}renderRemix(t,n){if(!x(this.userMe))return null;let r=this.remixVersion();return r===null?null:i`<of-ckey
        type="button"
        class="${n} bg-white/10 hover:bg-white/20 text-white border border-white/10 disabled:opacity-50"
        data-remix
        ?disabled=${this.remixing}
        @click=${()=>void this.remix(t.id,r)}
      >
        ${e(this.remixing?`scenario_browser.remixing`:`scenario_browser.remix`)}
      </of-ckey>
      ${this.remixError===null?null:i`<div class="w-full text-sm text-red-400" data-remix-error>
              ${this.remixError}
            </div>`}`}renderVote(t){let n=(n,r)=>{let a=this.myVote===n;return i`<of-ckey
        type="button"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors border disabled:opacity-50 ${a?`bg-blue-600/30 border-blue-400/60 text-white`:`bg-white/5 hover:bg-white/10 border-white/10 text-white/80`}"
        data-vote=${n}
        aria-pressed=${a?`true`:`false`}
        aria-label=${e(`scenario_browser.vote_${n}`)}
        title=${e(`scenario_browser.vote_${n}`)}
        ?disabled=${this.myVote===`loading`||this.vote===`sending`}
        @click=${()=>void this.castVote(t,n)}
      >
        <svg
          class="w-4 h-4 ${n===`down`?`rotate-180`:``}"
          viewBox="0 0 24 24"
          fill=${a?`currentColor`:`none`}
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path
            d="M7 10v11H3V10h4zm0 0 4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"
          />
        </svg>
        ${r===void 0?null:i`<span>${r}</span>`}
      </of-ckey>`},r=this.vote;return i`<div class="flex flex-wrap items-center gap-2" data-votes>
      ${n(`up`,t.upvotes)} ${n(`down`,t.downvotes)}
      ${r===`idle`||r===`sending`?null:i`<div class="text-sm text-red-400" data-vote-result=${r}>
              ${e(`scenario_browser.vote_${r}`)}
            </div>`}
    </div>`}renderReport(t){let n=this.report;return n===`closed`?i`<of-ckey
        type="button"
        class="self-start text-xs text-white/50 hover:text-white underline"
        data-report
        @click=${()=>this.report=`open`}
      >
        ${e(`scenario_browser.report`)}
      </of-ckey>`:n===`open`||n===`sending`?i`<div class="flex flex-col gap-2" data-report-reasons>
        <div class="text-sm text-white/70">
          ${e(`scenario_browser.report_title`)}
        </div>
        <div class="flex flex-wrap gap-2">
          ${o.map(r=>i`<of-ckey
                type="button"
                class="px-3 py-1.5 rounded-lg text-xs transition-colors bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 disabled:opacity-50"
                data-reason=${r}
                ?disabled=${n===`sending`}
                @click=${()=>void this.sendReport(t,r)}
              >
                ${e(`scenario_browser.report_reason.${r}`)}
              </of-ckey>`)}
          <of-ckey
            type="button"
            class="px-3 py-1.5 rounded-lg text-xs text-white/50 hover:text-white"
            ?disabled=${n===`sending`}
            @click=${()=>this.report=`closed`}
          >
            ${e(`common.cancel`)}
          </of-ckey>
        </div>
      </div>`:i`<div
      class="text-sm ${n===`sent`?`text-white/70`:`text-red-400`}"
      data-report-result=${n}
    >
      ${e(`scenario_browser.report_${n}`)}
    </div>`}};r([n()],B.prototype,`search`,void 0),r([n()],B.prototype,`size`,void 0),r([n()],B.prototype,`nationCount`,void 0),r([n()],B.prototype,`sort`,void 0),r([n()],B.prototype,`cards`,void 0),r([n()],B.prototype,`listState`,void 0),r([n()],B.prototype,`detail`,void 0),r([n()],B.prototype,`myVote`,void 0),r([n()],B.prototype,`vote`,void 0),r([n()],B.prototype,`report`,void 0),r([n()],B.prototype,`remixing`,void 0),r([n()],B.prototype,`remixError`,void 0),r([n()],B.prototype,`userMe`,void 0),r([n()],B.prototype,`brokenThumbs`,void 0),B=r([t(`scenario-browser-modal`)],B);var V=class extends B{constructor(...e){super(...e),this.routerName=void 0,this.picker=!0}};V=r([t(`scenario-browser-picker`)],V);export{F as SCENARIO_DLC_URL,B as ScenarioBrowserModal,V as ScenarioBrowserPicker};