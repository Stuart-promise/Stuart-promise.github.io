import{U as e,a as t,i as n,it as r,ot as i,r as a,t as o,ut as s}from"./decorate-BfJ8604z.js";import{D as c,I as l,k as u}from"./port-Dgdz_BLL.js";var d=e=>e===null||e===`up`||e===`down`,f=class extends r{constructor(...e){super(...e),this.scenario=null,this.myVote=void 0,this.sending=!1,this.result=null,this.voteUnsure=!1}createRenderRoot(){return this}willUpdate(e){e.has(`scenario`)&&(this.myVote=void 0,this.voteUnsure=!1,this.sending=!1,this.result=null,this.scenario!==null&&this.load(this.scenario))}async load(e){let[t,n]=await Promise.all([c(e.id),u()]);this.scenario===e&&d(t)&&(Array.isArray(n)&&n.some(t=>t.id===e.id)||(this.myVote=t))}async cast(e){let t=this.scenario;if(t===null)return;if(this.sending=!0,this.result=null,this.voteUnsure){let e=await c(t.id);if(this.scenario!==t)return;if(!d(e)){this.result=`failed`,this.sending=!1;return}if(this.voteUnsure=!1,e!==this.myVote){this.myVote=e,this.sending=!1;return}}let n=this.myVote===e?null:e,r=await l(t.id,n);if(this.scenario===t){if(typeof r==`string`){if(this.result=r===`own_scenario`?`own`:r===`unauthorized`?`sign_in`:`failed`,this.result===`failed`){let e=await c(t.id);if(this.scenario!==t)return;d(e)?this.myVote=e:this.voteUnsure=!0}}else this.myVote=r.vote;this.sending=!1}}render(){if(this.scenario===null||this.myVote===void 0)return i;let t=t=>{let n=this.myVote===t,r=e(`scenario_browser.vote_${t}`);return s`<of-ckey
        type="button"
        class="flex items-center px-3 py-1.5 rounded-lg transition-colors border disabled:opacity-50 ${n?`bg-blue-600/30 border-blue-400/60 text-white`:`bg-white/5 hover:bg-white/10 border-white/10 text-white/80`}"
        data-vote=${t}
        aria-pressed=${n?`true`:`false`}
        aria-label=${r}
        title=${r}
        ?disabled=${this.sending}
        @click=${()=>void this.cast(t)}
      >
        <svg
          class="w-5 h-5 ${t===`down`?`rotate-180`:``}"
          viewBox="0 0 24 24"
          fill=${n?`currentColor`:`none`}
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path
            d="M7 10v11H3V10h4zm0 0 4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"
          />
        </svg>
      </of-ckey>`};return s`<div
      class="flex flex-col items-center gap-1.5 mb-3 text-center"
      data-scenario-vote
    >
      <h3 class="text-xs font-bold uppercase tracking-wide text-white/70">
        ${e(this.scenario.kind===`map`?`win_modal.rate_map`:`win_modal.rate_scenario`)}
      </h3>
      <div class="flex items-center gap-2">${t(`up`)} ${t(`down`)}</div>
      ${this.result===null?i:s`<p
              class="text-sm text-red-400"
              data-vote-result=${this.result}
            >
              ${e(`scenario_browser.vote_${this.result}`)}
            </p>`}
    </div>`}};o([n({attribute:!1})],f.prototype,`scenario`,void 0),o([a()],f.prototype,`myVote`,void 0),o([a()],f.prototype,`sending`,void 0),o([a()],f.prototype,`result`,void 0),f=o([t(`scenario-vote-panel`)],f);export{f as ScenarioVotePanel};