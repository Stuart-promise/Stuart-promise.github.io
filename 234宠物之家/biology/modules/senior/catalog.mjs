const courses = [
  ['mitosis', '观察根尖分生区细胞的有丝分裂', '细胞与显微观察', '在洋葱根尖视野中辨认不同时期的细胞，比较各时期的细胞数量及占比。'],
  ['plasmolysis', '观察植物细胞吸水与失水', '细胞与显微观察', '对照植物细胞在不同外界溶液中的形态，观察质壁分离与复原。'],
  ['transport', '物质跨膜运输', '细胞与显微观察', '比较分子穿过细胞膜的途径，区分自由扩散、协助扩散与主动运输。'],
  ['enzyme', '影响酶活性的条件', '细胞与显微观察', '分别调节温度和 pH，对照反应速率，区分低温抑制与酶的变性。'],
  ['impulse', '神经冲动的产生和传导', '人体与稳态', '观察神经纤维受刺激后的膜电位变化，追踪兴奋在神经纤维上的传导。']
];

export const seniorLessons = courses.map(([slug,title,topic,description]) => ({
  id:'hs-'+slug, title, topic, description, level:'senior', source:'senior',
  path:'modules/senior/'+slug+'-step.html'
}));
