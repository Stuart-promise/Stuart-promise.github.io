import{t as e}from"./GamePortal-BW28d2IT.js";import{C as t,L as n,at as r,z as i}from"./Auth-BKoew1iA.js";import{U as a,a as o,ot as s,r as c,t as l,ut as u}from"./decorate-BfJ8604z.js";import{Fr as d,Ir as f,tr as p}from"./port-Dgdz_BLL.js";import{n as m}from"./FfaSeason-Bi6C5tRv.js";import{a as h,i as g,s as _}from"./LobbyCard-8r6ErQNR.js";var v=class extends f{isRankedEligible(){return p(this.userMeResponse)||this.portalSignedIn}constructor(){super(),this.routerName=`ranked`,this.elo=`...`,this.elo2v2=`...`,this.userMeResponse=!1,this.errorMessage=null,this.loading=!0,this.showTrustRequired=!1,this.portalSignedIn=!1,this.casualHours=null,this.season=null,this.casualTimer=null,this.handleUserMeResponse=e=>{this.errorMessage=null,this.userMeResponse=e.detail,this.updateElo()},this.hoursRequest=0,this.id=`page-ranked`}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this.handleUserMeResponse)}disconnectedCallback(){this.stopCasualTimer(),document.removeEventListener(`userMeResponse`,this.handleUserMeResponse),super.disconnectedCallback()}updateElo(){if(this.errorMessage){this.elo=a(`map_component.error`),this.elo2v2=a(`map_component.error`);return}if(this.isRankedEligible()){let e=this.userMeResponse?this.userMeResponse.player.leaderboard:void 0,t=a(`matchmaking_modal.no_elo`);this.elo=e?.oneVone?.elo??t,this.elo2v2=e?.twoVtwo?.elo??t}}onClose(){this.stopCasualTimer(),this.hoursRequest++}stopCasualTimer(){this.casualTimer!==null&&(clearInterval(this.casualTimer),this.casualTimer=null)}async loadCasualHours(){let e=++this.hoursRequest,t=await n();e===this.hoursRequest&&(this.casualHours=t)}async onOpen(){this.loadCasualHours(),i().then(e=>this.season=e),this.stopCasualTimer(),this.casualTimer=setInterval(()=>void this.loadCasualHours(),6e4),this.loading=!0,this.showTrustRequired=!1,this.elo=`...`,this.elo2v2=`...`,this.errorMessage=null;try{let t=await r();this.userMeResponse=t,this.portalSignedIn=e.isOnGamePortal()&&await e.getUserProfile()!==null}catch(e){console.warn(`Failed to fetch user profile for ranked modal`,e),this.userMeResponse=!1,this.errorMessage=a(`map_component.error`),this.elo=a(`map_component.error`),this.elo2v2=a(`map_component.error`)}finally{this.loading=!1,this.updateElo()}}createRenderRoot(){return this}renderHeaderSlot(){return d({title:a(`mode_selector.ranked_title`),onBack:()=>this.close(),ariaLabel:a(`common.back`)})}renderBody(){return u`
      <div class="custom-scrollbar p-6">
        ${this.renderSeasonLine()}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${this.renderCard(a(`mode_selector.ranked_1v1_title`),this.errorMessage??(this.isRankedEligible()?a(`matchmaking_modal.elo`,{elo:this.elo}):a(`mode_selector.ranked_title`)),()=>this.handleRanked(`1v1`))}
          ${this.renderCard(a(`mode_selector.ranked_2v2_title`),this.errorMessage??(this.isRankedEligible()?a(`matchmaking_modal.elo`,{elo:this.elo2v2}):a(`mode_selector.ranked_title`)),()=>this.handleRanked(`2v2`))}
          ${this.renderCard(a(`mode_selector.ranked_clanwars_title`),this.errorMessage??a(`mode_selector.ranked_clanwars_subtitle`),()=>this.handleRanked(`clanwars`),!0)}
        </div>
        <p class="mt-6 text-xs text-white/60 leading-relaxed text-center">
          ${a(`mode_selector.ranked_pairing_note`)}
        </p>
        ${this.renderCasual()}
        ${this.showTrustRequired?h(this.isRankedEligible(),()=>this.showTrustRequired=!1,`ranked`):``}
      </div>
    `}renderSeasonLine(){if(this.season===null)return s;let{number:e,startDate:t,endDate:n}=this.season;return u`<p
      data-season-line
      class="mb-4 text-center text-sm font-bold uppercase tracking-wider text-aquarius"
    >
      ${n===null?a(`ranked_modal.season_running`,{n:e}):a(`ranked_modal.season_days_left`,{n:e,days:m(t,n,new Date).daysLeft})}
    </p>`}renderCasual(){let e=this.casualHours,t=e?.open===!0,n=t?a(`ranked_modal.casual_open_until`,{time:b(e.closesAt)}):e?.opensAt?a(`ranked_modal.casual_opens_in`,{time:y(new Date(e.opensAt).getTime()-Date.now())}):a(`ranked_modal.casual_closed`);return u`
      <h3
        class="mt-8 mb-3 text-sm font-bold text-white/80 uppercase tracking-widest text-center"
      >
        ${a(`ranked_modal.casual_title`)}
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${this.renderCard(a(`ranked_modal.casual_1v1`),n,()=>this.handleRanked(`casual1v1`),!1,!t)}
        ${this.renderCard(a(`ranked_modal.casual_2v2`),n,()=>this.handleRanked(`casual2v2`),!1,!t)}
      </div>
    `}renderCard(e,t,n,r=!1,i){let o=this.trustKnown()?g(_(this.userMeResponse),{tooltipTitle:a(`mode_selector.ranked_trust_tooltip_title`)}):``;return u`
      <of-ckey
        @click=${n}
        ?disabled=${i===!0}
        data-casual=${i===void 0?s:``}
        class="${r?`sm:col-span-2 `:``}disabled:opacity-50 disabled:pointer-events-none relative flex flex-col w-full h-28 sm:h-32 rounded-2xl bg-malibu-blue border-0 transition-all duration-200 hover:bg-aquarius hover:scale-[1.03] hover:shadow-[var(--shadow-action-card-hover)] active:bg-malibu-blue/80 active:scale-[0.98] p-6 items-center justify-center gap-3"
      >
        <div class="flex flex-col items-center gap-1 text-center">
          <h3
            class="text-lg sm:text-xl font-bold text-white uppercase tracking-widest leading-tight"
          >
            ${e}
          </h3>
          <p
            class="text-xs text-white/80 uppercase tracking-wider whitespace-pre-line leading-tight"
          >
            ${t}
          </p>
        </div>
        ${o}
      </of-ckey>
    `}trustKnown(){return!this.loading&&this.errorMessage===null}async handleRanked(e){if(this.trustKnown()&&!_(this.userMeResponse)){this.showTrustRequired=!0;return}if(await t()===!1){this.close(),window.showPage?.(`page-account`);return}document.dispatchEvent(new CustomEvent(`open-matchmaking`,{detail:{mode:e}}))}};l([c()],v.prototype,`elo`,void 0),l([c()],v.prototype,`elo2v2`,void 0),l([c()],v.prototype,`userMeResponse`,void 0),l([c()],v.prototype,`errorMessage`,void 0),l([c()],v.prototype,`loading`,void 0),l([c()],v.prototype,`showTrustRequired`,void 0),l([c()],v.prototype,`portalSignedIn`,void 0),l([c()],v.prototype,`casualHours`,void 0),l([c()],v.prototype,`season`,void 0),v=l([o(`ranked-modal`)],v);function y(e){let t=Math.max(1,Math.ceil(e/6e4)),n=Math.floor(t/60),r=t%60;return n>0?a(`ranked_modal.wait_hours_minutes`,{h:n,m:r}):a(`ranked_modal.wait_minutes`,{m:r})}function b(e){return e===null?``:a(`ranked_modal.time_utc`,{time:e.slice(11,16)})}export{v as RankedModal,y as formatWait};