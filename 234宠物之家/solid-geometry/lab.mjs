import {makeSolid, cutSolid, planeThrough, supportRange} from './math.mjs?v=1';
import {createViews} from './view.mjs?v=ball1';
import {createBallControls} from './ball-controls.mjs?v=1';

const $ = id => document.getElementById(id);
const defaults = {
  cube: {edge:2}, box: {width:3,depth:2,height:1.5}, tetra: {edge:2},
  pyramid: {edge:2,height:2}, prism: {edge:2,height:2/Math.sqrt(3)}, sphere: {radius:1}
};
const dimensionNames = {edge:'棱长',width:'长',depth:'宽',height:'高',radius:'半径'};
const savedDimensions = Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,{...value}]));
const presetNames = {
  hexagon:'中心正六边形', horizontal:'水平中截面', rectangle:'对角矩形', corner:'切下一个角',
  pentagon:'斜切五边形', vertical:'竖直截面', oblique:'倾斜截面', smallcircle:'偏心圆截面', custom:'自定切面'
};
const views = createViews($('scene'),$('section'));
const ballControls = createBallControls(render);
const degrees = 180/Math.PI;
const unit = v => v.map(x=>x/Math.hypot(...v));
const format = (value, digits=3) => Number(value.toFixed(digits)).toString();
const checked = {incircle:true, insphere:false};
let solid, normal, offset, section, display='whole';
let definedBy = [];
const mode = () => $('mode').value;

function fieldName(key) {
  return key==='edge' && ['pyramid','prism'].includes(solid.kind) ? '底面边长' : dimensionNames[key];
}
function updateSizeForm() {
  const dims = savedDimensions[solid.kind];
  const fields = [];
  for (const [key,value] of Object.entries(dims)) {
    const label = document.createElement('label'), input = document.createElement('input');
    label.textContent = fieldName(key);
    Object.assign(input,{id:'size-'+key,type:'number',step:'any',min:'0.01',max:'1000',required:true,value:String(value)});
    label.append(input); fields.push(label);
  }
  $('size-fields').replaceChildren(...fields);
  $('dimensions').textContent = Object.entries(dims).map(([k,v])=>fieldName(k)+' '+format(v)).join(' · ');
}

function fillEdges() {
  if (!solid.edges.length) return;
  const incident = solid.edges.map((e,i)=>e.includes(0)?i:-1).filter(i=>i>=0);
  for (let i=0;i<3;i++) {
    const select = $('edge-'+i);
    select.replaceChildren(...solid.edges.map(([a,b],index)=>new Option(solid.labels[a]+solid.labels[b],String(index))));
    select.value=String(incident[i]); $('fraction-'+i).value='50';
  }
}
function setModel(kind) {
  solid=makeSolid(kind,savedDimensions[kind]);
  ballControls.setSolid(solid);
  $('mode').querySelector('[value="points"]').disabled=kind==='sphere';
  const presets = kind==='cube' ? ['hexagon','horizontal','rectangle','corner','pentagon','vertical','oblique'] :
    kind==='sphere' ? ['horizontal','smallcircle','vertical','oblique'] : ['horizontal','vertical','oblique'];
  $('preset').replaceChildren(...[...presets,'custom'].map(id=>new Option(presetNames[id],id)));
  updateSizeForm(); fillEdges();
  setPreset(presets[0]);
}
function changeDimensions(dims) {
  const which=$('preset').value;
  savedDimensions[solid.kind]=dims;
  solid=makeSolid(solid.kind,dims);
  ballControls.setSolid(solid);
  updateSizeForm();
  if (which!=='custom') setPreset(which);
  else if (mode()==='points') updateThreePoints();
  else { syncAngleInputs(); render(); }
}
$('dimensions-form').addEventListener('submit',e=>{
  e.preventDefault();
  const dims=Object.fromEntries(Object.keys(defaults[solid.kind]).map(key=>[key,$('size-'+key).valueAsNumber]));
  if (Object.values(dims).every(v=>Number.isFinite(v)&&v>=.01&&v<=1000)) changeDimensions(dims);
});
$('default-dimensions').onclick=()=>changeDimensions({...defaults[solid.kind]});

function updateModeVisibility() {
  const points=mode()==='points';
  $('angle-controls').hidden=points; $('point-controls').hidden=!points;
}
function setOffsetRange() {
  const [low,high]=supportRange(solid,normal);
  const step=10**(Math.floor(Math.log10(Math.max(Math.abs(low),Math.abs(high))))-2);
  const pad=(high-low)*.08;
  const slider=$('offset');
  slider.step=String(step);
  slider.min=String(Math.floor((low-pad)/step)*step);
  slider.max=String(Math.ceil((high+pad)/step)*step);
  offset=Math.max(+slider.min,Math.min(+slider.max,offset));
  slider.value=String(offset);
  $('offset-value').value=format(offset,4)+' 单位';
}
function syncAngleInputs() {
  const [x,y,z]=normal;
  const tilt=Math.acos(Math.max(-1,Math.min(1,z)))*degrees;
  const az=Math.hypot(x,y)<1e-12 ? Number($('azimuth').value)||0 : Math.atan2(y,x)*degrees;
  $('azimuth').value=String(az); $('tilt').value=String(tilt);
  $('azimuth-value').value=format(az,1)+'°'; $('tilt-value').value=format(tilt,1)+'°';
  setOffsetRange();
}
function setPreset(id) {
  $('preset').value=id;
  if (id==='custom') return;
  $('mode').value='angle'; updateModeVisibility(); definedBy=[];
  normal=[0,0,1]; offset=0;
  if (id==='hexagon' || id==='corner') normal=unit([1,1,1]);
  if (id==='rectangle') normal=unit([1,1,0]);
  if (id==='vertical') normal=[1,0,0];
  if (id==='oblique' || id==='pentagon') normal=unit([1,2,3]);
  if (id==='horizontal') {
    const [bottom,top]=supportRange(solid,normal);
    offset=(bottom+top)/2;
  }
  if (id==='corner') offset=supportRange(solid,normal)[1]*2/3;
  if (id==='pentagon') offset=.15*savedDimensions.cube.edge;
  if (id==='smallcircle') offset=solid.sphere.radius/2;
  syncAngleInputs(); render();
}
function updateThreePoints() {
  definedBy=[0,1,2].map(i=>{
    const [a,b]=solid.edges[+$('edge-'+i).value].map(j=>solid.vertices[j]);
    const value=+$('fraction-'+i).value;
    $('fraction-value-'+i).value=value+'%';
    return a.map((x,k)=>x+(b[k]-x)*value/100);
  });
  const plane=planeThrough(...definedBy);
  if (plane) {
    const sign=plane.normal[2]<0?-1:1;
    normal=plane.normal.map(x=>sign*x); offset=sign*plane.offset;
  } else normal=null;
  render();
}
function equation() {
  const terms=[];
  normal.forEach((a,i)=>{
    if (Math.abs(a)<1e-9) return;
    const sign=a<0?'−':'+', value=Math.abs(a);
    const coefficient=Math.abs(value-1)<1e-9?'':format(value,4);
    terms.push((terms.length?' '+sign+' ':a<0?'−':'')+coefficient+'xyz'[i]);
  });
  const rounded=[...normal,offset].some(x=>Math.abs(x-Number(x.toFixed(4)))>1e-10);
  return '切面　'+terms.join('')+(rounded?' ≈ ':' = ')+format(offset,4);
}
function measure(value) {
  if (value==null) return '—';
  const abs=Math.abs(value);
  const text=abs>0 && (abs<.001 || abs>=1e6) ? value.toExponential(2) : format(value);
  return text;
}
function writeMeasurement(id,value,units) {
  const reading=$(id);
  reading.textContent=measure(value);
  if (value!=null) {
    const unit=document.createElement('small');
    unit.textContent=units;
    reading.append(' ',unit);
  }
}
function describeTangency() {
  if (!section) return '重新选择三点后可测量截面。';
  if (section.kind==='circle') return '球截面为圆。球心到切面的距离为 d，截面半径满足 r² = R² − d²。';
  if (section.kind!=='polygon') return section.kind==='empty'?'切面位于几何体外。将切面移回几何体即可得到截面。':'切面只接触几何体的边界，截面面积为 0。';
  let text=section.incircle?'截面内切圆与每条边相切，半径 r = 2 × 面积 ÷ 周长。':'这个截面没有同时与每一条边相切的圆。';
  if (!solid.insphere) text+=' 该几何体没有与全部表面相切的内切球。';
  return text;
}
function render() {
  section=normal?cutSolid(solid,normal,offset):null;
  const warning=$('warning');
  warning.hidden=!!section; warning.textContent=section?'':'三点重合或共线，无法唯一确定切面。请换一条棱或移动取点位置。';
  $('equation').hidden=!section;
  $('equation').textContent=section?equation():'';
  $('shape').textContent=section?.name??'未确定切面';
  writeMeasurement('area',section?.area,'平方单位');
  writeMeasurement('perimeter',section?.perimeter,'单位');
  $('radius-name').textContent=section?.circle?'截面圆半径':'截面内切圆半径';
  writeMeasurement('inradius',section?.circle?.radius??section?.incircle?.radius,'单位');
  writeMeasurement('ball-radius',solid.insphere?.radius,'单位');
  $('positive-volume').textContent=measure(section?.positiveVolume);
  $('negative-volume').textContent=measure(section?.negativeVolume);
  $('total-volume').textContent=measure(solid.volume);
  $('tangency').textContent=describeTangency();
  $('incircle').disabled=!section?.incircle; $('insphere').disabled=!solid.insphere;
  for(const id of ['incircle','insphere']) $(id).checked=!$(id).disabled && checked[id];
  $('display').disabled=!section; $('display').value=section?display:'whole';
  views.render(solid,section,{...ballControls.refreshPlane(section),display:$('display').value,showIncircle:$('incircle').checked,showInsphere:$('insphere').checked,
    showLabels:$('labels').checked,definingPoints:definedBy});
}

$('solid').onchange=e=>{setModel(e.target.value);views.reset();};
$('preset').onchange=e=>setPreset(e.target.value);
$('mode').onchange=()=>{
  updateModeVisibility(); $('preset').value='custom';
  if (mode()==='points') updateThreePoints();
  else {
    definedBy=[];
    if (!normal) {normal=[0,0,1]; offset=0;}
    syncAngleInputs(); render();
  }
};
for(const id of ['azimuth','tilt']) $(id).oninput=()=>{
  $('preset').value='custom';
  const az=+$('azimuth').value/degrees, tilt=+$('tilt').value/degrees;
  normal=[Math.cos(az)*Math.sin(tilt),Math.sin(az)*Math.sin(tilt),Math.cos(tilt)];
  syncAngleInputs(); render();
};
$('offset').oninput=()=>{
  $('preset').value='custom'; offset=+$('offset').value; $('offset-value').value=format(offset,4)+' 单位'; render();
};
for(let i=0;i<3;i++) {
  $('edge-'+i).onchange=updateThreePoints;
  $('fraction-'+i).oninput=updateThreePoints;
}
$('display').onchange=e=>{display=e.target.value;render();};
for(const id of ['incircle','insphere']) $(id).onchange=e=>{checked[id]=e.target.checked;render();};
$('labels').onchange=render;
$('rotate-left').onclick=()=>views.rotate(-15,0);
$('rotate-right').onclick=()=>views.rotate(15,0);
$('reset-view').onclick=()=>views.reset();
setModel($('solid').value);
document.querySelector('.workspace').inert=false;
