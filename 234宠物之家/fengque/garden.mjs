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
export const acts=[
 ['初选',6,'入宫那日，你故意把牡丹绣小了三分，只想落选回家。掌事姑姑却翻过绣绷，指着背面没有一根线头的花瓣说：“留她，去织造司。”\n当夜，你又梦见旧苑那场大火。醒来时，手里攥着一枚焦黑的门环。离梦里的火期，还有七天。'],
 ['茶中盟',8,'雨打亭檐，茶娘阿芷把两只茶盏倒扣在桌上。盏底各贴着半张纸，拼起来恰是一张领料单。\n“三匹贡锦，领料人写的是我。一个端茶的，拿什么裁这么大的衣裳？”你认出单上的金蝶印，悄悄把她的名字拆进了帕子里。'],
 ['一针得宠',10,'太后寿宴前，御屏上的凤凰被人剪去了长翎。你用碎锦补出满天星斗，烛光一照，凤尾仿佛越过了银河。\n赏赐连夜送到。昔日同屋的绣娘素秋却站在门外，轻声问：“往后，我得叫你一声姑姑了？”'],
 ['花下疑云',12,'你循着焦味挖开花圃，铜匣里藏着半本库簿。三匹贡锦都记作了烧损，落款竟是明日。\n素秋替你拂去袖口的泥。她说哥哥还在管事手下当差，央你把匣子交给她。你只取走一页，答应等她一晚。'],
 ['台前失势',15,'戏唱到半折，管事呈上从你房里搜出的贡锦。素秋跪在台下，说亲眼见你把库簿埋进花圃。\n你交出腰牌，被遣去旧苑守夜。路过戏台时，一只茶盏滚到脚边，底下刻着两个字——看水。'],
 ['空殿',18,'旧苑的水渠干得见底。你沿渠走到重华殿，隔窗听见管事催人堵住上游。梦里那场火，原来早有人安排。\n殿前更鼓响了六下。你摘下最后一支银簪，托小内侍把那页库簿带给阿芷。'],
 ['桥下相逢',22,'月落时，阿芷在桥洞里掀开一张油布。十几名被冒名领料的宫人都在，人人捧着一张按了指印的茶纸。\n“一个人的话没人信，那我们一道说。”你第一次知道，那方小小的帕子，已经传遍六宫。'],
 ['旧友夜归',26,'素秋抱着一卷湿透的绸缎来见你。她替管事作伪证，哥哥却仍被锁在库中。她把钥匙放在窗台上，没敢抬头。\n你将灯递给她：“先去开门。天亮之后，你说过的每一句话，都要当众再说一遍。”'],
 ['重入朱门',30,'第七夜，旧苑果然起火。水渠却已疏通，众人保住了库房和账箱。晨钟未歇，你穿着守夜的粗衣，领着众人重入承露门。\n管事指着金蝶印说账无差错。素秋展开一块旧绣样：“这印上的蝶，去年就断了一根须。”'],
 ['名留星阁',36,'藏星阁封存的旧账上，金蝶果然缺须。新账用的却是完整的私印。管事伏罪，素秋也认了伪证。太后问你想领什么赏。\n你请把库簿改成两份，一份入阁，一份留给做工的人。多年后，新来的小绣娘翻开第一页，看见自己的名字，端端正正写在凤凰旁边。']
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
  pan={id:e.pointerId,a:e.clientX,b:e.clientY,x,y,target:e.target.closest('button')};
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
 land.onclick=e=>{if((!moved||!e.detail)&&e.target.closest('button'))open(+e.target.closest('button').dataset.site)};
 window.addEventListener('resize',()=>{if(!view.hidden)move(x,y)});
 focus(0);
 return {focus,refresh:()=>move(x,y)};
}
