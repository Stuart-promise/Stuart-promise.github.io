/* ===== app.js — 虚拟化学实验室交互逻辑 ===== */
(function(){
  'use strict';
  const DB = window.DB, Draw = window.Draw;
  const $  = (s, r)=> (r||document).querySelector(s);
  const $$ = (s, r)=> Array.from((r||document).querySelectorAll(s));
  const byId = (id)=> DB.byId[id];
  /* ---- 课程标签体系(高中 + 大学应用化学:无机/分析/有机/物化/仪器) ---- */
  const COURSE_META = {
    hs:{t:'高中',c:'#0e7490'}, wj:{t:'大学·无机',c:'#6d28d9'},
    ana:{t:'分析化学',c:'#b45309'}, org:{t:'有机化学',c:'#4d7c0f'},
    pc:{t:'物理化学',c:'#2563eb'}, instr:{t:'仪器分析',c:'#0f766e'},
    safe:{t:'安全防护',c:'#b91c1c'}
  };
  const TAGS = {
    hs:['pp','litmus','mo','hcl','h2so4','hno3','ch3cooh','naoh','caoh2','nh3h2o','nacl','na2co3','nahco3','caco3','cuso4','feso4','fecl3','kmno4','kclo3','mno2','fe2o3','cuo','h2o','cao','co2','o2','h2','cl2','n2','fe','cu','zn','mg','al','c','s','p','c2h5oh','c6h12o6','ch4','baso4','nh3','na2o2','na','k','so2','co','br2','i2','ar','he','c2h4','c2h2','c6h6','c6h5ch3','ch3cooc2h5','nh4cl','ki','agno3','al2o3','cacl2','ca','no2','fe3o4'],
    wj:['hf','h2so3','k2mno4','mncl2','cocl2','fecl2','k3fe','k4fe','zncl2','na2s','bano32','baoh2','pb','hg','h2c2o4','soda_silicate','na2s2o3','mgoh2','feoh3','aloh3','cuoh2','znso4','cacl2','nacl','k2co3','nh4no3'],
    ana:['edta','ebt','calconcarb','pan','xo','phen','dps','na2c2o4','khp','borax','k2cr2o7','kio3','naf','nah2po4','na2hpo4','kh2po4','mohr','k2cro4','starch','agno3','bacl2','kscn','kmno4','na2s2o3','i2','h2c2o4','methylred','btb','bcpg','thymolblue','eq_aburette','eq_bburette','eq_pipette','eq_bulb','eq_abalan','eq_vol'],
    orgEq:['eq_condenser','eq_disthead','eq_adapter','eq_soxhlet','eq_tlc','eq_buchner','eq_filterflask','eq_desiccator','eq_mortar','eq_rb'],
    pc:['cyclohexane','naphthalene','c6h5cooh','sucrose','glycerin','ch3cooc2h5','kcl','h2o','khp','eq_conduct','eq_abalan','eq_thermo'],
    instr:['eq_uv','eq_phmeter','eq_conduct','eq_abalan','eq_tlc'],
    safe:['eq_safety_goggles','eq_gloves','eq_coat','eq_extinguisher','eq_eyewash']
  };
  /* 大学扩展课程标签 */
  const XANA = ['ferriamm','calcein','eosin','congo','neutralred','thymolphthalein','bcresolpurple','dithizone','dmgo','mblue','ammox','eq_gpipette','eq_filterq','eq_filterl','eq_phpaper','eq_litpaper','eq_kipaper','eq_weighpaper','eq_weighbottle'];
  const XWJ = ['cucl2','crcl3','mnso4','nino32','v2o5','tio2','cu2o','k2s2o8','pbno32','fe2so43','feno33','mgcl2','alno33','nh4hco3','nano2','bh3','lialh4','kbr','nh4scn','nahso4','rochelle','k2hpo4','k2s2o8','nh4hco3'];
  const XINSTR = ['eq_thermostat','eq_ubb','eq_ost','eq_beck','eq_bomb','eq_meltapp','eq_refract','eq_polar','eq_uvlamp','eq_hotplate','eq_rotavap'];
  const XPC = ['eq_thermostat','eq_ubb','eq_ost','eq_beck','eq_bomb','eq_refract','eq_polar'];
  const XORGEQ = ['eq_rotavap','eq_column','eq_devchamber','eq_uvlamp','eq_vacuum','eq_hotplate','eq_mantle','eq_rubber','eq_capillary','eq_thiele','eq_meltapp','eq_rb','eq_buchner'];
  function tagsOf(item){
    const out = [];
    const has = (a,id)=> (a||[]).indexOf(id)>=0;
    if(has(TAGS.hs,item.id)) out.push('hs');
    if(has(TAGS.wj,item.id)||has(XWJ,item.id)) out.push('wj');
    if(has(TAGS.ana,item.id)||has(XANA,item.id)||item.type==='指示剂') out.push('ana');
    if(item.type==='有机物' || has(TAGS.orgEq,item.id) || has(XORGEQ,item.id)) out.push('org');
    if(has(TAGS.pc,item.id)||has(XPC,item.id)) out.push('pc');
    if(has(TAGS.instr,item.id)||has(XINSTR,item.id)) out.push('instr');
    if(has(TAGS.safe,item.id)) out.push('safe');
    if(!out.length){
      if(item.kind==='chemical') out.push(item.type==='有机物' ? 'org' : 'wj');
      else if(item.category==='安全防护') out.push('safe');
      else if(item.icon==='paper' || /天平|计|仪|泵|箱|炉|槽|镜|粘度/.test(item.name)) out.push('instr');
    }
    return out;
  }
  function tagsText(item){ return tagsOf(item).map(k=>COURSE_META[k].t).join(' '); }
  function tagsHtml(item){
    return tagsOf(item).slice(0,4).map(k=>'<span class="ctag" style="background:'+COURSE_META[k].c+'">'+COURSE_META[k].t+'</span>').join('');
  }
  const ROOM_CHEM_SET = new Set(TAGS.hs);
  const ROOM_EQ_SET = new Set(['eq_beaker','eq_tube','eq_tuberack','eq_flask','eq_rb','eq_fb','eq_jars','eq_cyl','eq_vol','eq_bal','eq_thermo','eq_burner','eq_dish','eq_crucible','eq_gauze','eq_tripod','eq_stand','eq_clamp','eq_tongs','eq_forceps','eq_funnel','eq_lfunnel','eq_sfunnel','eq_mortar','eq_dry','eq_wash','eq_dropper','eq_rod','eq_spatula','eq_trough','eq_watch','eq_spoon','eq_kipp','eq_aburette','eq_bburette','eq_pipette','eq_bulb','eq_ring','eq_clamp2','eq_claytri','eq_spotplate']);
  let roomShownChem = null, roomShownEq = null;
  const COURSES = [['全部课程','all'],['高中','hs'],['大学·无机','wj'],['分析化学','ana'],['有机化学','org'],['物理化学','pc'],['仪器分析','instr'],['安全防护','safe']];
  function inCourse(item, key){ if(key==='all') return true; return tagsOf(item).indexOf(key)>=0; }
  function buildCourseChips(){
    const wrap = document.getElementById('courseChips');
    if(!wrap) return;
    wrap.innerHTML = '';
    COURSES.forEach(c=>{
      const b = document.createElement('button');
      b.className = 'chip chip-course' + (state.course===c[1]?' active':'');
      b.textContent = c[0];
      b.onclick = ()=>{ state.course = c[1]; buildCourseChips(); renderLibrary(); };
      wrap.appendChild(b);
    });
  }


  /* ---- 常用转换 ---- */
  function subHtml(f){ // 将普通公式转为带 <sub> 的 HTML
    if(!f) return '';
    return String(f).replace(/([0-9]+)/g, (m, off, src)=>{
      const prev = off>0 ? src[off-1] : '';
      if(/[A-Za-z\)\]\u00b7.\u2192(]/.test(prev)) return '<sub>'+m+'</sub>';
      return m;
    });
  }
  function stripTags(s){ return String(s||'').replace(/<[^>]*>/g,''); }
  const HAZ = {
    corrosive:{t:'腐蚀', cls:'corrosive'}, flammable:{t:'易燃', cls:'flammable'},
    toxic:{t:'有毒', cls:'toxic'}, oxidant:{t:'氧化剂', cls:'oxidant'},
    irritant:{t:'刺激', cls:'irritant'}, none:{t:'安全', cls:'none'}
  };
  function hazHtml(arr){
    const a = (arr&&arr.length)? arr : ['none'];
    return a.map(h=>'<span class="haz '+HAZ[h].cls+'">'+HAZ[h].t+'</span>').join('');
  }
  const TYPE_COLORS = {
    '酸':'#dc2626','碱':'#2563eb','盐':'#7c3aed','氧化物':'#0e7490','单质':'#b45309','有机物':'#4d7c0f','指示剂':'#db2777','氢化物':'#0d9488'
  };
  function typeTag(item){
    const t = item.type||item.category||'';
    const col = item.kind==='chemical' ? (TYPE_COLORS[item.type]||'#475569') : '#6d28d9';
    return '<span class="type-tag" style="background:'+col+';color:#fff;border-color:transparent">'+t+'</span>';
  }

  /* ---- 状态 ---- */
  const state = {
    view:'room', libFilter:'全部', course:'all', libQuery:'',
    activeExp:null, expStep:0, expAuto:false, expTimer:null, expLog:[],
    query:''
  };
  const chemicals = DB.chemicals, equipment = DB.equipment;
  const CATS = ['全部','化学物质','酸','碱','盐','氧化物','氢化物','单质','有机物','指示剂','器材','反应容器','计量仪器','加热','夹持与固定','分离与过滤','存放与收集','辅助工具'];

  function toast(msg, cls){
    const el = $('#toast');
    el.textContent = msg; el.className = 'toast '+(cls||''); el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(()=>{ el.hidden = true; }, 2600);
  }

  /* ---- 计数徽章 ---- */
  function countPill(){
    $('#countPill').innerHTML = '<b style="color:#7dd3fc">'+chemicals.length+'</b> 种物质 · <b style="color:#7dd3fc">'+equipment.length+'</b> 件器材 · <b style="color:#7dd3fc">'+DB.experiments.length+'</b> 个实验';
  }

  /* =========================================================
     物品库
  ========================================================= */
  function matchItem(item, q){
    if(!q) return true;
    q = q.toLowerCase();
    const hay = [item.name, item.en||'', item.formula||'', item.type||'', item.category||'', item.desc||''].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  }
  function inCat(item, cat){
    if(cat==='全部') return true;
    if(cat==='化学物质') return item.kind==='chemical';
    if(cat==='器材') return item.kind==='equipment';
    if(item.kind==='chemical') return item.type===cat;
    return item.category===cat;
  }
  function libItems(){
    return chemicals.concat(equipment).filter(i=> inCat(i, state.libFilter) && inCourse(i, state.course) && matchItem(i, state.libQuery));
  }
  function buildChips(){
    const wrap = $('#libChips');
    wrap.innerHTML = '';
    const count = (c)=> (c==='全部'? chemicals.length+equipment.length
      : c==='化学物质'? chemicals.length
      : c==='器材'? equipment.length
      : chemicals.filter(i=>i.type===c).length + equipment.filter(i=>i.category===c).length);
    CATS.forEach(c=>{
      const b = document.createElement('button');
      b.className = 'chip' + (c===state.libFilter?' active':'');
      b.innerHTML = c + '<span class="n">'+count(c)+'</span>';
      b.onclick = ()=>{ state.libFilter = c; buildChips(); renderLibrary(); };
      wrap.appendChild(b);
    });
  }
  function itemMetaLines(item){
    if(item.kind==='chemical'){
      const rows = [];
      rows.push(['化学式','<i>'+subHtml(item.formula)+'</i>'+(item.formula.indexOf('·')>=0?' <small>(水合物)</small>':'')]);
      rows.push(['相对分子质量', item.molar? item.molar.toFixed(item.molar%1?1:0)+' g/mol' : '—']);
      rows.push(['常温状态', item.state]);
      rows.push(['颜色', item.color]);
      if(item.density) rows.push(['密度', item.density]);
      if(item.solubility) rows.push(['溶解性', item.solubility]);
      rows.push(['类别', item.type]);
      rows.push(['英文名', item.en||'—']);
      return rows;
    }
    return [
      ['类别', item.category], ['英文名', item.en||'—']
    ];
  }
  function detailBodyHtml(item){
    let html = '<div class="detail-top">'+
      '<div class="detail-vis">'+Draw.thumbFor(item)+'</div>'+
      '<div style="min-width:0;flex:1">'+
        '<div class="detail-tags">'+(item.kind==='chemical'? hazHtml(item.hazard)+' <span class="tag chem">化学物质</span>' : '<span class="tag equip">实验器材</span>')+tagsHtml(item)+'</div>'+
        '<dl class="kv">'+itemMetaLines(item).map(r=>'<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>').join('')+'</dl>'+
      '</div></div>';
    if(item.desc) html += '<div class="detail-sec"><h4>简介</h4><p>'+item.desc+'</p></div>';
    if(item.usage) html += '<div class="detail-sec"><h4>主要用途</h4><p>'+item.usage+'</p></div>';
    if(item.note && item.note!=='-') html += '<div class="detail-sec"><h4>注意事项</h4><ul><li>'+item.note+'</li></ul></div>';
    return html;
  }
  function openDetail(item){
    $('#detailTitle').textContent = item.name;
    $('#detailBody').innerHTML = detailBodyHtml(item);
    $('#detailModal').hidden = false;
  }
  function renderLibrary(){
    const items = libItems();
    const grid = $('#libGrid');
    grid.innerHTML = '';
    if(!items.length){
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px 0">未找到匹配的物品,换个关键词试试 🔍</div>';
      return;
    }
    items.forEach(it=>{
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="card-vis">'+typeTag(it)+Draw.thumbFor(it)+'</div>'+
        '<div class="card-body">'+
          '<div class="nm">'+it.name+'</div>'+
          '<div class="fm">'+(it.formula? subHtml(it.formula): it.category||'')+'</div>'+
          '<div class="ds">'+ (it.desc||it.usage||'').slice(0,46) + '</div>'+
          '<div class="haz-row">'+(it.kind==='chemical'? hazHtml(it.hazard):'<span class="haz none">器材</span>')+'</div>'+'<div class="tag-row">'+tagsHtml(it)+'</div>'+
        '</div>';
      card.onclick = ()=> openDetail(it);
      grid.appendChild(card);
    });
    $('#libStats').textContent = '共 '+items.length+' 项';
  }
  /* =========================================================
     实验室全景(房间)
  ========================================================= */
  const TYPE_ORDER = ['酸','碱','盐','氧化物','氢化物','单质','有机物','指示剂'];
  function orderedChemicals(){
    const list = chemicals.slice();
    list.sort((a,b)=> TYPE_ORDER.indexOf(a.type)-TYPE_ORDER.indexOf(b.type) || a.name.localeCompare(b.name,'zh'));
    return list;
  }
  const ROOM_CHEM_PER_ROW = 7;
  const ROOM_EQ_PER_ROW = 6;

  function roomBaseHtml(){
    const clouds = [[8,16,70,22],[15,4,44,16],[34,12,58,18]];
    const cloudSvg = (x,y,w,h)=> '<div class="room-cloud" style="left:'+x+'%;top:'+y+'%;width:'+w+'px;height:'+h+'px"></div>';
    return ''+
      '<div class="room-wall"></div><div class="room-floor"></div><div class="room-ceiling-line"></div>'+
      '<div class="room-window" aria-hidden="true"></div>'+
      clouds.map(c=>cloudSvg(c[0],c[1],c[2],c[3])).join('')+
      '<div class="room-clock" aria-hidden="true"><div class="hand" style="width:3px;height:26px;margin-left:-1.5px"></div><div class="hand" style="width:2.5px;height:20px;margin-left:-1px;transform:rotate(60deg);transform-origin:1px 100%"></div><div style="position:absolute;inset:0;display:grid;place-items:center;font-size:9px;color:#334155;padding-top:52px">08:30</div></div>'+
      '<div class="room-sign" aria-hidden="true"><b>⚠ 实验安全须知</b><br>护目镜 · 通风 · 禁饮食<br>酒精灯远离可燃物</div>'+
      '<div class="room-status"><span>💧 室温 25°C</span><span>🌬 通风良好</span><span>🧯 安全设备齐备</span></div>'+
      '<div class="cabinet cab-reagent" id="cabReagent" aria-label="试剂柜"><div class="cab-title">🧴 试剂柜 · 化学物质</div></div>'+
      '<div class="cabinet cab-glass" id="cabGlass" aria-label="器材柜"><div class="cab-title">🧰 器材柜 · 玻璃与工具</div></div>'+
      '<div class="bench" id="mainBench" aria-label="中央实验台"></div>'+
      '<div class="room-extras" aria-label="安全设施">'+
        '<div class="box big" style="display:grid;place-items:center">🧯<br>灭火器</div>'+
        '<div class="box blue">🚿 洗眼器</div>'+
        '<div class="box gray">⛑ 急救箱</div>'+
        '<div class="box" style="background:#16a34acc;border-color:#166534">🗑 废液缸</div>'+
      '</div>';
  }
  function itemBoxHtml(it, opts){
    opts = opts||{};
    return '<div class="shelf-item'+(opts.dim?' dim':'')+(opts.match?' match':'')+'" data-id="'+it.id+'" role="button" tabindex="0" aria-label="'+it.name+'" title="'+it.name+'">'+
      '<span class="si-tip">'+it.name+(it.formula? ' · '+it.formula : (it.category?' · '+it.category:''))+'</span>'+
      Draw.thumbFor(it)+'</div>';
  }
  function highlightIn(el, items){
    // 依据 state.query 高亮/淡化
    const q = state.query.trim().toLowerCase();
    let hit = 0;
    items.forEach(it=>{
      const box = el.querySelector('[data-id="'+it.id+'"]');
      if(!box) return;
      const hay = [it.name, it.en||'', it.formula||'', it.type||'', it.category||''].join(' ').toLowerCase();
      const m = !!q && hay.indexOf(q)>=0;
      if(m) hit++;
      box.classList.toggle('dim', !!q && !m);
      box.classList.toggle('match', m);
    });
    return hit;
  }
  function benchTopHtml(){
    const items = ['eq_tuberack','eq_beaker','eq_flask','eq_burner'];
    const positions = ['8%','30%','52%','74%'];
    return items.map((id,i)=>{
      const it = byId(id);
      return '<div class="bench-item" data-id="'+id+'" role="button" tabindex="0" aria-label="'+it.name+'" title="'+it.name+'" style="left:'+positions[i]+';bottom:6px;transform:translateX(-50%)">'+Draw.equipIcon(it)+'</div>';
    }).join('');
  }
  function buildRoom(){
    const stage = $('#roomStage');
    stage.innerHTML = roomBaseHtml();
    // 试剂柜
    const cabR = $('#cabReagent');
    const chems = orderedChemicals().filter(c=>ROOM_CHEM_SET.has(c.id));
    const chemRows = [];
    for(let i=0;i<chems.length;i+=ROOM_CHEM_PER_ROW) chemRows.push(chems.slice(i,i+ROOM_CHEM_PER_ROW));
    chemRows.forEach((row,ri)=>{
      const rd = document.createElement('div');
      rd.className = 'shelf-row';
      rd.style.order = ri;
      rd.innerHTML = row.map(it=>itemBoxHtml(it)).join('');
      cabR.appendChild(rd);
    });
    // 器材柜
    const cabG = $('#cabGlass');
    const roomEq = equipment.filter(e=>ROOM_EQ_SET.has(e.id));
    const eqRows = [];
    for(let i=0;i<roomEq.length;i+=ROOM_EQ_PER_ROW) eqRows.push(roomEq.slice(i,i+ROOM_EQ_PER_ROW));
    eqRows.forEach(row=>{
      const rd = document.createElement('div');
      rd.className = 'shelf-row';
      rd.innerHTML = row.map(it=>itemBoxHtml(it)).join('');
      cabG.appendChild(rd);
    });
    // 实验台摆设
    $('#mainBench').innerHTML = benchTopHtml();
    roomShownChem = chems; roomShownEq = roomEq;
    // 事件
    stage.addEventListener('click', e=>{
      const b = e.target.closest('[data-id]');
      if(!b) return;
      const it = byId(b.getAttribute('data-id'));
      if(it) openDetail(it);
    });
    updateRoomHighlight();
  }
  function updateRoomHighlight(){
    const stage = $('#roomStage');
    if(!stage || !document.getElementById('cabReagent')) return;
    const c = highlightIn($('#cabReagent'), roomShownChem||chemicals);
    const e = highlightIn($('#cabGlass'), roomShownEq||equipment);
    const q = state.query.trim();
    const hint = $('#roomHint');
    if(!q){ hint.textContent = '🔍 展示常用试剂 · 全部 ' + chemicals.length + ' 种物质与 ' + equipment.length + ' 件器材请到「物品库」筛选浏览'; }
    else { hint.textContent = '匹配到 '+(c+e)+' 项:试剂 '+c+' 件、器材 '+e+' 件'; }
  }

  /* =========================================================
     全局搜索
  ========================================================= */
  function renderSearchDrop(q){
    const drop = $('#searchDrop');
    q = (q||'').trim();
    if(!q){ drop.hidden = true; return; }
    const ql = q.toLowerCase();
    const test = (it)=> [it.name, it.en||'', it.formula||'', it.type||'', it.category||'', tagsText(it)].join(' ').toLowerCase().indexOf(ql)>=0;
    const ch = chemicals.filter(test).slice(0,6);
    const eq = equipment.filter(test).slice(0,5);
    const ex = DB.experiments.filter(x=> (x.title+x.tag+x.eqPlain+stripTags(x.desc)).toLowerCase().indexOf(ql)>=0).slice(0,4);
    const total = ch.length+eq.length+ex.length;
    if(!total){
      const empty = document.createElement('div');
      empty.className = 'sd-empty';
      empty.textContent = '没有找到与「'+q+'」相关的内容';
      drop.replaceChildren(empty);
      drop.hidden = false;
      return;
    }
    let html = '';
    if(ch.length) html += '<div class="sd-group">🧪 化学物质 <b>'+ch.length+'</b></div>'+ch.map(it=>
      '<div class="sd-item" data-go="chem:'+it.id+'"><span class="thumb">'+Draw.chemIcon(it)+'</span>'+
      '<span class="meta"><span class="t1">'+it.name+'<em>'+subHtml(it.formula)+'</em></span>'+
      '<span class="t2">'+it.type+' · '+(it.color||'')+' · '+it.state+'</span></span></div>').join('');
    if(eq.length) html += '<div class="sd-group">⚙ 实验器材 <b>'+eq.length+'</b></div>'+eq.map(it=>
      '<div class="sd-item" data-go="equip:'+it.id+'"><span class="thumb">'+Draw.equipIcon(it)+'</span>'+
      '<span class="meta"><span class="t1">'+it.name+'<em style="color:#6d28d9">'+it.category+'</em></span>'+
      '<span class="t2">'+(it.usage||'').slice(0,40)+'</span></span></div>').join('');
    if(ex.length) html += '<div class="sd-group">⚗️ 实验 <b>'+ex.length+'</b></div>'+ex.map(x=>
      '<div class="sd-item" data-go="exp:'+x.id+'"><span class="thumb" style="color:#0e7490">'+Draw.navIcon('flask')+'</span>'+
      '<span class="meta"><span class="t1">'+x.title+'<em>'+x.tag+'</em></span>'+
      '<span class="t2">'+stripTags(x.desc).slice(0,44)+'</span></span></div>').join('');
    drop.innerHTML = html;
    drop.hidden = false;
  }
  function searchJump(go){
    const [kind, id] = go.split(':');
    if(kind==='chem'||kind==='equip'){ openDetail(byId(id)); }
    else if(kind==='exp'){ openExperiment(id); }
  }
  function closeDrop(){ $('#searchDrop').hidden = true; }

  /* =========================================================
     导航 & 初始化
  ========================================================= */
  function goView(v){
    state.view = v;
    $$('.tab').forEach(t=>{
      const selected = t.getAttribute('data-view')===v;
      t.classList.toggle('active', selected);
      t.setAttribute('aria-selected', String(selected));
    });
    $$('.view').forEach(s=> s.classList.toggle('active', s.id==='view-'+v));
    if(v==='room') updateRoomHighlight();
    if(v==='library'){ renderLibrary(); }
    if(v==='bench'){ renderBenchCards(); }
  }

  /* =========================================================
     实验舞台:场景构建与逐帧更新
     build() → svg 字符串;update(el, stepIndex, exp) 驱动动画
  ========================================================= */
  let GRAD = 0;
  function _gid(p){ return (p||'g')+(++GRAD); }
  function scnSvg(inner, w, h){
    w = w||800; h = h||400;
    return '<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="实验装置动画">'+inner+'</svg>';
  }
  function bubbles(cx, cy, n, spread, rmin, rmax){
    let s='';
    for(let i=0;i<n;i++){
      const x = cx + (Math.random()-.5)*spread;
      const y = cy - Math.random()*26;
      const r = rmin + Math.random()*(rmax-rmin);
      s += '<circle class="bub d'+(i%3+1)+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="none" stroke="#bfe6ff" stroke-width="1.4" opacity=".9"/>';
    }
    return s;
  }
  function splint(x,y,ang,tip){ // 木条:中心 (x,y) 向下为 -y
    return '<g transform="rotate('+ang+' '+x+' '+y+')"><line x1="'+x+'" y1="'+(y-46)+'" x2="'+x+'" y2="'+y+'" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>'+
      '<circle data-tip="1" cx="'+x+'" cy="'+tip+'" r="4.2" fill="#fbbf24"/></g>';
  }

  /* ---------------- ① 高锰酸钾制氧气 ---------------- */
  const scnKmno4 = {
    build(){
      const g = _gid('k');
      const inner =
        // 玻璃水槽与水面
        '<g data-a="trough">'+
          '<rect x="600" y="250" width="182" height="120" rx="12" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          '<path d="M606 262 h170" stroke="#a9cfe4" stroke-width="3"/>'+
        '</g>'+
        '<path d="M606 270 h170 v92 a8 8 0 0 1 -8 8 h-154 a8 8 0 0 1 -8 -8 z" fill="#8ecdf0" opacity=".82"/>'+
        '<ellipse cx="691" cy="270" rx="85" ry="5" fill="#d9f2ff" opacity=".9"/>'+
        // 倒扣集气瓶(管内水体随氧气收集被排出)
        '<g data-a="bottle">'+
          '<rect x="652" y="208" width="78" height="132" rx="10" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          '<ellipse cx="691" cy="208" rx="39" ry="7" fill="#bcdcec" stroke="#7fa3bf" stroke-width="3"/>'+
          '<rect data-a="inwater" x="659" y="215" width="64" height="118" fill="#8ecdf0" opacity=".85"/>'+
          '<rect data-a="gas" x="659" y="215" width="64" height="0" fill="#f4f9fd" stroke="#c6d9e6" stroke-width="1"/>'+
          '<g class="svg-bubbles">'+bubbles(691, 300, 7, 44, 2, 5)+'</g>'+
        '</g>'+
        // 铁架台(底座+立杆)
        '<g data-a="stand">'+
          '<rect x="150" y="356" width="200" height="16" rx="6" fill="#5b6b7f"/>'+
          '<rect x="286" y="120" width="10" height="238" fill="#8aa0b6"/>'+
          '<rect x="196" y="150" width="92" height="9" rx="3" fill="#8aa0b6"/>'+
        '</g>'+
        // 试管(略向下倾斜)
        '<line x1="322" y1="252" x2="500" y2="316" stroke="#b6cbd9" stroke-width="38" stroke-linecap="round"/>'+
        '<line x1="322" y1="252" x2="500" y2="316" stroke="#eaf5fb" stroke-width="30" stroke-linecap="round"/>'+
        // 管内高锰酸钾(紫黑)
        '<line data-a="solid" x1="323" y1="253" x2="376" y2="269" stroke="#6d28d9" stroke-width="27" stroke-linecap="round"/>'+
        '<line data-a="solid2" x1="330" y1="256" x2="372" y2="268" stroke="#7c3aed" stroke-width="16" stroke-linecap="round"/>'+
        // 管口棉花
        '<g data-a="cotton"><circle cx="470" cy="303" r="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/><circle cx="478" cy="307" r="6" fill="#f8fafc"/></g>'+
        // 单孔塞 + 导管
        '<ellipse data-a="stopper" cx="505" cy="318" rx="12" ry="17" fill="#334155"/>'+
        '<path data-a="hose" d="M512 324 C 560 342 620 336 688 322 L 706 318" fill="none" stroke="#4f9cf0" stroke-width="7" stroke-linecap="round"/>'+
        // 铁夹
        '<g data-a="clamp"><ellipse cx="420" cy="283" rx="10" ry="26" fill="#475569"/><ellipse cx="420" cy="283" rx="3.5" ry="20" fill="#94a3b8"/></g>'+
        // 酒精灯与火焰
        '<g data-a="lamp" transform="translate(26,0)">'+
          '<path d="M250 356 h64 l-7 -18 h-50 z" fill="#94a3b8" stroke="#64748b" stroke-width="2"/>'+
          '<rect x="278" y="300" width="8" height="38" fill="#e7c978"/>'+
          '<path d="M282 300 h0" stroke="#475569" stroke-width="2"/>'+
          '<g class="flame-grp">'+
            '<path class="flame-glow" d="M282 256 c-12 -6 -14 -24 -6 -36 c8 -12 14 -12 16 -20 c2 8 10 10 16 22 c6 12 0 28 -12 34 z" fill="#fb923c" opacity=".65"/>'+
            '<path class="flame" d="M282 258 c-7 -4 -8 -17 -3 -26 c4 -8 7 -8 8 -13 c1 5 5 5 8 13 c4 9 2 22 -5 26 z" fill="#fde047"/>'+
            '<path class="flame" d="M282 262 c-3 -3 -4 -10 -1 -16 c2 -5 3 -4 3 -4 c0 0 1 -1 1 4 c1 5 0 12 -3 16 z" fill="#fef9c3"/>'+
          '</g>'+
        '</g>'+
        // 检验区:正放集气瓶 + 带火星木条(最后一步)
        '<g data-a="test">'+
          '<rect x="640" y="210" width="100" height="130" rx="10" fill="#dff0f9" opacity=".55" stroke="#7fa3bf" stroke-width="4"/>'+
          '<rect x="634" y="200" width="112" height="10" rx="3" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>'+
          '<g transform="translate(4,-2)">'+splint(700, 232, -18, 224)+'</g>'+
          '<circle class="spark" cx="697" cy="224" r="5" fill="#fbbf24" opacity=".95"/>'+
          '<text x="690" y="368" text-anchor="middle" font-size="15" fill="#0e7490" font-weight="700">O₂ 集气瓶</text>'+
        '</g>';
      return scnSvg('<g transform="translate(0,0)">'+inner+'</g>');
    },
    update(el, i, exp){
      const key = (exp.steps[i]||{}).key||'';
      const setCls = (c,on)=> el.classList.toggle(c, !!on);
      const show = (n,on)=>{ const e = el.querySelector('[data-a="'+n+'"]'); if(e) e.style.opacity = on?1:0; };
      // 默认
      show('cotton', i>=1);
      show('stopper', true);
      show('hose', true);
      show('test', false);
      // 火焰:第3步加热 ~ 第5步撤导管后熄灭
      setCls('flame-on', key==='heat'||key==='collect');
      // 气泡:气密性检查 & 加热/收集
      setCls('bub-on', key==='heat'||key==='collect'||key==='remove');
      // 气体体积:内筒 (y215, 高118)
      let gh = 0;
      if(key==='collect') gh = 46;
      if(key==='remove') gh = 112;
      const gasEl = el.querySelector('[data-a="gas"]');
      const wEl = el.querySelector('[data-a="inwater"]');
      if(gasEl){ gasEl.setAttribute('y', 215); gasEl.setAttribute('height', gh); }
      if(wEl){ wEl.setAttribute('y', 215+gh); wEl.setAttribute('height', 118-gh); }
      if(key==='remove'){ show('hose', false); } // 导管已撤出
      if(key==='test'){
        show('trough', false); show('bottle', false); show('hose', false); show('lamp', false); show('clamp', false);
        show('test', true); setCls('spark-on', true); setCls('flame-on', false); setCls('bub-on', false);
      }
    }
  };

  /* ---------------- ② 大理石+稀盐酸制 CO₂ ---------------- */
  const scnCo2 = {
    build(){
      const inner =
        // 集气瓶(向上排空气)
        '<g data-a="jar">'+
          '<rect x="592" y="160" width="110" height="182" rx="8" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          '<ellipse cx="647" cy="160" rx="55" ry="8" fill="#bcdcec" stroke="#7fa3bf" stroke-width="3"/>'+
          '<rect data-a="co2" x="600" y="334" width="94" height="0" fill="#e8f4fd" opacity=".55"/>'+
          '<path d="M600 334 h94" stroke="#a9cfe4" stroke-width="2"/>'+
          '<g data-a="plate"><rect x="688" y="120" width="96" height="9" rx="3" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/></g>'+
          '<text x="647" y="372" text-anchor="middle" font-size="14" fill="#0e7490" font-weight="700">CO₂ 集气瓶</text>'+
          // 导管(进入瓶内底部)
          '<path data-a="c2tube" d="M360 146 C 400 110 470 92 560 92 L 622 92 L 622 330" fill="none" stroke="#4f9cf0" stroke-width="7" stroke-linecap="round"/>'+
          '<g class="svg-bubbles" data-a="jar-bub"></g>'+
        '</g>'+
        // 燃着木条验满(放在瓶口)
        '<g data-a="splintfull">'+splint(612, 160, -30, 158)+'</g>'+
        // 澄清石灰水验证管
        '<g data-a="lime">'+
          '<path d="M360 146 C 400 104 470 84 560 84 L 640 84 C 668 84 696 96 700 128 L 700 206" fill="none" stroke="#4f9cf0" stroke-width="6" stroke-linecap="round"/>'+
          '<rect x="690" y="158" width="24" height="118" rx="11" fill="#dff0f9" opacity=".55" stroke="#7fa3bf" stroke-width="3.5"/><ellipse cx="702" cy="158" rx="12" ry="4.4" fill="#dff0f9" stroke="#7fa3bf" stroke-width="3"/>'+
          '<path data-a="limewater" d="M694 224 h16 v38 a8 8 0 0 1 -16 0 z" fill="#cfe4f0"/>'+
          '<g class="svg-bubbles">'+bubbles(702, 228, 6, 12, 2, 4)+'</g>'+
          '<text x="702" y="300" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">澄清石灰水</text>'+
        '</g>'+
        // 锥形瓶 + 大理石 + 稀盐酸
        '<g data-a="flask">'+
          '<path d="M316 150 v30 M354 150 v30" stroke="#7fa3bf" stroke-width="4"/>'+
          '<rect x="312" y="140" width="46" height="46" rx="4" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="3.5"/>'+
          '<path d="M312 186 C 296 200 282 224 272 256 L 258 300 A 18 18 0 0 0 274 320 H 396 A 18 18 0 0 0 412 300 L 398 256 C 388 224 374 200 358 186 Z" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          // 大理石
          '<g data-a="marble" fill="#cfd6dd" stroke="#94a3b8" stroke-width="1.6">'+
            '<path d="M290 318 l14 -12 12 4 6 10 z"/><path d="M330 320 l8 -14 14 2 5 12 z"/><path d="M372 318 l10 -11 13 3 5 8 z"/>'+
          '</g>'+
          // 稀盐酸液面
          '<path data-a="acid" d="M284 296 h102 v18 a12 12 0 0 1 -8 4 h-86 a12 12 0 0 1 -8 -4 z" fill="#d7e6f2" opacity=".85"/>'+
          '<ellipse cx="335" cy="296" rx="51" ry="4" fill="#ffffff" opacity=".5"/>'+
          '<g class="svg-bubbles">'+bubbles(335, 300, 8, 80, 2, 5)+'</g>'+
        '</g>'+
        // 长颈漏斗(伸入液面下)
        '<g data-a="funnel">'+
          '<path d="M336 252 h6 v-60 h-20 a32 32 0 0 0 14 -4 z" fill="none"/>'+
          '<path d="M292 118 h88" stroke="#7fa3bf" stroke-width="3"/>'+
          '<path d="M296 120 h80 l-14 40 h-52 z" fill="#dff0f9" opacity=".65" stroke="#7fa3bf" stroke-width="3"/>'+
          '<ellipse cx="336" cy="120" rx="40" ry="7" fill="#dff0f9" stroke="#7fa3bf" stroke-width="3"/>'+
          '<rect x="332" y="120" width="8" height="192" fill="#eaf5fb" stroke="#7fa3bf" stroke-width="3"/>'+
          '<text x="336" y="106" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">稀盐酸</text>'+
        '</g>'+
        // 双孔塞
        '<rect x="310" y="136" width="50" height="12" rx="4" fill="#475569"/>'+
        // 桌面
        '<rect x="60" y="344" width="680" height="10" rx="4" fill="#c9bfa9" stroke="#a89c85" stroke-width="1.5"/>'+
        '<text x="335" y="378" text-anchor="middle" font-size="14" fill="#0e7490" font-weight="700">锥形瓶(大理石+稀盐酸)</text>';
      return scnSvg(inner);
    },
    update(el, i, exp){
      const key = (exp.steps[i]||{}).key||'';
      const setCls = (c,on)=> el.classList.toggle(c, !!on);
      const show = (n,on)=>{ const e = el.querySelector('[data-a="'+n+'"]'); if(e) e.style.opacity = on?1:0; };
      show('jar', key!=='verify');
      show('plate', key!=='collect'&&key!=='full'); // 收集时拿走玻璃片
      show('splintfull', key==='collect'||key==='full');
      show('lime', key==='verify');
      show('funnel', true);
      // 气泡:加酸后
      setCls('bub-on', key==='acid'||key==='collect'||key==='full');
      // 大理石轻微溶解
      const mb = el.querySelector('[data-a="marble"]');
      if(mb) mb.style.transform = (key==='acid'||key==='collect'||key==='full')? 'translateY(2px) scale(.94)' : '';
      // 集气瓶内 CO₂ 自下而上增多
      const c2 = el.querySelector('[data-a="co2"]');
      let gh = 0;
      if(key==='collect') gh = 120;
      if(key==='full') gh = 166;
      if(c2){ c2.setAttribute('y', 334-gh); c2.setAttribute('height', gh); }
      // 燃着木条:验满时火焰熄灭
      const sp = el.querySelector('[data-a="splintfull"]');
      if(sp){ sp.querySelectorAll('[data-tip]').forEach(t=> t.style.fill = (key==='full')?'#64748b':'#fbbf24'); }
      // 石灰水:通入后变浑浊
      if(key==='verify'){
        const lw = el.querySelector('[data-a="lime"]');
        const lq = lw? lw.querySelector('.svg-bubbles + path, path:nth-of-type(2)') : null;
      }
      const lq = el.querySelector('[data-a="limewater"]');
      if(lq) lq.style.fill = (key==='verify')? '#f1f5f9' : '#cfe4f0';
      const jb = el.querySelector('[data-a="jar-bub"]');
      if(jb) jb.style.opacity = 0;
    }
  };

  /* ---------------- ③ 锌 + 稀盐酸制 H₂ ---------------- */
  const scnH2 = {
    build(){
      const inner =
        // 发生器(锥形瓶 + 长颈漏斗 + 锌粒)
        '<g data-a="flask">'+
          '<path d="M316 150 v30 M354 150 v30" stroke="#7fa3bf" stroke-width="4"/>'+
          '<rect x="312" y="140" width="46" height="46" rx="4" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="3.5"/>'+
          '<path d="M312 186 C 296 200 282 224 272 256 L 258 300 A 18 18 0 0 0 274 320 H 396 A 18 18 0 0 0 412 300 L 398 256 C 388 224 374 200 358 186 Z" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          '<g data-a="zn" fill="#b9c6d2" stroke="#64748b" stroke-width="1.6">'+
            '<path d="M292 318 l12 -10 10 3 5 9 z"/><path d="M332 320 l9 -12 12 2 6 10 z"/><path d="M374 318 l9 -9 12 3 4 8 z"/>'+
          '</g>'+
          '<path d="M284 292 h102 v20 a12 12 0 0 1 -8 4 h-86 a12 12 0 0 1 -8 -4 z" fill="#eef4f8" opacity=".9"/>'+
          '<g class="svg-bubbles">'+bubbles(336, 296, 9, 90, 2, 5)+'</g>'+
          '<text x="336" y="378" text-anchor="middle" font-size="14" fill="#0e7490" font-weight="700">锥形瓶(锌粒+稀盐酸)</text>'+
        '</g>'+
        '<g data-a="funnel">'+
          '<path d="M296 118 h84" stroke="#7fa3bf" stroke-width="3"/>'+
          '<path d="M299 120 h74 l-13 38 h-48 z" fill="#dff0f9" opacity=".65" stroke="#7fa3bf" stroke-width="3"/>'+
          '<ellipse cx="336" cy="120" rx="37" ry="7" fill="#dff0f9" stroke="#7fa3bf" stroke-width="3"/>'+
          '<rect x="332" y="120" width="8" height="184" fill="#eaf5fb" stroke="#7fa3bf" stroke-width="3"/>'+
          '<text x="336" y="106" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">稀盐酸</text>'+
        '</g>'+
        '<rect x="310" y="136" width="50" height="12" rx="4" fill="#475569"/>'+
        // 导管 → 倒扣试管(向下排空气)
        '<g data-a="hose" fill="none" stroke="#4f9cf0" stroke-width="7" stroke-linecap="round">'+
          '<path d="M368 148 C 420 120 500 120 600 150 L 646 178"/>'+
        '</g>'+
        '<g data-a="tube">'+
          '<path d="M640 96 a14 14 0 0 1 28 0 v92 h-28 z" fill="#dff0f9" opacity=".55" stroke="#7fa3bf" stroke-width="4"/>'+
          '<ellipse cx="654" cy="188" rx="14" ry="4" fill="#bcdcec" stroke="#7fa3bf" stroke-width="3"/>'+
          '<rect data-a="h2gas" x="644" y="102" width="20" height="0" fill="#f4f9fd" opacity=".9"/>'+
          '<text x="654" y="78" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">H₂(倒扣收集)</text>'+
        '</g>'+
        // 桌面
        '<rect x="60" y="344" width="680" height="10" rx="4" fill="#c9bfa9" stroke="#a89c85" stroke-width="1.5"/>'+
        // 验纯 / 点燃区
        '<g data-a="test">'+
          '<rect x="492" y="130" width="240" height="180" rx="14" fill="#ffffff" opacity=".35" stroke="#93b8cf" stroke-width="2" stroke-dasharray="6 5"/>'+
          '<text x="612" y="150" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">验纯 / 点燃</text>'+
          '<path d="M590 322 h90 l-8 -16 h-74 z" fill="#94a3b8" stroke="#64748b" stroke-width="2"/>'+
          '<rect x="632" y="278" width="9" height="28" fill="#e7c978"/>'+
          '<g class="flame-grp">'+
            '<path class="flame" d="M636 268 c-6 -3 -7 -14 -2 -20 c3 -4 5 -3 5 -3 c1 4 3 4 6 10 c3 8 0 17 -9 13 z" fill="#fbbf24"/>'+
          '</g>'+
          '<g data-a="ignit" transform="translate(-8,-40)">'+
            '<path d="M610 96 a12 12 0 0 1 24 0 v70 h-24 z" fill="#dff0f9" opacity=".8" stroke="#7fa3bf" stroke-width="3"/>'+
            '<path d="M622 168 l0 8" stroke="#7fa3bf" stroke-width="4"/>'+
            '<g data-a="mouthflame">'+
              '<path class="flame" d="M622 186 c-7 -2 -9 -16 -3 -24 c4 -6 6 -4 6 -4 c1 3 3 3 6 9 c4 9 0 22 -9 19 z" fill="#7dd3fc"/>'+
            '</g>'+
          '</g>'+
        '</g>';
      return scnSvg(inner);
    },
    update(el, i, exp){
      const key = (exp.steps[i]||{}).key||'';
      const setCls = (c,on)=> el.classList.toggle(c, !!on);
      const show = (n,on)=>{ const e = el.querySelector('[data-a="'+n+'"]'); if(e) e.style.opacity = on?1:0; };
      setCls('bub-on', key==='acid'||key==='collect');
      setCls('flame-on', key==='pure'||key==='burn');
      show('flask', key!=='pure'&&key!=='burn');
      show('funnel', key!=='pure'&&key!=='burn');
      show('tube', key!=='pure'&&key!=='burn');
      show('hose', key!=='pure'&&key!=='burn');
      show('test', key==='pure'||key==='burn');
      const zn = el.querySelector('[data-a="zn"]');
      if(zn) zn.style.transform = (key==='acid'||key==='collect')?'translateY(2px) scale(.95)':'';
      // 倒扣试管内氢气自顶部向下收集
      const hg = el.querySelector('[data-a="h2gas"]');
      let gh = 0;
      if(key==='acid') gh = 8;
      if(key==='collect') gh = 56;
      if(hg){ hg.setAttribute('y', 102); hg.setAttribute('height', gh); }
      // 验纯/点燃:移动到试管口并点燃
      const ign = el.querySelector('[data-a="ignit"]');
      if(ign) ign.style.transform = (key==='pure'||key==='burn') ? 'translate(2px, 88px) rotate(8deg)' : 'translate(-8px,-40px)';
      // 蓝色火焰只在点燃纯净氢气时出现
      const mf = el.querySelector('[data-a="mouthflame"]');
      if(mf) mf.style.opacity = (key==='burn')? 1 : 0;
      // 验纯显示“爆鸣/噗”提示:以气泡闪烁示意不纯
      if(key==='pure'){
        // 稍作提示:切换小文字
      }
    }
  };

  /* ---------------- ④ 盐酸滴定氢氧化钠 ---------------- */
  const scnTitration = {
    build(){
      const inner =
        // 白纸与锥形瓶
        '<rect x="290" y="372" width="300" height="14" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>'+
        '<g data-a="flask">'+
          '<path d="M392 252 v18 M488 252 v18" stroke="#7fa3bf" stroke-width="4"/>'+
          '<rect x="388" y="238" width="104" height="36" rx="5" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="3.5"/>'+
          '<path d="M388 274 C 340 296 316 322 310 344 A 16 16 0 0 0 324 366 H 556 A 16 16 0 0 0 570 344 C 564 322 540 296 492 274 Z" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          '<path data-a="naoh" d="M324 348 h232 v10 a10 10 0 0 1 -6 4 h-220 a10 10 0 0 1 -6 -4 z" fill="#f8d9e0" opacity=".9"/>'+
          '<ellipse data-a="surface" cx="440" cy="348" rx="116" ry="5" fill="#ffffff" opacity=".55"/>'+
          '<text x="440" y="392" text-anchor="middle" font-size="14" fill="#0e7490" font-weight="700">锥形瓶(NaOH+酚酞)</text>'+
        '</g>'+
        // 酸式滴定管(夹在铁架台)
        '<g data-a="buret">'+
          '<rect x="522" y="66" width="30" height="252" rx="4" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="3.5"/>'+
          '<rect x="526" y="72" width="22" height="244" fill="#eef6fb" opacity=".6"/>'+
          '<path data-a="hcl" d="M526 74 h22 v238 h-22 z" fill="#f1f5f9"/>'+
          '<line x1="522" y1="74" x2="552" y2="74" stroke="#7fa3bf" stroke-width="2"/>'+
          '<path d="M526 56 h22 v12 h-22 z" fill="#cbd5e1"/>'+
          // 刻度
          '<path d="M531 90 h8 M531 106 h12 M531 122 h8 M531 138 h12 M531 154 h8 M531 170 h12 M531 186 h8 M531 202 h12 M531 218 h8 M531 234 h12 M531 250 h8 M531 266 h12 M531 282 h8 M531 298 h12" stroke="#94a3b8" stroke-width="1.6"/>'+
          '<text x="537" y="46" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">0.1000 mol/L 盐酸</text>'+
          // 活塞
          '<rect x="514" y="316" width="46" height="10" rx="3" fill="#475569"/>'+
          '<path d="M534 326 h6 v16 l-3 4 h-2 z" fill="#94a3b8"/>'+
          // 滴定管夹环
          '<rect x="500" y="150" width="74" height="8" rx="3" fill="#94a3b8"/>'+
          '<circle cx="566" cy="154" r="10" fill="none" stroke="#64748b" stroke-width="4"/>'+
        '</g>'+
        '<g data-a="stand2">'+
          '<rect x="80" y="350" width="150" height="14" rx="5" fill="#5b6b7f"/>'+
          '<rect x="150" y="120" width="10" height="232" fill="#8aa0b6"/>'+
          '<rect x="158" y="150" width="340" height="8" rx="3" fill="#8aa0b6"/>'+
        '</g>'+
        // 滴定液滴
        '<circle data-a="drop" class="tdrop" cx="537" cy="330" r="5" fill="#bcd7e8"/>'+
        // 铁架台标签
        '<text x="440" y="410" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">白纸(便于观察颜色)</text>';
      return scnSvg('<g>'+inner+'</g>');
    },
    update(el, i, exp){
      const key = (exp.steps[i]||{}).key||'';
      const setCls = (c,on)=> el.classList.toggle(c, !!on);
      const liquid = el.querySelector('[data-a="naoh"]');
      const hclEl = el.querySelector('[data-a="hcl"]');
      const drop = el.querySelector('[data-a="drop"]');
      // 液滴动画
      setCls('drip-on', key==='titrate');
      // 摇瓶
      setCls('swirl', key==='titrate'||key==='end');
      // 盐酸液面(滴定开始后缓慢下降)
      let hclH = 0;
      if(key==='fill') hclH = 238;
      if(key==='titrate') hclH = 205;
      if(key==='end'||key==='repeat') hclH = 178;
      if(hclEl){ hclEl.setAttribute('y', 74+ (238-hclH)); hclEl.setAttribute('height', hclH); }
      // 锥形瓶中溶液颜色:碱性(酚酞红)→ 终点(无色)
      if(liquid){
        if(key==='wash'){ liquid.style.opacity = 0; }
        else {
          liquid.style.opacity = 1;
          const pink = ['indicator','fill','titrate'].indexOf(key)>=0;
          liquid.style.fill = pink? '#fb7185' : '#f1f5f9';
        }
      }
      // 滴落点
      if(drop) drop.style.opacity = (key==='titrate')? 1 : 0;
    }
  };

  /* ---------------- ⑤ 铁钉 + CuSO₄ ---------------- */
  const scnFeCu = {
    build(){
      const inner =
        '<g data-a="beaker">'+
          '<path d="M255 150 h90" stroke="#7fa3bf" stroke-width="4"/>'+
          '<path d="M258 156 L276 330 a12 12 0 0 0 12 8 h104 a12 12 0 0 0 12 -8 L422 156" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
          '<path d="M258 156 l4 9 M422 156 l-4 9" stroke="#7fa3bf" stroke-width="3.5"/>'+
          // 溶液(由蓝变浅绿)
          '<path data-a="sol" d="M286 300 h108 v26 a10 10 0 0 1 -8 6 h-92 a10 10 0 0 1 -8 -6 z" fill="#3b82f6" opacity=".85"/>'+
          '<ellipse data-a="solface" cx="340" cy="300" rx="54" ry="4" fill="#ffffff" opacity=".5"/>'+
          '<text x="340" y="372" text-anchor="middle" font-size="14" fill="#0e7490" font-weight="700">CuSO₄ 溶液(烧杯)</text>'+
        '</g>'+
        // 铁钉(斜插,下端浸在液面下)
        '<g data-a="nailwrap">'+
          '<line x1="430" y1="120" x2="355" y2="340" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>'+
          '<rect x="405" y="100" width="15" height="20" rx="4" fill="#475569" transform="rotate(-75 412 110)"/>'+
          // 铁钉主体
          '<path d="M374 128 L344 258 L336 320 a7 7 0 0 0 14 4 L356 258 L390 132 z" fill="#9aa7b5" stroke="#64748b" stroke-width="1.5"/>'+
          // 红色铜覆盖层(自下而上)
          '<path data-a="cu" d="M338 320 a7 7 0 0 0 14 0 l6 -60 h-26 z" fill="#d97706" opacity="0"/>'+
        '</g>'+
        '<text x="340" y="394" text-anchor="middle" font-size="12.5" fill="#94a3b8">浸入铁钉后观察表面与颜色变化</text>';
      return scnSvg(inner);
    },
    update(el, i, exp){
      const key = (exp.steps[i]||{}).key||'';
      const sol = el.querySelector('[data-a="sol"]');
      const cu = el.querySelector('[data-a="cu"]');
      // 溶液颜色:蓝 → 浅绿
      if(sol){
        if(key==='dip') sol.style.fill = '#3b82f6';
        else if(key==='wait') sol.style.fill = '#5b9bd5';
        else if(key==='result'||key==='explain') sol.style.fill = '#a7e0b4';
      }
      // 红色铜自下而上增多(浸泡部分)
      const levels = {clean:0, sol:0, dip:0, wait:40, result:86, explain:96};
      const lv = levels[key]!==undefined? levels[key] : 0;
      if(cu){
        cu.setAttribute('opacity', lv>0? 1 : 0);
        cu.setAttribute('d', 'M338 320 a7 7 0 0 0 14 0 l'+(6+ lv*0.02)+' -'+(60+lv)+' h-'+(26+lv*0.04)+' z');
      }
    }
  };

  /* ---------------- ⑥ 电解水 ---------------- */
  const scnElectro = {
    build(){
      const inner =
        // 水槽
        '<rect x="240" y="190" width="330" height="160" rx="12" fill="#dff0f9" opacity=".5" stroke="#7fa3bf" stroke-width="4"/>'+
        '<path d="M246 206 h318" stroke="#a9cfe4" stroke-width="3"/>'+
        '<path d="M246 214 h318 v128 a8 8 0 0 1 -8 8 h-302 a8 8 0 0 1 -8 -8 z" fill="#8ecdf0" opacity=".8"/>'+
        // 两支倒扣试管
        '<g data-a="tubes">'+
          // 负极 H2 管
          '<path d="M320 88 a12 12 0 0 1 24 0 v126 h-24 z" fill="#dff0f9" opacity=".55" stroke="#7fa3bf" stroke-width="3.5"/>'+
          '<rect data-a="h2g" x="325" y="94" width="14" height="0" fill="#f4f9fd" opacity=".92"/>'+
          '<text x="332" y="72" text-anchor="middle" font-size="13" fill="#dc2626" font-weight="700">H₂ 负极</text>'+
          // 正极 O2 管
          '<path d="M452 88 a12 12 0 0 1 24 0 v126 h-24 z" fill="#dff0f9" opacity=".55" stroke="#7fa3bf" stroke-width="3.5"/>'+
          '<rect data-a="o2g" x="457" y="94" width="14" height="0" fill="#f4f9fd" opacity=".92"/>'+
          '<text x="464" y="72" text-anchor="middle" font-size="13" fill="#1d4ed8" font-weight="700">O₂ 正极</text>'+
          // 电极
          '<rect x="327" y="188" width="8" height="150" fill="#64748b"/>'+
          '<rect x="459" y="188" width="8" height="150" fill="#64748b"/>'+
          '<g class="svg-bubbles">'+bubbles(331, 220, 5, 8, 1.6, 3.4)+bubbles(463, 220, 3, 8, 1.6, 3.4)+'</g>'+
        '</g>'+
        // 导线 + 电池
        '<g data-a="wires" fill="none" stroke-width="4">'+
          '<path d="M331 338 L331 380 L120 380" stroke="#374151"/>'+
          '<path d="M463 338 L463 380 L560 380" stroke="#374151"/>'+
          '<rect x="120" y="348" width="60" height="30" rx="6" fill="#eab308" stroke="#a16207" stroke-width="2"/>'+
          '<path d="M180 363 h30 M210 363 h8 M180 363 l8 -6 v12 z" stroke="#374151"/>'+
          '<rect x="500" y="348" width="60" height="30" rx="6" fill="#f87171" stroke="#b91c1c" stroke-width="2"/>'+
          '<path d="M440 363 h30 M440 363 l-8 -6 v12 z" stroke="#374151"/>'+
          '<text x="150" y="342" text-anchor="middle" font-size="11" fill="#334155" font-weight="700">-</text>'+
          '<text x="530" y="342" text-anchor="middle" font-size="11" fill="#334155" font-weight="700">+</text>'+
          '<text x="230" y="368" text-anchor="middle" font-size="13" fill="#0e7490" font-weight="700">直流电源(6V)</text>'+
        '</g>'+
        // 检验小提示(带火星木条 / 燃烧)
        '<g data-a="probe">'+
          '<g data-a="splintO"><line x1="432" y1="30" x2="440" y2="70" stroke="#b45309" stroke-width="5" stroke-linecap="round"/><circle class="spark" cx="440" cy="76" r="4.5" fill="#fbbf24"/></g>'+
          '<g data-a="flameH"><path class="flame" d="M332 58 c-7 -4 -9 -20 -3 -28 c4 -6 6 -5 6 -5 c1 3 3 4 7 11 c4 8 0 20 -10 22 z" fill="#7dd3fc"/></g>'+
        '</g>'+
        '<text x="405" y="392" text-anchor="middle" font-size="12.5" fill="#94a3b8">水中加入少量 NaOH / 稀硫酸以增强导电性</text>';
      return scnSvg(inner);
    },
    update(el, i, exp){
      const key = (exp.steps[i]||{}).key||'';
      const setCls = (c,on)=> el.classList.toggle(c, !!on);
      const show = (n,on)=>{ const e = el.querySelector('[data-a="'+n+'"]'); if(e) e.style.opacity = on?1:0; };
      // 气泡 & 气体体积
      let h2=0, o2=0;
      if(key==='power'){ h2=24; o2=12; setCls('bub-on', true); }
      if(key==='compare'){ h2=64; o2=32; setCls('bub-on', true); }
      if(key==='test_o2'||key==='test_h2'){ h2=64; o2=32; }
      const hg = el.querySelector('[data-a="h2g"]'), og = el.querySelector('[data-a="o2g"]');
      if(hg){ hg.setAttribute('y',94); hg.setAttribute('height', h2); }
      if(og){ og.setAttribute('y',94); og.setAttribute('height', o2); }
      // 检验
      show('splintO', key==='test_o2');
      show('flameH', key==='test_h2');
      setCls('spark-on', key==='test_o2');
    }
  };

  /* ---------------- 场景注册 ---------------- */
  const SCENES = {
    kmno4_o2: scnKmno4,
    caco3_co2: scnCo2,
    zn_h2: scnH2,
    titration: scnTitration,
    fe_cuso4: scnFeCu,
    electrolysis: scnElectro
  };

  /* =========================================================
     实验台
  ========================================================= */
  let benchBuilt = false;
  function expTagColor(exp){
    // 简单哈希选色
    const cols = ['#0e7490','#7c3aed','#b45309','#15803d','#b91c1c','#2563eb'];
    let h=0; for(const ch of exp.id) h = (h*31 + ch.charCodeAt(0))>>>0;
    return cols[h%cols.length];
  }
  function renderBenchCards(){
    const grid = $('#benchGrid');
    if(benchBuilt) return;
    benchBuilt = true;
    DB.experiments.forEach(exp=>{
      const card = document.createElement('div');
      card.className = 'exp-card';
      const scn = SCENES[exp.id];
      const svg = scn? scn.build() : '';
      card.innerHTML =
        '<div class="exp-banner" style="background:linear-gradient(160deg,'+expTagColor(exp)+'33,'+expTagColor(exp)+'11 45%,#0f2a44)">'+
          svg.replace('<svg ', '<svg class="banner-svg" ')+
          '<span class="tag chem" style="position:absolute;top:10px;left:10px;background:#ffffffcc;color:'+expTagColor(exp)+'">'+exp.tag+'</span>'+
          '<span style="position:absolute;bottom:8px;right:10px;color:#ffffffb0;font-size:11px">▶ 点击演示</span>'+
        '</div>'+
        '<div class="exp-body"><div class="t">'+exp.title+'</div>'+
        '<div class="d">'+exp.desc+'</div>'+
        '<div class="eq">'+exp.eqHtml+'</div>'+
        '<div class="exp-foot"><span class="steps-n">共 '+exp.steps.length+' 个步骤 · '+(exp.data?'含数据记录':'')+'</span>'+
        '<button class="btn sm primary">开始实验</button></div></div>';
      card.querySelector('.exp-body').onclick = ()=> openExperiment(exp.id);
      card.querySelector('.exp-banner').onclick = ()=> openExperiment(exp.id);
      grid.appendChild(card);
    });
  }
  function openExperiment(id){
    const exp = byId(id);
    if(!exp) return;
    if(state.expAuto) stopAuto();
    const scn = SCENES[id];
    const body = $('#expBody');
    const needIds = (exp.reagentIds||[]).concat(exp.appIds||[]);
    const needNames = needIds.map(x=>byId(x)).filter(Boolean).map(x=>x.name);
    body.innerHTML =
      '<div class="exp-main">'+
        '<div class="exp-info">'+
          '<span class="cat-badge" style="background:'+expTagColor(exp)+'">'+exp.tag+'</span>'+
          '<span class="eq-line">'+exp.eqHtml+'</span>'+
          '<span class="need">🧪 '+(exp.reagentIds||[]).map(i=>byId(i).name).join('、')+'</span>'+
          '<span class="need">⚙ '+(exp.appIds||[]).map(i=>byId(i).name).join('、')+'</span>'+
        '</div>'+
        '<div class="exp-stage-wrap">'+
          '<div class="stage-label" id="stageLabel"></div>'+
          '<div class="exp-stage" id="expStage"></div>'+
          '<div class="stage-caption" id="stageCap"></div>'+
        '</div>'+
        '<div class="exp-controls">'+
          '<button class="btn sm" id="btnPrev" data-navicon="back" style="display:inline-flex;gap:6px;align-items:center"> 上一步</button>'+
          '<button class="btn sm primary" id="btnPlay" style="display:inline-flex;gap:6px;align-items:center">▶ 自动演示</button>'+
          '<button class="btn sm" id="btnNext" style="display:inline-flex;gap:6px;align-items:center">下一步 </button>'+
          '<div class="speed-seg" aria-label="演示速度">'+
            '<button data-sp="1.4">慢</button><button class="on" data-sp="0.9">中</button><button data-sp="0.45">快</button>'+
          '</div>'+
          '<div class="step-progress"><div class="bar"><i id="progBar"></i></div><div class="txt" id="progTxt"></div></div>'+
        '</div>'+
      '</div>'+
      '<div class="exp-side">'+
        '<div class="panel" style="flex:1 1 auto">'+
          '<div class="panel-head" role="tablist">'+
            '<button class="panel-tab on" data-pt="steps">📋 步骤</button>'+
            '<button class="panel-tab" data-pt="theory">📖 原理</button>'+
            '<button class="panel-tab" data-pt="obs">👀 现象</button>'+
            '<button class="panel-tab" data-pt="data">📊 数据</button>'+
            '<button class="panel-tab" data-pt="concl">✅ 结论</button>'+
          '</div>'+
          '<div class="panel-body tall" id="expPanelBody"></div>'+
        '</div>'+
        '<div class="panel" style="flex:0 0 auto">'+
          '<div class="panel-head"><span style="padding:8px 10px;font-size:12.5px;font-weight:700;color:#0e7490">🕒 操作日志</span></div>'+
          '<div class="panel-body"><div class="log-box" id="expLog"></div></div>'+
        '</div>'+
      '</div>';
    $('#expTitle').textContent = exp.title;
    $('#expModal').hidden = false;
    // 舞台
    const stage = $('#expStage');
    stage.innerHTML = scn? scn.build() : '';
    state.activeExp = { exp: exp, step: 0, scn: scn, panel:'steps', speed:0.9 };
    // 药品器材悬浮详情
    $$('#expBody .need').forEach(el=>{ el.style.cursor='default'; });
    bindExpEvents();
    renderExpStep(true);
    pushLog('info','开始实验:「'+exp.title+'」');
  }
  function stopAuto(){
    if(state.expTimer){ clearInterval(state.expTimer); state.expTimer=null; }
    state.expAuto = false;
    const b = $('#btnPlay');
    if(b) b.innerHTML = '▶ 自动演示';
  }
  function startAuto(){
    stopAuto();
    const a = state.activeExp; if(!a) return;
    state.expAuto = true;
    const b = $('#btnPlay'); if(b) b.innerHTML = '⏸ 暂停';
    pushLog('info','自动演示开始…');
    state.expTimer = setInterval(()=>{
      const cur = state.activeExp;
      if(!cur){ stopAuto(); return; }
      if(cur.step < cur.exp.steps.length-1){
        cur.step++;
        renderExpStep();
      } else { stopAuto(); pushLog('ok','实验演示完成'); }
    }, a.speed*1000);
  }
  function pushLog(cls, txt){
    const box = $('#expLog'); if(!box) return;
    const now = new Date();
    const t = ('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2)+':'+('0'+now.getSeconds()).slice(-2);
    const div = document.createElement('div');
    div.className = 'ln';
    div.innerHTML = '<span class="t">'+t+'</span><span class="'+cls+'">'+txt+'</span>';
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }
  function renderExpStep(first){
    const a = state.activeExp; if(!a) return;
    const { exp, scn } = a; const i = a.step;
    if(scn && scn.update){
      const stage = $('#expStage');
      scn.update(stage, i, exp);
    }
    $('#stageLabel').textContent = '步骤 '+(i+1)+' / '+exp.steps.length;
    $('#stageCap').textContent = '【'+exp.steps[i].t+'】 '+exp.steps[i].d;
    const p = (i+1)/exp.steps.length*100;
    $('#progBar').style.width = p+'%';
    $('#progTxt').textContent = (i+1)+' / '+exp.steps.length;
    $('#btnPrev').disabled = i<=0;
    $('#btnNext').disabled = i>=exp.steps.length-1;
    if(!first) pushLog('ok', '→ '+(i+1)+'. '+exp.steps[i].t);
    renderPanel(a.panel);
  }
  function renderPanel(pt){
    const a = state.activeExp; if(!a) return;
    a.panel = pt||a.panel||'steps';
    $$('#expBody .panel-tab').forEach(b=> b.classList.toggle('on', b.getAttribute('data-pt')===a.panel));
    const box = $('#expPanelBody');
    const exp = a.exp, i = a.step;
    if(a.panel==='steps'){
      box.innerHTML = '<div class="step-list">'+exp.steps.map((s,idx)=>{
        const stateCls = idx<i? ' done' : (idx===i? ' current':'');
        return '<div class="step-item'+stateCls+(s.safe?' safe':'')+'" data-si="'+idx+'">'+
          '<span class="no">'+ (idx<i?'✓':idx+1) +'</span>'+
          '<span class="txt"><b>'+s.t+(s.safe?' <span style="color:#b45309">⚠</span>':'')+'</b><span>'+(s.d||'').slice(0,60)+(s.d&&s.d.length>60?'…':'')+'</span></span></div>';
      }).join('')+'</div>';
      $$('#expPanelBody .step-item').forEach(el=>{
        el.onclick = ()=>{ a.step = +el.getAttribute('data-si'); renderExpStep(); };
      });
    } else if(a.panel==='theory'){
      box.innerHTML = '<div class="principle"><div class="eq-box">'+exp.eqHtml+'</div><ul>'+
        exp.principle.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>'+
        '<div class="detail-sec"><h4 style="color:#b45309">安全提示</h4><ul>'+
        exp.safety.map(x=>'<li style="color:#92400e">⚠ '+x+'</li>').join('')+'</ul></div>';
    } else if(a.panel==='obs'){
      box.innerHTML = '<ol class="obs">'+exp.phenomena.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
    } else if(a.panel==='data'){
      let html = '';
      if(exp.data){
        html += '<div style="font-weight:700;font-size:13px;color:#0e7490;margin:4px 0 2px">'+exp.data.title+'</div>'+
          '<div class="table-wrap"><table class="data"><tr>'+exp.data.cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+
          exp.data.rows.map((r,ri)=>'<tr'+(ri===exp.data.rows.length-1?' class="hl"':'')+'>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+
          '</table></div>';
        if(exp.data.note) html += '<div class="formula-note">📝 '+exp.data.note+'</div>';
      } else html += '<div style="color:var(--muted)">本实验无定量数据表</div>';
      if(exp.calc) html += '<div class="detail-sec"><h4>计算</h4><div class="concl-box" style="margin-top:4px">'+exp.calc+'</div></div>';
      box.innerHTML = html;
    } else {
      box.innerHTML = exp.conclusion.map((c,ci)=>'<div class="concl-box" style="margin-bottom:8px">'+(ci+1)+'. '+c+'</div>').join('');
    }
  }
  function bindExpEvents(){
    $('#btnPrev').onclick = ()=>{ const a=state.activeExp; if(a&&a.step>0){ a.step--; renderExpStep(); } };
    $('#btnNext').onclick = ()=>{ const a=state.activeExp; if(a&&a.step<a.exp.steps.length-1){ a.step++; renderExpStep(); } };
    $('#btnPlay').onclick = ()=> state.expAuto? stopAuto() : startAuto();
    $('#expReplayBtn').onclick = ()=>{ if(state.activeExp){ state.activeExp.step=0; stopAuto(); renderExpStep(); pushLog('info','重新播放'); } };
    $('#expCloseBtn').onclick = closeExp;
    $$('#expBody .speed-seg button').forEach(b=>{
      b.onclick = ()=>{
        $$('#expBody .speed-seg button').forEach(x=>x.classList.remove('on'));
        b.classList.add('on');
        const a = state.activeExp;
        if(a){ a.speed = parseFloat(b.getAttribute('data-sp')); if(state.expAuto){ startAuto(); } }
      };
    });
    $$('#expBody .panel-tab').forEach(b=>{
      b.onclick = ()=> renderPanel(b.getAttribute('data-pt'));
    });
  }
  function closeExp(){
    stopAuto();
    $('#expModal').hidden = true;
    state.activeExp = null;
  }

  /* =========================================================
     初始化与事件绑定
  ========================================================= */
  function init(){
    Draw.applyNavIcons(document);
    // 品牌标
    $('#brandMark').innerHTML = Draw.navIcon('flask').replace('currentColor','#ffffff');
    countPill();
    // 导航
    $$('.tab').forEach(t=> t.onclick = ()=> goView(t.getAttribute('data-view')));
    buildChips();
    buildCourseChips();
    // A lesson opened from the study catalogue starts at its own experiment.
    const params = new URLSearchParams(location.search);
    const lesson = DB.experiments.find(exp => exp.id === params.get('experiment'));
    const view = params.get('view');
    buildRoom();
    goView(lesson ? 'bench' : ['library','freelab','bench'].includes(view) ? view : 'room');
    if(lesson) openExperiment(lesson.id);
    // 搜索
    const inp = $('#searchInput');
    inp.addEventListener('input', ()=>{
      state.query = inp.value;
      renderSearchDrop(inp.value);
      if(state.view==='room') updateRoomHighlight();
      if(state.view==='library') renderLibrary();
    });
    inp.addEventListener('focus', ()=>{ if(state.query.trim()) renderSearchDrop(state.query); });
    inp.addEventListener('keydown', e=>{
      if(e.key==='Enter'){
        const first = $('#searchDrop .sd-item');
        if(first){ searchJump(first.getAttribute('data-go')); closeDrop(); }
      } else if(e.key==='Escape'){ closeDrop(); inp.blur(); }
    });
    document.addEventListener('click', e=>{
      if(!e.target.closest('#globalSearch')) closeDrop();
      if(e.target.closest('#searchDrop .sd-item')){
        const it = e.target.closest('.sd-item');
        searchJump(it.getAttribute('data-go'));
        closeDrop();
        inp.value=''; state.query='';
        updateRoomHighlight();
      }
    });
    $('#searchClear').onclick = ()=>{ inp.value=''; state.query=''; renderSearchDrop(''); if(state.view==='room') updateRoomHighlight(); if(state.view==='library') renderLibrary(); };
    // 弹窗关闭
    const dm = $('#detailModal');
    $('#detailClose').onclick = ()=> dm.hidden = true;
    dm.addEventListener('click', e=>{ if(e.target===dm) dm.hidden = true; });
    const em = $('#expModal');
    em.addEventListener('click', e=>{ if(e.target===em) closeExp(); });
    document.addEventListener('keydown', e=>{
      if(e.key==='Escape'){ $('#detailModal').hidden = true; if(!$('#expModal').hidden) closeExp(); }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
