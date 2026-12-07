import {juniorLessons} from './modules/junior/catalog.mjs';
import {kidsLessons} from './modules/kidslab/catalog.mjs';
import {seniorLessons} from './modules/senior/catalog.mjs';

export const sources = {school:'本站实验', junior:'浮力互动演示', kidslab:'KidsLab', senior:'铜匠实验室'};
export const sections = ['力学','电磁学','光学','声学','热学','近代物理'];
export const lessons = [
  {id:'lens', title:'探究凸透镜成像规律', topic:'光学', level:'both', source:'school',
    description:'改变物距和焦距，看两条光线在哪里相交，对照实像、虚像、像距和放大率。', path:'modules/optics/'},
  ...juniorLessons, ...kidsLessons, ...seniorLessons
].map(lesson=>({...lesson, group:sections.indexOf(lesson.topic)}));
