import{t as e}from"./AssetUrls-C_SqQLHV.js";import{U as t,a as n,i as r,t as i,ut as a}from"./decorate-BfJ8604z.js";import{n as o}from"./Platform-B6ddtFMs.js";import{Fr as s,Ir as c}from"./port-Dgdz_BLL.js";async function l(e){let t=navigator.userAgentData,n=o.os,r={engine:t?.brands?t.brands.map(e=>e.brand).join(`, `):navigator.userAgent,platform:navigator.platform,os:n,dpr:window.devicePixelRatio},i=`Canvas2D`,a=e.getContext(`webgl2`,{antialias:!0})??e.getContext(`webgl`,{antialias:!0});a&&(i=typeof WebGL2RenderingContext<`u`&&a instanceof WebGL2RenderingContext?`WebGL2`:`WebGL1`);let s={type:i};if(a){s.antialias=a.getContextAttributes()?.antialias??!1,s.maxTextureSize=a.getParameter(a.MAX_TEXTURE_SIZE);let e=a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.HIGH_FLOAT);s.shaderHighp=e!==null&&e.precision>0;let t=a.getExtension(`WEBGL_debug_renderer_info`);if(t){let e=a.getParameter(t.UNMASKED_RENDERER_WEBGL);s.gpu={vendor:a.getParameter(t.UNMASKED_VENDOR_WEBGL),renderer:e,software:/swiftshader|llvmpipe|software|basic render driver/i.test(e)}}else s.gpu={unavailable:!0}}let c;if(`getBattery`in navigator)try{let e=await navigator.getBattery();c={charging:e.charging,level:Math.round(e.level*100)+`%`}}catch{c={unavailable:!0}}else c={unavailable:!0};return{browser:r,rendering:s,power:c}}var u=e(`images/InfoIcon.svg`),d=class extends c{constructor(...e){super(...e),this.routerName=`troubleshooting`,this.markdown=`Loading...`,this.loading=!0,this.initialized=!1}async loadDiagnostics(){let e=document.createElement(`canvas`);this.diagnostics=await l(e),this.loading=!1,this.initialized=!0}renderHeaderSlot(){return s({titleContent:a` <div
        class="w-full flex flex-col sm:flex-row justify-between gap-2"
      >
        <span
          class="text-white text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-widest break-words hyphens-auto"
        >
          <a
            class="hover:text-blue-200 text-blue-400 cursor-pointer"
            @click=${this.close}
            >${t(`main.help`)}</a
          >
          / ${t(`troubleshooting.title`)}
        </span>
        <o-button
          variant="primary"
          size="sm"
          translationKey="common.copy"
          @click=${this.copyDiagnostics}
        ></o-button>
      </div>`,onBack:()=>this.close(),ariaLabel:t(`common.back`)})}renderBody(){return this.loading?a``:a`
      <div class="px-1">
        ${this.section(``,a`${this.infoTip(t(`troubleshooting.hardware_acceleration_tip`),!0)}`)}
        ${this.section(t(`troubleshooting.environment`),a`
            ${this.row(t(`troubleshooting.browser`),this.diagnostics.browser.engine)}
            ${this.row(t(`troubleshooting.platform`),this.diagnostics.browser.platform)}
            ${this.row(t(`troubleshooting.os`),this.diagnostics.browser.os)}
            ${this.row(t(`troubleshooting.device_pixel_ratio`),this.diagnostics.browser.dpr)}
            ${this.infoTip(t(`troubleshooting.chromium_tip`))}
          `)}
        ${this.section(t(`troubleshooting.rendering`),a`
            ${this.row(t(`troubleshooting.renderer`),this.describeRenderer(this.diagnostics.rendering))}
            ${this.row(t(`troubleshooting.max_texture_size`),this.diagnostics.rendering.maxTextureSize??t(`troubleshooting.unknown`))}
            ${this.row(t(`troubleshooting.high_precision_shaders`),this.diagnostics.rendering.shaderHighp===!0?t(`troubleshooting.yes`):t(`troubleshooting.no`))}${this.row(t(`troubleshooting.gpu`),!this.diagnostics.rendering.gpu||this.diagnostics.rendering.gpu.unavailable?t(`troubleshooting.unavailable`):`${this.diagnostics.rendering.gpu.vendor} — ${this.diagnostics.rendering.gpu.renderer}`)}
            ${this.infoTip(t(`troubleshooting.gpu_tip`))}
          `)}
        ${this.section(t(`troubleshooting.power`),a`
            ${this.diagnostics.power.unavailable?this.row(t(`troubleshooting.battery`),t(`troubleshooting.unavailable`)):a`
                    ${this.row(t(`troubleshooting.charging`),this.diagnostics.power.charging?t(`troubleshooting.yes`):t(`troubleshooting.no`))}
                    ${this.row(t(`troubleshooting.battery_level`),this.diagnostics.power.level)}
                  `}
            ${this.infoTip(t(`troubleshooting.power_saving_tip`))}
          `)}
      </div>
    `}infoTip(e,t){return a`
      <div
        class="mt-2 ${t?`bg-orange-500/10`:`bg-white/10`} flex gap-2 text-white py-1 px-3 rounded-sm  border-1 ${t?`border-orange-400`:`border-white/40`}"
      >
        <img src="${u}" class="w-4" />
        ${e}
      </div>
    `}onOpen(){this.initialized||(this.initialized=!0,this.loadDiagnostics())}section(e,t){return a`
      <div class="px-4 py-3">
        <h4
          class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400"
        >
          ${e}
        </h4>
        <div class="space-y-1">${t}</div>
      </div>
    `}row(e,t){return a`
      <div class="flex justify-between gap-4 text-sm">
        <span class="text-slate-400">${e}</span>
        <span class="text-right text-white max-w-100">${t}</span>
      </div>
    `}async copyDiagnostics(){if(!this.diagnostics)return;let e="```json\n"+JSON.stringify(this.diagnostics,null,2)+"\n```";await navigator.clipboard.writeText(e),window.dispatchEvent(new CustomEvent(`show-message`,{detail:{message:a`${t(`troubleshooting.copied_to_clipboard`)}`,type:`info`,duration:3e3}}))}describeRenderer(e){return e.gpu?.software?t(`troubleshooting.software_rendering`):e.type===`Canvas2D`?t(`troubleshooting.canvas_2d_no_gpu`):`${e.type}`}close(){let e=this.isOpen();this.unregisterEscapeHandler(),this.onClose(),this.inline?(this.style.pointerEvents=`none`,e&&window.showPage?.(`page-help`)):this.modalEl?.close()}};i([r({type:String})],d.prototype,`markdown`,void 0),i([r({type:Object})],d.prototype,`diagnostics`,void 0),i([r({type:Boolean})],d.prototype,`loading`,void 0),d=i([n(`troubleshooting-modal`)],d);export{d as TroubleshootingModal};