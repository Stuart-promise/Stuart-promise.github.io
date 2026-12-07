// Each state contains a labelled observation and the visual elements of its model.
export const observations = {
  chlorine: {
    title: "氯水与指示剂", question: "同一张紫色石蕊试纸，为什么会先变红，随后褪色？",
    prompt: "如果只记录最后的白色，会漏掉哪条证据？",
    answer: "变红这一瞬间提示溶液呈酸性。最后的褪色记录了色素的变化，两个阶段说明了不同的性质。",
    states: [
      { name: "对照", diagram: ["paper", "#9273a6"], caption: "紫色石蕊试纸", text: "以原试纸的颜色作为对照。", note: "起始观察 · 紫色" },
      { name: "初始变色", diagram: ["paper", "#ce6470"], caption: "试纸先变红", text: "石蕊接触氯水后先呈红色，这反映了溶液的酸性。", note: "石蕊遇酸呈红色" },
      { name: "随后褪色", diagram: ["paper", "#f8faf5"], caption: "色素随后褪去", text: "氯水中的次氯酸能够氧化有色物质，原有颜色逐渐消失。", note: "褪色涉及色素的化学变化" }
    ]
  },
  ammonia: {
    title: "氨的溶解与喷泉现象", question: "密闭瓶里的气体大量溶解，为什么会有水进入瓶中？",
    prompt: "把气体换成难溶于水的气体，还能产生同样明显的现象吗？",
    answer: "在其他条件相同时，难溶气体进入水中的量小，瓶内压强的下降也较小。",
    states: [
      { name: "初始状态", diagram: ["bottle", "8%"], caption: "瓶内气体占据大部分空间", text: "模型开始时，瓶内外气压接近。", note: "瓶内气压 ≈ 外界气压" },
      { name: "气体溶解", diagram: ["bottle", "28%"], caption: "部分气体进入液相", text: "氨易溶于水。当较多氨离开气相时，瓶内气压降低，外界大气压推动水进入。", note: "瓶内气压 < 外界气压" },
      { name: "液面上升", diagram: ["bottle", "75%"], caption: "压差驱动水流，瓶内液面上升", text: "水进入瓶内形成可见的水流，气相空间随之缩小。随着内外压强重新接近平衡，水流减弱。", note: "液面高度为现象示意" }
    ]
  },
  electrolysis: {
    title: "电解与电极上的电子转移", question: "铜电极与含铜离子的溶液中，通电时铜原子怎样变化？",
    prompt: "使用铜阳极时，哪一极的铜质量增加？",
    answer: "阴极上的铜离子得到电子形成金属铜，阴极质量增加。铜阳极上的金属铜失电子进入溶液。",
    states: [
      { name: "铜离子", diagram: ["ion", "Cu²⁺", "#99d5e5"], caption: "溶液中的铜离子", text: "铜离子带两个单位的正电荷，可以向阴极迁移。", note: "Cu²⁺ · 电荷数 +2" },
      { name: "阴极", diagram: ["transfer", "Cu²⁺", "Cu"], caption: "阴极表面发生还原", text: "铜离子从电极得到两个电子，形成金属铜并在表面沉积。", note: "Cu²⁺ + 2e⁻ → Cu" },
      { name: "铜阳极", diagram: ["transfer", "Cu", "Cu²⁺"], caption: "铜阳极表面发生氧化", text: "阳极的铜原子失去电子，变成铜离子进入溶液。", note: "Cu → Cu²⁺ + 2e⁻" }
    ]
  },
  smelting: {
    title: "金属冶炼与电子转移", question: "金属离子变成金属单质时，为什么有的需要两个电子，有的需要三个？",
    prompt: "一摩尔 Al³⁺ 完全还原，要得到多少摩尔电子？",
    answer: "每个铝离子需要三个电子，所以一摩尔 Al³⁺ 需要三摩尔电子。",
    states: [
      { name: "铝离子", diagram: ["transfer", "Al³⁺", "Al"], caption: "一个铝离子得到三个电子", text: "铝在氧化物中常呈 +3 价。还原为单质时，价态降到 0。", note: "Al³⁺ + 3e⁻ → Al" },
      { name: "亚铁离子", diagram: ["transfer", "Fe²⁺", "Fe"], caption: "一个亚铁离子得到两个电子", text: "初始价态为 +2 的铁还原为金属铁，需要两个电子。", note: "Fe²⁺ + 2e⁻ → Fe" },
      { name: "铁离子", diagram: ["transfer", "Fe³⁺", "Fe"], caption: "一个铁离子得到三个电子", text: "初始价态为 +3 时，同样得到金属铁需要转移三个电子。", note: "Fe³⁺ + 3e⁻ → Fe" }
    ]
  },
  sulfur: {
    title: "含硫物质与硫的价态", question: "同一种硫元素在单质和不同的含氧酸根中分别呈几价？",
    prompt: "硫由亚硫酸根中的状态变成硫酸根中的状态，发生了氧化还是还原？",
    answer: "硫的化合价从 +4 升到 +6，发生氧化。",
    states: [
      { name: "单质硫", diagram: ["ion", "S", "#e5cb53"], caption: "单质中各元素的化合价为 0", text: "硫以单质形式存在时，硫元素的化合价为 0。", note: "S · 0 价" },
      { name: "亚硫酸根", diagram: ["ion", "SO₃²⁻", "#bde4da"], caption: "亚硫酸根离子的组成", text: "以氧为 −2 价，三个氧合计 −6，而离子总电荷为 −2，所以硫为 +4 价。", note: "x + 3 × (−2) = −2" },
      { name: "硫酸根", diagram: ["ion", "SO₄²⁻", "#bde4da"], caption: "硫酸根离子的组成", text: "四个氧合计 −8，离子总电荷仍为 −2，所以硫为 +6 价。", note: "x + 4 × (−2) = −2" }
    ]
  },
  "nitric-lab": {
    title: "氮的氧化物与化合价", question: "从 NO 到 NO₂，分子组成、颜色和氮的化合价怎样变化？",
    prompt: "观察到无色气体变为红棕色，是否足以确定是哪种物质？",
    answer: "颜色可以作为线索，还需要结合来源、组成和其他证据进行判断。",
    states: [
      { name: "一氧化氮", diagram: ["atoms", "N,O"], caption: "NO · 一个氮原子和一个氧原子", text: "一氧化氮是无色气体。氧为 −2 价，分子呈电中性，故氮为 +2 价。", note: "NO · 氮为 +2 价" },
      { name: "二氧化氮", diagram: ["atoms", "O,N,O"], caption: "NO₂ · 一个氮原子和两个氧原子", text: "二氧化氮呈红棕色。分子中两个氧合计 −4 价，故氮为 +4 价。", note: "NO₂ · 氮为 +4 价" },
      { name: "价态比较", diagram: ["transfer", "+2", "+4"], caption: "比较两种氧化物中氮的化合价", text: "两种分子都只含氮和氧，但原子个数比不同，外观和化学性质也不同。", note: "由 +2 升至 +4 属于氧化" }
    ]
  },
  bromine: {
    title: "溴元素的不同形态", question: "海水里的溴离子和有颜色的溴单质，是溴元素的哪两种形态？",
    prompt: "只看溶液无色，能否说明其中没有溴元素？",
    answer: "不能。溴离子本身在水中无色，无色溶液仍可能含有溴元素。",
    states: [
      { name: "溴离子", diagram: ["ion", "Br⁻", "#d6e6e2"], caption: "水合溴离子在水中无色", text: "溴在海水中主要以溴离子存在。单原子离子的化合价等于其电荷数。", note: "Br⁻ · 溴为 −1 价" },
      { name: "单质溴", diagram: ["atoms", "Br,Br"], caption: "一个溴分子由两个溴原子组成", text: "常温下单质溴是深红棕色液体。单质中溴的化合价为 0。", note: "Br₂ · 溴为 0 价" },
      { name: "溴酸根", diagram: ["ion", "BrO₃⁻", "#d6e6e2"], caption: "溴酸根中的溴为正价", text: "三个氧合计 −6，离子总电荷为 −1，所以这里的溴为 +5 价。", note: "BrO₃⁻ · 溴为 +5 价" }
    ]
  },
  "chlor-alkali": {
    title: "氯碱工业中的离子交换膜", question: "在理想化的离子交换膜模型里，哪些粒子能通过？",
    prompt: "在这个模型中，电子可以和钠离子一起穿过交换膜吗？",
    answer: "不可以。电解质一侧依靠离子迁移传递电荷，外电路的导线靠电子移动传递电荷。",
    states: [
      { name: "钠离子", diagram: ["membrane", "Na⁺", true], caption: "阳离子可通过阳离子交换膜", text: "膜内固定的带负电基团允许阳离子迁移。以 Na⁺ 为例，模型示意了这种选择性。", note: "Na⁺ · 可通过" },
      { name: "氯离子", diagram: ["membrane", "Cl⁻", false], caption: "阴离子受到阻挡", text: "在理想模型中，阳离子交换膜限制阴离子通过，使两侧溶液保持分隔。", note: "Cl⁻ · 受阻" },
      { name: "电子", diagram: ["membrane", "e⁻", false], caption: "电子沿外电路移动", text: "电子不通过膜。在工业电解装置中，金属导线中的电子移动与溶液中的离子定向移动共同形成电流。", note: "e⁻ · 走外电路" }
    ]
  }
};
