export const gates=[1,5,12,22,34,47,60,74,88,100];
export const patrons=['绮罗','阿芷','陆太医','素秋','何掌膳','明妃','小棠','云笺'];
export const cap=108000;
export const threshold=lv=>Math.round(cap*((lv-1)/99)**1.5);
export function rank(xp){
 let lv=1;
 while(lv<100&&xp>=threshold(lv+1))lv++;
 return lv;
}
// XP approximates four seconds of sourcing/merging per base item,
// plus eight seconds for finding and submitting a commission.
export function experience(items,level){
 return 8+items.reduce((sum,n)=>sum+4*2**(level(n)-1),0);
}
export function request(k,lv,paths,random=Math.random){
 const pick=(from,to)=>from+Math.floor(random()*(to-from+1));
 const pools=[[0,2],[1,0],[1,5],[2,0],[7],[3,4],[6],[0,1,2]];
 const pool=pools[k];
 const g=pool[pick(0,pool.length-1)];
 const max=[8,4,8,5,5,7,6,4];
 const top=Math.min(max[g],3+Math.floor(lv/16));
 const tier=k===0?pick(2,Math.min(top,4)):pick(Math.max(2,top-2),top);
 const needs=[paths[g].start+tier-1];
 if(k>0&&(k===7||random()<.25+lv/200)){
  const secondary=[0,1,2].filter(x=>x!==g);
  const p=secondary[pick(0,secondary.length-1)];
  needs.push(paths[p].start+pick(0,Math.min(3,Math.floor(lv/15))));
 }
 return needs;
}
