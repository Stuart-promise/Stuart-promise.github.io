import {kidsLessons} from './modules/kidslab/catalog.mjs';
import {seniorLessons} from './modules/senior/catalog.mjs';
import {plantLessons} from './modules/photosynthesis/catalog.mjs';

export const sources = {kidslab:'KidsLab', plant:'光合作用模拟', senior:'铜匠实验室', school:'本站实验'};
export const sections = ['细胞与显微观察','植物生理','遗传与变异','人体与稳态','生态系统'];
export const lessons = [
  ...kidsLessons, ...plantLessons, ...seniorLessons,
  {id:'peas', title:'豌豆的一对相对性状', topic:'遗传与变异', level:'both', source:'school',
    description:'为两株豌豆选择基因型，用遗传方格预测子叶颜色，再用模拟后代检验孟德尔分离定律。', path:'modules/peas/'},
  {id:'quadrat', title:'用样方法估算草地植物密度', topic:'生态系统', level:'both', source:'school',
    description:'在模拟草地上随机抽取样方，统计车前草株数，比较抽样估计与全样地清点结果。', path:'modules/quadrat/'}
].map(lesson=>({...lesson,group:sections.indexOf(lesson.topic)}));
