const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./CosmeticRenderCanvas-BX_yP4cb.js","./decorate-BfJ8604z.js","./schemas-ChR65Lna.js","./Util-CoKI8pPd.js","./port-Dgdz_BLL.js","./chunk-BpQH8Ho1.js","./preload-helper-kNaey6uv.js","./colord-BshiezEt.js","./GamePortal-BW28d2IT.js","./CosmeticSchemas-tFOV8YvL.js","./Schemas-DvwFTlpD.js","./compile-CjPLvBl5.js","./TribeNames-VEpkplAe.js","./Auth-BKoew1iA.js","./UserSettings-DA60oqhW.js","./DesktopShell-CuYiUmo-.js","./InGameModal-DIfyC2zU.js","./ConfirmDialog-DjRjQv6A.js","./Platform-B6ddtFMs.js","./directive-BSZPiF1A.js","./unsafe-html-BIYhK5w4.js","./SharedUtil-D9r1ZVmY.js","./ScenarioDocument-B4Wq6IbN.js","./TerrainMapFileLoader-CrLGqlu5.js","./AssetUrls-C_SqQLHV.js","./Cosmetics-UusmlCiX.js","./CosmeticsCache-CilCRwhh.js","./CapIcon-Ba1w7fvr.js","./PlutoniumIcon-B-vQ116X.js","./render-settings-CF_4ZpWh.js","./ReducedMotion-lPWVZz9_.js","./port-gZXzPFdb.css","./loadPreviewMap-Dm8_8Gg4.js"])))=>i.map(i=>d[i]);
import{U as e,a as t,i as n,it as r,ot as i,r as a,t as o,ut as s}from"./decorate-BfJ8604z.js";import{$ as c,D as l,et as u,nt as d,rt as f}from"./Cosmetics-UusmlCiX.js";import{t as p}from"./CosmeticsCache-CilCRwhh.js";import{t as m}from"./preload-helper-kNaey6uv.js";import{t as h}from"./colord-BshiezEt.js";import{ar as g}from"./port-Dgdz_BLL.js";var _=[{name:`Red`,hex:`#eb3333`},{name:`Blue`,hex:`#2962ff`},{name:`Teal`,hex:`#06b6d4`},{name:`Purple`,hex:`#9234ea`},{name:`Yellow`,hex:`#e7b008`},{name:`Orange`,hex:`#ff7f0e`},{name:`Green`,hex:`#41be52`}],v=`default`,y=class extends r{constructor(...e){super(...e),this.resolved=null,this.selectedPrimary=v,this.selectedSecondary=v,this.skinPalette=null,this.teamSelected=!1,this.onKeyDown=e=>{e.key===`Escape`&&this.resolved&&(e.stopImmediatePropagation(),e.preventDefault(),this.close())}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),m(()=>import(`./CosmeticRenderCanvas-BX_yP4cb.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32]),import.meta.url).catch(e=>console.warn(`Failed to load the cosmetic preview:`,e)),window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback()}skinPalettes(){if(!this.resolved)return[];if(this.resolved.type===`skin`)return[{name:v,label:e(`territory_patterns.pattern.default`),primaryColor:v,secondaryColor:v}];if(this.resolved.type!==`pattern`)return[];let t=this.resolved.cosmetic,n=p(),r=[],i=new Set;if(this.resolved.colorPalette&&(r.push(this.resolved.colorPalette),i.add(this.resolved.colorPalette.name)),t?.colorPalettes&&n?.colorPalettes)for(let e of t.colorPalettes){if(e.isArchived||i.has(e.name))continue;let t=n.colorPalettes[e.name];t&&(r.push(t),i.add(e.name))}return r.map(e=>({name:e.name,label:l(`territory_patterns.color_palette`,e.name),primaryColor:e.primaryColor,secondaryColor:e.secondaryColor}))}teamSkin(){if(this.resolved?.type!==`pattern`||!this.skinPalette)return null;let e=this.resolved.cosmetic;return e?g({name:e.name,patternData:e.pattern,colorPalette:this.skinPalette}):null}teamPalettes(){if(!this.resolved)return[];let t=this.resolved.type===`pattern`;if(!t&&this.resolved.type!==`skin`)return[];let n=this.teamSkin()?.colorPalette?.secondaryColor;return _.map(r=>({name:r.name,label:e(`team_colors.${r.name.toLowerCase()}`),primaryColor:r.hex,secondaryColor:t?n??h(r.hex).darken(.125).toHex():r.hex}))}updated(e){if(super.updated(e),e.has(`resolved`)&&this.resolved){let e=this.skinPalettes()[0];this.selectedPrimary=e?.primaryColor??v,this.selectedSecondary=e?.secondaryColor??v,this.skinPalette=this.resolved.type===`pattern`?e??null:null,this.teamSelected=!1}}selectPalette(e,t){this.selectedPrimary=e.primaryColor,this.selectedSecondary=e.secondaryColor,this.teamSelected=!t,t&&this.resolved?.type===`pattern`&&(this.skinPalette=e)}get canvasEl(){return this.querySelector(`cosmetic-render-canvas`)}close(){this.resolved=null,this.dispatchEvent(new CustomEvent(`close-preview`,{bubbles:!0}))}customColors(){return this.resolved?this.resolved.type===`skin`?this.selectedPrimary===v?null:[this.selectedPrimary]:this.resolved.type===`pattern`?this.selectedPrimary===v||this.selectedSecondary===v?null:[this.selectedPrimary,this.selectedSecondary]:null:null}renderSwatch(e,t){let n=this.selectedPrimary===e.primaryColor&&this.selectedSecondary===e.secondaryColor,r=n?`ring-2 ring-cyan-400 ring-offset-2 ring-offset-zinc-900 border-white`:``;if(e.primaryColor===v)return s`<of-ckey
        type="button"
        title=${e.label}
        aria-label=${e.label}
        aria-pressed=${n?`true`:`false`}
        class="group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer ${n?`${r} bg-white/25 text-white shadow-sm`:`border-white/30 bg-white/10 text-white/70 hover:bg-white/20 hover:text-white`}"
        @click=${()=>this.selectPalette(e,t)}
      >
        <svg
          class="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      </of-ckey>`;let i=e.primaryColor!==e.secondaryColor;return s`<of-ckey
      type="button"
      title=${e.label}
      aria-label=${e.label}
      aria-pressed=${n?`true`:`false`}
      class="group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/40 overflow-hidden transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer ${r}"
      @click=${()=>this.selectPalette(e,t)}
    >
      <div
        class="w-full h-full"
        style=${i?`background-image: linear-gradient(135deg, ${e.primaryColor} 0 calc(50% - 0.5px), rgba(255,255,255,0.55) calc(50% - 0.5px) calc(50% + 0.5px), ${e.secondaryColor} calc(50% + 0.5px) 100%);`:`background-color: ${e.primaryColor};`}
      ></div>
    </of-ckey>`}renderPaletteGroup(t,n,r){return n.length===0?i:s`<div class="flex items-center gap-2.5">
      <span class="font-bold text-white/70 whitespace-nowrap"
        >${e(t)}</span
      >
      <div class="flex items-center gap-2.5 p-1.5">
        ${n.map(e=>this.renderSwatch(e,r))}
      </div>
    </div>`}render(){if(!this.resolved)return i;let t=u(this.resolved),n=f(this.resolved),r=this.skinPalettes(),a=this.teamPalettes(),o=r.length+a.length>1,l=this.resolved.cosmetic,p=l?.artist,m=c(l?.aiDisclosed,p);return s`<div
      data-cosmetic-preview-modal
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      @click=${e=>{e.target===e.currentTarget&&this.close()}}
    >
      <div
        class="relative flex flex-col w-full max-w-3xl h-[600px] max-h-[85vh] rounded-2xl bg-zinc-900 border border-white/15 shadow-2xl overflow-hidden"
      >
        <!-- Header -->
        <div
          class="flex items-center justify-between gap-4 px-6 py-3 border-b border-white/10 bg-zinc-900/90"
        >
          <div class="flex items-center gap-3 min-w-0">
            <h2 class="text-lg font-bold text-white tracking-wide truncate">
              ${t}
            </h2>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-black uppercase tracking-wider border ${d(this.resolved)}"
            >
              ${n}
            </span>
            ${p||m?s`<div class="flex min-w-0 flex-col items-start gap-y-0.5">
                    ${p?s`<span
                            class="truncate text-xs text-white/60 max-w-full"
                          >
                            ${e(`cosmetics.artist_label`)}
                            <span class="text-white/90 font-medium"
                              >${p}</span
                            >
                          </span>`:i}
                    ${m?s`<span
                            class="truncate text-xs text-white/60 max-w-full"
                          >
                            ${e(m)}
                          </span>`:i}
                  </div>`:i}
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <div
              class="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10"
            >
              <of-ckey
                type="button"
                aria-label=${e(`user_setting.zoom_out`)}
                title=${e(`user_setting.zoom_out`)}
                class="flex h-7 w-7 items-center justify-center rounded-md text-white/80 hover:bg-white/15 hover:text-white transition active:scale-90 cursor-pointer text-sm font-bold"
                @click=${()=>this.canvasEl?.zoomOut()}
              >
                −
              </of-ckey>
              <of-ckey
                type="button"
                aria-label=${e(`user_setting.zoom_in`)}
                title=${e(`user_setting.zoom_in`)}
                class="flex h-7 w-7 items-center justify-center rounded-md text-white/80 hover:bg-white/15 hover:text-white transition active:scale-90 cursor-pointer text-sm font-bold"
                @click=${()=>this.canvasEl?.zoomIn()}
              >
                +
              </of-ckey>
            </div>
            <of-ckey
              type="button"
              aria-label=${e(`common.close`)}
              title=${e(`common.close`)}
              class="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/70 hover:bg-white/15 hover:text-white transition-colors"
              @click=${()=>this.close()}
            >
              ✕
            </of-ckey>
          </div>
        </div>

        <!-- WebGL Canvas Viewport -->
        <div class="flex-1 p-3 bg-zinc-950/60 min-h-0">
          <cosmetic-render-canvas
            .resolved=${this.resolved}
            .customColors=${this.customColors()}
            .patternData=${this.teamSelected?this.teamSkin()?.patternData??null:null}
            class="block h-full w-full"
          ></cosmetic-render-canvas>
        </div>

        <!-- Skin colors (catalog palettes), team colors (team-game look) and
             the buy action -->
        ${o||this.action!==void 0?s`
                <div
                  class="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-2 border-t border-white/10 bg-zinc-900/80"
                >
                  ${o?s`<div
                          class="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1 text-xs text-white/80 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                          ${this.renderPaletteGroup(`store.preview_skin_colors`,r,!0)}
                          ${this.renderPaletteGroup(`store.preview_team_colors`,a,!1)}
                        </div>`:i}
                  ${this.action===void 0?i:s`<div data-preview-action class="ml-auto w-48">
                          ${this.action}
                        </div>`}
                </div>
              `:i}
      </div>
    </div>`}};o([n({attribute:!1})],y.prototype,`resolved`,void 0),o([n({attribute:!1})],y.prototype,`action`,void 0),o([a()],y.prototype,`selectedPrimary`,void 0),o([a()],y.prototype,`selectedSecondary`,void 0),o([a()],y.prototype,`skinPalette`,void 0),o([a()],y.prototype,`teamSelected`,void 0),y=o([t(`cosmetic-preview-modal`)],y);