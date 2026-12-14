// Fully opaque cells cover the landmark footprints. Only the outer edges feather.
const bounds=[
 [0,76,100,24],[70,27,30,22],[0,27,32,22],[0,49,32,27],
 [0,0,32,27],[32,0,38,27],[32,49,38,27],[70,49,30,27],
 [32,27,38,22],[70,0,30,27]
];
export function mist(opened){
 return bounds.map(([x,y,w,h],i)=>opened(i)?'':
  '<div class="cloudbank" style="left:'+x+'%;top:'+y+'%;width:calc('+w+'% + 2px);height:calc('+h+'% + 2px)"></div>').join('');
}
export const descriptions=[
 '挑选一位来客，免费换一份不同的委托。已备物品不会扣除。',
 '献上一碟药材冲泡花茶，恢复 30 点体力，最多恢复至 60 点。',
 '用两方绿花帕裁制一件蓝衫，或用两双软履绣成一双青绣鞋。',
 '给花树浇水，立即补满 8 朵。记得留出上下左右的空格。',
 '选一出戏。接下来 3 份委托可得双倍白银，或额外一半经验。',
 '用千层酥和双花枝设宴，获得 80 银，御膳盘补满 4 份。',
 '放一盏河灯，从三种心愿中选一件礼物送到棋盘。',
 '选择一位朋友。完成该人物下一份委托，额外获得 50 银和 20 体力。',
 '每合成 12 次可巡苑一次，领取宝箱。点击棋盘上的宝箱获得白银和体力。',
 '查阅八类御档，任选一件尚缺的委托物品抄样制作。每完成 5 单可再制一次。'
];
export function options(i,s,{names,patrons,inspect,remaining}){
 const e=s.estate;
 const choices=[];
 const add=(text,run,opts={})=>choices.push({text,run,...opts});
 switch(i){
 case 0:
  s.orders.forEach((items,k)=>add('换单 · '+patrons[k]+'　'+items.map(n=>names[n]).join('、'),({replace})=>replace(k)));
  break;
 case 1:
  add('开茶会 · 体力 +30',()=>{s.energy=Math.min(60,s.energy+30)},{cost:[39],block:s.energy>=60?'体力已满':''});
  break;
 case 2:
  add('裁制蓝衫',null,{cost:[19,19],out:21});
  add('绣青绣鞋',null,{cost:[31,31],out:33});
  break;
 case 3:
  add('浇水 · 补满花树',()=>{s.batch[71]={left:8,until:0}},{block:remaining(71)===8?'花树余量已满':''});
  break;
 case 4:
  for(const [key,text] of [['silver','《金玉满堂》· 白银翻倍'],['xp','《步步高》· 经验加半']]){
   add(text,()=>{e.tune=key;e.left=3},{block:e.left?'戏曲仍在生效':''});
  }
  break;
 case 5:
  add('设宴 · 银 +80',()=>{s.coins+=80;s.batch[70]={left:4+s.kit.cook*2,until:0}},{cost:[61,54]});
  break;
 case 6:
  for(const out of [13,32,44])add('许愿 · '+names[out],null,{out});
  break;
 case 7:
  patrons.forEach((name,k)=>add('邀约 · '+name,()=>{e.friend=k},{block:e.friend!=null?'当前邀约尚未完成':''}));
  break;
 case 8:
  add('巡苑 · 领取宝箱',()=>{e.merges-=12},{out:75,block:e.merges<12?'还需合成 '+(12-e.merges)+' 次':''});
  break;
 case 9:
  for(const n of new Set(s.orders.flatMap(items=>items.filter((_,j)=>!inspect(items).slots[j])))){
   add('制样 · '+names[n],null,{out:n});
  }
  break;
 }
 return choices;
}
