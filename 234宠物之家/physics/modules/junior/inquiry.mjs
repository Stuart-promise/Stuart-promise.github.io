import {juniorLessons} from './catalog.mjs';

const get = id => document.getElementById(id);
const svg = get('diagram');
const ns = 'http://www.w3.org/2000/svg';
const ink = '#233f4d', teal = '#177d7d', amber = '#ad5632', grid = '#c8d8d6';
const controls = new Map();
const lab = new URLSearchParams(location.search).get('lab');
const lesson = juniorLessons.find(entry => entry.id === 'jr-'+lab && entry.source === 'school');
let released = false;
let audioContext, tone;
let latestRecord = '';

function shape(tag, attrs, parent = svg) {
  const el = document.createElementNS(ns,tag);
  for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
  parent.append(el);
  return el;
}
function line(x1,y1,x2,y2,stroke=ink,width=2,parent=svg) {
  return shape('line',{x1,y1,x2,y2,stroke,'stroke-width':width},parent);
}
function label(x,y,content,anchor='middle',fill=ink) {
  shape('text',{x,y,'text-anchor':anchor,fill}).textContent=content;
}
function setting(id,name,min,max,value,unit='',step=1) {
  const choices = Array.isArray(min);
  const el = document.createElement(choices?'select':'input');
  const wrapper = document.createElement('div');
  wrapper.className='setting';
  const caption=document.createElement('label'),output=document.createElement('output');
  el.id=id; caption.htmlFor=id; caption.textContent=name; output.htmlFor=id;
  if(choices) {
    for (const [key,text] of min) el.add(new Option(text,key));
  } else {
    el.type='range'; el.min=min; el.max=max; el.step=step;
  }
  el.value=value;
  wrapper.append(caption,output,el); get('controls').append(wrapper);
  controls.set(id,{el,output,value,unit,choices});
  el.addEventListener(choices?'change':'input',()=>{
    released=false;
    stopTone();
    render();
  });
}
function num(id){return Number(controls.get(id).el.value);}
function readings(rows) {
  get('readout').replaceChildren();
  for (const [name,value] of rows) {
    const block=document.createElement('div'),title=document.createElement('span'),data=document.createElement('b');
    block.className='reading'; title.textContent=name; data.textContent=value;
    block.append(title,data); get('readout').append(block);
  }
  latestRecord=rows.map(([name,value])=>name+' '+value).join('，');
}

function lever() {
  const leftN=num('left-count'),rightN=num('right-count'),leftArm=num('left-arm'),rightArm=num('right-arm');
  const left=leftN*leftArm,right=rightN*rightArm;
  const sign=Math.sign(right-left),angle=released?sign*8:0;
  const beam=shape('g',{transform:'rotate('+angle+' 320 110)'});
  line(88,110,552,110,ink,10,beam);
  for(let i=-5;i<=5;i++)shape('circle',{cx:320+i*44,cy:110,r:2.5,fill:'white'},beam);
  shape('path',{d:'M320 113 L298 150 L342 150 Z',fill:'#92adaa'});
  line(282,151,358,151,ink,3);
  const rad=angle*Math.PI/180;
  for(const [offset,count,color] of [[-leftArm,leftN,teal],[rightArm,rightN,amber]]){
    const x=320+offset*44*Math.cos(rad),y=110+offset*44*Math.sin(rad);
    line(x,y,x,y+20,color,2);
    for(let i=0;i<count;i++)shape('rect',{x:x-15,y:y+19+i*12,width:30,height:10,rx:2,fill:color});
    label(x,y+42+count*12,count+' N','middle',color);
  }
  label(320,52,'每个钩码重 1 N，每格 1 cm');
  const trend=sign===0?'水平平衡':sign<0?'左端下沉':'右端下沉';
  label(320,261,released?'松手后的趋势：'+trend:'杠杆由外力保持水平');
  get('action').textContent=released?'扶回水平':'松手观察';
  readings([['左侧力 × 力臂',left+' N·cm'],['右侧力 × 力臂',right+' N·cm']]);
  get('result').textContent=left===right?'两侧乘积相等，水平松手后仍平衡。':'两侧乘积不等，乘积较大的一端有下沉趋势。';
  latestRecord='左 '+leftN+' N × '+leftArm+' cm，右 '+rightN+' N × '+rightArm+' cm，'+trend+'。';
}
function sound() {
  const f=num('frequency'),a=num('amplitude'),left=58,right=608,baseline=143;
  for(let i=0;i<=10;i++) {
    const x=left+(right-left)*i/10;
    line(x,45,x,237,grid,1);
    if(i%2===0)label(x,258,i*2);
  }
  for(const offset of [-80,-40,0,40,80])line(left,baseline+offset,right,baseline+offset,grid,1);
  line(left,baseline,right,baseline,ink,1.5);
  const points=[];
  for(let i=0;i<=550;i++) {
    const t=(i/550)*.020;
    points.push((left+i)+','+(baseline-85*a/100*Math.sin(2*Math.PI*f*t)).toFixed(2));
  }
  shape('polyline',{points:points.join(' '),fill:'none',stroke:teal,'stroke-width':3});
  label(18,29,'相对振幅','start');label(right,287,'时间 / ms','end');
  get('action').textContent='试听 1 秒';
  readings([['频率',f+' Hz'],['周期',(1000/f).toFixed(2)+' ms'],['相对振幅',a+'%']]);
  get('result').textContent='横轴始终显示 20 ms。同一时间内的周期数反映频率，波峰离中线的高度反映振幅。';
}
function heat() {
  const specimen=controls.get('specimen').el;
  const c=Number(specimen.value), mass=num('mass')/1000,seconds=num('time'), power=25;
  const temperature=(t,capacity)=>20+power*t/(mass*capacity);
  const x=t=>64+t/180*526, y=temp=>246-(temp-20)/60*191;
  for(const t of [0,30,60,90,120,150,180]){line(x(t),50,x(t),246,grid,1);label(x(t),269,t);}
  for(const temp of [20,30,40,50,60,70,80]){line(64,y(temp),590,y(temp),grid,1);label(53,y(temp)+5,temp,'end');}
  label(17,26,'温度 / °C','start');label(592,293,'加热时间 / s','end');
  const name=specimen.selectedOptions[0].textContent;
  for(const [capacity,color] of [[c,amber],[4200,teal]]){
    line(x(0),y(20),x(seconds),y(temperature(seconds,capacity)),color,4);
    shape('circle',{cx:x(seconds),cy:y(temperature(seconds,capacity)),r:5,fill:color});
  }
  label(469,28,'水','end',teal);label(590,28,name,'end',amber);
  readings([['每杯吸热',(power*seconds/1000).toFixed(2)+' kJ'],['水的温度',temperature(seconds,4200).toFixed(1)+' °C'],[name+'的温度',temperature(seconds,c).toFixed(1)+' °C']]);
  get('result').textContent='水的比热容取 4200 J/(kg·°C)，'+name+'取 '+c+' J/(kg·°C)。质量和吸热量相同时，比热容越小，温升越大。';
  latestRecord='各 '+num('mass')+' g，加热 '+seconds+' s，'+latestRecord+'。';
}

function stopTone() {
  if (!tone) return;
  tone.stop();
  tone=null;
}
async function listen(){
  const supported=window.AudioContext || window.webkitAudioContext;
  if(!supported){get('result').textContent='当前浏览器无法播放声音，可通过波形比较频率和振幅。';return;}
  try {
    audioContext ||= new supported();
    await audioContext.resume();
    stopTone();
    const when=audioContext.currentTime, amp=num('amplitude')/100*.12;
    const current=audioContext.createOscillator(),gain=audioContext.createGain();
    current.frequency.value=num('frequency');
    gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(amp,when+.025);
    gain.gain.setValueAtTime(amp,when+.94);gain.gain.linearRampToValueAtTime(0,when+1);
    current.connect(gain).connect(audioContext.destination);
    current.onended=()=>{current.disconnect();gain.disconnect();if(tone===current)tone=null;};
    tone=current;current.start();current.stop(when+1.01);
  }catch{get('result').textContent='浏览器暂时无法播放声音，仍可用波形比较声音。';}
}
const configs={
  lever:{question:'右边少挂一个钩码，要把它移到哪里才能重新平衡？',model:'模型忽略杆重与支点摩擦。力臂取水平放手前的数值，倾斜角度只示意初始转动方向。',start(){
    setting('left-count','左侧钩码',1,5,2,'个');setting('left-arm','左侧悬挂距离',1,5,3,'cm');
    setting('right-count','右侧钩码',1,5,3,'个');setting('right-arm','右侧悬挂距离',1,5,2,'cm');
  },draw:lever,act(){released=!released;render();}},
  sound:{question:'保持振幅不变，提高频率，波形和听到的声音各有什么变化？',model:'演示采用正弦纯音。响度也受距离、频率、设备音量与听觉影响；比较振幅时应保持其他条件相同。',start(){
    setting('frequency','频率',100,900,250,'Hz',10);setting('amplitude','相对振幅',5,100,45,'%',5);
  },draw:sound,act:listen},
  heat:{question:'给质量相同的两杯物质提供相同热量，谁升温更快？',model:'初温均为 20 °C，每杯以 25 W 吸热；假定不散热、样品内温度均匀，比热容取近似常数。',start(){
    setting('specimen','与水对比的样品',[[2100,'食用油'],[840,'干沙']],null,2100);
    setting('mass','每杯质量',100,300,200,'g',10);setting('time','加热时间',0,180,60,'s',5);
  },draw:heat}
};
const config=Object.hasOwn(configs,lab)?configs[lab]:null;
function render(){
  for(const {el,output,unit,choices} of controls.values()) output.textContent=choices?'':el.value+' '+unit;
  svg.replaceChildren();config.draw();
}
if(lesson && config) {
  document.title=lesson.title+' · 物理实验室';
  get('title').textContent=lesson.title;get('question').textContent=config.question;
  svg.setAttribute('aria-label',lesson.title+'示意图');get('model').textContent=config.model;
  config.start();render();get('experiment').hidden=false;
  if(config.act){get('action').hidden=false;get('action').onclick=config.act;}
  get('reset').onclick=()=>{
    stopTone();released=false;
    for(const {el,value} of controls.values())el.value=value;
    render();
  };
  get('record').onclick=()=>{
    const row=document.createElement('li');row.textContent=latestRecord;
    get('records').append(row);get('record-status').textContent='已记录第 '+get('records').children.length+' 组读数。';
  };
  window.addEventListener('pagehide',stopTone);
}else{
  get('title').textContent='未找到这个实验';
  const link=document.createElement('a');link.href='../../';link.textContent='返回物理实验室';get('question').append(link);
}
