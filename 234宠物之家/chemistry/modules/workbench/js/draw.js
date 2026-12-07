/* ===== draw.js — SVG 图形库(试剂 / 器材 / 图标) ===== */
(function(){
  'use strict';
  let gid = 0;
  const uid = (p)=> (p||'g') + (++gid);
  const esc = (s)=> String(s==null?'':s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const SUB = {'0':'\u2080','1':'\u2081','2':'\u2082','3':'\u2083','4':'\u2084','5':'\u2085','6':'\u2086','7':'\u2087','8':'\u2088','9':'\u2089'};
  function toSub(f){ // 数字下标的粗略处理(供 SVG 标签使用)
    if(!f) return '';
    return String(f).replace(/[0-9]+/g, (m, off, src)=>{
      const prev = off>0 ? src[off-1] : '';
      if(/[A-Za-z\)\]\u00b7.\u2192]/.test(prev)) return m.split('').map(c=>SUB[c]).join('');
      return m;
    });
  }
  function shrt(name){ // 缩短名称用于瓶签
    if(!name) return '';
    const keep = String(name).replace(/\((稀|浓|溶液|aq)\)/g,'').trim();
    return keep.length>7 ? keep.slice(0,6)+'…' : keep;
  }

  /* ---- 通用玻璃填充 / 渐变 ---- */
  function glassFill(){
    const id = uid('glass');
    return {id,
      def:'<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+
        '<stop offset="0" stop-color="#ffffff" stop-opacity=".9"/>'+
        '<stop offset=".45" stop-color="#e9f5fb" stop-opacity=".55"/>'+
        '<stop offset="1" stop-color="#bcd8e8" stop-opacity=".6"/></linearGradient>',
      ref:'url(#'+id+')'};
  }
  function metalGrad(c1,c2){
    const id = uid('mg');
    return {def:'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+
      '<stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>', ref:'url(#'+id+')'};
  }
  function topGloss(){
    const id = uid('tg');
    return {def:'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>', ref:'url(#'+id+')'};
  }

  const GS = '#64748b', GLASS='#9fb6c9', INK='#31465f';

  function labelLines(){ return ''; }

  /* 液体试剂瓶 */
  function bottleLiquid(color, name, formula, hex){
    const g = glassFill(), t = topGloss();
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+'">'+
      '<defs>'+g.def+t.def+'</defs>'+
      // 瓶塞
      '<rect x="43" y="6" width="14" height="10" rx="2.5" fill="#b45309" stroke="#92400e" stroke-width="1.5"/>'+
      '<rect x="45.5" y="3" width="9" height="4" rx="2" fill="#92400e"/>'+
      // 瓶身
      '<path d="M41 16 h18 v7 c0 4 3 6 7 7 c3 .8 4 3.5 4 6.5 v40 a7 7 0 0 1 -7 7 H37 a7 7 0 0 1 -7 -7 V36.5 c0-3 1-5.7 4-6.5 c4-1 7-3 7-7 z" fill="'+g.ref+'" stroke="'+GLASS+'" stroke-width="2"/>'+
      // 液体
      '<path d="M32.5 56 h35 v12 a7 7 0 0 1 -7 7 H39.5 a7 7 0 0 1 -7 -7 z" fill="'+esc(hex||color)+'"/>'+
      '<ellipse cx="50" cy="56" rx="17.5" ry="3" fill="#ffffff" opacity=".45"/>'+
      '<path d="M36 42 q5 -3 10 -1 t10 1" stroke="#ffffff" stroke-width="1.6" opacity=".8" fill="none"/>'+
      '<path d="M37.5 47 q4.5 -2.6 9 -.8 t9 .8" stroke="#ffffff" stroke-width="1.4" opacity=".55" fill="none"/>'+
      '<rect x="33" y="13" width="34" height="46" fill="'+t.ref+'"/>'+
      // 标签
      '<rect x="33.5" y="58" width="33" height="23" rx="3" fill="#fffdf5" stroke="#d8d3c0" stroke-width="1"/>'+
      '<text x="50" y="70" text-anchor="middle" font-size="9.5" font-weight="700" fill="'+INK+'">'+esc(shrt(name))+'</text>'+
      '<text x="50" y="78.5" text-anchor="middle" font-size="7.5" fill="#8a7f60">'+esc(formula?toSub(formula):'')+'</text>'+
      '</svg>';
  }
  /* 固体/粉末广口瓶 */
  function bottleSolid(color, name, formula, crystal){
    const g = glassFill(), t = topGloss();
    let content='';
    if(crystal){
      content = '<g fill="'+esc(color)+'" stroke="#ffffff" stroke-opacity=".7" stroke-width=".6">'+
        '<path d="M38 78 l3 -9 3 9z"/><path d="M48 80 l3 -11 4 11z"/><path d="M60 77 l3 -8 3 8z"/>'+
        '<path d="M42 71 l2.4 -7 2.6 7z"/><path d="M55 70 l2.2 -6.5 2.8 6.5z"/></g>';
    } else {
      content = '<path d="M33 84 h34 v-6 q0 -8 -6 -9 q0 -6 -7 -7 q0 -5 -8 -5 q-8 0 -8 5 q-7 1 -7 7 q-6 1 -6 9 z" fill="'+esc(color)+'"/>'+
        '<path d="M34 84 h32" stroke="#00000022" stroke-width="2"/>';
    }
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+'">'+
      '<defs>'+g.def+t.def+'</defs>'+
      '<rect x="40" y="5" width="20" height="9" rx="2.5" fill="#c2410c" stroke="#9a3412" stroke-width="1.4"/>'+
      '<path d="M34 14 h32 v4 a4 4 0 0 1 -4 4 H38 a4 4 0 0 1 -4 -4 z" fill="#dbe7f0" stroke="'+GLASS+'" stroke-width="1.6"/>'+
      '<path d="M30 26 h40 v50 a8 8 0 0 1 -8 8 H38 a8 8 0 0 1 -8 -8 z" fill="'+g.ref+'" stroke="'+GLASS+'" stroke-width="2"/>'+
      content+
      '<rect x="29" y="14" width="42" height="68" fill="'+t.ref+'"/>'+
      '<rect x="34" y="42" width="32" height="26" rx="3" fill="#fffdf5" stroke="#d8d3c0" stroke-width="1"/>'+
      '<text x="50" y="53" text-anchor="middle" font-size="9" font-weight="700" fill="'+INK+'">'+esc(shrt(name))+'</text>'+
      '<text x="50" y="62.5" text-anchor="middle" font-size="7.5" fill="#8a7f60">'+esc(formula?toSub(formula):'')+'</text>'+
      '</svg>';
  }
  /* 气体钢瓶 */
  function bottleGas(color, name, formula){
    const g = metalGrad('#e6edf5','#aebfcf');
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+'">'+
      '<defs>'+g.def+'</defs>'+
      '<rect x="44" y="8" width="12" height="7" rx="2" fill="#475569"/>'+
      '<rect x="47" y="15" width="6" height="9" fill="#64748b"/>'+
      '<path d="M38 24 h24 v8 c0 3 -2 4 -3 6 v32 a8 8 0 0 1 -8 8 h-2 a8 8 0 0 1 -8 -8 V38 c-1 -2 -3 -3 -3 -6 z" fill="'+g.ref+'" stroke="#64748b" stroke-width="2"/>'+
      '<ellipse cx="50" cy="24" rx="12" ry="4" fill="'+esc(color)+'"/>'+
      '<rect x="40" y="38" width="20" height="30" rx="3" fill="#fffdf5" stroke="#d8d3c0" stroke-width="1"/>'+
      '<text x="50" y="52" text-anchor="middle" font-size="8.5" font-weight="700" fill="'+INK+'">'+esc(shrt(name))+'</text>'+
      '<text x="50" y="61.5" text-anchor="middle" font-size="7.5" fill="#8a7f60">'+esc(formula?toSub(formula):'')+'</text>'+
      '<rect x="34" y="66" width="32" height="24" fill="#ffffff" opacity=".18"/>'+
      '</svg>';
  }
  /* 金属锭 */
  function metalBlock(color, name, formula){
    const g = metalGrad('#ffffff','#'+((color||'cccccc').replace('#','')));
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+'">'+
      '<defs>'+g.def+'</defs>'+
      '<rect x="24" y="46" width="52" height="26" rx="5" fill="'+g.ref+'" stroke="#334155" stroke-width="2"/>'+
      '<rect x="24" y="46" width="52" height="10" rx="5" fill="#ffffff" opacity=".55"/>'+
      '<path d="M24 46 l6 -14 h40 l6 14" fill="#e2e8f0" opacity=".9" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>'+
      '<path d="M30 32 l4 -9 h32 l4 9" fill="#cbd5e1" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>'+
      '<rect x="32" y="66" width="36" height="20" rx="3" fill="#fffdf5" stroke="#d8d3c0" stroke-width="1"/>'+
      '<text x="50" y="77" text-anchor="middle" font-size="8.5" font-weight="700" fill="'+INK+'">'+esc(shrt(name))+'</text>'+
      '<text x="50" y="84.5" text-anchor="middle" font-size="7" fill="#8a7f60">'+esc(formula?toSub(formula):'')+'</text>'+
      '</svg>';
  }
  /* 滴瓶(指示剂) */
  function dropperBottle(color, name, formula){
    const g = glassFill(), t = topGloss();
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(name)+'">'+
      '<defs>'+g.def+t.def+'</defs>'+
      '<rect x="40" y="8" width="20" height="9" rx="3.5" fill="#475569"/>'+
      '<rect x="46" y="17" width="8" height="10" fill="#cbd5e1"/>'+
      '<path d="M47 27 h6 l-1 8 h-4 z" fill="#94a3b8"/>'+
      '<path d="M41 35 h18 v4 a4 4 0 0 1 -4 4 H45 a4 4 0 0 1 -4 -4 z" fill="#dbe7f0" stroke="'+GLASS+'" stroke-width="1.4"/>'+
      '<path d="M32 47 h36 v29 a8 8 0 0 1 -8 8 H40 a8 8 0 0 1 -8 -8 z" fill="'+g.ref+'" stroke="'+GLASS+'" stroke-width="2"/>'+
      '<path d="M36 76 v-14 a14 14 0 0 1 28 0 v14 a7 7 0 0 1 -7 7 h-14 a7 7 0 0 1 -7 -7" fill="'+esc(color)+'"/>'+
      '<ellipse cx="50" cy="62" rx="14" ry="2.6" fill="#fff" opacity=".4"/>'+
      '<rect x="32" y="35" width="36" height="45" fill="'+t.ref+'"/>'+
      '<rect x="38" y="58" width="24" height="14" rx="2.5" fill="#fffdf5" stroke="#d8d3c0" stroke-width="1"/>'+
      '<text x="50" y="67.5" text-anchor="middle" font-size="6.6" font-weight="700" fill="'+INK+'">'+esc(shrt(name))+'</text>'+
      '</svg>';
  }
  function chemIcon(item){
    if(!item) return '';
    const look = item.look||'liquid';
    if(look==='gas') return bottleGas(item.colorHex||'#bae6fd', item.name, item.formula);
    if(look==='metal') return metalBlock(item.colorHex||'#cbd5e1', item.name, item.formula);
    if(look==='dropper') return dropperBottle(item.colorHex||'#f9a8d4', item.name, item.formula);
    if(look==='crystal') return bottleSolid(item.colorHex||'#bfdbfe', item.name, item.formula, true);
    if(look==='solid'||look==='powder') return bottleSolid(item.colorHex||'#e5e7eb', item.name, item.formula, false);
    return bottleLiquid(item.colorHex||'#a5f3fc', item.name, item.formula);
  }
  function chemIconKey(k){ // 用于抽屉示意
    return bottleLiquid('#a5f3fc',k,'',null);
  }
  /* ================= 器材图标 ================= */
  const G = {gs:'#94a3b8', gl:'#a7c0d6', dark:'#475569', ink:'#31465f'};
  function svgW(inner,label,w,h){ return '<svg viewBox="0 0 '+(w||100)+' '+(h||100)+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(label||'')+'">'+inner+'</svg>'; }

  function eqBeaker(){ return svgW(
    '<path d="M27 22 h46" stroke="'+G.gs+'" stroke-width="3"/>'+
    '<path d="M31 26 L41 78 a9 9 0 0 0 9 5 h0 a9 9 0 0 0 9 -5 L69 26" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M30 26 l2.4 5 M70 26 l-2.4 5" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M36 66 v8 M50 60 v14 M64 66 v8" stroke="#8aa7bd" stroke-width="2.6"/>'+
    '<path d="M34 72 l32 2 v8 a7 7 0 0 1 -7 5 h-18 a7 7 0 0 1 -7 -5 z" fill="#7dd3fc" opacity=".9"/>'+
    '<path d="M35 63 a2 2 0 0 1 4 0" stroke="#fff" fill="#fff" opacity=".6"/>','烧杯');
  }
  function eqTestTube(){ return svgW(
    '<path d="M44 10 h12 v12 M45 10 l-2 -3 M55 10 l2 -3" stroke="'+G.gs+'" stroke-width="3" fill="none"/>'+
    '<path d="M44 14 h12 v46 a10 10 0 0 1 -12 0 z" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<ellipse cx="50" cy="14" rx="6" ry="2" fill="#d7e9f4" stroke="'+G.gs+'" stroke-width="1.6"/>'+
    '<path d="M46 34 h8 v30 a6 6 0 0 1 -8 0 z" fill="#67e8f9" opacity=".85"/>'+
    '<path d="M48 30 a1.6 1.6 0 0 1 3.2 0" fill="#fff" opacity=".7"/>','试管');
  }
  function eqFlask(){ // 锥形瓶
    return svgW(
      '<rect x="43" y="14" width="14" height="13" rx="2" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
      '<path d="M43 28 C47 36 27 48 26 72 a10 10 0 0 0 10 10 h28 a10 10 0 0 0 10 -10 C74 48 53 36 57 28 z" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
      '<path d="M30 72 h40 v7 a7 7 0 0 1 -7 6 H37 a7 7 0 0 1 -7 -6 z" fill="#7dd3fc" opacity=".85"/>'+
      '<path d="M46 20 a1.6 1.6 0 0 1 3.2 0" fill="#fff" opacity=".7"/>','锥形瓶');
  }
  function eqRoundFlask(){ return svgW(
    '<rect x="43" y="10" width="14" height="13" rx="2" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M43 23 h14 l-2 8 c-4 2 -8 6 -8 13 a21 21 0 1 0 6 0 c0 -7 -4 -11 -8 -13 z" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<circle cx="50" cy="68" r="21" fill="#7dd3fc" opacity=".22"/>'+
    '<path d="M46 19 a1.6 1.6 0 0 1 3.2 0" fill="#fff" opacity=".7"/>','圆底烧瓶');
  }
  function eqFlatFlask(){ return svgW(
    '<rect x="43" y="10" width="14" height="13" rx="2" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M43 23 h14 l-2 9 c-5 3 -9 7 -9 14 v18 a8 8 0 0 1 8 8 h-8 v4 h28 v-4 h-8 a8 8 0 0 1 8 -8 V46 c0 -7 -4 -11 -9 -14 z" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<rect x="36" y="52" width="28" height="20" fill="#7dd3fc" opacity=".8"/>','平底烧瓶');
  }
  function eqJar(){ // 集气瓶
    return svgW(
      '<path d="M31 34 h38 v34 a12 12 0 0 1 -12 10 h-14 a12 12 0 0 1 -12 -10 z" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
      '<ellipse cx="50" cy="34" rx="19" ry="5" fill="#d7e9f4" stroke="'+G.gs+'" stroke-width="2"/>'+
      '<path d="M52 12 h22 M60 20 h20 M52 28 h22" stroke="'+G.gs+'" stroke-width="2.4"/>'+
      '<rect x="28" y="24" width="14" height="4" rx="1" fill="#cbd5e1" stroke="'+G.gs+'" stroke-width="1.4"/>'+
      '<path d="M44 62 v10 M56 58 v14" stroke="#8aa7bd" stroke-width="2.4"/>','集气瓶');
  }
  function eqCylinder(){ return svgW(
    '<path d="M33 22 h34 l-4 8 v40 a9 9 0 0 1 -9 8 h-8 a9 9 0 0 1 -9 -8 V30 z" fill="#eaf5fb" fill-opacity=".75" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M63 16 l5 -4 4 3 -4 7" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="1.8"/>'+
    '<ellipse cx="50" cy="22" rx="17" ry="3.4" fill="#d7e9f4" stroke="'+G.gs+'" stroke-width="1.8"/>'+
    '<path d="M38 34 h24 M38 44 h24 M38 54 h18" stroke="#8aa7bd" stroke-width="2.2"/>'+
    '<path d="M41 56 v16 a9 9 0 0 0 18 0 V56 z" fill="#67e8f9" opacity=".8"/>','量筒');
  }
  function eqVolFlask(){ return svgW(
    '<rect x="41" y="7" width="18" height="7" rx="3" fill="#475569"/>'+
    '<path d="M44 14 h12 v4 M43 20 h14 M44 24 h12 l1 4 h-14 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.2"/>'+
    '<path d="M45 28 h10 L52 42 a20 20 0 0 0 0 24 a20 20 0 1 1 0 -24 z" fill="#eaf5fb" fill-opacity=".8" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M38 62 v4 h24 v-4" stroke="#475569" stroke-width="2.4"/>'+
    '<path d="M43 66 h14 v10 a14 14 0 0 1 -14 0 z" fill="#7dd3fc" opacity=".8"/>'+
    '<path d="M50 84 a1.4 1.4 0 0 1 0 -2.2" stroke="#fff" stroke-width="1.4" opacity=".6"/>','容量瓶');
  }
  function eqDropper(){ return svgW(
    '<ellipse cx="50" cy="17" rx="13" ry="9" fill="#334155"/>'+
    '<rect x="44" y="24" width="12" height="26" rx="2" fill="#d7e9f4" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<path d="M47 50 h6 l-3 12 z" fill="#d7e9f4" stroke="'+G.gs+'" stroke-width="1.6"/>'+
    '<path d="M49 62 h2 v6" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<circle cx="50" cy="70" r="1.6" fill="#7dd3fc"/>','胶头滴管');
  }
  function eqFunnel(){ return svgW(
    '<ellipse cx="50" cy="20" rx="27" ry="6" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M30 20 L50 78 L70 20" fill="#eaf5fb" fill-opacity=".7" stroke="'+G.gs+'" stroke-width="2.6" stroke-linejoin="round"/>'+
    '<path d="M50 78 v14" stroke="'+G.gs+'" stroke-width="3"/>'+
    '<path d="M38 34 L62 34" stroke="#8aa7bd" stroke-width="2"/>','普通漏斗');
  }
  function eqLongFunnel(){ return svgW(
    '<ellipse cx="50" cy="14" rx="21" ry="4.6" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.2"/>'+
    '<path d="M34 14 L50 74 L66 14" fill="#eaf5fb" fill-opacity=".6" stroke="'+G.gs+'" stroke-width="2.4" stroke-linejoin="round"/>'+
    '<path d="M50 74 v18" stroke="'+G.gs+'" stroke-width="3"/>','长颈漏斗');
  }
  function eqSepFunnel(){ return svgW(
    '<rect x="41" y="8" width="18" height="8" rx="2" fill="#cbd5e1" stroke="'+G.gs+'" stroke-width="1.6"/>'+
    '<path d="M43 16 h14 L52 42 a20 20 0 1 0 -4 0 z" fill="#eaf5fb" fill-opacity=".8" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<rect x="45" y="66" width="10" height="6" fill="#94a3b8"/>'+
    '<path d="M50 66 v-5 M50 78 v14" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M36 63 h28 M37 61 a2 2 0 0 1 0 4" stroke="'+G.gs+'" stroke-width="2"/>','分液漏斗');
  }
  function eqDish(){ // 蒸发皿
    return svgW(
      '<path d="M24 52 h52 l-7 22 a10 10 0 0 1 -9 6 h-20 a10 10 0 0 1 -9 -6 z" fill="#f6fafd" stroke="'+G.gs+'" stroke-width="2.6"/>'+
      '<path d="M24 52 h52" stroke="'+G.gs+'" stroke-width="2.6"/>'+
      '<ellipse cx="50" cy="52" rx="26" ry="4.4" fill="#ffffff" opacity=".5"/>'+
      '<path d="M34 62 h32" stroke="#cbd5e1" stroke-width="2"/>','蒸发皿');
  }
  function eqWatch(){ return svgW(
      '<ellipse cx="50" cy="50" rx="36" ry="26" fill="#f4fbff" fill-opacity=".8" stroke="'+G.gs+'" stroke-width="2.6"/>'+
      '<path d="M24 44 q12 -10 26 -10 q14 0 26 10" stroke="#ffffff" fill="none" stroke-width="4" opacity=".9"/>','表面皿');
  }
  function eqCrucible(){ return svgW(
    '<path d="M32 66 h36 l-3 12 a8 8 0 0 1 -7 5 h-16 a8 8 0 0 1 -7 -5 z" fill="#e7ecf2" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M34 52 h32 v10 a18 18 0 0 1 -32 0 z" fill="#f6fafd" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M36 38 h28 l-3 12 h-22 z" fill="#d7dee7" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M33 68 l-5 12 M67 68 l5 12" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M42 60 q8 6 16 0" stroke="#94a3b8" fill="none" stroke-width="2"/>','坩埚');
  }

  function eqSpoon(){ // 燃烧匙
    return svgW(
      '<path d="M20 76 L74 22" stroke="#94a3b8" stroke-width="3.4" stroke-linecap="round"/>'+
      '<path d="M74 22 a6 6 0 0 1 0 9 a6 6 0 0 1 0 -9 z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>'+
      '<path d="M66 28 l8 -4" stroke="#cbd5e1" stroke-width="2.6"/>'+
      '<path d="M20 76 a5 5 0 0 0 9 0" fill="none" stroke="#c2410c" stroke-width="2"/>','燃烧匙');
  }
  function eqBurner(){ return svgW(
    '<path d="M30 78 h40 l-6 -12 h-28 z" fill="#94a3b8" stroke="#64748b" stroke-width="2"/>'+
    '<rect x="42" y="50" width="16" height="16" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>'+
    '<path d="M38 50 h24 l-2 -12 h-20 z" fill="#dbe3ea" stroke="#64748b" stroke-width="2"/>'+
    '<path d="M44 38 h12 v6 h-12 z" fill="#eab308"/>'+
    '<circle cx="50" cy="36" r="2" fill="#0f172a"/>'+
    '<path d="M50 34 q-4 -8 0 -14 q4 6 0 14" fill="#fb923c" opacity=".8"/>'+
    '<path d="M50 32 q-1.6 -5 0 -9 q1.6 4 0 9" fill="#fde047" opacity=".95"/>','酒精灯');
  }
  function eqStand(){ return svgW(
    '<rect x="18" y="84" width="64" height="7" rx="3" fill="#64748b"/>'+
    '<rect x="30" y="26" width="6" height="58" fill="#94a3b8"/>'+
    '<rect x="24" y="58" width="18" height="6" rx="2" fill="#94a3b8"/>'+
    '<rect x="40" y="55" width="26" height="5" rx="2" fill="#94a3b8"/>'+
    '<ellipse cx="66" cy="57" rx="13" ry="3.6" fill="none" stroke="#64748b" stroke-width="2.6"/>'+
    '<path d="M62 53 l-5 -7 M70 53 l5 -7" stroke="#64748b" stroke-width="2.2"/>','铁架台');
  }
  function eqTripod(){ return svgW(
    '<rect x="22" y="30" width="56" height="7" rx="3.5" fill="#94a3b8"/>'+
    '<path d="M28 37 l-8 39 M50 37 v39 M72 37 l8 39" stroke="#94a3b8" stroke-width="5.4" stroke-linecap="round"/>'+
    '<path d="M26 74 a4 4 0 0 0 8 0 M46 74 a4 4 0 0 0 8 0 M66 74 a4 4 0 0 0 8 0" fill="none" stroke="#64748b" stroke-width="2.6"/>','三脚架');
  }
  function eqGauze(){ return svgW(
    '<rect x="22" y="28" width="56" height="56" fill="#d7dee7" stroke="#64748b" stroke-width="3"/>'+
    '<path d="M22 42 h56 M22 56 h56 M22 70 h56 M36 28 v56 M50 28 v56 M64 28 v56" stroke="#94a3b8" stroke-width="1.7"/>'+
    '<path d="M22 28 L78 84 M78 28 L22 84" stroke="#64748b" stroke-width="2.4"/>','石棉网');
  }
  function eqTubeClamp(){ return svgW(
    '<rect x="26" y="20" width="8" height="66" rx="3" fill="#a16207"/>'+
    '<path d="M34 40 l10 -12 a4 4 0 0 1 6 1 l2 3 a4 4 0 0 1 -1 6 l-13 8" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M30 42 h8 v6 h-8 z" fill="#b45309"/>'+
    '<rect x="52" y="58" width="22" height="9" rx="4" fill="#94a3b8" stroke="#64748b" stroke-width="1.6"/>','试管夹');
  }
  function eqTongs(){ return svgW(
    '<path d="M30 84 C34 60 40 52 62 34 M24 84 C28 60 36 50 66 30" fill="none" stroke="#94a3b8" stroke-width="3.4" stroke-linecap="round"/>'+
    '<path d="M62 34 l6 -5 M66 30 l8 -4" stroke="#94a3b8" stroke-width="3.6" stroke-linecap="round"/>'+
    '<path d="M34 80 a5 5 0 0 0 9 -1 M28 80 a5 5 0 0 1 8 -1" fill="none" stroke="#64748b" stroke-width="2.4"/>','坩埚钳');
  }
  function eqForceps(){ return svgW(
    '<path d="M34 16 L76 70 M66 16 L42 78" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>'+
    '<path d="M76 70 l4 6 M42 78 l-2 6" stroke="#94a3b8" stroke-width="3.6" stroke-linecap="round"/>'+
    '<path d="M40 34 L60 24 M46 20 L30 32" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M34 16 a4 4 0 0 0 -2 5 M66 16 a4 4 0 0 1 2 5" fill="none" stroke="#64748b" stroke-width="2"/>','镊子');
  }
  function eqSpatula(){ return svgW(
    '<rect x="22" y="30" width="56" height="7" rx="3.5" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M78 33 v8 a4 4 0 0 1 -4 4 h-10 v-16 h10 a4 4 0 0 1 4 4 z" fill="#dbe3ea" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M36 26 l-12 -6 a3 3 0 0 0 -4 1" fill="none" stroke="#94a3b8" stroke-width="3.4" stroke-linecap="round"/>','药匙');
  }
  function eqMortar(){ return svgW(
    '<path d="M20 62 h60 l-6 16 a9 9 0 0 1 -8 6 H34 a9 9 0 0 1 -8 -6 z" fill="#e7ecf2" stroke="#94a3b8" stroke-width="2.6"/>'+
    '<path d="M20 62 h60" stroke="#94a3b8" stroke-width="2.6"/>'+
    '<path d="M66 14 l-4 8 8 8 -8 8 6 6 14 -16 z" fill="#cbd5e1" stroke="#64748b" stroke-width="2.2"/>'+
    '<path d="M38 56 q14 12 28 0" stroke="#94a3b8" fill="none" stroke-width="2"/>','研钵');
  }
  function eqRod(){ return svgW(
    '<rect x="14" y="46" width="72" height="8" rx="4" fill="#eaf5fb" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M20 46 h60 v3 a4 4 0 0 1 -8 0" stroke="#fff" fill="#fff" opacity=".85" stroke-width="3"/>','玻璃棒');
  }
  function eqThermo(){ return svgW(
    '<rect x="46" y="14" width="8" height="54" rx="4" fill="#fff" stroke="#94a3b8" stroke-width="2"/>'+
    '<circle cx="50" cy="76" r="9" fill="#ef4444" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M48 22 h6 M48 30 h4 M48 38 h6 M48 46 h4 M48 54 h6 M48 62 h4" stroke="#cbd5e1" stroke-width="2.2"/>'+
    '<path d="M50 66 v9" stroke="#b91c1c" stroke-width="2.4"/>','温度计');
  }
  function eqBalance(){ return svgW(
    '<path d="M38 86 h24" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>'+
    '<rect x="46" y="66" width="8" height="20" fill="#94a3b8"/>'+
    '<rect x="24" y="36" width="52" height="5" rx="2.5" fill="#94a3b8"/>'+
    '<path d="M34 41 v8 M66 41 v8" stroke="#94a3b8" stroke-width="2.4"/>'+
    '<ellipse cx="26" cy="54" rx="13" ry="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2.2"/>'+
    '<ellipse cx="74" cy="54" rx="13" ry="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2.2"/>'+
    '<path d="M39 54 q11 7 22 0 M61 54 q-11 7 -22 0" stroke="#94a3b8" fill="none" stroke-width="1.8"/>','托盘天平');
  }
  function eqTrough(){ return svgW(
    '<rect x="20" y="40" width="60" height="34" rx="6" fill="#d9f1fb" stroke="#94a3b8" stroke-width="2.6"/>'+
    '<path d="M20 46 h60 M24 40 a6 6 0 0 1 6 -6 h44 a6 6 0 0 1 6 6" fill="#bfe9f7" stroke="#94a3b8" stroke-width="2.2"/>'+
    '<path d="M24 40 a6 6 0 0 1 6 -6" stroke="#fff" fill="none" stroke-width="2" opacity=".8"/>','水槽');
  }
  function eqWashBottle(){ return svgW(
    '<path d="M30 60 h40 v14 a9 9 0 0 1 -9 9 H39 a9 9 0 0 1 -9 -9 z" fill="#f97316" stroke="#c2410c" stroke-width="2.4"/>'+
    '<rect x="38" y="42" width="24" height="18" rx="4" fill="#fb923c"/>'+
    '<path d="M44 42 v-8 h12 v8" fill="#f97316" stroke="#c2410c" stroke-width="2"/>'+
    '<path d="M50 34 c-6 0 -10 -4 -6 -8 a8 8 0 0 1 12 0 c4 4 0 8 -6 8" fill="none" stroke="#c2410c" stroke-width="3"/>'+
    '<path d="M34 54 v6 h32 v-6" fill="#fff" opacity=".4"/>','洗瓶');
  }
  function eqDryTube(){ return svgW(
    '<path d="M26 34 v24 a24 24 0 0 0 48 0 V34" fill="none" stroke="#94a3b8" stroke-width="7"/>'+
    '<path d="M26 34 v24 a24 24 0 0 0 48 0 V34" fill="none" stroke="#eaf5fb" stroke-width="4.4"/>'+
    '<circle cx="26" cy="30" r="5" fill="#d9e7f2" stroke="#94a3b8" stroke-width="2"/>'+
    '<circle cx="74" cy="30" r="5" fill="#d9e7f2" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M50 50 a10 10 0 0 1 0 14 M42 52 a18 18 0 0 1 0 10 M58 52 a18 18 0 0 0 0 10" stroke="#cbd5e1" stroke-width="3" fill="none"/>','U形干燥管');
  }
  function eqTubeRack(){ return svgW(
    '<rect x="20" y="70" width="60" height="7" rx="3" fill="#b45309"/>'+
    '<rect x="24" y="77" width="6" height="9" fill="#92400e"/><rect x="70" y="77" width="6" height="9" fill="#92400e"/>'+
    '<rect x="30" y="30" width="40" height="5" rx="2" fill="#b45309"/>'+
    '<path d="M36 35 h7 v26 a5 5 0 0 1 -7 0 z M52 35 h7 v24 a5 5 0 0 1 -7 0 z M44 30 h10 v22" fill="#eaf5fb" opacity=".9" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M28 35 h44 M50 70 a3 3 0 0 1 -6 0" stroke="#94a3b8" stroke-width="2"/>','试管架');
  }
  function eqGeneric(){ return svgW(
    '<rect x="24" y="24" width="52" height="52" rx="12" fill="#eaf5fb" stroke="#94a3b8" stroke-width="2.6"/>'+
    '<path d="M38 50 l8 10 10 -16 10 12" fill="none" stroke="#67e8f9" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>','器材');
  }
  const EQUIP_DRAW = {
    beaker:eqBeaker, testtube:eqTestTube, flask:eqFlask, roundflask:eqRoundFlask,
    flatflask:eqFlatFlask, jar:eqJar, cylinder:eqCylinder, volflask:eqVolFlask,
    dropper:eqDropper, funnel:eqFunnel, longfunnel:eqLongFunnel, sepfunnel:eqSepFunnel,
    dish:eqDish, watch:eqWatch, crucible:eqCrucible, spoon:eqSpoon, burner:eqBurner,
    stand:eqStand, tripod:eqTripod, gauze:eqGauze, tubeclamp:eqTubeClamp, tongs:eqTongs,
    forceps:eqForceps, spatula:eqSpatula, mortar:eqMortar, rod:eqRod, thermometer:eqThermo,
    balance:eqBalance, trough:eqTrough, washbottle:eqWashBottle, drytube:eqDryTube,
    tuberack:eqTubeRack, generic:eqGeneric
  };
  const EQUIP_EXTRA = {};
  function equipIcon(item){
    const key = (item&&item.icon)||'generic';
    const fn = EQUIP_DRAW[key] || EQUIP_EXTRA[key] || eqGeneric;
    return fn();
  }

  /* ================= 小导航图标(线性) ================= */
  const IC = '#currentColor';
  function navIcon(name){
    let p='';
    if(name==='search') p='<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>';
    else if(name==='x') p='<path d="M18 6 6 18M6 6l12 12"/>';
    else if(name==='box') p='<path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/>';
    else if(name==='flask') p='<path d="M9 3h6"/><path d="M10 3v5.5L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M7.5 14h9"/>';
    else if(name==='lab') p='<path d="M8 2h8"/><path d="M9 2v6L4.2 18.1A2 2 0 0 0 6 21h12a2 2 0 0 0 1.8-2.9L15 8V2"/><path d="M7 15h10"/>';
    else if(name==='play') p='<polygon points="6 3 20 12 6 21 6 3"/>';
    else if(name==='pause') p='<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
    else if(name==='back') p='<polyline points="15 18 9 12 15 6"/>';
    else if(name==='fwd') p='<polyline points="9 18 15 12 9 6"/>';
    else if(name==='playfwd') p='<polygon points="5 3 19 12 5 21 5 3"/><rect x="19" y="3" width="2.4" height="18"/>';
    else if(name==='info') p='<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>';
    else if(name==='danger') p='<path d="m10.3 3.9-8.2 14a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3l-8.2-14a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>';
    else if(name==='book') p='<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>';
    else if(name==='table') p='<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>';
    else if(name==='bulb') p='<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>';
    else if(name==='target') p='<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>';
    else p='<circle cx="12" cy="12" r="10"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
  }
  function applyNavIcons(root){
    (root||document).querySelectorAll('[data-navicon]').forEach(el=>{
      el.innerHTML = navIcon(el.getAttribute('data-navicon'));
    });
  }
  function thumbFor(item){
    if(!item) return '';
    if(item.kind==='chemical') return chemIcon(item);
    if(item.kind==='equipment') return equipIcon(item);
    return eqGeneric();
  }
  window.Draw = { chemIcon, equipIcon, thumbFor, navIcon, applyNavIcons, toSub, esc, svgW: svgW, G: G, addEquipIcon:function(k,f){ EQUIP_EXTRA[k]=f; } };
})();

/* 第二批图标(在 Draw 定义后注册,复用内部图形助手) */
const svgW = window.Draw.svgW;
const G = window.Draw.G;

  /* ===== 第二批器材图标 ===== */
  function eqBurette(){ return svgW(
    '<rect x="44" y="16" width="12" height="8" fill="#cbd5e1"/>'+
    '<path d="M41 24 h18 v34 l-2 3 h-14 l-2 -3 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.2"/>'+
    '<path d="M41 24 h18 v12 h-18 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="1.6"/>'+
    '<path d="M44 30 h12 M44 34 h12" stroke="#8aa7bd" stroke-width="1.6"/>'+
    '<path d="M50 61 v5 h4 l-1 6 h-6 l-1 -6 h4 z" fill="#94a3b8"/>'+
    '<path d="M47 72 h6 v10" stroke="#94a3b8" stroke-width="3"/>'+
    '<path d="M43 58 h14" stroke="#64748b" stroke-width="3"/>'+
    '<path d="M45 38 h10 M45 43 h6 M45 48 h10" stroke="#8aa7bd" stroke-width="1.6"/>'+
    '<path d="M46 26 a1.4 1.4 0 0 1 2.6 0" fill="#fff" opacity=".8"/>','滴定管');
  }
  function eqPipette(){ return svgW(
    '<path d="M46 14 h8 v14 h-8 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<ellipse cx="50" cy="14" rx="6" ry="2.4" fill="#d7e9f4" stroke="'+G.gs+'" stroke-width="1.4"/>'+
    '<path d="M42 28 h16 c4 8 8 14 8 24 c0 12 -8 20 -16 20 c-8 0 -16 -8 -16 -20 c0 -10 4 -16 8 -24 z" fill="#eaf5fb" opacity=".8" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M50 46 v-6" stroke="#cbd5e1" stroke-width="2"/>'+
    '<path d="M44 38 h12 M44 42 h12" stroke="#8aa7bd" stroke-width="1.4"/>'+
    '<path d="M50 72 v16" stroke="'+G.gs+'" stroke-width="3"/>','移液管');
  }
  function eqBulb(){ return svgW(
    '<path d="M28 40 c-14 0 -16 26 0 34 c10 5 10 14 4 20 l8 2 c10 -8 10 -28 -12 -34 c-6 -2 -6 -22 0 -22 z" fill="#ef4444" stroke="#b91c1c" stroke-width="2.4"/>'+
    '<path d="M36 40 h34 c10 0 10 20 0 20 h-16" fill="none" stroke="#ef4444" stroke-width="6"/>'+
    '<circle cx="36" cy="30" r="8" fill="#ef4444" stroke="#b91c1c" stroke-width="2"/>'+
    '<path d="M60 50 h8" stroke="#b91c1c" stroke-width="2.4"/>','洗耳球');
  }
  function eqRing(){ return svgW(
    '<rect x="18" y="80" width="64" height="8" rx="3" fill="#64748b"/>'+
    '<rect x="30" y="24" width="6" height="56" fill="#94a3b8"/>'+
    '<ellipse cx="66" cy="46" rx="24" ry="7" fill="none" stroke="#64748b" stroke-width="5"/>'+
    '<rect x="58" y="40" width="16" height="6" fill="#94a3b8"/>'+
    '<path d="M52 30 l-8 -12" stroke="#94a3b8" stroke-width="5"/>','铁圈');
  }
  function eqStandClamp(){ return svgW(
    '<rect x="14" y="78" width="72" height="8" rx="3" fill="#64748b"/>'+
    '<rect x="28" y="20" width="7" height="58" fill="#94a3b8"/>'+
    '<path d="M35 30 h20 v10 h-20 z" fill="#94a3b8"/>'+
    '<path d="M55 26 c18 -4 22 16 4 20 c-8 2 -16 -2 -18 -8" fill="none" stroke="#64748b" stroke-width="4"/>'+
    '<circle cx="60" cy="42" r="4" fill="#475569"/>','铁夹');
  }
  function eqClayTri(){ return svgW(
    '<path d="M50 16 L88 78 H12 Z" fill="none" stroke="#94a3b8" stroke-width="6" stroke-linejoin="round"/>'+
    '<path d="M36 30 L64 30" stroke="#cbd5e1" stroke-width="3"/>'+
    '<path d="M64 30 v30 h-28" stroke="#cbd5e1" stroke-width="3"/>','泥三角');
  }
  function eqSpot(){ return svgW(
    '<rect x="16" y="30" width="68" height="46" rx="8" fill="#fff" stroke="'+G.gs+'" stroke-width="3"/>'+
    '<ellipse cx="34" cy="53" rx="8" ry="7" fill="#e2e8f0" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<ellipse cx="50" cy="53" rx="8" ry="7" fill="#e2e8f0" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<ellipse cx="66" cy="53" rx="8" ry="7" fill="#e2e8f0" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<ellipse cx="34" cy="53" rx="3" ry="2.6" fill="#7dd3fc"/><ellipse cx="66" cy="53" rx="3" ry="2.6" fill="#fda4af"/>','点滴板');
  }
  function eqBrush(){ return svgW(
    '<rect x="30" y="18" width="12" height="52" rx="5" fill="#c2410c"/>'+
    '<path d="M34 66 c14 6 20 16 12 22 c-10 8 -22 -6 -16 -16 z" fill="#fcd34d"/>'+
    '<path d="M32 70 c4 4 4 8 0 10" stroke="#d97706" stroke-width="2" fill="none"/>'+
    '<path d="M60 22 l8 34 -8 0 -8 -34 z" fill="#64748b"/>','试管刷');
  }
  function eqCondenser(){ return svgW(
    '<rect x="14" y="26" width="72" height="46" rx="9" fill="#eaf5fb" opacity=".6" stroke="'+G.gs+'" stroke-width="3"/>'+
    '<path d="M20 26 a9 9 0 0 1 5 -4 h50 a9 9 0 0 1 5 4" fill="none" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<path d="M24 12 h8 v10 h-8 z M68 76 h8 v-10 h-8 z" fill="#93c5fd"/>'+
    '<path d="M14 38 h72 M14 60 h72" stroke="#fff" stroke-width="2" opacity=".5"/>'+
    '<path d="M34 28 v42 M50 28 v42" stroke="#b6d4e4" stroke-width="2"/>'+
    '<path d="M36 40 q6 8 0 16 M52 40 q6 8 0 16" stroke="#7fa3bf" fill="none" stroke-width="2.4"/>','冷凝管');
  }
  function eqDistHead(){ return svgW(
    '<rect x="40" y="14" width="20" height="8" fill="#cbd5e1"/>'+
    '<path d="M44 22 h12 v26 h-12 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M50 48 l14 18 h8 v-6 h-6 l-12 -14 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<rect x="20" y="66" width="60" height="14" rx="5" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M50 22 v4" stroke="#7fa3bf" stroke-width="2"/>','蒸馏头');
  }
  function eqAdapter(){ return svgW(
    '<path d="M34 30 h32 v8 h-22 v44 h-10 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M34 30 v-10 h44 v54 h-10 v-44 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M58 72 h20" stroke="'+G.gs+'" stroke-width="3"/>','接液管');
  }
  function eqBuchner(){ return svgW(
    '<rect x="28" y="20" width="44" height="24" rx="4" fill="#f3ead9" stroke="#a16207" stroke-width="2.4"/>'+
    '<path d="M32 44 h36 l-10 28 h-16 z" fill="#f3ead9" stroke="#a16207" stroke-width="2.4"/>'+
    '<path d="M42 72 h16 v16" stroke="#a16207" stroke-width="4"/>'+
    '<path d="M32 38 h36" stroke="#94a3b8" stroke-width="2.4"/>'+
    '<circle cx="66" cy="32" r="3" fill="#cbd5e1"/>','布氏漏斗');
  }
  function eqFilterFlask(){ return svgW(
    '<rect x="42" y="16" width="16" height="16" rx="3" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M46 34 h8 l-2 16 c-2 4 -18 10 -20 22 a8 8 0 0 0 8 8 h36 a8 8 0 0 0 8 -8 c-2 -12 -18 -18 -20 -22 z" fill="#eaf5fb" opacity=".85" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M66 50 h20 v8 a6 6 0 0 1 -6 4 h-12" fill="none" stroke="'+G.gs+'" stroke-width="2.6"/>','抽滤瓶');
  }
  function eqSoxhlet(){ return svgW(
    '<rect x="42" y="12" width="16" height="10" fill="#cbd5e1"/>'+
    '<rect x="44" y="22" width="12" height="20" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<rect x="30" y="42" width="40" height="30" rx="6" fill="#eaf5fb" opacity=".9" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M70 42 v34 a10 10 0 0 1 -20 0" fill="none" stroke="#7fa3bf" stroke-width="3"/>'+
    '<path d="M50 72 a10 10 0 0 1 -10 -8" fill="none" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M30 62 h14" stroke="#cbd5e1" stroke-width="3"/>','索氏提取器');
  }
  function eqTlc(){ return svgW(
    '<rect x="26" y="18" width="48" height="64" rx="4" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M28 66 h44" stroke="#94a3b8" stroke-width="2"/>'+
    '<circle cx="42" cy="46" r="3" fill="#f59e0b"/><circle cx="52" cy="42" r="3" fill="#7c3aed"/><circle cx="62" cy="49" r="3" fill="#dc2626"/>'+
    '<circle cx="49" cy="30" r="6" fill="#a5f3fc" opacity=".7"/>','薄层色谱板');
  }
  function eqDesiccator(){ return svgW(
    '<path d="M30 70 h40 v-6 h-40 z" fill="#94a3b8"/>'+
    '<path d="M24 64 h52 v20 a6 6 0 0 1 -6 6 H30 a6 6 0 0 1 -6 -6 z" fill="#eaf5fb" opacity=".85" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M24 58 h52 v6 H24 z" fill="#dbe7f0" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<path d="M28 34 h44 v22 h-44 z" fill="#eaf5fb" opacity=".5" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M50 22 v12 M44 18 h12 v8 h-12 z" fill="#dbe7f0" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<path d="M36 46 h8 M52 46 h12" stroke="#cbd5e1" stroke-width="2"/>','干燥器');
  }
  function eqABalan(){ return svgW(
    '<rect x="16" y="30" width="68" height="52" rx="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<rect x="24" y="40" width="36" height="14" rx="3" fill="#0f172a"/>'+
    '<text x="42" y="50.5" text-anchor="middle" font-size="9" fill="#7dd3fc" font-family="monospace">0.0000</text>'+
    '<path d="M70 44 h12 M76 44 v14 h6 M70 58 h12" stroke="#94a3b8" stroke-width="3"/>'+
    '<path d="M52 40 v18" stroke="#cbd5e1" stroke-width="2"/>','电子分析天平');
  }
  function eqPhMeter(){ return svgW(
    '<rect x="18" y="30" width="50" height="44" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="2.4"/>'+
    '<rect x="24" y="38" width="26" height="10" rx="2" fill="#0f172a"/><text x="37" y="45.6" text-anchor="middle" font-size="8.5" fill="#7dd3fc" font-family="monospace">pH</text>'+
    '<circle cx="40" cy="56" r="4" fill="#475569"/>'+
    '<path d="M68 40 h18 v30 a8 8 0 0 1 -8 8 h-4" fill="none" stroke="#475569" stroke-width="3"/>'+
    '<path d="M74 60 v18" stroke="#475569" stroke-width="3"/><circle cx="74" cy="82" r="4" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>','pH计');
  }
  function eqConduct(){ return svgW(
    '<rect x="16" y="26" width="52" height="40" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="2.4"/>'+
    '<text x="42" y="48" text-anchor="middle" font-size="10" fill="#334155" font-family="monospace">mS/cm</text>'+
    '<path d="M68 46 h10 v26 M78 46 h0 M90 46 v26" stroke="#64748b" stroke-width="3"/>'+
    '<rect x="86" y="72" width="8" height="10" fill="#cbd5e1"/>','电导率仪');
  }
  function eqUv(){ return svgW(
    '<rect x="16" y="22" width="68" height="56" rx="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<rect x="30" y="32" width="30" height="36" rx="4" fill="#0f172a"/>'+
    '<rect x="36" y="52" width="18" height="8" fill="#a5f3fc" opacity=".9"/>'+
    '<circle cx="70" cy="40" r="3" fill="#16a34a"/><circle cx="70" cy="50" r="3" fill="#f59e0b"/>'+
    '<text x="78" y="68" font-size="9" fill="#334155" font-family="monospace">UV-Vis</text>','分光光度计');
  }
  function eqGoggles(){ return svgW(
    '<path d="M22 46 c-8 -14 6 -26 18 -20 c2 -8 18 -8 20 0 c12 -6 26 6 18 20 c-4 7 -8 12 -14 12 h-28 c-6 0 -10 -5 -14 -12 z" fill="none" stroke="#475569" stroke-width="4"/>'+
    '<ellipse cx="50" cy="42" rx="9" ry="7" fill="#a5f3fc" opacity=".7" stroke="#334155" stroke-width="2"/>'+
    '<path d="M22 46 l-12 -6 M78 46 l12 -6" stroke="#475569" stroke-width="4"/>','护目镜');
  }
  function eqGloves(){ return svgW(
    '<path d="M52 12 v30 a6 6 0 0 1 -4 5 v6 l-16 4 c-4 1 -6 -1 -5 -5 l2 -10 a6 6 0 0 1 -6 -8 l-3 -12 c-1 -4 1 -7 5 -6 l16 3 c1 -6 4 -10 9 -9 z" fill="#fbbf24" stroke="#b45309" stroke-width="2.6"/>'+
    '<path d="M48 16 l-14 -3" stroke="#b45309" stroke-width="2"/>'+
    '<path d="M64 24 c14 2 20 12 16 22 l-14 30 c-2 4 -8 4 -9 0 l-8 -24" fill="none" stroke="#fbbf24" stroke-width="7" stroke-linecap="round"/>','防护手套');
  }
  function eqCoat(){ return svgW(
    '<path d="M30 14 l14 -2 c2 4 4 6 6 6 s4 -2 6 -6 l14 2 -2 74 h-10 v-8 l-8 8 h-10 l-8 -8 v8 h-10 z" fill="#fff" stroke="#94a3b8" stroke-width="2.6"/>'+
    '<path d="M30 40 h40 M38 48 v36 M62 48 v36" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M36 18 l-6 -4 M64 18 l6 -4" stroke="#94a3b8" stroke-width="2"/>','实验服');
  }
  function eqExtinguisher(){ return svgW(
    '<rect x="36" y="26" width="28" height="54" rx="6" fill="#dc2626" stroke="#991b1b" stroke-width="2.6"/>'+
    '<path d="M50 26 v-8 h8" stroke="#991b1b" stroke-width="4"/>'+
    '<rect x="38" y="70" width="24" height="14" fill="#ef4444"/>'+
    '<path d="M42 34 h16 M42 40 h16 M42 46 h16 M42 52 h10" stroke="#fecaca" stroke-width="2"/>'+
    '<rect x="30" y="22" width="14" height="6" rx="2" fill="#991b1b"/>','灭火器');
  }
  function eqEyewash(){ return svgW(
    '<path d="M22 62 h56 v8 h-56 z" fill="#94a3b8"/>'+
    '<path d="M30 46 h40 v16 h-40 z" fill="#93c5fd" opacity=".8" stroke="#64748b" stroke-width="2.4"/>'+
    '<path d="M42 42 v6 M50 42 v6 M58 42 v6 M36 46 l-6 8 M46 46 l-4 10 M54 46 l4 10 M64 46 l6 8" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>','洗眼器');
  }
  function eqKipp(){ return svgW(
    '<path d="M42 16 a8 8 0 0 1 16 0 v8 h10 l-4 10 h-28 l-4 -10 h10 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M44 42 c0 -8 12 -8 12 0 l4 20 a10 10 0 0 1 -20 0 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M36 62 h28 v8 h-28 z" fill="#dbe7f0" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<path d="M50 62 v10 M50 84 l4 8 h-8 z" stroke="'+G.gs+'" stroke-width="3"/>'+
    '<path d="M28 72 v10 a14 14 0 0 0 4 9" fill="none" stroke="'+G.gs+'" stroke-width="3"/>'+
    '<path d="M38 30 h24" stroke="#94a3b8" stroke-width="2"/>','启普发生器');
  }
  Draw.addEquipIcon('burette',eqBurette); Draw.addEquipIcon('pipette',eqPipette); Draw.addEquipIcon('bulb',eqBulb);
  Draw.addEquipIcon('ring',eqRing); Draw.addEquipIcon('standclamp',eqStandClamp); Draw.addEquipIcon('claytri',eqClayTri);
  Draw.addEquipIcon('spotplate',eqSpot); Draw.addEquipIcon('brush',eqBrush); Draw.addEquipIcon('condenser',eqCondenser);
  Draw.addEquipIcon('disthead',eqDistHead); Draw.addEquipIcon('adapter',eqAdapter); Draw.addEquipIcon('buchner',eqBuchner);
  Draw.addEquipIcon('filterflask',eqFilterFlask); Draw.addEquipIcon('soxhlet',eqSoxhlet); Draw.addEquipIcon('tlc',eqTlc);
  Draw.addEquipIcon('desiccator',eqDesiccator); Draw.addEquipIcon('abalan',eqABalan); Draw.addEquipIcon('phmeter',eqPhMeter);
  Draw.addEquipIcon('conduct',eqConduct); Draw.addEquipIcon('uv',eqUv); Draw.addEquipIcon('goggles',eqGoggles);
  Draw.addEquipIcon('gloves',eqGloves); Draw.addEquipIcon('coat',eqCoat); Draw.addEquipIcon('extinguisher',eqExtinguisher);
  Draw.addEquipIcon('eyewash',eqEyewash); Draw.addEquipIcon('kipp',eqKipp);

  /* ===== 第三批器材图标(大学仪器/耗材) ===== */
  function eqBottle(){ return svgW(
    '<rect x="43" y="14" width="14" height="10" rx="3" fill="#b45309"/>'+
    '<path d="M40 24 h20 v6 c0 5 6 6 6 14 v28 a8 8 0 0 1 -8 8 H42 a8 8 0 0 1 -8 -8 V44 c0 -8 6 -9 6 -14 z" fill="#eaf5fb" opacity=".8" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M36 54 h28 v18 a8 8 0 0 1 -8 8 h-12 a8 8 0 0 1 -8 -8 z" fill="#a5d8f0" opacity=".7"/>'+
    '<rect x="38" y="62" width="24" height="18" rx="3" fill="#fffdf5" stroke="#d8d3c0" stroke-width="1.4"/>'+
    '<text x="50" y="74" text-anchor="middle" font-size="9" fill="#475569" font-weight="700">试剂</text>','试剂瓶');
  }
  function eqPaper(){ return svgW(
    '<path d="M26 20 h36 v44 a10 10 0 0 1 -10 10 H26 z" fill="#fff" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<path d="M62 20 l-12 6 v10 l12 -6" fill="#eef4f8" stroke="'+G.gs+'" stroke-width="1.6"/>'+
    '<path d="M32 34 h24 M32 42 h24 M32 50 h16" stroke="#93b4cc" stroke-width="2"/>'+
    '<circle cx="68" cy="30" r="5" fill="#a5f3fc" stroke="#0e7490" stroke-width="1.4"/>','滤纸/试纸');
  }
  function eqRubber(){ return svgW(
    '<rect x="18" y="44" width="64" height="14" rx="7" fill="#334155" stroke="#0f172a" stroke-width="2"/>'+
    '<rect x="18" y="47" width="64" height="4" fill="#ffffff" opacity=".2"/>'+
    '<path d="M14 44 a4 4 0 0 0 0 14 M86 44 a4 4 0 0 1 0 14" fill="none" stroke="#334155" stroke-width="6"/>','橡胶管');
  }
  function eqStirBar(){ return svgW(
    '<rect x="22" y="46" width="56" height="12" rx="6" fill="#cbd5e1" stroke="#64748b" stroke-width="2.4"/>'+
    '<rect x="22" y="48" width="56" height="4" fill="#fff" opacity=".5"/>'+
    '<path d="M30 36 q-6 0 -6 -6 q0 -6 6 -6 M34 64 q6 0 6 6 q0 6 -6 6 M70 30 q-6 0 -6 -6 M66 70 q6 0 6 6" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>','磁力搅拌子');
  }
  function eqCapillary(){ return svgW(
    '<rect x="44" y="14" width="10" height="62" rx="5" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M49 76 a5 5 0 0 1 -5 -4" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<rect x="47" y="26" width="4" height="22" fill="#fde68a" opacity=".9"/>'+
    '<path d="M44 14 h10" stroke="'+G.gs+'" stroke-width="2"/>','熔点毛细管');
  }
  function eqThiele(){ return svgW(
    '<path d="M34 22 v40 a30 30 0 0 0 60 0 V22" fill="none" stroke="'+G.gs+'" stroke-width="8"/>'+
    '<path d="M34 22 v40 a30 30 0 0 0 60 0 V22" fill="none" stroke="#eaf5fb" stroke-width="5.5"/>'+
    '<path d="M74 22 v14 h16 l-6 12" fill="none" stroke="'+G.gs+'" stroke-width="7"/>'+
    '<path d="M50 40 h14 l-4 8 h-10 z" fill="#fbbf24" opacity=".9"/>'+
    '<path d="M46 62 h24 v6 h-24 z" fill="#fde68a"/>','提勒管');
  }
  function eqThermostat(){ return svgW(
    '<rect x="14" y="30" width="72" height="44" rx="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<rect x="22" y="38" width="28" height="12" rx="3" fill="#0f172a"/><text x="36" y="47" text-anchor="middle" font-size="8.5" fill="#7dd3fc" font-family="monospace">25.0</text>'+
    '<circle cx="70" cy="40" r="6" fill="#475569"/><circle cx="70" cy="56" r="6" fill="#475569"/>'+
    '<path d="M34 66 h32" stroke="#94a3b8" stroke-width="3"/>','恒温槽');
  }
  function eqVisc(){ return svgW(
    '<path d="M40 20 h8 v34 h12 v14 h-16 v14 h20 v-78 h-24" fill="none" stroke="'+G.gs+'" stroke-width="6"/>'+
    '<path d="M40 20 h8 v34 h12 v14 h-16 v14 h20 v-78 h-24" fill="none" stroke="#eaf5fb" stroke-width="3.6"/>'+
    '<path d="M56 34 h14 M56 46 h10" stroke="#94a3b8" stroke-width="3"/>'+
    '<path d="M40 20 h22" stroke="'+G.gs+'" stroke-width="5"/>','粘度计');
  }
  function eqBomb(){ return svgW(
    '<rect x="32" y="22" width="36" height="54" rx="12" fill="#e2e8f0" stroke="#475569" stroke-width="3"/>'+
    '<path d="M44 14 h12 v8 h-12 z" fill="#64748b"/>'+
    '<circle cx="50" cy="14" r="4" fill="#475569"/>'+
    '<path d="M38 40 h24 M38 52 h24" stroke="#94a3b8" stroke-width="2"/>'+
    '<rect x="24" y="76" width="52" height="10" rx="3" fill="#cbd5e1"/>','氧弹');
  }
  function eqMelt(){ return svgW(
    '<path d="M36 18 v46 a22 22 0 0 0 44 0 V18" fill="none" stroke="'+G.gs+'" stroke-width="7"/>'+
    '<path d="M50 14 h6 v64 h-6 z" fill="#ef4444" stroke="#94a3b8" stroke-width="1.6"/>'+
    '<path d="M62 30 h8 v30 h-8 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<circle cx="66" cy="26" r="3.4" fill="#fbbf24"/>'+
    '<path d="M46 20 h24" stroke="'+G.gs+'" stroke-width="3"/>','熔点仪');
  }
  function eqRotavap(){ return svgW(
    '<path d="M62 16 h20 v10 h-20 z" fill="#94a3b8"/>'+
    '<path d="M64 26 h16 v6 c2 6 8 8 8 16 v14 a8 8 0 0 1 -16 0 V48" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M40 30 h16 a6 6 0 0 1 6 6 v28 a14 14 0 0 1 -28 0 V36 a6 6 0 0 1 6 -6 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M24 70 h52 v8 h-52 z" fill="#475569"/>'+
    '<path d="M40 42 h10 v12 h-10 z M58 42 h6 v26 h-6 z" fill="#a5d8f0" opacity=".7"/>'+
    '<rect x="34" y="44" width="6" height="6" fill="#94a3b8"/>','旋转蒸发仪');
  }
  function eqColumn(){ return svgW(
    '<rect x="40" y="16" width="20" height="10" fill="#cbd5e1"/>'+
    '<rect x="36" y="26" width="28" height="52" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.6"/>'+
    '<circle cx="44" cy="40" r="3.4" fill="#93c5fd"/><circle cx="56" cy="36" r="3" fill="#c4b5fd"/><circle cx="50" cy="50" r="3.4" fill="#fcd34d"/><circle cx="46" cy="60" r="3" fill="#a7f3d0"/>'+
    '<path d="M42 78 h16 v10 h-16 z" fill="#94a3b8"/>'+
    '<path d="M50 88 v8" stroke="'+G.gs+'" stroke-width="3"/>','层析柱');
  }
  function eqUvlamp(){ return svgW(
    '<rect x="18" y="26" width="40" height="34" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<rect x="26" y="38" width="16" height="10" rx="3" fill="#0f172a"/>'+
    '<circle cx="52" cy="43" r="6" fill="#a78bfa"/>'+
    '<path d="M58 30 l14 -8 M58 40 l16 -2 M58 50 l14 6" stroke="#c4b5fd" stroke-width="3.6" stroke-linecap="round"/>'+
    '<path d="M18 70 h40 v8 h-40 z" fill="#475569"/>','紫外灯');
  }
  function eqVacuum(){ return svgW(
    '<rect x="20" y="34" width="60" height="36" rx="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<circle cx="38" cy="52" r="8" fill="#0f172a"/>'+
    '<path d="M52 44 h8 M52 52 h12 M52 60 h8" stroke="#94a3b8" stroke-width="3"/>'+
    '<path d="M80 52 h12" stroke="#64748b" stroke-width="6"/>'+
    '<path d="M20 52 H14" stroke="#64748b" stroke-width="6"/>','真空泵');
  }
  function eqHotplate(){ return svgW(
    '<rect x="18" y="52" width="64" height="22" rx="5" fill="#64748b"/>'+
    '<rect x="24" y="46" width="52" height="8" rx="3" fill="#94a3b8"/>'+
    '<path d="M40 46 v-8 a10 10 0 0 1 20 0 v8" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.4"/>'+
    '<path d="M44 30 h12 l6 8 h-24 z" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2"/>'+
    '<rect x="42" y="30" width="16" height="12" fill="#fca5a5" opacity=".9"/>'+
    '<circle cx="50" cy="38" r="5" fill="#334155"/>'+
    '<circle cx="26" cy="66" r="4" fill="#f59e0b"/><circle cx="74" cy="66" r="4" fill="#f59e0b"/>','磁力加热搅拌器');
  }
  function eqMantle(){ return svgW(
    '<path d="M30 40 a20 20 0 0 1 40 0 v18 a20 20 0 0 1 -40 0 z" fill="#f59e0b" stroke="#b45309" stroke-width="2.6"/>'+
    '<path d="M36 52 v-8 a14 14 0 0 1 28 0 v8" fill="#fb923c" stroke="#b45309" stroke-width="1.6"/>'+
    '<path d="M24 30 h52 M24 34 h52" stroke="#334155" stroke-width="3"/>'+
    '<path d="M34 22 l14 -6 a4 4 0 0 1 4 0 l14 6" fill="none" stroke="#334155" stroke-width="4"/>','电热套');
  }
  function eqOven(){ return svgW(
    '<rect x="22" y="24" width="56" height="58" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<rect x="28" y="30" width="44" height="46" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>'+
    '<path d="M30 42 h40 M30 56 h40 M30 70 h40" stroke="#cbd5e1" stroke-width="2"/>'+
    '<rect x="30" y="36" width="12" height="6" fill="#a5d8f0"/><rect x="46" y="50" width="12" height="6" fill="#fcd34d"/><rect x="34" y="64" width="10" height="6" fill="#bef264"/>'+
    '<circle cx="72" cy="76" r="4" fill="#94a3b8"/>','干燥箱');
  }
  function eqFurnace(){ return svgW(
    '<rect x="22" y="34" width="56" height="44" rx="6" fill="#57534e" stroke="#292524" stroke-width="3"/>'+
    '<rect x="30" y="42" width="26" height="28" fill="#1c1917"/>'+
    '<path d="M62 44 h10 M62 50 h10 M62 56 h10" stroke="#ef4444" stroke-width="3"/>'+
    '<path d="M44 20 h12 v14 h-12 z" fill="#78716c"/>'+
    '<path d="M56 20 c10 -4 18 6 24 0" fill="none" stroke="#94a3b8" stroke-width="3"/>','马弗炉');
  }
  function eqRefract(){ return svgW(
    '<rect x="18" y="40" width="64" height="34" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="2.6"/>'+
    '<path d="M44 44 L36 68 h26 L58 44 h10 z" fill="#93c5fd" opacity=".85" stroke="#2563eb" stroke-width="1.6"/>'+
    '<path d="M26 24 h12 a6 6 0 0 1 6 6 v8 h-18 v-8 a6 6 0 0 1 6 -6 z" fill="#475569"/>'+
    '<path d="M70 48 l12 -8" stroke="#64748b" stroke-width="4"/>','阿贝折射仪');
  }
  function eqPolar(){ return svgW(
    '<rect x="24" y="34" width="52" height="26" rx="10" fill="#eaf5fb" stroke="'+G.gs+'" stroke-width="2.8"/>'+
    '<rect x="30" y="42" width="40" height="10" rx="4" fill="#a5d8f0" opacity=".7"/>'+
    '<circle cx="24" cy="47" r="12" fill="#e2e8f0" stroke="#64748b" stroke-width="2.4"/><circle cx="76" cy="47" r="12" fill="#e2e8f0" stroke="#64748b" stroke-width="2.4"/>'+
    '<path d="M20 40 l8 14 M28 54 l-8 14 M76 40 l-8 14 M68 54 l8 14" stroke="#94a3b8" stroke-width="2"/>','旋光仪');
  }
  Draw.addEquipIcon('bottle',eqBottle); Draw.addEquipIcon('paper',eqPaper);
  Draw.addEquipIcon('rubber',eqRubber); Draw.addEquipIcon('stirbar',eqStirBar);
  Draw.addEquipIcon('capillary',eqCapillary); Draw.addEquipIcon('thiele',eqThiele);
  Draw.addEquipIcon('thermostat',eqThermostat); Draw.addEquipIcon('visc',eqVisc);
  Draw.addEquipIcon('bomb',eqBomb); Draw.addEquipIcon('melt',eqMelt);
  Draw.addEquipIcon('rotavap',eqRotavap); Draw.addEquipIcon('column',eqColumn);
  Draw.addEquipIcon('uvlamp',eqUvlamp); Draw.addEquipIcon('vacuum',eqVacuum);
  Draw.addEquipIcon('hotplate',eqHotplate); Draw.addEquipIcon('mantle',eqMantle);
  Draw.addEquipIcon('oven',eqOven); Draw.addEquipIcon('furnace',eqFurnace);
  Draw.addEquipIcon('refract',eqRefract); Draw.addEquipIcon('polar',eqPolar);
