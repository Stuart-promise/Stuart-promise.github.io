import{B as e,f as t,h as n}from"./Util-CoKI8pPd.js";import{U as r,a as i,ot as a,r as o,t as s,ut as c}from"./decorate-BfJ8604z.js";import{n as l,t as u}from"./InGameModal-DIfyC2zU.js";import{i as d,r as f,t as p}from"./TerrainMapFileLoader-CrLGqlu5.js";import{a as m,c as h,o as g,r as _,t as v}from"./ScenarioDocument-B4Wq6IbN.js";import{B as y,Fr as b,Ir as x,L as S,N as C,R as w,T,U as E,j as D,k as O,q as k,w as A,z as j}from"./port-Dgdz_BLL.js";import{i as M}from"./NewFeatures-CQ9nTib0.js";function N(e,t){let n=(e,t)=>({width:e,height:t,num_land_tiles:0});return{id:`Scenario`,name:`Scenario`,translation_key:`map.scenario`,categories:[`fictional`],nations:[],map:n(e,t),map4x:n(e/2,t/2),map16x:n(e/4,t/4)}}function P(e,r){let{width:i,height:a}=r.manifest.map;if(!m(i,a))throw Error(`a ${i}x${a} map can't be a scenario`);let o=g(e,i,a);r.mapBin.forEach((e,t)=>{o.terrain[t]=h(e)});let s=N(i,a);return s.map.num_land_tiles=r.manifest.map.num_land_tiles,s.map4x.num_land_tiles=r.manifest.map4x.num_land_tiles,{doc:o,files:{map:t,mapSize:n.Normal,manifest:s,mapBin:r.mapBin,map4xBin:r.map4xBin}}}function F(e){return e&128?(e&31)==31?2:1:0}Uint8Array.from({length:256},(e,t)=>F(t)).map(e=>1<<e);function I(e,t,n){let r=new Uint8Array(t*n),i=new Uint8Array(t*n),{pix:a}=e,o=null;if(e.kind===`nrgba8`){o=new Uint8Array(256*256);for(let e=0;e<256;e++)for(let t=0;t<256;t++)o[e*256+t]=Math.floor(t*257*e/255)>>8}let s=e.kind===`rgba64`?8:0;for(let c=0;c<n;c++){let n=c*e.width*4,l=c*t;for(let e=0;e<t;e++,n+=4,l++){let e=a[n+3]>>s,t=a[n]>>s,c=a[n+1]>>s,u=a[n+2]>>s;if(o!==null){let n=e*256;t=o[n+t],c=o[n+c],u=o[n+u]}if(e<20||u===106)continue;if(t===0&&c===0&&u===0){r[l]=159;continue}let d=Math.min(200,Math.max(140,u))-140;i[l]=d,r[l]=128|d+1>>1}}return{terrain:r,elevation:i}}function L(e,t){let n=e=>Math.min(v,e-e%4),r={width:n(e),height:n(t)};return r.width<100||r.height<100?null:r}function R(e,t,n,r){let i=g(e,t,n);return i.terrain.set(I({kind:`nrgba8`,width:t,height:n,pix:r},t,n).terrain),i}function z(e,t,n){let r=new OffscreenCanvas(t,n).getContext(`2d`,{willReadFrequently:!0});if(r===null)throw Error(`no 2d canvas`);r.drawImage(e,0,0);let{data:i}=r.getImageData(0,0,t,n);return new Uint8Array(i.buffer,i.byteOffset,i.length)}function B(e){return createImageBitmap(e,{colorSpaceConversion:`none`,premultiplyAlpha:`none`})}function V(e){return k.shape.name.safeParse(e).success}var H=`px-3 py-1.5 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50`,U=`shrink-0 px-2 py-1 rounded-lg text-sm bg-white/10 hover:bg-white/20 text-white disabled:opacity-50`,W=`rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white`,G=e=>c`<summary
    class="flex cursor-pointer list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden"
  >
    <span class="transition-transform group-open:rotate-90">▸</span>
    ${e}
  </summary>`,K=class extends x{constructor(...e){super(...e),this.routerName=`scenario-editor`,this.drafts=[],this.listError=``,this.localDrafts=[],this.moving=null,this.renaming=null,this.changing=!1,this.name=``,this.width=S,this.height=S,this.stockMap=``,this.stockSize=null,this.creating=!1,this.createError=``,this.leaving=!1,this.closes=0,this.listing=0}onOpen(){M(`scenario-editor`),this.leaving=!1,this.createError=``,this.listDrafts()}onClose(){this.leaving=!1,this.renaming=null,this.creating=!1,this.closes++}renderHeaderSlot(){return b({title:r(`scenario_editor.title`),onBack:()=>this.close(),ariaLabel:r(`common.back`)})}async listDrafts(){let e=++this.listing,[t,n]=await Promise.all([O(),y.list().catch(e=>(console.error(`scenario editor: listing local drafts failed:`,e),[]))]);e===this.listing&&(typeof t==`string`?(this.drafts=[],this.listError=w(t)):(this.drafts=t,this.listError=``),this.localDrafts=n)}async moveDraft(e){if(this.moving===null){this.moving=e;try{let t=await D(e);typeof t==`string`&&u(w(t))}catch(e){console.error(`scenario editor: moving the draft failed:`,e),u(r(`scenario_editor.move_failed`))}finally{this.moving=null}await this.listDrafts()}}async saveRename(){let e=this.renaming;if(e===null||this.changing)return;let t=e.name.trim();if(V(t)){this.changing=!0;try{if(e.local){let n=await y.load(e.id);n===void 0?u(w(`not_found`)):await y.save(e.id,{...n,meta:{...n.meta,name:t}})}else{let n=this.drafts.find(t=>t.id===e.id),r=n===void 0?`not_found`:await C(n,t);if(typeof r==`string`){u(w(r));return}}this.renaming=null}catch(e){console.error(`scenario editor: renaming the draft failed:`,e),u(r(`scenario_editor.rename_failed`));return}finally{this.changing=!1}await this.listDrafts()}}async deleteDraft(e,t){if(!this.changing&&!(!await l(r(`scenario_editor.delete_draft_confirm`,{name:t}),{confirmText:r(`scenario_editor.delete_draft`)})||this.changing)){this.changing=!0;try{if(e.local)await y.remove(e.id);else{let t=await T(e.id);t!==!0&&u(w(t))}}catch(e){console.error(`scenario editor: deleting the draft failed:`,e),u(r(`scenario_editor.delete_failed`))}finally{this.changing=!1}await this.listDrafts()}}openDraft(e){this.leaving=!0,window.location.hash=E(e)}async createBlank(){if(!m(this.width,this.height)||!this.draftNameOk())return;let e=g(this.draftName(),this.width,this.height);await this.create(async()=>({doc:e}))}async createFromStock(){let t=e.find(e=>e.type===this.stockMap);t===void 0||!this.draftNameOk()||await this.create(async()=>P(this.draftName(),await d(f,t.type,n.Normal)))}async create(e){if(this.creating||this.leaving)return;this.creating=!0,this.createError=``;let t=this.closes,n=()=>this.closes!==t;try{let{doc:t,files:r}=await e(),i=await A(t.meta);if(typeof i==`string`){n()||(this.createError=w(i));return}j({id:i.id,doc:t,files:r}),this.isModalOpen&&!n()&&this.openDraft(i.id)}catch(e){console.error(`scenario editor: creating the draft failed:`,e),n()||(this.createError=r(`scenario_editor.create_failed`))}finally{n()||(this.creating=!1)}}draftName(){let e=r(`scenario_editor.untitled`);return this.name.trim()||(V(e)?e:`Untitled scenario`)}draftNameOk(){return this.name.trim()===``||V(this.name.trim())}async pickStockMap(t){this.stockMap=t,this.stockSize=null;let n=e.find(e=>e.type===t);if(n!==void 0)try{let{width:e,height:r}=(await p(n.type)).map;this.stockMap===t&&(this.stockSize={width:e,height:r})}catch(e){console.error(`scenario editor: loading the map's manifest failed:`,e)}}async createFromHeightmap(e){let t=e.files?.[0];if(e.value=``,t===void 0||this.creating||!this.draftNameOk())return;let n=this.draftName(),i=this.closes,a,o=null;try{o=await B(t);let e=L(o.width,o.height);if(e===null){u(r(`scenario_editor.import_heightmap_too_small`,{width:o.width,height:o.height,min:100}));return}let{width:i,height:s}=e;a=R(n,i,s,z(o,i,s))}catch(e){console.error(`scenario editor: reading the heightmap failed:`,e),u(r(`scenario_editor.import_heightmap_failed`));return}finally{o?.close()}!this.isModalOpen||this.closes!==i||this.creating||await this.create(async()=>({doc:a}))}async createFromFile(e){let t=e.files?.[0];if(e.value=``,t===void 0||this.creating||!this.draftNameOk())return;let n=this.draftName(),i=this.closes,a;try{a=_.parse(JSON.parse(await t.text()))}catch(e){console.error(`scenario editor: reading the scenario file failed:`,e),u(r(`scenario_editor.import_file_failed`));return}!this.isModalOpen||this.closes!==i||this.creating||(V(a.meta.name)||(a={...a,meta:{...a.meta,name:n}}),await this.create(async()=>({doc:a})))}renderBody(){return c`<div class="flex flex-col gap-4 p-4 lg:p-6 text-white">
      ${this.listError===``?a:c`<p class="text-sm text-red-400">${this.listError}</p>`}
      ${this.renderNew()} ${this.renderDrafts()} ${this.renderLocalDrafts()}
    </div>`}renderDrafts(){let e=this.drafts.filter(e=>e.latestVersion===null),t=this.drafts.filter(e=>e.latestVersion!==null);return c`${e.length===0?a:c`<details class="group" data-drafts>
            ${G(r(`scenario_editor.drafts`))}
            <ul class="mt-2 flex flex-col gap-1">
              ${e.map(e=>this.renderDraft(e))}
            </ul>
          </details>`}
    ${t.length===0?a:c`<details class="group" data-published>
            ${G(r(`scenario_editor.published_scenarios`))}
            <ul class="mt-2 flex flex-col gap-1">
              ${t.map(e=>this.renderDraft(e))}
            </ul>
          </details>`}`}renderDraft(e){let t={id:e.id,local:!1};return c`
      <li class="flex items-center gap-2" data-draft=${e.id}>
        ${this.isRenaming(t)?this.renderRenameField():c`<of-ckey
                class="min-w-0 flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-left hover:bg-white/10 disabled:opacity-50"
                ?disabled=${this.creating||this.leaving||this.changing}
                @click=${()=>this.openDraft(e.id)}
              >
                ${e.name}
                ${e.latestVersion===null?a:c`<span class="text-sm text-white/50">
                        ${r(`scenario_editor.version`,{version:e.latestVersion})}
                      </span>`}
              </of-ckey>`}
        ${e.latestVersion===null?this.renderDraftActions(t,e.name):a}
      </li>
    `}isRenaming(e){return this.renaming?.id===e.id&&this.renaming.local===e.local}renderDraftActions(e,t){if(this.isRenaming(e))return a;let n=this.changing||this.creating||this.leaving||this.moving!==null;return c`<of-ckey
        class=${U}
        ?disabled=${n}
        data-rename-draft
        @click=${()=>this.renaming={...e,name:t}}
      >
        ${r(`scenario_editor.rename_draft`)}
      </of-ckey>
      <of-ckey
        class=${U}
        ?disabled=${n}
        data-delete-draft
        @click=${()=>void this.deleteDraft(e,t)}
      >
        ${r(`scenario_editor.delete_draft`)}
      </of-ckey>`}renderRenameField(){let e=this.renaming?.name??``,t=V(e.trim());return c`<span class="flex min-w-0 flex-1 flex-col gap-1">
        <input
          class=${W}
          maxlength="29"
          aria-label=${r(`scenario_editor.name`)}
          aria-invalid=${!t}
          data-rename-draft-input
          .value=${e}
          @input=${e=>{this.renaming!==null&&(this.renaming={...this.renaming,name:e.target.value})}}
          @keydown=${e=>{e.key===`Enter`?this.saveRename():e.key===`Escape`&&(e.stopPropagation(),this.changing||(this.renaming=null))}}
        />
        ${t?a:c`<span class="text-sm text-red-400" data-name-invalid>
                ${r(`scenario_editor.name_invalid`)}
              </span>`}
      </span>
      <of-ckey
        class=${U}
        ?disabled=${!t||this.changing}
        data-save-rename
        @click=${()=>void this.saveRename()}
      >
        ${r(`scenario_editor.save_name`)}
      </of-ckey>
      <of-ckey
        class=${U}
        ?disabled=${this.changing}
        @click=${()=>this.renaming=null}
      >
        ${r(`common.cancel`)}
      </of-ckey>`}renderLocalDrafts(){return this.localDrafts.length===0?a:c`<section class="flex flex-col gap-2">
      <h2 class="font-semibold">
        ${r(`scenario_editor.local_drafts`)}
      </h2>
      <p class="text-sm text-white/50">
        ${r(`scenario_editor.local_drafts_hint`)}
      </p>
      <ul class="flex flex-col gap-1">
        ${this.localDrafts.map(e=>{let t={id:e.id,local:!0};return c`
            <li
              class="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-3 py-2"
              data-local-draft=${e.id}
            >
              ${this.isRenaming(t)?this.renderRenameField():c`<span class="min-w-0 flex-1 truncate">${e.name}</span>
                      <of-ckey
                        class=${H}
                        ?disabled=${this.moving!==null||this.changing}
                        @click=${()=>void this.moveDraft(e.id)}
                      >
                        ${r(this.moving===e.id?`scenario_editor.moving`:`scenario_editor.move_to_account`)}
                      </of-ckey>`}
              ${this.renderDraftActions(t,e.name)}
            </li>
          `})}
      </ul>
    </section>`}renderNew(){let t=this.stockSize,n=t!==null&&m(t.width,t.height),i=this.draftNameOk(),o=m(this.width,this.height),s=i&&!this.creating&&!this.leaving,l=`${H} ${s?`cursor-pointer`:`pointer-events-none opacity-50`}`,u=e.filter(e=>e.hidden!==!0).map(e=>({type:e.type,name:r(e.translationKey)})).sort((e,t)=>e.name.localeCompare(t.name));return c`<section class="flex flex-col gap-4">
      <h2 class="font-semibold">
        ${r(`scenario_editor.new_scenario`)}
      </h2>
      <label class="flex flex-col gap-1">
        ${r(`scenario_editor.name`)}
        <input
          class=${W}
          maxlength="29"
          .value=${this.name}
          @input=${e=>this.name=e.target.value}
        />
        ${i?a:c`<span class="text-sm text-red-400" data-name-invalid>
                ${r(`scenario_editor.name_invalid`)}
              </span>`}
      </label>
      <div class="flex flex-wrap items-center gap-3">
        <label class="flex items-center gap-1">
          ${r(`scenario_editor.width`)}
          <input
            type="number"
            step="4"
            class="w-24 ${W}"
            .value=${String(this.width)}
            @input=${e=>this.width=Number(e.target.value)}
          />
        </label>
        <label class="flex items-center gap-1">
          ${r(`scenario_editor.height`)}
          <input
            type="number"
            step="4"
            class="w-24 ${W}"
            .value=${String(this.height)}
            @input=${e=>this.height=Number(e.target.value)}
          />
        </label>
        <of-ckey
          class=${H}
          ?disabled=${!s||!o}
          @click=${()=>void this.createBlank()}
        >
          ${r(`scenario_editor.create_blank`)}
        </of-ckey>
        ${o?a:c`<p class="w-full text-sm text-red-400">
                ${r(`scenario_editor.size_rule`,{max:v.toLocaleString()})}
              </p>`}
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <select
          class=${W}
          .value=${this.stockMap}
          @change=${e=>void this.pickStockMap(e.target.value)}
        >
          <option value="" class="bg-gray-900">
            ${r(`scenario_editor.pick_stock_map`)}
          </option>
          ${u.map(e=>c`<option value=${e.type} class="bg-gray-900">
                ${e.name}
              </option>`)}
        </select>
        <of-ckey
          class=${H}
          ?disabled=${!s||!n}
          @click=${()=>void this.createFromStock()}
        >
          ${r(`scenario_editor.create_from_stock`)}
        </of-ckey>
        ${t===null?a:c`<p
                class="w-full text-sm ${n?`text-white/70`:`text-red-400`}"
              >
                ${r(n?`scenario_editor.stock_size`:`scenario_editor.stock_too_large`,{width:t.width,height:t.height,max:v.toLocaleString()})}
              </p>`}
      </div>
      <details class="group" data-advanced>
        ${G(r(`scenario_editor.advanced`))}
        <div class="mt-3 flex flex-col gap-4">
          <div class="flex flex-wrap items-center gap-3">
            <label class=${l}>
              ${r(`scenario_editor.create_from_heightmap`)}
              <input
                type="file"
                accept="image/png"
                class="hidden"
                ?disabled=${!s}
                @change=${e=>void this.createFromHeightmap(e.target)}
              />
            </label>
            <p class="w-full text-sm text-white/50">
              ${r(`scenario_editor.heightmap_hint`,{min:100,max:v.toLocaleString()})}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <label class=${l}>
              ${r(`scenario_editor.import_file`)}
              <input
                type="file"
                accept=".json,application/json"
                class="hidden"
                ?disabled=${!s}
                @change=${e=>void this.createFromFile(e.target)}
              />
            </label>
            <p class="w-full text-sm text-white/50">
              ${r(`scenario_editor.import_file_hint`)}
            </p>
          </div>
        </div>
      </details>
      ${this.creating||this.leaving?c`<p class="text-sm text-white/70" data-creating>
              ${r(`scenario_editor.loading`)}
            </p>`:a}
      ${this.createError===``?a:c`<p class="text-sm text-red-400" data-create-error>
              ${this.createError}
            </p>`}
    </section>`}};s([o()],K.prototype,`drafts`,void 0),s([o()],K.prototype,`listError`,void 0),s([o()],K.prototype,`localDrafts`,void 0),s([o()],K.prototype,`moving`,void 0),s([o()],K.prototype,`renaming`,void 0),s([o()],K.prototype,`changing`,void 0),s([o()],K.prototype,`name`,void 0),s([o()],K.prototype,`width`,void 0),s([o()],K.prototype,`height`,void 0),s([o()],K.prototype,`stockMap`,void 0),s([o()],K.prototype,`stockSize`,void 0),s([o()],K.prototype,`creating`,void 0),s([o()],K.prototype,`createError`,void 0),s([o()],K.prototype,`leaving`,void 0),K=s([i(`scenario-editor-modal`)],K);export{K as ScenarioEditorModal};