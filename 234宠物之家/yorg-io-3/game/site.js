/* YORG.io 3 browser storage adapter. Game logic and assets © 2019 Tobias Springer. */
(() => {
  'use strict';
  if (window === parent || !parent.yorgCloud) { location.replace('../'); return; }
  const {storage,playerName} = parent.yorgCloud;
  const revisions = new Map();
  let validate;
  window.yorgMobile = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  // The only persistent data written by the frame is the native game's save files.
  const scratch = new Map();
  Object.defineProperty(window,'localStorage',{value:{
    setItem:(n,v)=>scratch.set(n,String(v)), getItem:n=>scratch.get(n)??null,
    removeItem:n=>scratch.delete(n), clear:()=>scratch.clear()
  }});
  window.yorgDesktop = {send(){},sendSync(){},on(){}};
  window.yorgStorage = {
    async initialize(){
      for(let i=0;i<storage.length;i++){
        const k=storage.key(i);
try {
          if (k === 'progress.json') JSON.parse(storage.getItem(k));
          else validate(storage.getItem(k));
        }
        catch {
          parent.yorgError?.('本局存档校验失败。原记录已保留，请到账号页导出备份。');
          throw Error('无效存档：'+k);
        }
      }
    },
    async readFileAsync(name) {
      const value = storage.getItem(name);
      if (value === null) throw 'file_not_found';
      return value;
    },
    nextRevision(name){
      const next = (revisions.get(name)||0)+1;
      revisions.set(name,next);
      return next;
    },
    async writeFileAsync(name,value,revision){
      if(revision===revisions.get(name)) storage.setItem(name,value);
    },
    writeFileSyncIfSupported(name,value){
      storage.setItem(name,value);
      return true;
    },
    async deleteFileAsync(name){ this.nextRevision(name); storage.removeItem(name); }
  };

window.yorgSetup = (app,achievements,perks,Pause,check) => {
    // Apply only capabilities shipped in the standalone edition. There is no IAP
    // store or platform-session simulation. Earned progress belongs to this profile.
    const profile=app.userProfile;
    const included=perks.filter(p=>p.meta.includedInStandalone).map(p=>p.getInternalId());
    profile.getUnlockedPerks=()=>included.slice();
    profile.getEnabledPerks=()=>included.slice();
    if (window.yorgMobile) {
      app.settings.getUseMobilePlacementUi=()=>true;
      app.settings.getShowActionPanel=()=>false;
    }
    trackProgress(app,achievements);
    validate = check;
    app.platformWrapper.getSupportsMods = ()=>false;
    app.platformWrapper.getSupportsFullscreen = ()=>false;
    app.platformWrapper.getHasAutomaticLoginProvider = ()=>false;
    app.platformWrapper.exitApp = ()=>parent.yorgExit?.();
    app.platformWrapper.synchronizeAchievementsToPlatform = ()=>{};
    app.api.backend.fetchApiStatus = async()=>{};
    app.api.fetchSchema = async()=>{};
    app.api.fetchProfile = async()=>{};
    app.api.isLoggedIn = app.api.isRegistered = ()=>false;
    app.userProfile.getPlayerName = ()=>playerName;
    window.yorgCheckpoint = (pause=false) => {
      const state = app.stateMgr.currentState, root = state?.core?.root;
      if(!root?.time || !state.doSave) return;
      if(pause && !root.time.getIsPaused()) root.time.setSpeed(new Pause(root));
      window.yorgSaving = true;
      try { return state.doSave(false); }
      finally { window.yorgSaving = false; }
    };
  };
// The desktop package ships achievement thresholds, but delegates counting
  // to its old service. Retain a high-water mark per save slot for local totals.
  function trackProgress(app,achievements) {
    const profile = app.userProfile;
    const targets = achievements.filter(a=>a.getId()!=='link_email');
    const buildings = ('researchlab crystalmine stonemine sawmill coalmine ironmine uraniummine ' +
      'steelfactory solarpanel wall transporter arrowfactory shieldgenerator arrowtower ' +
      'floorspikes lightningtower lasertower cannonballfactory cannon powerstorage spotlight ' +
      'reactor cannonstorage arrowstorage resourcestorage').split(' ');
    let ledger, seen;
    window.yorgBegin = root => {
      if (root.difficulty.getIsSandbox()) return;
      ledger = JSON.parse(storage.getItem('progress.json')||'{}');
      seen = new Set(ledger[root.savegame.internalId]?.seen);
      root.signals.structurePlaced.add(e=>{
        if (e.faction===root.playerFaction && e.components.Building) seen.add(e.meta.id);
      });
    };
    window.yorgTally = root => {
      if (!ledger || root.difficulty.getIsSandbox()) return;
      const id = root.savegame.internalId, p=profile.getCurrentData().player;
      const old = ledger[id] || {};
      if (!ledger[id]) p.stats.gamesStarted++;
      const next = {...root.savegame.currentData.stats, totalSecondsPlayed:Math.floor(root.time.now())};
      for(const k of ['expGained','buildingsPlaced','zombiesKilled','totalSecondsPlayed']){
        next[k] = Math.max(old[k]||0,next[k]||0);
        const delta = next[k]-(old[k]||0);
        if(k==='expGained') p.exp+=delta;
        else p.stats[k]+=delta;
      }
      const day=root.waveMgr.getCurrentDay();
      p.stats.maxDayReached=Math.max(p.stats.maxDayReached,day);
      let level=0, transport=0, solar=0;
      for (const e of root.entityMgr.entities) {
        if (e.faction!==root.playerFaction || !e.components.Building) continue;
        seen.add(e.meta.id);
        if(e.meta.id==='transporter') transport++;
        if(e.meta.id==='solarpanel') solar++;
        level=Math.max(level,...Object.values(e.components.Enhancements?.levels||{}));
      }
      const crystals=root.stats.getCrystals();
      const conditions={
        have_10k_crystals:crystals>=1e4, have_1mio_crystals:crystals>=1e6, have_1bil_crystals:crystals>=1e9,
        build_10_transporters:transport>=10,
        place_10_solarpanels_in_desert:root.mapLayout.id==='desert' && solar>=10,
        every_building_built:buildings.every(name=>seen.has(name)),
        reach_day_40_no_walls:day>=40 && !seen.has('wall'),
        reach_day_30_cannons_only:day>=30 && seen.has('cannon') &&
          !['arrowtower','lightningtower','lasertower','floorspikes'].some(name=>seen.has(name))
      };
      if (root.mapLayout.id==='ice') {
        const tiles=root.map.tiles, border=5;
        let occupied=true;
        for(let x=border;occupied&&x<tiles.length-border;x++)for(let y=border;y<tiles[x].length-border;y++){
          if(!tiles[x][y]){occupied=false;break;}
        }
        conditions.explore_whole_ice_map=occupied;
      }
      const earned=p.unlockedAchievements, awarded=[];
      for (const a of targets) {
        const key=a.getId(), serial=a.getInternalId();
        if(earned.includes(serial)) continue;
        const progress=a.getProgress();
        if(conditions[key] || (progress && progress.getPercentage(profile)>=1) ||
          (key.startsWith('enhance_level_') && level>=Number(key.slice(14))) ||
          (key==='unlocked_all_achievements' && earned.length===targets.length-1)){
          earned.push(serial);
          awarded.push(serial);
        }
      }
      next.seen=[...seen];
      ledger[id]=next;
      const live=app.savegameMgr.getSavegamesMetaData().map(m=>m.internalId);
      for(const k of Object.keys(ledger)) if(!live.includes(k)) delete ledger[k];
      const saving=window.yorgSaving;
      window.yorgSaving=true;
      try {
        profile.writeAsync();
        storage.setItem('progress.json',JSON.stringify(ledger));
      } finally {window.yorgSaving=saving;}
      if(awarded.length) root.hud?.parts?.achievementNotifications?.showAchievements(awarded);
    };
  }
  for(const type of ['contextmenu','dragstart','selectstart'])
    document.addEventListener(type,e=>{
      if(!e.target.closest?.('input,textarea')) e.preventDefault();
    },true);
})();
