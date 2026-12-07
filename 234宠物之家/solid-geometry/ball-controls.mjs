import {ballSection, largestBall, maxRadiusAt} from './ball.mjs?v=round2';
import {availableRadius, placeBall, refitBalls, travelRange} from './packing.mjs?v=1';

const $ = id => document.getElementById(id);
const axes = ['x','y','z'];
const colors=['#ac3f68','#167b77','#98631a','#465eb1','#7d4e9c','#4b7030','#a44d2b'];
const compact = value => String(Number(value.toPrecision(10)));
const print = value => value!==0 && Math.abs(value)<.001 ? value.toExponential(2) : String(Number(value.toFixed(3)));
const clamp = (value,low,high) => Math.min(high,Math.max(low,value));
function sectionReading(section) {
  if (!section) return '—（切面未确定）';
  if (section.kind==='empty') return '—（未相交）';
  if (section.kind==='point') return '0 单位（相切）';
  return print(section.radius)+' 单位';
}

export function createBallControls(onChange) {
  const sectionRows=new Map();
  let container=null, balls=[], activeBallId=null, nextId=1;

  function notice(text='') { $('ball-notice').textContent=text; }
  function selected() {return balls.find(ball=>ball.id===activeBallId);}
  function others() {return balls.filter(ball=>ball.id!==activeBallId);}
  function updateBall(data) {
    balls=balls.map(ball=>ball.id===activeBallId?{...ball,...data}:ball);
  }
  function select(id) {
    if (!balls.some(ball=>ball.id===id)) return;
    activeBallId=id;notice();onChange();
  }

  function setSolid(next) {
    const layout=refitBalls(container,next,balls);
    container=next;
    if (layout!==balls) {
      const resized=layout.some((ball,i)=>balls[i].radius-ball.radius>1e-10*container.size);
      notice(resized?'已等比缩小并重新安放球体，以适应当前几何体。':'已重新安放球心，保留原来的半径。');
    } else notice();
    balls=layout;
  }

  function limits(ball,key,neighbors) {
    if (key==='r') return [0,availableRadius(container,ball.center,neighbors)];
    return travelRange(container,ball,axes.indexOf(key),neighbors);
  }

  function applyValue(key,value) {
    const ball=selected();
    if (!ball) return;
    if (!Number.isFinite(value) || (key==='r' && value<=0)) {
      notice(key==='r'?'请输入大于 0 的半径。':'请输入有效的坐标。');
      onChange(); return;
    }
    const [low,high]=limits(ball,key,others()), next=clamp(value,low,high);
    if (key==='r') updateBall({radius:next});
    else {
      const center=[...ball.center];
      center[axes.indexOf(key)]=next;
      updateBall({center});
    }
    notice(Math.abs(next-value)>1e-12*container.size?'已停在可放置的边界。':'');
    onChange();
  }

  function syncChoices() {
    const picker=$('active-ball');
    picker.replaceChildren(...balls.map(ball=>new Option('球 '+ball.id,String(ball.id))));
    $('ball-count').textContent=balls.length+' 个球';
    const live=new Set(balls.map(b=>b.id));
    for (const [id,row] of sectionRows) if (!live.has(id)) {row.li.remove();sectionRows.delete(id);}
    for (const ball of balls) if (!sectionRows.has(ball.id)) {
      const li=document.createElement('li'),button=document.createElement('button');
      const dot=document.createElement('i'),text=document.createElement('span');
      dot.className='ball-color-dot';dot.style.backgroundColor=ball.color;dot.setAttribute('aria-hidden','true');
      button.type='button';button.className='ball-section-choice';button.dataset.ballId=String(ball.id);
      button.append(dot,text);li.append(button);$('ball-section-list').append(li);
      sectionRows.set(ball.id,{li,button,text});
    }
  }

  function refreshPlane(section) {
    const insertedBalls=balls.map(ball=>({...ball,selected:ball.id===activeBallId,
      section:section?ballSection(ball,section.normal,section.offset):null}));
    const ball=insertedBalls.find(b=>b.selected);
    $('ball-editor').hidden=!ball; $('ball-reading').hidden=!ball;
    $('largest-ball').hidden=balls.length!==1;
    $('largest-ball').disabled=balls.length!==1;
    if (ball) {
      $('active-ball').value=String(ball.id);
      $('ball-swatch').style.backgroundColor=ball.color;
      $('ball-editor').style.setProperty('--editing-ball',ball.color);
      const neighbors=others();
      for (const key of ['r',...axes]) {
        const [low,high]=limits(ball,key,neighbors);
        const value=key==='r'?ball.radius:ball.center[axes.indexOf(key)];
        const slider=$('ball-'+key), number=$('ball-'+key+'-num');
        for (const field of [slider,number]) {
          field.min=String(low); field.max=String(high);
          field.disabled=high-low<=1e-12*container.size;
        }
        slider.value=String(value); number.value=compact(value);
      }
      const tolerance=1e-10*container.size;
      const wallGap=Math.max(0,maxRadiusAt(container,ball.center)-ball.radius);
      let clearance=wallGap<=tolerance?'与容器相切':'离容器最近 '+print(wallGap)+' 单位';
      let nearest=null,nearestGap=Infinity;
      for (const other of neighbors) {
        const gap=Math.max(0,Math.hypot(...ball.center.map((x,k)=>x-other.center[k]))-ball.radius-other.radius);
        if (gap<nearestGap) {nearest=other;nearestGap=gap;}
      }
      if (nearest) clearance+=nearestGap<=tolerance?'，与球 '+nearest.id+' 相切':'，离球 '+nearest.id+' 最近 '+print(nearestGap)+' 单位';
      $('ball-clearance').textContent='球 '+ball.id+' '+clearance+'。';
      $('inserted-section-radius').textContent=sectionReading(ball.section);
    }
    for (const item of insertedBalls) {
      const row=sectionRows.get(item.id);
      row.button.setAttribute('aria-pressed',String(item.selected));
      row.text.textContent='球 '+item.id+' · '+sectionReading(item.section);
    }
    return {insertedBalls,activeBallId};
  }

  $('insert-ball').onclick=()=>{
    const placement=placeBall(container,balls);
    if (!placement) { notice('当前布局中未找到可用空间。试着缩小或移走一个球。');return; }
    const id=nextId++;
    const color=colors[id-1] ?? 'hsl('+Math.round(id*137.508%360)+' 55% 37%)';
    balls=[...balls,{...placement,id,color}];
    activeBallId=id;syncChoices();notice();onChange();
  };
  $('active-ball').onchange=e=>select(Number(e.target.value));
  $('ball-section-list').onclick=e=>{
    const button=e.target.closest('[data-ball-id]');
    if (button) select(Number(button.dataset.ballId));
  };
  $('remove-ball').onclick=()=>{
    const index=balls.findIndex(ball=>ball.id===activeBallId);
    if (index<0) return;
    balls=others();
    activeBallId=balls[Math.min(index,balls.length-1)]?.id??null;
    syncChoices();notice();onChange();$(balls.length?'active-ball':'insert-ball').focus();
  };
  $('largest-ball').onclick=()=>{
    if (balls.length!==1) return;
    updateBall(largestBall(container));
    notice('已放入该几何体能容纳的最大球。'); onChange();
  };
  $('expand-ball').onclick=()=>{
    const ball=selected();
    if (!ball) return;
    updateBall({radius:availableRadius(container,ball.center,others())});
    notice('球心保持原位，半径已扩大至相切。'); onChange();
  };
  for (const key of ['r',...axes]) {
    $('ball-'+key).oninput=e=>applyValue(key,e.target.valueAsNumber);
    $('ball-'+key+'-num').onchange=e=>applyValue(key,e.target.valueAsNumber);
    $('ball-'+key+'-num').onkeydown=e=>{
      if (e.key==='Enter') {e.preventDefault();e.target.blur();}
    };
  }
  syncChoices();
  return {setSolid,refreshPlane};
}
