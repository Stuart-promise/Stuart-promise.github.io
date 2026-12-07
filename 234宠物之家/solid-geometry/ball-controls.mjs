import {axisRange, ballSection, largestBall, maxRadiusAt} from './ball.mjs?v=1';

const $ = id => document.getElementById(id);
const axes = ['x','y','z'];
const compact = value => String(Number(value.toPrecision(10)));
const print = value => value!==0 && Math.abs(value)<.001 ? value.toExponential(2) : String(Number(value.toFixed(3)));
const clamp = (value,low,high) => Math.min(high,Math.max(low,value));

export function createBallControls(onChange) {
  let container=null, ball=null;

  function notice(text='') { $('ball-notice').textContent=text; }

  function setSolid(next) {
    const previous=container;
    container=next;
    if (!ball) return;
    const optimum=largestBall(next);
    const keepCenter=previous?.kind===next.kind &&
      maxRadiusAt(next,ball.center)>=Math.min(optimum.radius,ball.radius);
    const center=keepCenter ? ball.center : optimum.center;
    const maximum=maxRadiusAt(next,center);
    const radius=Math.min(ball.radius,maximum);
    const adjusted=radius<ball.radius-Number.EPSILON*container.size;
    ball={center,radius};
    if (!keepCenter) notice(adjusted?'球已移至可容纳最大半径的位置，并缩小到与容器相切。':'已重新安放球心，保留原来的半径。');
    else notice(adjusted?'容器尺寸已变，球已缩小到当前球心可容纳的半径。':'');
  }

  function limits(key) {
    if (key==='r') return [0,maxRadiusAt(container,ball.center)];
    const axis=axes.indexOf(key);
    return axisRange(container,ball,axis) ?? [ball.center[axis],ball.center[axis]];
  }

  function applyValue(key,value) {
    if (!ball) return;
    if (!Number.isFinite(value) || (key==='r' && value<=0)) {
      notice(key==='r'?'请输入大于 0 的半径。':'请输入有效的坐标。');
      onChange(); return;
    }
    const [low,high]=limits(key), next=clamp(value,low,high);
    if (key==='r') ball={...ball,radius:next};
    else {
      const center=[...ball.center];
      center[axes.indexOf(key)]=next;
      ball={...ball,center};
    }
    notice(Math.abs(next-value)>1e-12*container.size?'已取可放入的边界值，球面刚好碰到容器。':'');
    onChange();
  }

  function refreshPlane(section) {
    const insertedSection=ball && section ? ballSection(ball,section.normal,section.offset) : null;
    $('insert-ball').hidden=!!ball;
    $('ball-editor').hidden=!ball; $('ball-reading').hidden=!ball;
    if (ball) {
      for (const key of ['r',...axes]) {
        const [low,high]=limits(key);
        const value=key==='r'?ball.radius:ball.center[axes.indexOf(key)];
        const slider=$('ball-'+key), number=$('ball-'+key+'-num');
        for (const field of [slider,number]) {
          field.min=String(low); field.max=String(high);
          field.disabled=high-low<=1e-12*container.size;
        }
        slider.value=String(value); number.value=compact(value);
      }
      const clearance=Math.max(0,maxRadiusAt(container,ball.center)-ball.radius);
      $('ball-clearance').textContent=clearance<=1e-10*container.size?'球面已与容器相切。':'球面离容器最近 '+print(clearance)+' 单位。';
      $('inserted-section-radius').textContent=!insertedSection?'—（切面未确定）':
        insertedSection.kind==='empty'?'—（未相交）':insertedSection.kind==='point'?'0 单位（相切）':print(insertedSection.radius)+' 单位';
    }
    return {insertedBall:ball,insertedSection};
  }

  $('insert-ball').onclick=()=>{
    const best=largestBall(container);
    ball={center:best.center,radius:best.radius/2};
    notice(); onChange();
  };
  $('remove-ball').onclick=()=>{ball=null;notice();onChange();$('insert-ball').focus();};
  $('largest-ball').onclick=()=>{
    ball=largestBall(container);
    notice('已放入该几何体能容纳的最大球。'); onChange();
  };
  $('expand-ball').onclick=()=>{
    ball={...ball,radius:maxRadiusAt(container,ball.center)};
    notice('球心保持原位，半径已扩大到最近的表面。'); onChange();
  };
  for (const key of ['r',...axes]) {
    $('ball-'+key).oninput=e=>applyValue(key,e.target.valueAsNumber);
    $('ball-'+key+'-num').onchange=e=>applyValue(key,e.target.valueAsNumber);
    $('ball-'+key+'-num').onkeydown=e=>{
      if (e.key==='Enter') {e.preventDefault();e.target.blur();}
    };
  }
  return {setSolid,refreshPlane};
}
