// The installed YORG.io build keeps save slots, previews and settings in
// synchronous key-value storage. Only the account-scoped parent owns it.
(() => {
  "use strict";
  const host = parent;
  if (host === window || !host.yorgCloud) {
    window.stop();
    location.replace("../");
    return;
  }
  const {storage,playerName} = host.yorgCloud;
  Object.defineProperty(window,"localStorage",{value:storage});
  if (!storage.getItem('languageOverride')) storage.setItem('languageOverride','zh-cn');
  if (!storage.getItem('stdPlayerName')) {
    storage.setItem("stdPlayerName", String(playerName || "玩家").replace(/[^\w\u4e00-\u9fff]/g,"").slice(0,15) || "玩家");
  }
  const $ = id => document.getElementById(id);
  let root, chinese, ended = false;
  window.yorgBind=(state,config,language)=>{
    root = state;
    document.documentElement.lang=language;
    chinese=language==="zh-cn";
    if (config.mobileDevice) {
      const tooltip=state.gui.uiBuildingTooltip.tooltipGroup;
      tooltip.parent.bringToTop(tooltip);
      const button=document.createElement("game-key");
      button.id="sandbox-toggle";
      button.textContent=chinese?"沙盒":"Sandbox";
      $("sandbox_overlay").append(button);
      const tools=$("sandbox_controlls");
      tools.hidden=true;
      button.onclick=()=>{ tools.hidden=!tools.hidden; };
    }
  };
  // The PC format's daySeconds is zero during the opening grace period.
  // Retain the exact elapsed time, also accepting native PC exports.
  window.yorgLoadDay=(state,slot)=>{
    const day=state.daytime;
    if(Number.isFinite(slot.elapsedMs) && slot.elapsedMs>=0 && slot.elapsedMs<1e11){
      day.placedBaseAtTime=state.time.now-slot.elapsedMs;
      day.cached.isNight=false;
      day.update();
    } else day.loadDay(slot.day,slot.daySeconds||0);
  };
  window.yorgFramePreview=(ctx,buildings)=>{
    if(!buildings.length)return;
    let x=Infinity,y=Infinity,mx=0,my=0;
    for(const b of buildings){
      x=Math.min(x,b.tileX); y=Math.min(y,b.tileY);
      mx=Math.max(mx,b.tileX); my=Math.max(my,b.tileY);
    }
    const size=ctx.canvas.width, scale=size/Math.max(10, mx-x+4, my-y+4);
    ctx.translate((size-scale*(x+mx+1))/2,(size-scale*(y+my+1))/2);
    ctx.scale(scale,scale);
  };
  // The original anchored the detail panel above the tile. On a small
  // screen that can hide the upgrade and sell buttons beyond the top edge.
  window.yorgPositionInfo=(ui,zoom,width)=>{
    const {width:w,height:h,camera}=ui.root.phaser;
    const group=ui.currentGroupHandle, b=ui.currentEntity;
    const landscape=w>h, l=landscape?84:8, r=w-(landscape?42:8);
    const top=landscape?53:121, bottom=h-(landscape?91:139);
    const scale=Math.max(.68,Math.min(1.1,(r-l)/width,(bottom-top)/ui.currentTooltipHeight));
    const pw=scale*width,ph=scale*ui.currentTooltipHeight;
    const x=(b.x+32)/zoom-camera.x, y=(b.y+32)/zoom-camera.y;
    const clamp=(q,low,high)=>Math.max(low,Math.min(q,high));
    let left, y0;
    if (landscape){
      left=clamp(x<w/2?x+28:x-28-pw,l,r-pw);
      y0=clamp(y-ph/2,Math.max(8,Math.min(top,bottom-ph)),bottom-ph);
    }else{
      left=clamp(x-pw/2,l,r-pw);
      y0=clamp(y<h/2?y+26:y-26-ph,Math.max(10,Math.min(top,bottom-ph)),bottom-ph);
    }
    group.scale.setTo(scale*zoom);
    group.x=Math.round((left+camera.x)*zoom);
    group.y=Math.round((y0+camera.y)*zoom);
  };
  function renderRecord(){
    const id = $("gamemode_select").value;
    const best = JSON.parse(storage.getItem('personalRecords') || '{}')[id];
    $("modeRecord").textContent = best ? (chinese ? '个人纪录 · 第 '+best+' 天' : 'Your best · Day '+best) : '';
  }
  window.yorgMenuReady=()=>{
    if(!chinese) $('history').textContent='Saves';
    if(chinese) {
      $('playButton').textContent='新游戏';
      $('tutorialButton').textContent='教程';
      document.querySelector('#pastGames .import_savegame').textContent='导入存档';
      if(document.querySelector('#pastGames .nogames')) document.querySelector('#pastGames .nogames').textContent='建造基地后自动保存';
      $('languageChooserInner').setAttribute('aria-label','语言');
      $('gamemode_select').setAttribute('aria-label','游戏模式');
    }
    $('gamemode_select').addEventListener('change',renderRecord);
    renderRecord();
    host.yorgReady?.();
  };
  window.yorgRecords=()=>{
    if (!root?.gameStarted || !root.gamemode) return;
    const id=root.gamemode.getId(),day=root.daytime.getDay();
    const records=JSON.parse(storage.getItem('personalRecords') || '{}');
    if (day>(records[id] || 0)) {
      records[id]=day;
      storage.setItem("personalRecords",JSON.stringify(records));
    }
  };
  // Daytime saves capture current construction. At night the native
  // serializer retains the start-of-wave snapshot for a fair replay.
  window.yorgCheckpoint=pause=>{
    if (!root?.gameStarted || ended || !root.logic.playerHasPlacedBase()) return;
    if(pause) root.gui.uiGameTimeButtons.requestPause();
    const saves=root.savegames, serializer=root.serializer;
    const inBattle=!root.daytime.isDay()&&!root.gamemode.isSandbox();
    if (inBattle && serializer.lastSavegame === 'None available') return;
    if (inBattle && saves.activeSavegameId &&
        saves.getBlob(saves.activeSavegameId)===serializer.lastSavegame) return;
    saves.saveGame(true);
  };
  window.yorgRestart=()=>{
    window.yorgCheckpoint(true);
    location.reload();
  };
  window.yorgEnd=()=>{
    ended=true;
    window.yorgRecords();
  };

  // Make the native drag-and-drop importer usable on touch devices too.
  const drop=$('load_game_dragdrop_area');
  const importButton=document.createElement('game-key'), file=document.createElement('input');
  importButton.className='dialog_button';
  importButton.textContent=storage.getItem('languageOverride')==='zh-cn'?'选择存档文件':'Choose file';
  file.type='file';
  file.hidden=true;
  importButton.onclick=()=>file.click();
  file.onchange=()=>{
    if(file.files.length) drop.ondrop?.({preventDefault(){},dataTransfer:{files:file.files}});
    file.value='';
  };
  drop.after(importButton,file);

  for (const type of ['selectstart','dragstart','contextmenu','touchstart','touchmove']) {
    document.addEventListener(type, e=>{
      if (e.target.closest('input,select,textarea,[contenteditable]')) return;
      if (type.startsWith('touch') && !e.target.closest('canvas,#renderer')) return;
      if (e.cancelable) e.preventDefault();
    },{capture:true,passive:false});
  }
  window.addEventListener('touchcancel',()=>window.mouseTracker?.onFocusLost());
  addEventListener('error', e=>{
    if (!root && e.message) host.yorgError?.('YORG.io 启动失败，请刷新重试。');
  });
})();
