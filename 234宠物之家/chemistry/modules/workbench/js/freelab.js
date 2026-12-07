/* ===== freelab.js — 自由操作台:反应知识库 + 判定引擎 ===== */
(function(){
  'use strict';
  /* 反应规则:req=所需试剂;heat=true 需加热;kind 用于可视化 */
  const R = [];
  function rule(req, phen, eq, opt){
    opt = opt||{};
    R.push(Object.assign({ req:req, phen:phen, eq:eq }, opt));
  }
  /* ---------- 酸 + 活泼金属 → H₂ ---------- */
  ['hcl','h2so4','ch3cooh'].forEach(acid=>{
    ['fe','zn','mg','al'].forEach(m=>{
      rule([acid, m],
        '金属表面产生大量无色气泡,金属逐渐溶解;点燃气体可听到“噗”声(氢气)。',
        m==='fe' ? acid+' + Fe → 盐 + H<sub>2</sub>↑' : acid+' + '+m+' → 盐 + H<sub>2</sub>↑',
        { kind:'bubble', gas:'H2', color:'#eaf3f8',
          tip:'注意:不能用浓硫酸或硝酸(有强氧化性,不生成氢气);点燃氢气前必须验纯!' });
    });
  });
  /* ---------- 酸 + 碳酸盐 → CO₂ ---------- */
  rule(['hcl','caco3'], '大理石表面迅速产生大量气泡(CO₂),固体逐渐变小。',
    'CaCO<sub>3</sub> + 2HCl → CaCl<sub>2</sub> + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', gas:'CO2', color:'#e6f1f8' });
  rule(['h2so4','caco3'], '开始有气泡,但很快变慢(生成微溶 CaSO₄ 覆盖表面)。',
    'CaCO<sub>3</sub> + H<sub>2</sub>SO<sub>4</sub> → CaSO<sub>4</sub> + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', gas:'CO2', color:'#e6f1f8', tip:'制 CO₂ 宜用稀盐酸而不用稀硫酸。' });
  rule(['hcl','na2co3'], '产生大量气泡,先转化为 NaHCO₃ 再放出 CO₂。',
    'Na<sub>2</sub>CO<sub>3</sub> + 2HCl → 2NaCl + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', gas:'CO2', color:'#eef4f8' });
  rule(['hcl','nahco3'], '剧烈产生大量气泡,固体迅速溶解。',
    'NaHCO<sub>3</sub> + HCl → NaCl + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', gas:'CO2', color:'#eef4f8' });
  rule(['ch3cooh','nahco3'], '小苏打与醋(醋酸)反应:大量气泡迅速冒出(厨房小实验)。',
    'CH<sub>3</sub>COOH + NaHCO<sub>3</sub> → CH<sub>3</sub>COONa + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', gas:'CO2', color:'#eef4f8' });
  rule(['ch3cooh','na2co3'], '产生气泡,生成醋酸钠、水和二氧化碳。',
    '2CH<sub>3</sub>COOH + Na<sub>2</sub>CO<sub>3</sub> → 2CH<sub>3</sub>COONa + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', gas:'CO2', color:'#eef4f8' });
  // 这些组合仅提示化学品不相容，不提供配制和放气演示。
  [['hcl','na2s'], ['hcl','mno2'], ['hcl','kmno4'], ['hno3','cu'], ['hno3','ag'], ['h2so4','cu']].forEach(pair=>{
    rule(pair, '该组合在某些条件下可能释放有害气体，不适合在自由操作台模拟。', '—', {kind:'none'});
  });
  /* ---------- 中和反应 ---------- */
  [['hcl','naoh'],['h2so4','naoh'],['hno3','naoh'],['hcl','koh'],['h2so4','koh'],['ch3cooh','naoh'],['hcl','caoh2'],['h2so4','caoh2'],['hcl','nh3h2o']].forEach(pair=>{
    rule(pair, '酸和碱发生中和反应并放热。反应后溶液的酸碱性取决于试剂种类和用量。',
      '酸 + 碱 → 盐 + H<sub>2</sub>O',
      { kind:'neutral', color:'#eef6fb', tip:'中和反应放热;注意滴加顺序与振荡。' });
  });
  /* ---------- 碱 + 盐 → 沉淀 ---------- */
  rule(['naoh','cuso4'], '生成蓝色絮状沉淀 Cu(OH)₂。',
    '2NaOH + CuSO<sub>4</sub> → Cu(OH)<sub>2</sub>↓ + Na<sub>2</sub>SO<sub>4</sub>',
    { kind:'precip', precip:'#2f7fd6', color:'#bfe0f5', tip:'蓝色絮状沉淀是 Cu²⁺ 的特征反应。' });
  rule(['nh3h2o','cuso4'], '先生成浅蓝色沉淀,继续加氨水沉淀溶解为深蓝色溶液。',
    'CuSO<sub>4</sub> + 2NH<sub>3</sub>·H<sub>2</sub>O → Cu(OH)<sub>2</sub>↓ + (NH<sub>4</sub>)<sub>2</sub>SO<sub>4</sub>',
    { kind:'precip', precip:'#3b82f6', color:'#93c5fd', tip:'过量氨水生成深蓝 [Cu(NH₃)₄]²⁺ 络离子。' });
  rule(['naoh','fecl3'], '生成红褐色絮状沉淀 Fe(OH)₃。',
    'FeCl<sub>3</sub> + 3NaOH → Fe(OH)<sub>3</sub>↓ + 3NaCl',
    { kind:'precip', precip:'#b4552d', color:'#f6e0d5' });
  rule(['naoh','feso4'], '生成白色 Fe(OH)₂ 沉淀,迅速变灰绿,最终变红褐(被氧化)。',
    'FeSO<sub>4</sub> + 2NaOH → Fe(OH)<sub>2</sub>↓ + Na<sub>2</sub>SO<sub>4</sub>',
    { kind:'precip', precip:'#e5e7eb', color:'#dbe7f0', tip:'Fe(OH)₂ 易被氧化,制备常需隔绝空气。' });
  rule(['naoh','fecl2'], '生成白色沉淀,迅速变灰绿再变红褐色。',
    'FeCl<sub>2</sub> + 2NaOH → Fe(OH)<sub>2</sub>↓ + 2NaCl',
    { kind:'precip', precip:'#e5e7eb', color:'#dbe7f0' });
  rule(['naoh','mgso4'], '生成白色沉淀 Mg(OH)₂。',
    'MgSO<sub>4</sub> + 2NaOH → Mg(OH)<sub>2</sub>↓ + Na<sub>2</sub>SO<sub>4</sub>',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8' });
  rule(['naoh','znso4'], '生成白色 Zn(OH)₂ 沉淀;过量 NaOH 时沉淀溶解(两性)。',
    'ZnSO<sub>4</sub> + 2NaOH → Zn(OH)<sub>2</sub>↓ + Na<sub>2</sub>SO<sub>4</sub>',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8', tip:'Zn(OH)₂ 为两性氢氧化物,可溶于强碱。' });
  rule(['caoh2','na2co3'], '生成白色沉淀,同时生成 NaOH。',
    'Ca(OH)<sub>2</sub> + Na<sub>2</sub>CO<sub>3</sub> → CaCO<sub>3</sub>↓ + 2NaOH',
    { kind:'precip', precip:'#eef2f6', color:'#eef4f8', tip:'工业上由该反应制烧碱(苛化法)。' });
  rule(['agno3','naoh'], '生成棕黑色 Ag₂O 沉淀。',
    '2AgNO<sub>3</sub> + 2NaOH → Ag<sub>2</sub>O↓ + 2NaNO<sub>3</sub> + H<sub>2</sub>O',
    { kind:'precip', precip:'#57534e', color:'#e6eef4' });
  /* ---------- 硫酸根 / 氯离子检验 ---------- */
  rule(['bacl2','h2so4'], '生成不溶于稀硝酸的白色沉淀 BaSO₄。',
    'BaCl<sub>2</sub> + H<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ + 2HCl',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8' });
  rule(['bacl2','na2so4'], '生成白色沉淀 BaSO₄(SO₄²⁻ 的检验)。',
    'BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ + 2NaCl',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8' });
  rule(['bano32','h2so4'], '生成白色 BaSO₄ 沉淀。',
    'Ba(NO<sub>3</sub>)<sub>2</sub> + H<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ + 2HNO<sub>3</sub>',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8' });
  rule(['bano32','na2so4'], '生成白色 BaSO₄ 沉淀。',
    'Ba(NO<sub>3</sub>)<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ + 2NaNO<sub>3</sub>',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8' });
  [['hcl','agno3','白色 AgCl'],['nacl','agno3','白色 AgCl'],['kcl','agno3','白色 AgCl'],['cacl2','agno3','白色 AgCl'],['nabr','agno3','淡黄色 AgBr'],['ki','agno3','黄色 AgI']].forEach(g=>{
    rule([g[0],g[1]], '生成'+g[2]+'沉淀(卤离子检验)。',
      g[0]+' + AgNO<sub>3</sub> → '+g[2]+'↓ + 硝酸盐',
      { kind:'precip', precip:'#eef2f6', color:'#eef4f8',
        tip: g[0]==='ki'||g[0]==='nabr' ? 'AgCl 白、AgBr 淡黄、AgI 黄,颜色渐深;检验须先加稀硝酸排除干扰。' : '' });
  });
  /* ---------- 铁离子/亚铁离子特征 ---------- */
  rule(['kscn','fecl3'], '溶液立即变为血红色(Fe³⁺ 检验)。',
    'Fe<sup>3+</sup> + 3SCN<sup>−</sup> → Fe(SCN)<sub>3</sub>(血红色)',
    { kind:'color', color:'#dc2626', tip:'硫氰化钾是检验 Fe³⁺ 最灵敏的试剂之一。' });
  rule(['k4fe','fecl3'], '生成蓝色沉淀 Fe₄[Fe(CN)₆]₃(普鲁士蓝)。',
    '4Fe<sup>3+</sup> + 3[Fe(CN)<sub>6</sub>]<sup>4−</sup> → Fe<sub>4</sub>[Fe(CN)<sub>6</sub>]<sub>3</sub>↓',
    { kind:'precip', precip:'#1d4ed8', color:'#bfdbfe' });
  [['k3fe','feso4'],['k3fe','fecl2'],['k3fe','mohr']].forEach(g=>{
    rule(g, '生成蓝色沉淀(滕氏蓝),可检验 Fe²⁺。',
      'Fe<sup>2+</sup> + [Fe(CN)<sub>6</sub>]<sup>3−</sup> → 蓝色沉淀',
      { kind:'precip', precip:'#1e3a8a', color:'#bfdbfe' });
  });
  /* ---------- 碘 / 氧化还原 ---------- */
  rule(['i2','starch'], '碘遇淀粉变蓝(淀粉遇碘的特征反应)。',
    'I<sub>2</sub> + 淀粉 → 蓝色加合物',
    { kind:'color', color:'#1d4ed8', tip:'淀粉-碘化钾试纸可用于检验氧化性气体。' });
  rule(['ki','kmno4'], '溶液变棕黄色(生成 I₂);加淀粉变蓝。',
    '2KMnO<sub>4</sub> + 10KI + 8H<sub>2</sub>SO<sub>4</sub> → 6K<sub>2</sub>SO<sub>4</sub> + 2MnSO<sub>4</sub> + 5I<sub>2</sub> + 8H<sub>2</sub>O',
    { kind:'color', color:'#92400e', tip:'酸性条件下 KMnO₄ 氧化 I⁻ 析出碘。' });
  rule(['ki','h2o2'], '溶液变棕黄(生成 I₂)。',
    'H<sub>2</sub>O<sub>2</sub> + 2KI + H<sub>2</sub>SO<sub>4</sub> → I<sub>2</sub> + K<sub>2</sub>SO<sub>4</sub> + 2H<sub>2</sub>O',
    { kind:'color', color:'#92400e' });
  rule(['ki','fecl3'], '溶液变棕黄色,Fe³⁺ 被还原为 Fe²⁺。',
    '2FeCl<sub>3</sub> + 2KI → 2FeCl<sub>2</sub> + I<sub>2</sub> + 2KCl',
    { kind:'color', color:'#92400e' });
  rule(['kmno4','feso4'], '紫红色褪去,溶液由浅绿变近无色/浅黄(Fe²⁺ 被氧化)。',
    '2KMnO<sub>4</sub> + 10FeSO<sub>4</sub> + 8H<sub>2</sub>SO<sub>4</sub> → K<sub>2</sub>SO<sub>4</sub> + 2MnSO<sub>4</sub> + 5Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 8H<sub>2</sub>O',
    { kind:'color', color:'#f0f4f8', tip:'硫酸酸化的高锰酸钾可氧化 Fe²⁺(定量分析)。' });
  rule(['kmno4','na2c2o4'], '加热后紫红色逐渐褪去并产生 CO₂(草酸标定高锰酸钾)。',
    '2KMnO<sub>4</sub> + 5Na<sub>2</sub>C<sub>2</sub>O<sub>4</sub> + 8H<sub>2</sub>SO<sub>4</sub> → K<sub>2</sub>SO<sub>4</sub> + 2MnSO<sub>4</sub> + 5Na<sub>2</sub>SO<sub>4</sub> + 10CO<sub>2</sub>↑ + 8H<sub>2</sub>O',
    { kind:'bubble', heat:true, gas:'CO2', color:'#f0f4f8', tip:'该反应用于标定 KMnO₄ 浓度(70~85°C 滴定)。' });
  rule(['kmno4','h2o2'], '紫红色褪去,产生大量气泡(O₂)。',
    '2KMnO<sub>4</sub> + 5H<sub>2</sub>O<sub>2</sub> + 3H<sub>2</sub>SO<sub>4</sub> → K<sub>2</sub>SO<sub>4</sub> + 2MnSO<sub>4</sub> + 5O<sub>2</sub>↑ + 8H<sub>2</sub>O',
    { kind:'bubble', gas:'O2', color:'#f0f4f8' });
  rule(['k2cr2o7','feso4'], '橙色褪去变绿色(Cr³⁺),Fe²⁺ 被氧化。',
    'K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub> + 6FeSO<sub>4</sub> + 7H<sub>2</sub>SO<sub>4</sub> → Cr<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 3Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + K<sub>2</sub>SO<sub>4</sub> + 7H<sub>2</sub>O',
    { kind:'color', color:'#15803d', tip:'重铬酸钾法滴定 Fe²⁺(加磷酸消除黄色干扰)。' });
  rule(['k2cr2o7','mohr'], '橙色变绿色,亚铁被氧化(重铬酸钾标定莫尔盐)。',
    'K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub> + 6(NH<sub>4</sub>)<sub>2</sub>Fe(SO<sub>4</sub>)<sub>2</sub> + 7H<sub>2</sub>SO<sub>4</sub> → …',
    { kind:'color', color:'#15803d' });
  rule(['kmno4','c2h5oh'], '加热后紫红色褪去,乙醇被氧化为乙酸/乙醛。',
    'C<sub>2</sub>H<sub>5</sub>OH —[O]→ CH<sub>3</sub>CHO → CH<sub>3</sub>COOH',
    { kind:'color', heat:true, color:'#f0f4f8', tip:'酸性 KMnO₄ 可氧化乙醇(酒驾检测原理之一)。' });
  rule(['h2o2','mno2'], '剧烈产生大量气泡,放出氧气(二氧化锰作催化剂)。',
    '2H<sub>2</sub>O<sub>2</sub> —MnO₂→ 2H<sub>2</sub>O + O<sub>2</sub>↑',
    { kind:'bubble', gas:'O2', color:'#e6f2f8', tip:'催化剂不参与反应,反应前后质量与性质不变。' });
  rule(['kclo3','mno2'], '加热后缓慢放出氧气(氯酸钾分解)。',
    '2KClO<sub>3</sub> —MnO₂/Δ→ 2KCl + 3O<sub>2</sub>↑',
    { kind:'bubble', heat:true, gas:'O2', color:'#eef4f8', tip:'氯酸钾与可燃物混合加热有爆炸危险!' });
  /* ---------- 金属置换 ---------- */
  [['fe','cuso4'],['zn','cuso4'],['mg','cuso4']].forEach(g=>{
    const m = g[0];
    rule(g, '金属表面出现红色物质(铜),溶液蓝色变浅甚至变浅绿。',
      m + ' + CuSO<sub>4</sub> → ' + (m==='fe'?'FeSO<sub>4</sub>':(m==='zn'?'ZnSO<sub>4</sub>':'MgSO<sub>4</sub>')) + ' + Cu',
      { kind:'precip', precip:'#d97706', color:'#a7e0b4', tip:'活动性: '+m+' > Cu,较活泼金属置换较不活泼金属。' });
  });
  rule(['cu','agno3'], '铜丝表面析出银白色物质(银),溶液逐渐变蓝。',
    'Cu + 2AgNO<sub>3</sub> → Cu(NO<sub>3</sub>)<sub>2</sub> + 2Ag',
    { kind:'precip', precip:'#d9dee4', color:'#5b9bd5', tip:'Cu 活动性大于 Ag。' });
  rule(['fe','agno3'], '铁表面析出银白色银,溶液含 Fe²⁺。',
    'Fe + 2AgNO<sub>3</sub> → Fe(NO<sub>3</sub>)<sub>2</sub> + 2Ag',
    { kind:'precip', precip:'#d9dee4', color:'#cfe4f2' });
  rule(['cu','fecl3'], '铜溶解,溶液由棕黄变蓝绿色(Fe³⁺ 氧化 Cu,无红色析出)。',
    'Cu + 2FeCl<sub>3</sub> → CuCl<sub>2</sub> + 2FeCl<sub>2</sub>',
    { kind:'color', color:'#2f9e8f', tip:'印刷电路板蚀刻原理。' });
  /* ---------- 活泼金属 / 氧化物 与水 ---------- */
  rule(['na','h2o'], '钠浮在水面、熔成闪亮小球、四处游动并发出嘶嘶声,放出氢气;反应放热(可加酚酞变红)。',
    '2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>↑',
    { kind:'bubble', gas:'H2', color:'#f0f4f8', tip:'钠很活泼,实验须少量!金属钠保存在煤油中。' });
  rule(['k','h2o'], '钾遇水剧烈反应,可能燃烧并产生紫色火焰(比钠更剧烈)!',
    '2K + 2H<sub>2</sub>O → 2KOH + H<sub>2</sub>↑',
    { kind:'bubble', gas:'H2', color:'#f0f4f8', tip:'危险性大,一般课堂不做!切勿用手接触。' });
  rule(['ca','h2o'], '钙与水反应产生气泡,生成 Ca(OH)₂ 与 H₂(不如钠剧烈)。',
    'Ca + 2H<sub>2</sub>O → Ca(OH)<sub>2</sub> + H<sub>2</sub>↑',
    { kind:'bubble', gas:'H2', color:'#eef4f8' });
  rule(['cao','h2o'], '块状生石灰表面沸腾并放出大量热,生成熟石灰。',
    'CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub>(放热)',
    { kind:'heat', color:'#f0f4f8', tip:'放热剧烈,勿用手直接触碰!' });
  rule(['na2o2','h2o'], '剧烈反应放出大量热并产生气泡(氧气);所得溶液显碱性。',
    '2Na<sub>2</sub>O<sub>2</sub> + 2H<sub>2</sub>O → 4NaOH + O<sub>2</sub>↑',
    { kind:'bubble', gas:'O2', color:'#fef9c3', tip:'过氧化钠是供氧剂原料,强氧化性。' });
  /* ---------- 金属氧化物 + 酸 ---------- */
  rule(['cuo','h2so4'], '黑色氧化铜溶解,溶液变蓝色(生成 CuSO₄)。',
    'CuO + H<sub>2</sub>SO<sub>4</sub> → CuSO<sub>4</sub> + H<sub>2</sub>O',
    { kind:'color', color:'#2f6fd0' });
  rule(['cuo','hcl'], '黑色粉末溶解,溶液变蓝绿色(生成 CuCl₂)。',
    'CuO + 2HCl → CuCl<sub>2</sub> + H<sub>2</sub>O',
    { kind:'color', color:'#0d9488' });
  rule(['fe2o3','hcl'], '红棕色粉末溶解,溶液变黄色(Fe³⁺)。',
    'Fe<sub>2</sub>O<sub>3</sub> + 6HCl → 2FeCl<sub>3</sub> + 3H<sub>2</sub>O',
    { kind:'color', color:'#c2703a' });
  rule(['fe2o3','h2so4'], '红棕色粉末溶解,生成黄色/棕黄色溶液。',
    'Fe<sub>2</sub>O<sub>3</sub> + 3H<sub>2</sub>SO<sub>4</sub> → Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 3H<sub>2</sub>O',
    { kind:'color', color:'#c2703a' });
  [['mgo','hcl'],['mgo','h2so4'],['zno','hcl'],['al2o3','hcl'],['al2o3','h2so4']].forEach(g=>{
    rule(g, '白色固体溶解,生成盐和水(无明显特殊颜色)。',
      g[0] + ' + ' + g[1] + ' → 盐 + H<sub>2</sub>O',
      { kind:'color', color:'#eef4f8' });
  });
  /* ---------- CO₂ / SO₂ 与碱 ---------- */
  rule(['co2','caoh2'], '澄清石灰水变浑浊(生成难溶 CaCO₃)。',
    'CO<sub>2</sub> + Ca(OH)<sub>2</sub> → CaCO<sub>3</sub>↓ + H<sub>2</sub>O',
    { kind:'precip', precip:'#eef2f6', color:'#eef4f8', tip:'通入过量 CO₂ 沉淀会溶解(生成 Ca(HCO₃)₂)。' });
  rule(['co2','baoh2'], '产生白色沉淀 BaCO₃。',
    'CO<sub>2</sub> + Ba(OH)<sub>2</sub> → BaCO<sub>3</sub>↓ + H<sub>2</sub>O',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8' });
  rule(['co2','naoh'], 'CO₂ 被 NaOH 溶液吸收(无明显现象,瓶内气压减小)。',
    'CO<sub>2</sub> + 2NaOH → Na<sub>2</sub>CO<sub>3</sub> + H<sub>2</sub>O',
    { kind:'neutral', color:'#eef4f8', tip:'可用“气球鼓起/软瓶变瘪”验证气压变化。' });
  rule(['so2','caoh2'], '澄清石灰水先变浑浊,继续通 SO₂ 又变澄清。',
    'SO<sub>2</sub> + Ca(OH)<sub>2</sub> → CaSO<sub>3</sub>↓ + H<sub>2</sub>O → Ca(HSO<sub>3</sub>)<sub>2</sub>',
    { kind:'precip', precip:'#eef2f6', color:'#eef4f8' });
  rule(['nh3','h2o'], '氨气极易溶于水,形成氨水(可形成喷泉);溶液显碱性。',
    'NH<sub>3</sub> + H<sub>2</sub>O ⇌ NH<sub>3</sub>·H<sub>2</sub>O ⇌ NH<sub>4</sub><sup>+</sup> + OH<sup>−</sup>',
    { kind:'color', color:'#dff0f9', tip:'氨水可使酚酞变红。' });
  /* ---------- 铵盐与碱 → NH₃(需加热) ---------- */
  rule(['nh4cl','caoh2'], '混合研磨/加热,放出有刺激性气味气体;湿润红色石蕊试纸变蓝(NH₃)。',
    '2NH<sub>4</sub>Cl + Ca(OH)<sub>2</sub> —Δ→ CaCl<sub>2</sub> + 2NH<sub>3</sub>↑ + 2H<sub>2</sub>O',
    { kind:'bubble', heat:true, gas:'NH3', color:'#eef4f8' });
  /* ---------- 加热分解 / 升华 ---------- */
  rule(['kmno4'], '加热:紫黑色固体逐渐减少,放出氧气(带火星木条复燃)。',
    '2KMnO<sub>4</sub> —Δ→ K<sub>2</sub>MnO<sub>4</sub> + MnO<sub>2</sub> + O<sub>2</sub>↑',
    { kind:'bubble', heat:true, gas:'O2', color:'#6d28d9' });
  rule(['caco3'], '高温分解生成生石灰与 CO₂(石灰窑原理)。',
    'CaCO<sub>3</sub> —高温→ CaO + CO<sub>2</sub>↑',
    { kind:'bubble', heat:true, gas:'CO2', color:'#eef2f6', tip:'需高温(约 900°C),酒精灯一般不够。' });
  rule(['nahco3'], '加热:固体减少,试管壁有水珠,放出 CO₂。',
    '2NaHCO<sub>3</sub> —Δ→ Na<sub>2</sub>CO<sub>3</sub> + H<sub>2</sub>O + CO<sub>2</sub>↑',
    { kind:'bubble', heat:true, gas:'CO2', color:'#f1f4f7' });
  rule(['cuoh2'], '加热:蓝色沉淀变黑(生成 CuO)。',
    'Cu(OH)<sub>2</sub> —Δ→ CuO + H<sub>2</sub>O',
    { kind:'color', heat:true, color:'#1f2937' });
  rule(['feoh3'], '加热:红褐色沉淀分解为红棕色 Fe₂O₃。',
    '2Fe(OH)<sub>3</sub> —Δ→ Fe<sub>2</sub>O<sub>3</sub> + 3H<sub>2</sub>O',
    { kind:'color', heat:true, color:'#b42318' });
  rule(['nh4cl'], '加热:固体“升华式”分解,试管上部重新生成白色固体(NH₃+HCl)。',
    'NH<sub>4</sub>Cl —Δ⇌ NH<sub>3</sub>↑ + HCl↑',
    { kind:'smoke', heat:true, color:'#eef4f8', tip:'受热分解、遇冷化合,属可逆的“假升华”。' });
  rule(['cuso4'], '加热:蓝色晶体失水变白色(无水 CuSO₄);遇水又变蓝。',
    'CuSO<sub>4</sub>·5H<sub>2</sub>O —Δ→ CuSO<sub>4</sub> + 5H<sub>2</sub>O',
    { kind:'color', heat:true, color:'#f5f8fb', tip:'无水 CuSO₄ 可用于检验水的存在。' });
  rule(['i2'], '加热:紫色蒸气升华,遇冷在器壁凝结成紫黑色晶体。',
    'I<sub>2</sub>(s) ⇌ I<sub>2</sub>(g)(升华)',
    { kind:'smoke', heat:true, color:'#6d28d9' });
  rule(['sucrose'], '加热:白糖先熔化变黄,逐渐碳化变黑,放出水蒸气(有焦味)。',
    'C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> —Δ→ 12C + 11H<sub>2</sub>O(碳化)',
    { kind:'smoke', heat:true, color:'#1c1917' });
  /* ---------- 铝/明矾 特殊 ---------- */
  rule(['alum','naoh'], '生成白色 Al(OH)₃ 胶状沉淀;NaOH 过量时沉淀溶解。',
    'Al<sup>3+</sup> + 3OH<sup>−</sup> → Al(OH)<sub>3</sub>↓;Al(OH)<sub>3</sub> + OH<sup>−</sup> → AlO<sub>2</sub><sup>−</sup> + 2H<sub>2</sub>O',
    { kind:'precip', precip:'#f1f4f7', color:'#eef4f8', tip:'Al(OH)₃ 两性,溶于强碱。' });

  /* 无法参与混合的"水":单独提示 */
  rule(['h2o'], '纯水本身无明显化学现象;可作溶剂或与 CaO/Na/K/Na₂O₂ 等反应。',
    '—',
    { kind:'none', color:'#d7e8f3' });

  /* ===== 判定引擎 ===== */
  function hasId(ids, id){ return ids.indexOf(id) >= 0; }
  function significant(ids){
    // 辅助试剂不算(指示剂、淀粉、水在参与判定时仍保留,但纯辅助不作为"无反应"原因)
    return ids;
  }
  function evaluate(ids, opts){
    opts = opts||{};
    const list = ids.slice();
    // 1) 多组分匹配:按所需试剂数降序,选最具体规则
    let best = null, bestLen = -1;
    R.forEach(r=>{
      const needHeat = !!r.heat;
      if(needHeat && !opts.heat) return;             // 需加热而未加热 → 跳过
      const ok = r.req.every(id=> hasId(list, id));
      if(!ok) return;
      // 若该规则含气体/指示剂之外还要求水等,已经用 every 处理
      const len = r.req.length;
      if(len > bestLen){ bestLen = len; best = r; }
    });
    if(best){
      return { found:true, rule:best, gas: best.gas||null,
        solutionColor: best.color || '#eef4f8',
        precip: best.precip||null, kind: best.kind||'color' };
    }
    // 2) 单溶质 + 水 → 溶解
    const aux = ['pp','litmus','mo','starch','h2o'];
    const act = list.filter(id=> aux.indexOf(id)<0);
    const hasWater = hasId(list,'h2o');
    if(hasWater && act.length===1){
      const item = window.DB.byId[act[0]];
      if(item && item.look!=='gas'){
        return { found:true, kind:'dissolve', solutionColor: item.colorHex||'#eef4f8',
          text: item.name+' 在水中'+( (item.solubility||'').indexOf('难溶')>=0 ? '难溶,主要形成悬浊液' : '溶解形成'+(item.color||'无色')+'溶液' ) ,
          rule:null };
      }
    }
    // 3) 无规则
    return { found:false };
  }
  function acidBaseState(ids){
    const acids = ids.filter(id=>{ const it=window.DB.byId[id]; return it && it.kind==='chemical' && it.type==='酸'; });
    const bases = ids.filter(id=>{ const it=window.DB.byId[id]; return it && it.kind==='chemical' && it.type==='碱'; });
    if(acids.length && bases.length) return { name:'发生中和反应', acid:acids, base:bases, ph:'pH 取决于用量和组成' };
    if(acids.length) return { name:'酸性', acid:acids, base:[], ph:'< 7' };
    if(bases.length) return { name:'碱性', acid:[], base:bases, ph:'> 7' };
    return { name:'待测', acid:[], base:[], ph:'未测定 pH' };
  }
  function indicatorHint(st, ind){
    if(st.ph!=='< 7' && st.ph!=='> 7') return '需要已知 pH 才能判断指示剂颜色';
    if(ind==='pp'){ return st.ph==='> 7' ? '酚酞 → 红色' : '酚酞 → 无色'; }
    if(ind==='litmus'){ return st.ph==='< 7' ? '石蕊 → 红色' : (st.ph==='> 7' ? '石蕊 → 蓝色' : '石蕊 → 紫色'); }
    if(ind==='mo'){ return st.ph==='< 7' ? '甲基橙 → 红色' : (st.ph==='> 7' ? '甲基橙 → 黄色' : '甲基橙 → 橙色'); }
    return '';
  }
  function gasTest(gas){
    const map = {
      H2:'用向下排空气法收集一试管,管口朝下移近火焰:纯净时安静燃烧,发出淡蓝色火焰(“噗”声);不纯则尖锐爆鸣。',
      O2:'用带火星的木条伸入:木条复燃,证明是氧气。',
      CO2:'通入澄清石灰水:变浑浊;或用燃着木条放瓶口:熄灭(验满)。',
      NH3:'用湿润的红色石蕊试纸靠近:变蓝;或用玻璃棒蘸浓盐酸靠近:产生白烟。',
      Cl2:'湿润的淀粉-KI 试纸变蓝;气体呈黄绿色、有刺激性气味。',
      SO2:'使品红溶液褪色(加热可复原);有刺激性气味。',
      NO2:'红棕色气体,溶于水生成硝酸;使湿润石蕊变红。',
      H2S:'有臭鸡蛋气味;能使湿润醋酸铅试纸变黑。'
    };
    return map[gas] || '请结合现象判断气体成分。';
  }
  window.FreeLab = { R:R, evaluate:evaluate, acidBaseState:acidBaseState, indicatorHint:indicatorHint, gasTest:gasTest };
})();

/* ===== 自由操作台 UI ===== */
(function(){
  'use strict';
  const $  = (s, r)=> (r||document).querySelector(s);
  const $$ = (s, r)=> Array.from((r||document).querySelectorAll(s));
  const S = { items:[], vessel:'beaker', heat:false, water:false, ind:null, last:null, fx:null, cap:'', fxTimers:[], ripple:false, pour:null };
  const FL_CATS = ['全部','酸','碱','盐','氧化物','氢化物','单质','有机物','指示剂'];
  const PICK_MAX = 6;
  let flCat = '全部', flQ = '';

  function byId(id){ return window.DB.byId[id]; }
  function chemList(){
    return window.DB.chemicals.filter(c=>{
      const okCat = flCat==='全部' || c.type===flCat;
      const q = flQ.trim().toLowerCase();
      const okQ = !q || [c.name,c.en||'',c.formula||''].join(' ').toLowerCase().indexOf(q)>=0;
      return okCat && okQ;
    });
  }
  function logMsg(cls, txt){
    const box = $('#flLog'); if(!box) return;
    const d = new Date();
    const t = ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+':'+('0'+d.getSeconds()).slice(-2);
    const div = document.createElement('div');
    div.className='ln';
    div.innerHTML = '<span class="t">'+t+'</span><span class="'+cls+'">'+txt+'</span>';
    box.appendChild(div); box.scrollTop = box.scrollHeight;
  }
  function toast(msg, cls){
    const el = $('#toast');
    if(!el) return;
    el.textContent = msg; el.className = 'toast '+(cls||''); el.hidden=false;
    clearTimeout(toast._t); toast._t = setTimeout(()=>{ el.hidden=true; }, 2400);
  }
  /* ---------- 选择器 ---------- */
  function renderChips(){
    const wrap = $('#flCats'); if(!wrap) return;
    wrap.innerHTML='';
    FL_CATS.forEach(c=>{
      const b=document.createElement('button');
      b.className='chip'+(flCat===c?' active':'');
      b.textContent=c;
      b.onclick=()=>{ flCat=c; renderChips(); renderGrid(); };
      wrap.appendChild(b);
    });
  }
  function renderGrid(){
    const grid = $('#flGrid'); if(!grid) return;
    grid.innerHTML='';
    const list = chemList();
    if(!list.length){ grid.innerHTML='<div style="color:var(--muted);font-size:12.5px;padding:8px">没有匹配的试剂</div>'; return; }
    list.forEach(c=>{
      const d=document.createElement('button');
      d.type='button';
      const selected = S.items.includes(c.id) || c.id === S.ind || (S.water && c.id === 'h2o');
      d.setAttribute('aria-pressed', String(selected));
      d.className='fl-reagent'+(selected?' on':'');
      d.innerHTML = '<span class="fr-vis">'+window.Draw.chemIcon(c)+'</span>'+
        '<span class="fr-nm">'+c.name+'</span>'+
        '<span class="fr-fm">'+(c.formula?window.Draw.toSub(c.formula):c.type)+'</span>';
      d.title = c.name+' · '+c.formula;
      d.onclick = ()=> addItem(c.id);
      grid.appendChild(d);
    });
  }
  function addItem(id){
    if(id==='pp' || id==='litmus'){ setInd(S.ind===id ? null : id); return; }
    if(id==='h2o'){ $('#flWaterBtn').click(); return; }
    if(S.items.indexOf(id)>=0){ removeItem(id); return; }
    if(S.items.length>=PICK_MAX){ toast('最多同时加入 '+PICK_MAX+' 种试剂','err'); return; }
    const it = byId(id);
    invalidateResult();
    S.items.push(id);
    logMsg('info','加入:'+it.name+(it.formula?'('+it.formula+')':''));
    startPour(it);
    renderAll();
  }
  function removeItem(id){
    const i = S.items.indexOf(id);
    if(i<0) return;
    invalidateResult();
    S.items.splice(i,1);
    logMsg('info','移出:'+(byId(id)||{}).name);
    renderAll();
  }
  /* ---------- 操作按钮 ---------- */
  function invalidateResult(){
    if(!S.last) return;
    S.last=null; S.fx=null; S.pour=null; S.ripple=false;
    clearFxTimers();
    cap('');
    $('#flResult').textContent='实验条件已改变，点击「观察反应」查看结果。';
  }
  function bind(){
    const on = (sel, fn)=> { const el=$(sel); if(el) el.addEventListener('click', fn); };
    on('#flReactBtn', react);
    on('#flClearBtn', ()=>{
      S.items=[]; S.heat=false; S.water=false; S.ind=null; S.last=null; S.fx=null; S.pour=null; S.ripple=false; clearFxTimers();
      const r=$('#flResult'); if(r) r.innerHTML='<div class="formula-note" style="padding:6px">操作台已清空,重新挑选试剂吧 🔬</div>';
      logMsg('warn','操作台已清空');
      renderAll();
    });
    on('#flHeatBtn', ()=>{ invalidateResult(); S.heat=!S.heat; logMsg(S.heat?'warn':'info', S.heat?'开始加热 🔥':'停止加热'); renderAll(); });
    on('#flWaterBtn', ()=>{ invalidateResult(); S.water=!S.water; logMsg('info', S.water?'加水 💧':'移除水'); renderAll(); });
    on('#flGasBtn', gasTestClick);
    const bP = $('#flPhenol'); if(bP) bP.onclick = ()=> setInd(bP.dataset.ind==='pp'?'pp':null, bP);
    $$('.fl-vessel-bar .fl-vessel').forEach(b=>{
      if(b && b.dataset.vessel) b.addEventListener('click', ()=>{ S.vessel=b.dataset.vessel; renderAll(); });
    });
    // 指示剂: 酚酞/石蕊 用两个可切换 chip
    on('#flPhenBtn', ()=> setInd(S.ind==='pp'? null:'pp'));
    on('#flLitmusBtn', ()=> setInd(S.ind==='litmus'? null:'litmus'));
    const inp = $('#flSearch');
    if(inp){
      inp.addEventListener('input', ()=>{ flQ = inp.value; renderGrid(); });
    }
  }
  function setInd(v){
    invalidateResult();
    S.ind = v;
    logMsg('info', v? '加入指示剂:'+(v==='pp'?'酚酞':'石蕊') : '移除指示剂');
    renderAll();
  }
  function itemsForEval(){
    const arr = S.items.slice();
    if(S.water) arr.push('h2o');
    if(S.ind) arr.push(S.ind);
    return arr;
  }
  function react(){
    const ids = itemsForEval();
    if(!ids.length){ toast('先点选试剂加入操作台','err'); return; }
    const res = window.FreeLab.evaluate(ids, { heat:S.heat });
    if(S.ind && S.items.length===1 && !res.rule){
      const st = window.FreeLab.acidBaseState(S.items);
      const hint = window.FreeLab.indicatorHint(st,S.ind);
      res.found = true;
      res.rule = {kind:'color', phen:hint, eq:'—'};
      const colors = {pp:{'< 7':'#e3edf2','> 7':'#e4609c'},litmus:{'< 7':'#dd6e79','> 7':'#608ddd'}};
      res.solutionColor = colors[S.ind][st.ph] || res.solutionColor;
    }
    S.last = res;
    renderResult(res, ids);
    animateReaction(res);
    logMsg(res.found? 'ok':'warn', res.found? '反应发生 → 现象已记录' : '未匹配到内置反应规则');
  }
  function gasTestClick(){
    const g = S.last && S.last.rule ? (S.last.rule.gas||S.last.gas) : null;
    const box = $('#flResult');
    if(!g){ toast('当前没有可检验的气体,请先「观察反应」','err'); return; }
    logMsg('ok','检验气体: '+g);
    box.innerHTML = '<div class="detail-sec"><h4 style="color:#0e7490">🧪 气体检验 — '+g+'</h4><p>'+window.FreeLab.gasTest(g)+'</p></div>';
  }
  function renderResult(res, ids){
    const box = $('#flResult'); if(!box) return;
    const ab = window.FreeLab.acidBaseState(ids);
    let html='';
    if(!res.found){
      html = '<div class="detail-sec"><h4 style="color:#b45309">未观察到反应</h4>'+
        '<p>这些物质的组合暂未内置反应规则。可以试试:</p><ul style="padding-left:16px">'+
        '<li>酸 + 活泼金属(铁/锌/镁) → 氢气</li><li>酸 + 碳酸盐/碳酸氢盐 → CO₂</li>'+
        '<li>碱 + 铜盐/铁盐 → 有色沉淀</li><li>Fe + CuSO₄ → 红色铜</li>'+
        '<li>AgNO₃ + NaCl/盐酸 → 白色沉淀</li><li>BaCl₂ + 硫酸/硫酸盐 → 白色沉淀</li>'+
        '<li>加「加热」试试分解反应;或加「水」溶解观察颜色</li></ul></div>';
    } else if(res.rule){
      const r = res.rule;
      const icon = r.kind==='bubble' ? '🫧 ' : r.kind==='precip' ? '🌨 ' : r.kind==='heat' ? '🔥 ' : r.kind==='smoke' ? '💨 ' : r.kind==='neutral' ? '⚖️ ' : '🎨 ';
      let h = '';
      h += '<div class="detail-sec"><h4 style="color:#0e7490">反应现象</h4><p style="line-height:1.7">'+icon+(r.phen||'')+'</p></div>';
      h += '<div class="principle"><div class="eq-box">'+(r.eq||'—')+'</div></div>';
      if(res.gas){ h += '<div style="margin-top:6px"><span class="tag chem" style="background:#ecfeff;color:#0e7490">↑ 生成气体: '+res.gas+'</span></div>'; }
      if(r.tip){ h += '<div class="detail-sec"><h4 style="color:#b45309">安全提示</h4><ul><li style="color:#92400e">⚠ '+r.tip+'</li></ul></div>'; }
      h += '<div class="formula-note" style="margin-top:6px">体系酸碱性: '+ab.name+' ('+ab.ph+')';
      if(S.ind){ h += ' · '+window.FreeLab.indicatorHint(ab, S.ind); }
      h += '</div>';
      html = h;
    } else {
      html = '<div class="detail-sec"><h4 style="color:#0e7490">溶解</h4><p>'+(res.text||'')+'</p></div>';
    }
    box.innerHTML = html;
  }
  /* ---------- 舞台可视化(生动实验画面) ---------- */
  function clearFxTimers(){
    (S.fxTimers||[]).forEach(t=>clearTimeout(t));
    S.fxTimers = [];
  }
  function later(fn, ms){
    const t = setTimeout(()=>{ try{ fn(); }catch(e){ console.error(e); } }, ms);
    S.fxTimers.push(t);
    return t;
  }
  function cap(text){
    S.cap = text;
    const c = $('#flCaption');
    if(c) c.innerHTML = text;
  }
  function liqList(){
    const list = S.items.map(id=>byId(id)).filter(Boolean);
    const liqN = list.filter(i=> i.look==='liquid' || i.look==='dropper').length + (S.water?1:0);
    const solids = list.filter(i=> ['solid','powder','crystal','metal'].indexOf(i.look)>=0);
    return { list:list, liqN:liqN, solids:solids };
  }
  function surfaceY(){
    const { liqN } = liqList();
    if(!liqN) return null;
    if(S.vessel==='tube') return Math.max(136, Math.min(246, 282 - 26*liqN - (S.water?10:0)));
    return Math.max(158, Math.min(272, 300 - 22*liqN - (S.water?8:0)));
  }
  function curColor(){
    if(S.fx && S.fx.color) return S.fx.color;
    const { list } = liqList();
    for(let i=list.length-1;i>=0;i--){
      const it = list[i];
      if(it && (it.look==='liquid'||it.look==='dropper') && it.colorHex) return it.colorHex;
    }
    return S.water ? '#c5e5f5' : '#f4f9fc';
  }
  function randN(seed, i){ const x = Math.sin(seed*91.7 + i*47.3 + 7)*43758.5453; return x - Math.floor(x); }
  function vesselBox(){
    if(S.vessel==='tube') return { x1:302, x2:358, yb:274, mouthY:88, cx:330 };
    if(S.vessel==='flask') return { x1:216, x2:444, yb:304, mouthY:100, cx:330 };
    return { x1:182, x2:478, yb:306, mouthY:100, cx:330 };
  }
  function glassMarkup(kind){
    const G = '#7f98ab';
    if(kind==='tube'){
      return '<path d="M292 92 L292 250 A40 40 0 0 0 368 250 L368 92" fill="rgba(238,248,253,.5)" stroke="'+G+'" stroke-width="5.5"/>'+
        '<ellipse cx="330" cy="92" rx="38" ry="7" fill="#eef6fb" stroke="'+G+'" stroke-width="4"/>';
    }
    if(kind==='flask'){
      return '<path d="M302 92 h56 v52 h-56 z" fill="rgba(238,248,253,.5)" stroke="'+G+'" stroke-width="5"/>'+
        '<path d="M302 144 C252 172 208 206 196 246 A16 16 0 0 0 212 308 H448 A16 16 0 0 0 464 246 C452 206 408 172 358 144 Z" fill="rgba(238,248,253,.5)" stroke="'+G+'" stroke-width="5.5"/>';
    }
    return '<path d="M158 96 H502" stroke="'+G+'" stroke-width="7"/>'+
      '<path d="M172 104 L158 258 A14 14 0 0 0 172 312 H488 A14 14 0 0 0 502 258 L488 104 Z" fill="rgba(238,248,253,.45)" stroke="'+G+'" stroke-width="5.5"/>'+
      '<path d="M196 118 L188 250 M214 116 L206 262" stroke="#ffffff" stroke-width="9" opacity=".28" stroke-linecap="round"/>';
  }
  function liquidPathMarkup(kind, surf, color, old){
    let p='';
    if(kind==='tube'){ p='M300 '+surf+' L300 244 A30 30 0 0 0 360 244 L360 '+surf+' Z'; }
    else if(kind==='flask'){ p='M308 '+surf+' C280 196 244 220 230 248 A12 12 0 0 0 242 304 H418 A12 12 0 0 0 430 248 C416 220 380 196 352 '+surf+' Z'; }
    else { p='M184 '+surf+' L170 254 A10 10 0 0 0 180 304 H480 A10 10 0 0 0 490 254 L476 '+surf+' Z'; }
    let m = '';
    if(old && old!==color){ m += '<path class="fl-liq fl-liq-old" d="'+p+'" fill="'+old+'"/>'; }
    m += '<path class="fl-liq'+(old&&old!==color?' fl-liq-new':'')+'" d="'+p+'" fill="'+color+'"/>';
    // 底层更深的色泽,增强液体立体感
    m += '<path class="fl-liq fl-liq-depth" d="'+p+'" fill="#0b2440" opacity="0"/>';
    // 液面高光与反光
    m += '<ellipse cx="'+(kind==='tube'?330:330)+'" cy="'+surf+'" rx="'+(kind==='tube'?30:(kind==='flask'?120:148))+'" ry="6.5" fill="#ffffff" opacity=".55"/>';
    m += '<ellipse cx="'+(kind==='tube'?330:330)+'" cy="'+(surf+9)+'" rx="'+(kind==='tube'?22:(kind==='flask'?80:96))+'" ry="3.4" fill="#ffffff" opacity=".25"/>';
    return m;
  }
  function solidMarkup(box, seed){
    const { solids } = liqList();
    let m='';
    if(!solids.length) return m;
    const rows = solids.slice(0,6);
    rows.forEach((it,i)=>{
      const c = it.colorHex||'#cbd5e1';
      const r = 9 + randN(seed,i)*5;
      const x = box.x1 + 26 + randN(seed,i+20)*(box.x2-box.x1-52);
      const y = box.yb - 18 - randN(seed,i+40)*14;
      m += '<g class="fl-chunk">';
      if(it.look==='metal'){ m += '<rect x="'+(x-11)+'" y="'+(y-7)+'" width="22" height="14" rx="3.5" fill="'+c+'" stroke="#ffffff99" stroke-width="1.4" transform="rotate('+(randN(seed,i+3)*20-10)+' '+(x)+' '+(y)+')"/>'; }
      else { m += '<path d="M'+(x-r)+' '+y+' L'+(x-r*0.4)+' '+(y-r)+' L'+(x+r*0.2)+' '+(y-r*0.7)+' L'+(x+r)+' '+(y-2)+' Z" fill="'+c+'" stroke="#ffffff77" stroke-width="1.2"/>'; }
      m += '</g>';
    });
    return m;
  }
  function bubbleMarkup(box, seed){
    let m='';
    const n = 12;
    for(let i=0;i<n;i++){
      const x = box.x1 + 14 + randN(seed, i)* (box.x2-box.x1-28);
      const y = box.yb - 10 - randN(seed, i+60)*34;
      const r = 3 + randN(seed, i+90)*4;
      m += '<circle class="fblob" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="rgba(210,240,255,.35)" stroke="#bfe6ff" stroke-width="1.7"/>';
    }
    return m;
  }
  function precipMarkup(box, seed){
    let m='';
    for(let i=0;i<16;i++){
      const x = box.x1 + 12 + randN(seed, i+5)*(box.x2-box.x1-24);
      const y = box.yb - 8 - randN(seed, i+35)*10;
      m += '<ellipse class="fprecip" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+(3+randN(seed,i+70)*3.5).toFixed(1)+'" ry="'+(1.8+randN(seed,i+80)*2.2).toFixed(1)+'" fill="#ffffff" opacity="0"/>';
    }
    return m;
  }
  function smokeMarkup(box, seed){
    let m='';
    for(let i=0;i<8;i++){
      const x = box.cx + (randN(seed,i)-0.5)*60;
      m += '<circle class="fsteam fsmoke" cx="'+x.toFixed(1)+'" cy="'+(box.yb-52-randN(seed,i+9)*26).toFixed(1)+'" r="'+(6+randN(seed,i+13)*8).toFixed(1)+'" fill="#cbd5e1" opacity="0"/>';
    }
    return m;
  }
  function burnerMarkup(box){
    const cx = box.cx;
    const bot = 326;                     // 火焰基部(近桌面)
    const top = box.yb - 40;             // 火焰尖端(触及器底)
    const mk = (w, tip, c, o, cls)=>{
      const w1 = 24*w, w2 = 9*w;
      return '<path class="'+cls+'" d="M'+cx+' '+bot+' C'+(cx-w1)+' '+(bot-6)+' '+(cx-w1-2)+' '+(top+10+tip)+' '+(cx-w2)+' '+(top+tip)+' C'+(cx-w2*0.4)+' '+(top+tip-6)+' '+(cx)+' '+(top+tip-8)+' '+(cx)+' '+(top+tip)+' C'+(cx)+' '+(top+tip-8)+' '+(cx+w2*0.4)+' '+(top+tip-6)+' '+(cx+w2)+' '+(top+tip)+' C'+(cx+w1+2)+' '+(top+10+tip)+' '+(cx+w1)+' '+(bot-6)+' '+cx+' '+bot+' Z" fill="'+c+'" opacity="'+(o||1)+'"/>';
    };
    return '<g class="fl-burner">'+
      '<ellipse class="fglow" cx="'+cx+'" cy="'+bot+'" rx="62" ry="12" fill="#fb923c" opacity="0"/>'+
      mk(1.15, 0, '#fb923c', .72, 'flame-o') + mk(0.72, 12, '#fbbf24', 1, 'flame-m') + mk(0.36, 20, '#fef3c7', 1, 'flame-i') +
      '<path d="M'+(cx-42)+' 330 h84 l-8 -16 h-68 z" fill="#94a3b8" stroke="#64748b" stroke-width="2"/>'+
      '<rect x="'+(cx-7)+'" y="300" width="14" height="16" rx="2" fill="#e7c978" stroke="#a16207" stroke-width="1.4"/>'+
    '</g>';
  }
  function dropMarkup(box){
    return '<g class="fl-dropg">'+
      '<path d="M'+box.cx+' 56 c-4 6 -7 10 -7 14 a7 7 0 0 0 14 0 c0 -4 -3 -8 -7 -14 z" fill="#8ecdf0" opacity="0"/>'+
      '<ellipse class="fl-ripple" cx="'+box.cx+'" cy="'+(box.mouthY+16)+'" rx="2" ry="2" fill="none" stroke="#7dd3fc" stroke-width="2.4" opacity="0"/>'+
    '</g>';
  }
  function renderStage(){
    const el = $('#flStage');
    if(!el) return;
    const fx = S.fx || {};
    const kind = S.vessel;
    const box = vesselBox();
    const surf = surfaceY();
    const color = fx.color || curColor();
    const old = fx.oldColor;
    const seed = (fx.seed!=null? fx.seed : 1);
    const lift = S.heat ? 34 : 0;
    let m = '';
    // 底座阴影
    m += '<ellipse cx="330" cy="330" rx="240" ry="12" fill="#1e293b" opacity=".12"/>';
    m += '<g transform="translate(0,'+(-lift)+')">';
    m += glassMarkup(kind);
    if(surf!=null) m += liquidPathMarkup(kind, surf, color, old);
    m += solidMarkup(box, seed);
    if(fx.precip && !fx.smoke) m += precipMarkup(box, seed);
    if(fx.smoke) m += smokeMarkup(box, seed);
    if(fx.bubble && !fx.smoke) m += bubbleMarkup(box, seed);
    m += '</g>';
    // 气体标签
    if(fx.bubble && fx.gas){
      m += '<g class="fl-gtag"><rect x="'+(box.cx-44)+'" y="44" width="88" height="24" rx="12" fill="#0f172a" opacity=".82"/>'+
        '<text x="'+box.cx+'" y="60.5" text-anchor="middle" font-size="14" fill="#a5f3fc" font-weight="700">↑ '+(fx.gas||'气体')+'</text></g>';
    }
    // 滴加动画(悬于瓶口上方)
    if(S.pour) m += dropMarkup(box);
    if(S.heat) m += burnerMarkup(box);
    const cls = ['fl-stage-svg'];
    if(S.heat) cls.push('fl-heat');
    if(fx.bubble) cls.push('fl-bubble');
    if(fx.burst) cls.push('fl-burst');
    if(fx.precip && !fx.smoke) cls.push('fl-precip-on');
    if(fx.swirl) cls.push('fl-swirl');
    if(S.ripple) cls.push('fl-ripple-on');
    el.innerHTML = '<svg class="'+cls.join(' ')+'" viewBox="0 0 660 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="自由操作台动画">'+m+'</svg>';
  }
  function startPour(it){
    S.pour = it ? it.name : true;
    cap('滴入/加入: <b style="color:#7dd3fc">'+(it?it.name:'试剂')+'</b> …');
    renderStage();
    later(()=>{ S.pour = null; S.ripple = true; renderStage(); cap(''); }, 800);
    later(()=>{ S.ripple = false; renderStage(); cap(S.cap); }, 1500);
  }
  function animateReaction(res){
    clearFxTimers();
    const prev = curColor();
    if(!res.found){
      S.fx = null;
      cap('未观察到明显反应(可查看右栏建议组合)');
      renderStage();
      return;
    }
    const gas = res.gas || null;
    const precip = res.precip || null;
    const color = res.solutionColor || prev;
    const kind = res.kind || 'color';
    const seed = Math.random()*9999;
    const oldC = (S.fx && S.fx.color && S.fx.color!==color) ? S.fx.color : prev;
    // 1) 混合
    S.fx = { color: prev, oldColor:null, bubble:false, burst:false, precip:false, swirl:true, smoke:false, seed:seed, gas:null, kind:'mix' };
    cap('🌀 混合反应中 …');
    renderStage();
    // 2) 反应主体
    later(()=>{
      S.fx = { color:color, oldColor:(oldC!==color? oldC : null), bubble: !!gas, burst:true,
        precip: !!precip, swirl: !!precip, smoke: kind==='smoke', seed:seed, gas:gas, kind:kind };
      if(gas) cap('🫧 反应放出 <b style="color:#7dd3fc">'+gas+'</b> …');
      else if(precip) cap('🌨 生成沉淀,逐渐沉降 …');
      else if(kind==='smoke') cap('💨 产生烟雾 …');
      else if(kind==='heat') cap('🔥 反应放出大量热 …');
      else cap('🎨 溶液颜色变化中 …');
      renderStage();
    }, 750);
    // 3) 平稳持续
    later(()=>{
      if(S.fx) S.fx.burst = false;
      if(S.fx) S.fx.swirl = false;
      cap('✅ 反应完成,现象已记录(见右栏)');
      renderStage();
    }, 2300);
    // 4) 气泡渐停(反应接近结束)
    later(()=>{
      if(S.fx && S.fx.bubble && !S.heat){ S.fx.bubble = false; }
      renderStage();
    }, 6500);
  }

  function renderItems(){
    const wrap = $('#flItems'); if(!wrap) return;
    wrap.innerHTML='';
    const all = S.items.map(id=>byId(id));
    if(S.water) all.push({kind:'chemical', name:'水', id:'h2o'});
    if(S.ind) all.push({kind:'chemical', name:S.ind==='pp'?'酚酞':'石蕊', id:S.ind});
    if(!all.length){ wrap.innerHTML='<span style="color:var(--muted);font-size:12.5px">点选试剂加入操作台</span>'; return; }
    all.forEach(it=>{
      const d=document.createElement('span');
      d.className='fl-chip';
      d.innerHTML='<i style="background:'+(it.colorHex||'#b8c9d9')+'"></i>'+it.name+' <b>✕</b>';
      d.title='点击移除';
      d.onclick=()=>{
        if(it.id==='h2o'){ $('#flWaterBtn').click(); }
        else if(it.id==='pp'||it.id==='litmus'){ setInd(null); }
        else removeItem(it.id);
      };
      wrap.appendChild(d);
    });
  }
  function renderButtons(){
    const h=$('#flHeatBtn'), w=$('#flWaterBtn'), p=$('#flPhenBtn'), l=$('#flLitmusBtn');
    if(h) h.classList.toggle('on', S.heat);
    if(w) w.classList.toggle('on', S.water);
    if(p){ p.classList.toggle('on', S.ind==='pp'); p.setAttribute('aria-pressed',String(S.ind==='pp')); }
    if(l){ l.classList.toggle('on', S.ind==='litmus'); l.setAttribute('aria-pressed',String(S.ind==='litmus')); }
    $$('.fl-vessel').forEach(b=> b.classList.toggle('on', b.dataset.vessel===S.vessel));
  }
  function renderAll(){
    renderGrid();
    renderItems();
    renderButtons();
    renderStage();
    const stat = $('#flStat');
    if(stat) stat.textContent = '已加入 '+S.items.length+' 种试剂'+(S.heat?' · 加热中':'')+(S.water?' · 含H₂O':'');
  }
  function init(){
    if(!$('#flGrid')) return; // 页面元素不存在则跳过
    renderChips();
    bind();
    renderAll();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
