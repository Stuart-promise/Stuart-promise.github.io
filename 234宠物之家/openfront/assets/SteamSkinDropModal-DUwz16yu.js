import{U as e,a as t,it as n,ot as r,r as i,t as a,ut as o}from"./decorate-BfJ8604z.js";import{t as s}from"./ConfirmDialog-DjRjQv6A.js";import"./port-Dgdz_BLL.js";import"./CosmeticPreviewModal-QzUCvAPL.js";var c={message:`steam_skin_drop.message`,claim:`steam_skin_drop.claim`,claimEquip:`steam_skin_drop.claim_equip`,close:`steam_skin_drop.close`,previewPrompt:`steam_skin_drop.preview_prompt`,previewConfirm:`steam_skin_drop.preview_confirm`,previewBack:`steam_skin_drop.preview_back`},l=class extends n{constructor(...e){super(...e),this.resolved=null,this.view=`popup`,this.pending=null,this.returnFocus=null,this.abandon=()=>this.settle(`abandoned`),this.onKeydown=e=>{s(e,e.currentTarget)},this.onOpenPreview=e=>{e.stopPropagation(),this.view=`prompt`}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.addEventListener(`open-cosmetic-preview`,this.onOpenPreview),document.addEventListener(`session-cleared`,this.abandon),document.addEventListener(`session-reauth`,this.abandon)}disconnectedCallback(){this.removeEventListener(`open-cosmetic-preview`,this.onOpenPreview),document.removeEventListener(`session-cleared`,this.abandon),document.removeEventListener(`session-reauth`,this.abandon),this.settle(`abandoned`),super.disconnectedCallback()}show(e){this.settle(`abandoned`);let t=document.activeElement;return this.returnFocus=t instanceof HTMLElement&&!this.contains(t)?t:null,this.resolved=e,this.view=`popup`,new Promise(e=>{this.pending=e})}settle(e){let t=this.pending;this.pending=null,this.resolved=null,this.view=`popup`,t&&(e===`dismiss`||e===`equip`)&&this.returnFocus?.isConnected&&this.returnFocus.focus(),t?.(e)}updated(e){e.has(`view`)&&this.view===`prompt`&&this.focusPrompt(),this.resolved!==null&&this.view===`popup`&&(e.has(`resolved`)||e.has(`view`))&&this.focusUntilItLands()}focusPrimary(){this.querySelector(`[data-steam-skin-drop-primary]`)?.focus()}focusUntilItLands(){let e=performance.now()+5e3,t=()=>{this.resolved===null||this.view!==`popup`||this.contains(document.activeElement)||(this.focusPrimary(),performance.now()<e&&requestAnimationFrame(t))};this.focusPrimary(),requestAnimationFrame(t)}async focusPrompt(){let e=this.querySelector(`confirm-dialog`);await e?.updateComplete,e?.focusConfirm()}renderPopup(t){let n=c;return o`
      <div
        data-steam-skin-drop
        class="fixed inset-0 z-[10000] bg-black/60 flex items-center justify-center p-4"
      >
        <div
          class="relative max-h-full w-full max-w-[440px] overflow-y-auto rounded-2xl border border-white/10 bg-black/70 p-6 text-white shadow-2xl backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          @keydown=${this.onKeydown}
          aria-label=${e(n.message)}
        >
          <of-ckey
            type="button"
            class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-xl leading-none text-white/50 transition-all hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label=${e(n.close)}
            @click=${()=>this.settle(`dismiss`)}
          >
            ×
          </of-ckey>
          <div class="mx-auto mb-4 mt-6 w-56 max-w-full">
            <cosmetic-card
              .resolved=${t}
              .interactive=${!0}
              .showSwatches=${!1}
              previewSize="detail"
              .onActivate=${()=>{this.view=`prompt`}}
            ></cosmetic-card>
          </div>
          <p class="mb-5 text-center text-sm font-medium text-white/90">
            ${e(n.message)}
          </p>
          <div class="flex gap-3">
            <of-ckey
              type="button"
              class="flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white/80 transition-all hover:bg-white/10 hover:text-white"
              @click=${()=>this.settle(`claim`)}
            >
              ${e(n.claim)}
            </of-ckey>
            <of-ckey
              type="button"
              data-steam-skin-drop-primary
              class="flex-1 cursor-pointer rounded-xl border-0 bg-malibu-blue px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:brightness-110"
              @click=${()=>this.settle(`equip`)}
            >
              ${e(n.claimEquip)}
            </of-ckey>
          </div>
        </div>
      </div>
      ${this.view===`prompt`?o`<confirm-dialog
              variant="warning"
              .trapFocus=${!0}
              .message=${e(n.previewPrompt)}
              .confirmText=${e(n.previewConfirm)}
              .cancelText=${e(n.previewBack)}
              @confirm=${()=>{this.view=`preview`}}
              @cancel=${()=>{this.view=`popup`}}
            ></confirm-dialog>`:r}
    `}render(){let e=this.resolved;return e===null?r:this.view===`preview`?o`<cosmetic-preview-modal
        .resolved=${e}
        @close-preview=${()=>{this.view=`popup`}}
      ></cosmetic-preview-modal>`:this.renderPopup(e)}};a([i()],l.prototype,`resolved`,void 0),a([i()],l.prototype,`view`,void 0),l=a([t(`steam-skin-drop-modal`)],l);export{l as SteamSkinDropModal};