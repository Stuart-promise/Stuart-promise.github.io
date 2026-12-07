const INITIAL_BOX = [-8, 5, 8, -5];
const POINTS = new Set(['point', 'midpoint', 'intersection', 'glider']);
const DRAGGABLE = new Set(['point','glider']);
const LINES = new Set(['line', 'ray', 'segment', 'parallel', 'perpendicular']);
const EPS = 1e-9;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const at = (line, t) => [line.p[0] + t * line.v[0], line.p[1] + t * line.v[1]];
const valid = p => p && p.every(Number.isFinite);
const xy = el => [el.X(), el.Y()];
const digits = n => (Math.abs(n) < .005 ? 0 : n).toFixed(2);
const along = (line, t) => t >= line.min - EPS && t <= line.max + EPS;

// Preserve the branch index even if one root lies outside a ray or segment.
function intersections(a, b) {
  if (!a || !b) return [];
  if (a.v && b.v) {
    const det = cross(a.v, b.v), d = sub(b.p, a.p);
    if (Math.abs(det) <= EPS) return [];
    const t = cross(d, b.v) / det, u = cross(d, a.v) / det;
    return along(a, t) && along(b, u) ? [at(a, t)] : [];
  }
  if (a.v || b.v) {
    const line = a.v ? a : b, circle = a.v ? b : a;
    const d = sub(circle.p, line.p), t = dot(d, line.v), perp = cross(d, line.v);
    const h2 = circle.r ** 2 - perp ** 2;
    const tol = EPS * Math.max(1, circle.r ** 2);
    if (h2 < -tol) return [];
    const roots = Math.abs(h2) <= tol ? [t] : [t - Math.sqrt(h2), t + Math.sqrt(h2)];
    return roots.map(u => along(line, u) ? at(line, u) : null);
  }
  const d = sub(b.p, a.p), distance = Math.hypot(...d);
  if (distance <= EPS || distance > a.r + b.r + EPS || distance < Math.abs(a.r - b.r) - EPS) return [];
  const dir = [d[0] / distance, d[1] / distance];
  const t = (distance ** 2 + a.r ** 2 - b.r ** 2) / (2 * distance);
  const base = at({p:a.p, v:dir}, t), h2 = a.r ** 2 - t ** 2;
  if (h2 <= EPS * Math.max(1, a.r ** 2)) return [base];
  const normal = {p:base, v:[-dir[1], dir[0]]}, h = Math.sqrt(h2);
  return [at(normal, h), at(normal, -h)];
}

export function createBoard(containerId, callbacks = {}) {
  const JXG = window.JXG, node = document.getElementById(containerId);
  const board = JXG.JSXGraph.initBoard(containerId, {
    boundingbox: INITIAL_BOX.slice(), keepaspectratio: true, renderer: 'svg',
    axis: false, grid: false, showCopyright: false, showNavigation: false,
    showInfobox: false, showScreenshot: false, registerevents: false
  });
  node.style.touchAction = 'none';
  const grid = board.create('grid', [], {
    majorStep: 1, minorElements: 0, strokeColor: '#a2b4ad', strokeOpacity: .46,
    major: {face:'line'}, minor: {visible:false}
  });
  const views = new Map();
  const textStyle = {display:'internal', parse:false, useMathJax:false, fontSize:13, fixed:true, highlight:false};
  function axis(horizontal) {
    const tickLabel = horizontal ? {anchorX:'middle',anchorY:'top',offset:[0,-4]} : {anchorX:'right',anchorY:'middle',offset:[-5,0]};
    return board.create('axis', [[0,0], horizontal ? [1,0] : [0,1]], {
      name:horizontal ? 'x' : 'y', withLabel:true, strokeColor:'#768b80', strokeWidth:1, highlight:false,
      label:{...textStyle, strokeColor:'#52695c', position:'rt', offset:horizontal ? [-12,12] : [10,-12]},
      ticks:{drawZero:horizontal, drawLabels:true, majorHeight:5, minorTicks:0, ticksDistance:2,
        minTicksDistance:43, strokeColor:'#75887c', strokeWidth:1, label:{...textStyle, ...tickLabel,
          fontSize:10, strokeColor:'#63766b', layer:2}}
    });
  }
  const axes = [axis(true), axis(false)];
  let mode = 'select', pending = [], gesture = null;

  function descriptor(id) {
    const view = views.get(id);
    if (!view) return null;
    const {rec, el} = view;
    if (rec.type === 'circle') {
      const p = xy(el.center), r = el.Radius();
      return valid(p) && Number.isFinite(r) && r > EPS ? {p, r} : null;
    }
    if (!LINES.has(rec.type)) return null;
    const p = xy(el.point1), d = sub(xy(el.point2), p), len = Math.hypot(...d);
    if (!valid(p) || !Number.isFinite(len) || len <= EPS) return null;
    return {p, v:[d[0]/len, d[1]/len], scale:len,
      min:rec.type === 'segment' || rec.type === 'ray' ? 0 : -Infinity,
      max:rec.type === 'segment' ? len : Infinity};
  }
  function solutions(ids) { return intersections(descriptor(ids[0]), descriptor(ids[1])); }
  function getGliderParameter(id,x,y) {
    const shape = descriptor(id);
    if (!shape || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    const offset = sub([x,y], shape.p);
    if (!shape.v) return Math.atan2(offset[1],offset[0]);
    const projection = Math.max(shape.min, Math.min(shape.max, dot(offset,shape.v)));
    return projection / shape.scale;
  }
  function gliderPosition(id,t) {
    const shape = descriptor(id);
    if (!shape) return [NaN, NaN];
    if (shape.v) return at(shape, Math.max(shape.min, Math.min(shape.max, t * shape.scale)));
    return [shape.p[0] + shape.r*Math.cos(t), shape.p[1] + shape.r*Math.sin(t)];
  }
  function angleOf(points) {
    const origin = xy(points[1]), a = sub(xy(points[0]), origin), b = sub(xy(points[2]), origin);
    if (!valid(a) || !valid(b) || Math.hypot(...a) <= EPS || Math.hypot(...b) <= EPS) return NaN;
    return Math.atan2(Math.abs(cross(a,b)), dot(a,b)) * 180 / Math.PI;
  }
  function measure(type, p) {
    const n = type === 'angle' ? angleOf(p) : p[0].Dist(p[1]);
    return Number.isFinite(n) ? digits(n) + (type === 'angle' ? '°' : ' 单位') : '';
  }
  function lengthAnchor(p, offset) {
    const a = xy(p[0]), b = xy(p[1]), dir = sub(b,a);
    const sign = dir[0] < 0 || (dir[0] === 0 && dir[1] < 0) ? -1 : 1;
    const norm = Math.hypot(...dir) || 1, k = sign * offset / (board.unitX * norm);
    return [(a[0]+b[0])/2 - dir[1]*k, (a[1]+b[1])/2 + dir[0]*k];
  }
  function angleAnchor(p) {
    const v = xy(p[1]), a = sub(xy(p[0]), v), b = sub(xy(p[2]), v);
    const half = Math.atan2(cross(a,b), dot(a,b))/2 + Math.atan2(a[1],a[0]);
    const r = angleRadius(p) + 14/board.unitX;
    return [v[0]+r*Math.cos(half), v[1]+r*Math.sin(half)];
  }
  function angleRadius(p) { return Math.min(25 / board.unitX, .40 * p[1].Dist(p[0]), .40 * p[1].Dist(p[2])); }

  function create(rec) {
    const start = board.objectsList.length;
    const p = rec.parents.map(id => views.get(id).el);
    const attrs = {name:'', withLabel:false, fixed:true, highlight:false, strokeColor:rec.color, strokeWidth:2};
    let el, label;
    const glider = rec.type === 'glider' ? {t:rec.t} : null;
    if (POINTS.has(rec.type)) {
      // A single coordinate function returns both coordinates from the same intersection branch.
      const args = rec.type === 'point' ? [rec.x, rec.y] : rec.type === 'midpoint' ? p :
        glider ? [() => gliderPosition(rec.parents[0],glider.t)] :
        [() => solutions(rec.parents)[rec.branch || 0] || [NaN, NaN]];
      el = board.create(rec.type === 'midpoint' ? 'midpoint' : 'point', args, {
        ...attrs, name:rec.name, withLabel:true, fillColor:rec.color, strokeColor:'#fff', size:4,
        label:{...textStyle, strokeColor:rec.color, offset:[8,10], cssStyle:'font-weight:bold'}
      });
    } else if (LINES.has(rec.type)) {
      if (rec.type === 'parallel' || rec.type === 'perpendicular') {
        el = board.create(rec.type, p, attrs);
      } else {
        el = board.create('line', p, {...attrs, straightFirst:rec.type === 'line', straightLast:rec.type !== 'segment'});
      }
    } else if (rec.type === 'circle') {
      el = board.create('circle', p, {...attrs, fillColor:'none', fillOpacity:0});
    } else if (rec.type === 'polygon') {
      el = board.create('polygon', p, {...attrs, fillColor:rec.color, fillOpacity:.10,
        borders:{...attrs}, vertices:{visible:true}});
    } else {
      const isAngle = rec.type === 'angle';
      el = isAngle
        ? board.create('nonreflexangle', p, {...attrs, type:'sector', orthoType:'sector', radius:() => angleRadius(p),
            fillColor:rec.color, fillOpacity:.15, visible:() => Number.isFinite(angleOf(p))})
        : board.create('segment', p, {...attrs, dash:2, strokeOpacity:.72, strokeWidth:1.5});
      const anchor = () => isAngle ? angleAnchor(p) : lengthAnchor(p, 13);
      label = board.create('text', [() => anchor()[0], () => anchor()[1], () => {
        const val = measure(rec.type, p);
        const name = isAngle && !rec.customName && !rec.name.startsWith('∠') ? '∠' + rec.name : rec.name;
        return val ? name + ' = ' + val : '';
      }], {...textStyle, strokeColor:rec.color, anchorX:'middle', anchorY:'middle',
        cssStyle:'font-weight:600;paint-order:stroke;stroke:white;stroke-width:3px;stroke-linejoin:round'});
    }
    views.set(rec.id, {rec, el, label, p, glider, signature:JSON.stringify(rec), emphasized:false, created:board.objectsList.slice(start)});
  }

  function emphasize(v, active) {
    if (v.emphasized === active) return;
    v.emphasized = active;
    if (POINTS.has(v.rec.type)) {
      v.el.setAttribute({size:active ? 6 : 4, strokeColor:active ? '#213d37' : '#fff'});
    } else {
      const shapes = v.rec.type === 'polygon' ? v.el.borders : [v.el];
      for (const shape of shapes) shape.setAttribute({strokeWidth:active ? 4 : v.rec.type === 'length' ? 1.5 : 2});
    }
  }
  function render(objects, selectedId, pendingIds = []) {
    pending = pendingIds.slice();
    const old = [...views.values()];
    let prefix = 0;
    while (prefix < old.length && prefix < objects.length && old[prefix].signature === JSON.stringify(objects[prefix])) prefix++;
    board.suspendUpdate();
    try {
      for (let i=old.length-1; i>=prefix; i--) {
        views.delete(old[i].rec.id);
        for (const obj of old[i].created.slice().reverse()) {
          if (board.objects[obj.id]) board.removeObject(obj);
        }
      }
      for (const rec of objects.slice(prefix)) create(rec);
      for (const [id,v] of views) emphasize(v, selectedId === id || pending.includes(id));
    } finally { board.unsuspendUpdate(); }
  }
  function getValue(id) {
    const v = views.get(id);
    if (!v) return '';
    const {rec, el, p} = v;
    if (POINTS.has(rec.type)) {
      const coords = xy(el);
      return valid(coords) ? '(' + coords.map(digits).join(', ') + ')' : rec.type === 'intersection' ? '当前没有有效交点' : '当前没有有效位置';
    }
    if (['length','angle','segment'].includes(rec.type)) return measure(rec.type, p) || '当前无法测量';
    if (rec.type === 'circle') return descriptor(id) ? '半径 ' + digits(el.Radius()) + ' 单位' : '圆未定义';
    return '';
  }
  function position(e) {
    const box = board.renderer.svgRoot.getBoundingClientRect();
    const sx = (e.clientX - box.left) * board.canvasWidth / box.width;
    const sy = (e.clientY - box.top) * board.canvasHeight / box.height;
    const [,ox,oy] = board.origin.scrCoords;
    return {sx, sy, x:(sx-ox)/board.unitX, y:(oy-sy)/board.unitY};
  }
  function hit(pos, pointerType) {
    const tolerance = pointerType === 'touch' ? 15 : 9;
    const world = [pos.x, pos.y];
    let pointId = null, shapeId = null, bestPoint = tolerance + 1, bestShape = tolerance + 1;
    const restricted = ['intersection', 'parallel','perpendicular','glider'].includes(mode);
    for (const v of [...views.values()].reverse()) {
      const {rec, el} = v;
      if (POINTS.has(rec.type)) {
        const distance = Math.hypot(...sub(world, xy(el))) * board.unitX;
        const samePlace = pointId && Math.abs(distance - bestPoint) < .01;
        const preferFree = samePlace && mode === 'select' && DRAGGABLE.has(rec.type) && !DRAGGABLE.has(views.get(pointId).rec.type);
        if ((!samePlace && distance < bestPoint) || preferFree) { bestPoint = distance; pointId = rec.id; }
        continue;
      }
      if (restricted && (!LINES.has(rec.type) && (!['intersection','glider'].includes(mode) || rec.type !== 'circle') || pending.includes(rec.id))) continue;
      const geometry = descriptor(rec.id);
      let distance = Infinity;
      if (geometry?.v) {
        const offset = sub(world, geometry.p), t = Math.max(geometry.min, Math.min(geometry.max, dot(offset, geometry.v)));
        distance = Math.hypot(...sub(world, at(geometry,t))) * board.unitX;
      } else if (geometry) {
        distance = Math.abs(Math.hypot(...sub(world, geometry.p)) - geometry.r) * board.unitX;
      } else if (v.label?.hasPoint(pos.sx,pos.sy)) distance = 0;
      else if (rec.type === 'polygon') {
        distance = el.borders.some(edge => edge.hasPoint(pos.sx, pos.sy)) ? 1 : Infinity;
      } else if (el.hasPoint(pos.sx, pos.sy)) distance = 2;
      if (distance < bestShape) { bestShape = distance; shapeId = rec.id; }
    }
    return {pointId, shapeId};
  }
  const events = new AbortController();
  const listen = (name, cb) => node.addEventListener(name, cb, {signal:events.signal});
  listen('pointerdown', e => {
    if (gesture || !e.isPrimary || e.button !== 0) return;
    const here = position(e), ids = hit(here,e.pointerType);
    gesture = {id:e.pointerId, start:here, ids, moved:false, bbox:board.getBoundingBox()};
    node.setPointerCapture(e.pointerId);
  });
  function move(e) {
    if (!gesture || e.pointerId !== gesture.id) return;
    const g = gesture, here = position(e);
    const dx = here.sx - g.start.sx, dy = here.sy - g.start.sy;
    if (!g.moved && Math.hypot(dx,dy) < (e.pointerType === 'touch' ? 6 : 3)) return;
    const free = views.get(g.ids.pointId);
    if (!g.moved && mode === 'select' && DRAGGABLE.has(free?.rec.type)) callbacks.onSelectDrag?.(free.rec.id);
    g.moved = true;
    if (mode !== 'select') return;
    if (DRAGGABLE.has(free?.rec.type)) {
      if (free.glider) {
        const t = getGliderParameter(free.rec.parents[0], here.x, here.y);
        if (t !== null) free.glider.t = t;
      } else free.el.setPosition(JXG.COORDS_BY_USER, [here.x,here.y]);
      board.update();
    } else if (!g.ids.pointId && !g.ids.shapeId) {
      const [left,top,right,bottom] = g.bbox;
      board.setBoundingBox([left-dx/board.unitX, top+dy/board.unitY, right-dx/board.unitX, bottom+dy/board.unitY],true);
    }
  }
  listen('pointermove', move);
  function finish(e, cancelled) {
    if (!gesture || e.pointerId !== gesture.id) return;
    if (!cancelled) move(e);
    const g = gesture, pos = position(e);
    gesture = null;
    if (node.hasPointerCapture(e.pointerId)) node.releasePointerCapture(e.pointerId);
    const v = views.get(g.ids.pointId);
    if (g.moved && mode === 'select' && DRAGGABLE.has(v?.rec.type)) {
      callbacks.onDragEnd?.(v.rec.id, v.el.X(), v.el.Y(), v.glider?.t);
    } else if (!g.moved && !cancelled) {
      callbacks.onTap?.({x:pos.x,y:pos.y,...g.ids});
    }
  }
  listen('pointerup', e => finish(e,false));
  listen('pointercancel', e => finish(e,true));
  const resize = new ResizeObserver(() => {
    const w = node.clientWidth, h = node.clientHeight;
    if (w > 0 && h > 0 && (Math.abs(w-board.canvasWidth) > 1 || Math.abs(h-board.canvasHeight) > 1)) {
      board.resizeContainer(w,h,true);
    }
  });
  resize.observe(node);
  return {
    render, getValue, getGliderParameter, setMode(next) { mode = next; },
    getIntersectionBranches(a,b) { return solutions([a,b]).flatMap((p,i) => valid(p) ? [i] : []); },
    setGrid(enabled) {
      board.suspendUpdate();
      for (const item of [grid,...axes]) item.setAttribute({visible:enabled});
      board.unsuspendUpdate();
    },
    zoom(factor) {
      const box = board.getBoundingBox(), cx = (box[0]+box[2])/2, cy = (box[1]+box[3])/2;
      const w = (box[2]-box[0])/(2*factor), h = (box[1]-box[3])/(2*factor);
      if (w > .12 && w < 600) board.setBoundingBox([cx-w,cy+h,cx+w,cy-h],true);
    },
    home() { board.setBoundingBox(INITIAL_BOX.slice(),true); },
    dispose() { events.abort(); resize.disconnect(); JXG.JSXGraph.freeBoard(board); }
  };
}
