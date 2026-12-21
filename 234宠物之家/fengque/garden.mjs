// 名称、地图坐标、修缮银两、陈设、建筑功能
export const sites=[
 ['春庭门',50,84,12,0,2,'接待访客'],
 ['听雨亭',88,38,24,6,7,'茶会'],
 ['织云坊',16,38,36,12,13,'制衣'],
 ['芍药圃',13,62,48,18,19,'育花'],
 ['鸣凤台',15,15,68,3,4,'点戏'],
 ['重华殿',50,12,88,9,14,'宫宴'],
 ['映月桥',50,56,32,1,8,'放河灯'],
 ['栖霞院',84,62,44,11,17,'会友'],
 ['承露门',50,36,56,5,16,'巡苑'],
 ['藏星阁',88,14,72,10,12,'查阅宫档']
];
export function mountMap(open){
 const view=document.getElementById('world'),land=document.getElementById('land');
 let x=0,y=0,pan,moved;
 function move(a,b){
  x=Math.max(view.clientWidth-land.offsetWidth,Math.min(0,a));
  y=Math.max(view.clientHeight-land.offsetHeight,Math.min(0,b));
  land.style.transform='translate3d('+x+'px,'+y+'px,0)';
 }
 function focus(i){
  move(view.clientWidth/2-land.offsetWidth*sites[i][1]/100,view.clientHeight*.48-land.offsetHeight*sites[i][2]/100);
 }
 land.onpointerdown=e=>{
  if(pan||e.button!==0)return;
  pan={id:e.pointerId,a:e.clientX,b:e.clientY,x,y,target:e.target.closest('game-key')};
  moved=false;e.target.setPointerCapture(e.pointerId);
 };
 land.onpointermove=e=>{
  if(pan?.id!==e.pointerId)return;
  const dx=e.clientX-pan.a,dy=e.clientY-pan.b;
  if(Math.hypot(dx,dy)>6)pan.moved=true;
  if(pan.moved)move(pan.x+dx,pan.y+dy);
 };
 land.onpointerup=e=>{
  if(pan?.id!==e.pointerId)return;
  const p=pan;pan=null;
  moved=p.moved;
 };
 land.onlostpointercapture=land.onpointercancel=e=>{if(pan?.id===e.pointerId)pan=null};
 land.onclick=e=>{if((!moved||!e.detail)&&e.target.closest('game-key'))open(+e.target.closest('game-key').dataset.site)};
 window.addEventListener('resize',()=>{if(!view.hidden)move(x,y)});
 focus(0);
 return {focus,refresh:()=>move(x,y)};
}
