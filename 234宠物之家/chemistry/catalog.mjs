import {tongjiangLessons} from './modules/tongjiang/catalog.mjs';

export const sources = {
  kidslab: 'KidsLab',
  ionization: '电解质的电离',
  workbench: '虚拟化学实验室',
  tongjiang: '铜匠实验室'
};
export const levelNames = {junior: '初中', senior: '高中', both: '初高中'};
export const sections = ['基础探究', '自由操作与分步演示', '高中专题'];

const kids = [
  ['mass', '质量守恒实验室', '质量守恒', '对比敞口和密闭容器，观察天平读数与逸出气体的质量。', 'junior', 'mass-conservation-lab'],
  ['ph', '酸碱指示剂', '溶液与 pH', '测试生活中的溶液，比较不同 pH 下指示剂的颜色。', 'both', 'ph-lab'],
  ['organic', '有机分子工坊', '分子结构', '用原子和化学键搭建三维分子，再转动模型观察空间结构。', 'senior', 'organic-builder-lab']
];
const demos = [
  ['kmno4_o2', '加热高锰酸钾制取氧气', '氧气', '观察试管和集气装置中的变化，辨别氧气的检验现象。', 'junior'],
  ['caco3_co2', '大理石与稀盐酸制取二氧化碳', '二氧化碳', '从气泡和石灰水的变化判断生成的气体。', 'junior'],
  ['zn_h2', '锌与稀盐酸制取氢气', '金属的性质', '观察金属表面产生的气泡，联系金属与酸的反应。', 'both'],
  ['titration', '中和滴定', '酸碱滴定', '跟随分步演示，比较滴定终点前后的指示剂颜色。', 'senior'],
  ['fe_cuso4', '铁钉与硫酸铜溶液的反应', '置换反应', '从铁钉表面和溶液的颜色变化，判断生成了什么。', 'both'],
  ['electrolysis', '电解水', '水的组成', '比较两极收集的气体体积，探究水的组成。', 'both']
];

export const lessons = [
  ...kids.map(([id,title,topic,description,level,folder]) => ({
    id,title,topic,description,level,group:0,source:'kidslab',path:'modules/kidslab/'+folder+'/'
  })),
  {id:'ionization', title:'电解质的电离', topic:'离子与导电', description:'同时观察粒子运动与电路，比较固态食盐、食盐水和蔗糖溶液的导电性。', level:'senior', group:0, source:'ionization', path:'modules/ionization/'},
  {id:'workbench', title:'自由实验台', topic:'自主探究', description:'挑选容器、试剂和指示剂，自行混合并观察实验现象。', level:'both', group:1, source:'workbench', path:'modules/workbench/?view=freelab'},
  ...demos.map(([key,title,topic,description,level]) => ({
    id:'bench-'+key,title,topic,description,level,group:1,source:'workbench',path:'modules/workbench/?experiment='+key
  })),
  ...tongjiangLessons.map(lesson => ({...lesson,level:'senior',group:2,source:'tongjiang'}))
];

export function readFilters(params) {
  const level = params.get('level'), source = params.get('source');
  return {
    level: ['junior','senior'].includes(level) ? level : 'all',
    source: Object.hasOwn(sources, source) ? source : 'all',
    query: (params.get('q') || '').slice(0,70)
  };
}
export function filterParams({level,source,query}) {
  const params = new URLSearchParams();
  if (level !== 'all') params.set('level',level);
  if (source !== 'all') params.set('source',source);
  if (query) params.set('q',query);
  return params;
}
