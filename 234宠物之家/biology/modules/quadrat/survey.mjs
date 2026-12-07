const $=id=>document.getElementById(id);
const side=6, area=side*side;
let plots, remaining, selected, records;
const code=i=>String.fromCharCode(65+Math.floor(i/side))+(i%side+1);
const fmt=n=>Number(n.toFixed(2)).toString();

function createPlot(density) {
  const plants=[];
  for(let row=0;row<3;row++) for(let col=0;col<4;col++) {
    if (Math.random()<density) plants.push({
      x:(col+.25+.5*Math.random())/4, y:(row+.28+.44*Math.random())/3,
      angle:Math.random()*Math.PI
    });
  }
  return plants;
}
function paint() {
  const canvas=$('zoom'), ctx=canvas.getContext('2d');
  const plants=selected===null ? [] : plots[selected];
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const p of plants) {
    ctx.save(); ctx.translate(p.x*canvas.width,p.y*canvas.height); ctx.rotate(p.angle);
    for(let k=0;k<6;k++) {
      ctx.rotate(Math.PI/3);
      ctx.fillStyle=k%2?'#577541':'#718b48'; ctx.beginPath();
      ctx.ellipse(10,0,13,5,0,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#d1d39e'; ctx.beginPath(); ctx.moveTo(1,0); ctx.lineTo(21,0); ctx.stroke();
    }
    ctx.restore();
  }
  canvas.setAttribute('aria-label',selected===null?'尚未选择样方':code(selected)+' 样方中有 '+plants.length+' 株车前草');
  $('field').replaceChildren(...plots.map((plot,i)=>{
    const cell=document.createElement('span');
    const sampled=records.includes(i);
    cell.textContent=sampled?plot.length:code(i);
    if(sampled) cell.classList.add('done');
    if(i===selected) cell.classList.add('selected');
    cell.setAttribute('aria-label',code(i)+(sampled?'，已记录 '+plot.length+' 株':'，尚未记录'));
    return cell;
  }));
}
function newMeadow() {
  const patch=Math.floor(Math.random()*side);
  plots=Array.from({length:area},(_,i)=>{
    const nearPatch=Math.abs(i%side-patch)<2;
    return createPlot(nearPatch ? .58 : .25);
  });
  remaining=plots.map((_,i)=>i); selected=null; records=[];
  $('covered').textContent='已记录 0 / '+area+' 个样方';
  $('history').textContent='尚无记录。'; $('estimate').textContent=''; $('actual').textContent='';
  $('feedback').textContent='点击「随机抽取样方」开始调查。'; $('sample-title').textContent='样方观察窗';
  $('record').hidden=true; $('draw').hidden=false; $('draw').disabled=false; $('check').disabled=true;
  paint();
}
$('draw').addEventListener('click',()=>{
  const index=Math.floor(Math.random()*remaining.length);
  [selected]=remaining.splice(index,1);
  $('sample-title').textContent='样方 '+code(selected)+' · 1 m²';
  $('number').value=''; $('record').hidden=false; $('draw').hidden=true;
  $('feedback').textContent='每一簇叶片是一株车前草。'; paint();
});
$('record').addEventListener('submit',event=>{
  event.preventDefault();
  if(selected===null || records.includes(selected)) return;
  const count=plots[selected].length;
  if($('number').valueAsNumber!==count) { $('feedback').textContent='再数一次。每株都有一个独立的叶丛中心。'; return; }
  records.push(selected);
  const total=records.reduce((sum,i)=>sum+plots[i].length,0);
  const density=total/records.length;
  $('covered').textContent=`已记录 ${records.length} / ${area} 个样方`;
  $('history').textContent=records.map(i=>code(i)+'：'+plots[i].length+' 株').join(' · ');
  $('estimate').textContent=`样方平均密度为 ${total} ÷ ${records.length} = ${fmt(density)} 株/m²。按未舍入的密度推算，整块草地约有 ${Math.round(density*area)} 株。`;
  $('feedback').textContent=remaining.length?'已记录，可继续随机抽样。':'全部样方均已调查。';
  $('record').hidden=true; $('draw').hidden=false; $('draw').disabled=!remaining.length; $('check').disabled=false; paint();
});
$('check').addEventListener('click',()=>{
  const total=plots.reduce((sum,p)=>sum+p.length,0);
  $('actual').textContent=`全草地实际有 ${total} 株，平均密度 ${fmt(total/area)} 株/m²。可以继续抽样，观察估计值怎样变化。`;
});
$('new').addEventListener('click',newMeadow);
newMeadow();
