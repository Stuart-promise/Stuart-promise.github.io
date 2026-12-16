import{U as e,a as t,at as n,i as r,it as i,r as a,t as o,ut as s}from"./decorate-BfJ8604z.js";function c(e,t){if(e.key!==`Tab`)return;let n=[...t.querySelectorAll(`button, [tabindex='0']`)];if(n.length===0)return;let r=n[0],i=n[n.length-1],a=document.activeElement;e.shiftKey&&(a===r||!t.contains(a))?(e.preventDefault(),i.focus()):!e.shiftKey&&(a===i||!t.contains(a))&&(e.preventDefault(),r.focus())}var l=class extends i{constructor(...e){super(...e),this.heading=``,this.message=``,this.variant=`danger`,this.textareaPlaceholder=``,this.confirmText=``,this.cancelText=``,this.disabled=!1,this.showClose=!1,this.wide=!1,this.trapFocus=!1,this.buttons=`confirmCancel`,this.text=``,this.portal=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.portal=document.createElement(`div`),document.body.appendChild(this.portal)}disconnectedCallback(){super.disconnectedCallback(),this.portal&&=(n(s``,this.portal),this.portal.remove(),null)}focusConfirm(){this.portal?.querySelector(`[data-confirm-button]`)?.focus()}render(){return this.portal&&n(this.renderOverlay(),this.portal),s``}renderOverlay(){let t=this.variant===`danger`,n=t?`border-red-500/50`:`border-amber-500/50`,r=t?`text-red-300`:`text-amber-300`,i=t?`bg-red-600 text-white hover:bg-red-700`:`bg-amber-600 text-white hover:bg-amber-700`;return s`
      <div
        class="fixed inset-0 z-[10020] flex items-center justify-center bg-black/80"
        @click=${e=>{e.target===e.currentTarget&&this.handleCancel()}}
        @keydown=${e=>{this.trapFocus&&c(e,e.currentTarget)}}
      >
        <div
          class="relative mx-4 w-full ${this.wide?`max-w-md`:`max-w-sm`} p-6 rounded-2xl border ${n} ${`bg-surface`} shadow-2xl"
        >
          ${this.showClose?s`<of-ckey
                  @click=${()=>this.handleCancel()}
                  class="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg text-xl leading-none text-white/50 hover:bg-white/10 hover:text-white transition-all"
                >
                  ×
                </of-ckey>`:``}
          ${this.heading?s`<h2 class="text-lg font-bold text-white mb-2 pr-8">
                  ${this.heading}
                </h2>`:``}
          <!-- A property binding, so the template's own line breaks around
               it never reach pre-line. -->
          <p
            class="text-sm font-medium ${r} mb-5 whitespace-pre-line"
            .textContent=${this.message}
          ></p>
          ${this.textareaPlaceholder?s`<textarea
                  .value=${this.text}
                  @input=${e=>this.text=e.target.value}
                  maxlength="200"
                  rows="2"
                  placeholder="${this.textareaPlaceholder}"
                  class="w-full px-3 py-2 mb-4 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm resize-none"
                ></textarea>`:``}
          ${this.buttons===`none`?``:s`<div class="flex gap-3">
                  ${this.buttons===`confirmCancel`?s`<of-ckey
                          @click=${()=>this.handleCancel()}
                          ?disabled=${this.disabled}
                          class="flex-1 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 hover:text-white/80 transition-all disabled:opacity-50 disabled:pointer-events-none"
                        >
                          ${this.cancelText||e(`common.cancel`)}
                        </of-ckey>`:``}
                  <of-ckey
                    data-confirm-button
                    @click=${()=>this.handleConfirm()}
                    ?disabled=${this.disabled}
                    class="flex-1 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl ${i} transition-all disabled:opacity-50 disabled:pointer-events-none border-0"
                  >
                    ${this.confirmText||e(`common.confirm`)}
                  </of-ckey>
                </div>`}
        </div>
      </div>
    `}handleConfirm(){this.dispatchEvent(new CustomEvent(`confirm`,{detail:{text:this.text}})),this.text=``}handleCancel(){this.dispatchEvent(new CustomEvent(`cancel`)),this.text=``}};o([r()],l.prototype,`heading`,void 0),o([r()],l.prototype,`message`,void 0),o([r()],l.prototype,`variant`,void 0),o([r()],l.prototype,`textareaPlaceholder`,void 0),o([r()],l.prototype,`confirmText`,void 0),o([r()],l.prototype,`cancelText`,void 0),o([r({type:Boolean})],l.prototype,`disabled`,void 0),o([r({type:Boolean})],l.prototype,`showClose`,void 0),o([r({type:Boolean})],l.prototype,`wide`,void 0),o([r({type:Boolean})],l.prototype,`trapFocus`,void 0),o([r()],l.prototype,`buttons`,void 0),o([a()],l.prototype,`text`,void 0),l=o([t(`confirm-dialog`)],l);export{c as t};