import{it as e}from"./GamePortal-BW28d2IT.js";import{I as t,U as n,a as r,r as i,t as a,ut as o}from"./decorate-BfJ8604z.js";import{Fr as s,Ir as c}from"./port-Dgdz_BLL.js";import"./RewardsPanel-DxOIUpLv.js";var l=class extends c{constructor(...e){super(...e),this.rewards=[],this.signedIn=!1,this.handleRewardsChanged=e=>{if(this.rewards=e.detail.rewards,this.hasClaimable())return;this.close();let r=e.detail.claimed??0;r>0&&t(n(`rewards_modal.claimed`,{count:r}),`green`)}}modalConfig(){return{maxWidth:`620px`}}openWithRewards(e,t){this.rewards=e,this.signedIn=t,this.open()}hasClaimable(){return this.rewards.some(e)}open(e){this.hasClaimable()&&super.open(e)}renderHeaderSlot(){return s({title:n(`rewards_modal.title`),onBack:()=>this.close(),ariaLabel:n(`common.back`)})}renderBody(){return o`
      <div class="p-6">
        <rewards-panel
          .rewards=${this.rewards}
          .signedIn=${this.signedIn}
          @rewards-changed=${this.handleRewardsChanged}
        ></rewards-panel>
      </div>
    `}};a([i()],l.prototype,`rewards`,void 0),a([i()],l.prototype,`signedIn`,void 0),l=a([r(`rewards-modal`)],l);export{l as RewardsModal};