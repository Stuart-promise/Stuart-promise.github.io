import {createBoard} from './studio-board.mjs';

const $ = id => document.getElementById(id);
const controls = [...document.querySelectorAll('[data-tool]')];
const swatches = [...document.querySelectorAll('[data-color]')];
const types = {
  point:'点', glider:'图上点', segment:'线段', line:'直线', ray:'射线', circle:'圆', polygon:'多边形',
  midpoint:'中点', intersection:'交点', parallel:'平行线', perpendicular:'垂线',
  length:'长度', angle:'角度'
};
const pointTypes = new Set(['point','glider','midpoint','intersection']);
const lineTypes = new Set(['line','segment','ray','parallel','perpendicular']);
const supportsGlider = type => lineTypes.has(type) || type==='circle';
const colorPattern = /^#[0-9a-f]{6}$/i;
const namePattern = /^[\p{L}\p{N}\p{M} .′″_-]{1,24}$/u;
const account = window.PetAccount;
const draftKey = 'pet234.geometry.studio.v1:' + (account?.owner || 'guest');
const past = [], future = [];
let objects = [], temporary = [], pending = [], selected = null, tool = 'select';
let color = '#24645a', grid = true, serial = 0;

function validParents(record, known) {
  const parents = record.parents.map(id=>known.get(id)?.type);
  if (parents.some(type=>!type) || new Set(record.parents).size !== parents.length) return false;
  if (record.type === 'point') return !parents.length && Number.isFinite(record.x) && Number.isFinite(record.y);
  if (record.type === 'glider') return parents.length === 1 && supportsGlider(parents[0]) && Number.isFinite(record.t);
  if (record.type === 'intersection') return parents.length === 2 && parents.every(supportsGlider) && [0,1].includes(record.branch);
  if (record.type === 'parallel' || record.type === 'perpendicular') return parents.length === 2 && lineTypes.has(parents[0]) && pointTypes.has(parents[1]);
  const arity = record.type === 'polygon' ? parents.length >= 3 : parents.length === (record.type === 'angle' ? 3 : 2);
  return arity && parents.every(type=>pointTypes.has(type));
}
function parseDraft(raw) {
  const draft = JSON.parse(raw), known = new Map();
  if (draft?.version !== 1 || !Array.isArray(draft.objects)) throw Error();
  for (const o of draft.objects) {
    if (!o || !Object.hasOwn(types,o.type) || !/^o[1-9]\d{0,11}$/.test(o.id) || known.has(o.id) ||
        typeof o.name !== 'string' || !namePattern.test(o.name) || !colorPattern.test(o.color) ||
        !Array.isArray(o.parents) || !validParents(o,known)) throw Error();
    known.set(o.id,o);
  }
  return draft;
}
function loadDraft(raw) {
  const draft = parseDraft(raw);
  objects = draft.objects;
  for (const o of objects) serial = Math.max(serial,Number(o.id.slice(1)));
  color = colorPattern.test(draft.color) ? draft.color : '#24645a';
  grid = draft.grid !== false;
}
try {
  const raw = localStorage.getItem(draftKey);
  if (raw) { loadDraft(raw); $('save-status').textContent='已恢复本机草稿'; }
} catch {
  $('save-status').textContent='未能读取本机草稿';
}
function saveDraft() {
  try {
    account?.assertOwner?.();
    localStorage.setItem(draftKey,JSON.stringify({version:1,objects,color,grid}));
    $('save-status').textContent='已存到此浏览器';
  } catch { $('save-status').textContent='草稿未保存，请保留此页'; }
}
function find(id) {
  return temporary.find(o=>o.id===id) || objects.find(o=>o.id===id);
}
function pointName() {
  const used = new Set([...objects,...temporary].map(o=>o.name));
  for (let i=0; ; i++) {
    const label = String.fromCharCode(65+i%26)+(i<26?'':Math.floor(i/26));
    if (!used.has(label)) return label;
  }
}
function defaultName(type,parents,lookup=find) {
  if (pointTypes.has(type)) return pointName();
  const names = parents.map(id=>lookup(id)?.name || '');
  if (type==='parallel' || type==='perpendicular') return (type==='parallel'?'平行线':'垂线')+names[1];
  const combined = names.join('');
  return combined.length<=24 ? combined : types[type];
}
function record(type,parents=[],extras={}) {
  return {id:'o'+(++serial),type,parents,name:defaultName(type,parents),color,...extras};
}
function resetPending() { temporary=[]; pending=[]; }
function commit(next,selection=null) {
  past.push({objects,selected});
  if (past.length>80) past.shift();
  future.length=0;
  objects=next; selected=selection; resetPending(); saveDraft(); refresh();
}
function travel(source,destination) {
  if (pending.length) { resetPending(); refresh(); return; }
  const state=source.pop();
  if (!state) return;
  destination.push({objects,selected});
  objects=state.objects; selected=state.selected;
  saveDraft(); refresh();
}
function stepHint() {
  const n=pending.length;
  if (tool==='select') return objects.length?'点选对象可改色或命名，拖动自由点或图上点可改变图形。':'选择一种工具，在画板上开始作图。';
  if (tool==='point') return '点击空白处放置自由点，也可输入坐标。';
  if (tool==='glider') return n?'点击画板，在已选的线或圆上定位。':'点击线或圆的轮廓添加图上点，拖动时它将沿着图形移动。';
  if (tool==='intersection') return n?'选择第二条线或另一个圆。':'选择第一条线或第一个圆。';
  if (tool==='parallel' || tool==='perpendicular') {
    if (!n) return '选择一条基准线和一个经过点。可先选线，也可先点位置。';
    return lineTypes.has(find(pending[0]).type)?'选择经过点，或点击空白处放点。':'选择一条直线、射线或线段作为基准线。';
  }
  if (tool==='polygon') return n>=3?'继续选顶点，点回起点或按「完成」闭合。':`依次选择多边形顶点（已选 ${n} 个），至少需要 3 个。`;
  if (tool==='angle') return ['选择角的第一条边上的点。','选择角的顶点（第二个点）。','选择角的另一条边上的点。'][n];
  if (tool==='circle') return n?'选择圆周上的点，或点击空白处放点。':'选择圆心，或点击空白处放置圆心。';
  if (tool==='length' && !n) return '依次选两个点，或直接点击一条线段，测量长度。';
  if (tool==='ray') return n?'选择射线经过的第二点。':'选择射线的起点。';
  return n?'选择第二个点，或点击空白处放点。':'选择第一个点，或点击空白处放点。';
}
function showHint(message) { $('hint').textContent=message || stepHint(); }
function displayedColor() { return tool==='select' && find(selected) ? find(selected).color : color; }
function paintControls() {
  const current=displayedColor();
  $('palette-title').textContent=tool==='select'&&selected?'对象颜色':'作图颜色';
  $('color').value=current;
  swatches.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.color.toLowerCase()===current.toLowerCase())));
}
function setMode(next) {
  resetPending(); tool=next;
  if (tool!=='select') selected=null;
  board.setMode(tool); refresh();
}
function description(o) {
  const value=board.getValue(o.id);
  return value ? types[o.type]+' · '+value : types[o.type];
}
function showObjects() {
  const list=$('objects'), rows=new Map([...list.querySelectorAll('[data-object]')].map(b=>[b.dataset.object,b]));
  for (const o of objects) {
    let button=rows.get(o.id);
    if (!button) {
      button=document.createElement('button'); button.type='button'; button.className='object-row'; button.dataset.object=o.id;
      for (const cls of ['object-dot','object-name','object-detail']) {
        const span=document.createElement('span'); span.className=cls; button.append(span);
      }
      list.append(button);
    }
    rows.delete(o.id);
    button.children[0].style.backgroundColor=o.color;
    button.children[1].textContent=o.name;
    button.children[2].textContent=description(o);
    button.classList.toggle('active',o.id===selected);
    button.setAttribute('aria-pressed',String(o.id===selected));
  }
  for (const button of rows.values()) button.remove();
}
function showPolygonSides(polygon) {
  $('polygon-sides').hidden=polygon?.type!=='polygon';
  const buttons=$('side-buttons');
  buttons.replaceChildren();
  if (polygon?.type!=='polygon') return;
  polygon.parents.forEach((id,i)=>{
    const end=polygon.parents[(i+1)%polygon.parents.length];
    const button=document.createElement('button');
    button.type='button';
    button.dataset.sideStart=id; button.dataset.sideEnd=end;
    button.textContent=find(id).name+'–'+find(end).name;
    buttons.append(button);
  });
}
function showSelection() {
  const o=find(selected), free=o?.type==='point';
  $('selected-info').textContent=o?o.name+' · '+description(o):'未选中对象';
  $('delete').disabled=!o; $('rename').disabled=!o; $('apply-name').disabled=!o;
  $('rename').value=o?.name||'';
  $('coords-submit').textContent=free?'更新坐标':'添加点';
  $('coords-add').hidden=!free;
  if (!document.activeElement?.matches('#point-x,#point-y')) {
    $('point-x').value=free?Number(o.x.toFixed(6)):'';
    $('point-y').value=free?Number(o.y.toFixed(6)):'';
  }
  $('selection-count').textContent=String(objects.length);
  showPolygonSides(o);
  paintControls();
}
function refresh(message) {
  board.render([...objects,...temporary],selected,pending);
  controls.forEach(b=>{const active=b.dataset.tool===tool; b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  $('grid').checked=grid;
  $('undo').disabled=!past.length&&!pending.length; $('redo').disabled=!future.length||!!pending.length;
  $('clear').disabled=!objects.length&&!temporary.length;
  $('cancel').hidden=!pending.length;
  $('cancel').disabled=!pending.length;
  $('finish').hidden=tool!=='polygon'||!pending.length;
  $('finish').disabled=tool!=='polygon'||pending.length<3;
  showObjects(); showSelection(); showHint(message);
}
function setSelected(id) { selected=id??null; refresh(); }
function pointFrom(hit) {
  if (pointTypes.has(find(hit.pointId)?.type)) return hit.pointId;
  if (!Number.isFinite(hit.x)||!Number.isFinite(hit.y)) return null;
  const p=record('point',[],{x:hit.x,y:hit.y});
  temporary.push(p); return p.id;
}
function finishShape(type,parents=pending) {
  const o=record(type,[...parents]);
  commit([...objects,...temporary,o],o.id);
}
function acceptPoint(hit) {
  if (tool==='length'&&!pending.length&&!hit.pointId && find(hit.shapeId)?.type==='segment') {
    finishShape('length',find(hit.shapeId).parents); return;
  }
  const id=pointFrom(hit);
  if (!id) { showHint('请选择一个点，或在画板空白处放点。'); return; }
  if (tool==='polygon' && pending.length>=3 && pending[0]===id) { finishShape(tool); return; }
  if (pending.includes(id)) { showHint('这个点已经选过，请选另一个点。'); return; }
  if (tool==='point') {
    if (temporary.length) commit([...objects,...temporary],id);
    else setSelected(id);
    return;
  }
  pending.push(id);
  const required=tool==='angle'?3:2;
  if (tool!=='polygon' && pending.length===required) finishShape(tool);
  else refresh();
}
function acceptIntersection(hit) {
  const shape=find(hit.shapeId);
  if (!supportsGlider(shape?.type)) { showHint('请点击线或圆的轮廓，也可从对象列表选取。'); return; }
  if (!pending.length) { pending=[shape.id]; refresh(); return; }
  if (shape.id===pending[0]) { showHint('请选择另一个对象。'); return; }
  const parents=[pending[0],shape.id];
  const branches=board.getIntersectionBranches(...parents);
  if (!branches.length) { showHint('这两个对象当前没有独立交点，请换一个对象或取消。'); return; }
  for (const branch of branches) temporary.push(record('intersection',parents,{branch}));
  commit([...objects,...temporary],temporary[0].id);
}
function addGlider(hit) {
  const shape=find(pending[0]||hit.shapeId);
  if (!supportsGlider(shape?.type)) { showHint('请先选择一条线或一个圆。'); return; }
  if (!Number.isFinite(hit.x)||!Number.isFinite(hit.y)) { pending=[shape.id]; refresh(); return; }
  const t=board.getGliderParameter(shape.id,hit.x,hit.y);
  if (!Number.isFinite(t)) { showHint('这个位置当前无法构造图上点，请调整图形后重试。'); return; }
  const point=record('glider',[shape.id],{t});
  commit([...objects,point],point.id);
}
function acceptConstruction(hit) {
  const shape=find(hit.shapeId), first=find(pending[0]);
  let id;
  if (first && pointTypes.has(first.type)) {
    if (lineTypes.has(shape?.type)) id=shape.id;
  } else if (!first && !hit.pointId && lineTypes.has(shape?.type)) id=shape.id;
  else id=pointFrom(hit);
  if (!id) { showHint(stepHint()); return; }
  if (!first) { pending=[id]; refresh(); return; }
  const parents=lineTypes.has(first.type)?[first.id,id]:[id,first.id];
  finishShape(tool,parents);
}
function tap(hit) {
  if (tool==='select') setSelected(hit.pointId||hit.shapeId);
  else if (tool==='glider') addGlider(hit);
  else if (tool==='intersection') acceptIntersection(hit);
  else if (tool==='parallel'||tool==='perpendicular') acceptConstruction(hit);
  else acceptPoint(hit);
}
function dragEnd(id,x,y,t) {
  const o=find(id);
  if (tool!=='select'||!o) return;
  let moved;
  if (o.type==='glider' && Number.isFinite(t) && o.t!==t) moved={...o,t};
  if (o.type==='point' && Number.isFinite(x) && Number.isFinite(y) && (o.x!==x || o.y!==y)) moved={...o,x,y};
  if (moved) commit(objects.map(item=>item.id===id?moved:item),id);
  else setSelected(id);
}
const board=createBoard('board',{onTap:tap,onDragEnd:dragEnd,onSelectDrag:id=>{
  selected=id;
  showSelection();
}});
board.setMode(tool); board.setGrid(grid); refresh();
controls.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.tool)));
$('objects').addEventListener('click',event=>{
  const o=find(event.target.closest('[data-object]')?.dataset.object);
  if (o) tap(pointTypes.has(o.type)?{pointId:o.id}:{shapeId:o.id});
});
$('side-buttons').addEventListener('click',event=>{
  const button=event.target.closest('[data-side-start]');
  const polygon=find(selected);
  if (!button || polygon?.type!=='polygon') return;
  const ends=[button.dataset.sideStart,button.dataset.sideEnd];
  const existing=objects.find(o=>o.type==='segment'&&ends.every(id=>o.parents.includes(id)));
  resetPending(); tool='select'; board.setMode(tool);
  if (existing) setSelected(existing.id);
  else {
    const segment=record('segment',ends,{color:polygon.color});
    commit([...objects,segment],segment.id);
  }
});
$('finish').onclick=()=>{if (tool==='polygon'&&pending.length>=3) finishShape(tool);};
$('cancel').onclick=()=>{resetPending();refresh();};
$('undo').onclick=()=>travel(past,future);
$('redo').onclick=()=>travel(future,past);
function removeSelection() {
  if (!find(selected)) return;
  const removed=new Set([selected]);
  const kept=objects.filter(o=>{
    if (o.parents.some(id=>removed.has(id))) removed.add(o.id);
    return !removed.has(o.id);
  });
  commit(kept);
}
$('delete').onclick=removeSelection;
$('clear').onclick=()=>{if (!objects.length || window.confirm('清空当前画板？可以用“撤销”恢复。')) commit([]);};
function chooseColor(value) {
  if (!colorPattern.test(value)) return;
  color=value.toLowerCase();
  const o=find(selected);
  if (tool==='select'&&o&&o.color!==color) {
    commit(objects.map(item=>item===o?{...item,color}:item),o.id);
  } else { paintControls(); saveDraft(); }
}
swatches.forEach(b=>b.onclick=()=>chooseColor(b.dataset.color));
$('color').addEventListener('change',e=>chooseColor(e.target.value));
function rename() {
  const current=find(selected), name=$('rename').value.trim();
  if (!current) return;
  if (!namePattern.test(name)) { showHint('名称限 1 至 24 个字，可使用汉字、字母、数字、空格、下划线或短横线。'); return; }
  if (current.name===name) return;
  const lookup=new Map();
  const renamed=objects.map(o=>{
    let replacement=o;
    if (o.id===selected) replacement={...o,name,customName:true};
    else if (!pointTypes.has(o.type)&&!o.customName) replacement={...o,name:defaultName(o.type,o.parents,id=>lookup.get(id))};
    lookup.set(o.id,replacement); return replacement;
  });
  commit(renamed,selected);
}
$('apply-name').onclick=rename;
$('rename').addEventListener('keydown',e=>{if (e.key==='Enter') {e.preventDefault();rename();}});
function applyCoordinates(createNew) {
  const x=$('point-x').valueAsNumber,y=$('point-y').valueAsNumber;
  if (!$('coords-form').reportValidity()||!Number.isFinite(x)||!Number.isFinite(y)) return;
  const o=createNew?null:find(selected);
  if (o?.type==='point'&&o.x===x&&o.y===y) return;
  const replacement=o?.type==='point'?{...o,x,y}:record('point',[],{x,y,color:displayedColor()});
  tool='select'; board.setMode(tool);
  const next=o?.type==='point'?objects.map(item=>item===o?replacement:item):[...objects,replacement];
  commit(next,replacement.id);
}
$('coords-form').addEventListener('submit',e=>{
  e.preventDefault(); applyCoordinates(false);
});
$('coords-add').onclick=()=>applyCoordinates(true);
$('grid').onchange=e=>{grid=e.target.checked; board.setGrid(grid); saveDraft();};
$('zoom-in').onclick=()=>board.zoom(1.25);
$('zoom-out').onclick=()=>board.zoom(0.8);
$('home').onclick=()=>board.home();
document.addEventListener('keydown',e=>{
  if (e.target.closest('input,textarea,select,[contenteditable]')) return;
  if ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z') {
    e.preventDefault(); travel(e.shiftKey?future:past,e.shiftKey?past:future);
  } else if ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y') {
    e.preventDefault();travel(future,past);
  } else if (e.key==='Escape') {
    if (pending.length) {resetPending();refresh();} else setMode('select');
  } else if (e.key==='Delete' && selected) {e.preventDefault();removeSelection();}
});
window.addEventListener('storage',event=>{
  if (event.key!==draftKey) return;
  try {
    if (event.newValue) loadDraft(event.newValue); else objects=[];
    past.length=0;future.length=0;resetPending();selected=null;
    board.setGrid(grid);refresh();$('save-status').textContent='已同步此浏览器的草稿';
  } catch { $('save-status').textContent='未能读取其他标签页的草稿'; }
});
document.querySelector('.workspace').inert=false;
