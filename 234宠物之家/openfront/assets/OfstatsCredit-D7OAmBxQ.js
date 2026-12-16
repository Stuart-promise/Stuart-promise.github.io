import{t as e}from"./AssetUrls-C_SqQLHV.js";import{U as t,a as n,i as r,it as i,ot as a,t as o,ut as s}from"./decorate-BfJ8604z.js";var c=[`iron`,`bronze`,`silver`,`gold`,`platinum`,`diamond`,`master`,`grandmaster`],l={iron:`ffa_rating.tier.iron`,bronze:`ffa_rating.tier.bronze`,silver:`ffa_rating.tier.silver`,gold:`ffa_rating.tier.gold`,platinum:`ffa_rating.tier.platinum`,diamond:`ffa_rating.tier.diamond`,master:`ffa_rating.tier.master`,grandmaster:`ffa_rating.tier.grandmaster`},u={III:0,II:1,I:2},d=c.slice(0,7),f=[`I`,`II`,`III`];function p(e){if(e===`Grandmaster`)return{base:`grandmaster`,division:null};let t=e.split(` `);if(t.length!==2||!f.includes(t[1]))return null;let n=d.find(e=>e[0].toUpperCase()+e.slice(1)===t[0]);return n===void 0?null:{base:n,division:t[1]}}function m(e){let n=t(l[e.base]);return e.division===null?n:`${n} ${e.division}`}function h(e){let t=p(e);return t===null?e:m(t)}function g(e){let t=p(e);if(t===null)return null;let n=c.indexOf(t.base);return t.division===null?n*3:n*3+u[t.division]}function _(e){return String(Math.round(e))}function v(e,t){return`${_(e)} ± ${_(t)}`}function y(e){let t=Math.round(e);return t===0?`0`:t>0?`+${t}`:String(t)}function b(e){return(e*100).toFixed(1)}var x={sm:`text-[10px] px-1.5 py-0.5`,md:`text-xs px-2 py-0.5`,lg:`text-sm px-3 py-1`},S={sm:20,md:24,lg:48},C={sm:`text-xs`,md:`text-sm`};function w(e,t){return t===`lg`?`images/ffa-tiers/detailed/${e.division===null?e.base:`${e.base}-${e.division.toLowerCase()}`}.svg`:`images/ffa-tiers/compact/${e.base}.svg`}var T=class extends i{constructor(...e){super(...e),this.size=`sm`}createRenderRoot(){return this}render(){if(this.tier){let e=p(this.tier);if(e===null)return s`<span
          data-ffa-tier="unknown"
          title=${this.tier}
          class="inline-flex align-middle"
          ><span
            class="rounded-full font-bold tracking-wide whitespace-nowrap bg-white/10 text-white/70 ${x[this.size]}"
            >${this.tier}</span
          ></span
        >`;let t=m(e);return s`<span
        data-ffa-tier=${e.base}
        title=${t}
        class="inline-flex align-middle"
        >${this.renderTier(e,t)}</span
      >`}if(this.calibrationGames!==void 0){let e=Math.min(10,Math.max(0,Math.round(this.calibrationGames)));return s`<span
        data-ffa-calibrating
        title=${t(`ffa_rating.calibrating`,{n:e})}
        class="inline-flex align-middle"
        >${this.renderCalibrating(e)}</span
      >`}return a}renderTier(t,n){let r=this.size,i=S[r],o=e(w(t,r));if(r===`lg`)return s`<img
        data-ffa-tier-img
        src=${o}
        alt=${n}
        width=${i}
        height=${i}
        decoding="async"
        draggable="false"
        class="block shrink-0"
      />`;let c=r===`sm`;return s`<span class="inline-flex items-center gap-1.5 whitespace-nowrap"
      ><img
        data-ffa-tier-img
        src=${o}
        alt=""
        width=${i}
        height=${i}
        decoding="async"
        draggable="false"
        class="block shrink-0"
      /><span
        data-ffa-tier-label
        class="${c?`sr-only sm:not-sr-only`:``} font-bold uppercase tracking-wide text-white ${C[r]}"
        >${n}</span
      >${c&&t.division!==null?s`<span
              data-ffa-division
              aria-hidden="true"
              class="sm:hidden font-bold text-white ${C[r]}"
              >${t.division}</span
            >`:a}</span
    >`}renderCalibrating(e){return s`<span
      class="rounded-full border border-dashed border-white/40 text-white/70 font-bold tracking-wide whitespace-nowrap ${x[this.size]}"
      >${t(`ffa_rating.calibrating`,{n:e})}</span
    >`}};o([r({type:String})],T.prototype,`tier`,void 0),o([r({type:String})],T.prototype,`size`,void 0),o([r({type:Number})],T.prototype,`calibrationGames`,void 0),T=o([n(`ffa-tier-badge`)],T);var E=`https://ofstats.io/leaderboard/how-it-works`,D=class extends i{createRenderRoot(){return this}render(){return s`<a
      data-ofstats-credit
      href=${E}
      target="_blank"
      rel="noopener noreferrer"
      class="text-xs font-medium text-malibu-blue no-underline transition-colors duration-200 hover:text-aquarius"
      >${t(`ffa_rating.credit`)}</a
    >`}};D=o([n(`ofstats-credit`)],D);export{b as a,v as c,g as i,p as l,l as n,_ as o,h as r,y as s,c as t};