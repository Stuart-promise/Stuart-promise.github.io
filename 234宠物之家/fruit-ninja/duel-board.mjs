const WIDTH = 1000, HEIGHT = 600;
const TYPES = ['melon', 'orange', 'lemon', 'kiwi', 'dragon', 'jelly', 'bomb'];
const JUICE = ['#d84d6d', '#e17c24', '#d39a18', '#82a32e', '#d34067', '#e15e9a', '#57414c'];
const BLADES = ['#a63b5e', '#137b77'];
const TAU = Math.PI * 2;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const art = new Image();
// Atlas rendered by the solo game's MIT-licensed paintFruit function (see ./LICENSE).
art.src = new URL('./duel-fruit.png', import.meta.url).href;

function trajectory(fruit, time) {
  const t = (time - fruit.born) / 1000;
  return {x: fruit.x + fruit.vx*t, y: fruit.y + fruit.vy*t + 280*t*t};
}

function fruitSprite(ctx, fruit, rotation) {
  const index = TYPES.indexOf(fruit.type);
  ctx.rotate(rotation);
  if (index >= 0 && art.complete && art.naturalWidth) {
    const scale = fruit.r / 56;
    ctx.drawImage(art, index*192, 0, 192, 192, -96*scale, -105*scale, 192*scale, 192*scale);
  } else {
    ctx.fillStyle = JUICE[index] || '#be512e';
    ctx.beginPath(); ctx.arc(0, 0, fruit.r, 0, TAU); ctx.fill();
  }
}

function blade(ctx, path, color, opacity) {
  if (path.length < 2) return;
  ctx.save();
  ctx.globalAlpha = opacity; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
  for (const [x, y] of path.slice(1)) ctx.lineTo(x, y);
  ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.stroke();
  ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

function playCut(context, bomb) {
  if (!context || context.state !== 'running') return;
  const time = context.currentTime;
  const sound = context.createOscillator(), volume = context.createGain();
  sound.type = bomb ? 'triangle' : 'sine';
  sound.frequency.setValueAtTime(bomb ? 160 : 840, time);
  sound.frequency.exponentialRampToValueAtTime(bomb ? 42 : 405, time + .12);
  volume.gain.setValueAtTime(.001, time);
  volume.gain.linearRampToValueAtTime(bomb ? .16 : .085, time + .01);
  volume.gain.exponentialRampToValueAtTime(.001, time + .16);
  sound.connect(volume); volume.connect(context.destination);
  sound.onended = () => { sound.disconnect(); volume.disconnect(); };
  sound.start(time); sound.stop(time + .17);
}

export class DuelBoard {
  constructor(canvas, sendSwipe) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d', {alpha:false});
    this.sendSwipe = sendSwipe;
    this.sound = true;
    this.clear();
    canvas.addEventListener('pointerdown', event => this.down(event));
    canvas.addEventListener('pointermove', event => this.move(event));
    canvas.addEventListener('pointerup', event => this.up(event));
    canvas.addEventListener('pointercancel', event => this.cancelPointer(event));
    canvas.addEventListener('lostpointercapture', event => this.cancelPointer(event));
    canvas.addEventListener('keydown', event => this.key(event));
    canvas.addEventListener('blur', () => this.cancelStroke());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.cancelStroke(); this.queue = []; cancelAnimationFrame(this.frame); this.frame = 0; }
      else this.animate();
    });
  }
  now() { return Math.round(this.baseTime + performance.now() - this.received); }
  setSound(on) {
    this.sound = !!on;
    if (on && this.audio) this.unlockAudio();
  }
  unlockAudio() {
    if (!this.sound) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (Context && !this.audio) this.audio = new Context();
      if (this.audio?.state === 'suspended') this.audio.resume().catch(() => {});
    } catch { /* The game works with audio disabled. */ }
  }
  clear() {
    this.cancelStroke(); cancelAnimationFrame(this.frame); this.frame = 0;
    this.room = null; this.queue = []; this.sentStroke = null;
    this.received = performance.now(); this.baseTime = Date.now();
    this.effects = []; this.seen = new Map(); this.localTrail = [];
    this.aim = {x:500, y:300}; this.keyboard = false;
  }
  setRoom(room, clockOffsetMs) {
    if (!room) { this.clear(); return; }
    if (room.roomId !== this.room?.roomId) this.clear();
    if (this.room && room.serverNow < this.room.serverNow) return;
    this.baseTime = Number.isFinite(clockOffsetMs) ? Date.now() + clockOffsetMs : room.serverNow;
    this.received = performance.now();
    this.seat = room.players.findIndex(player => player.uid === room.you);
    this.room = room;
    if (room.phase !== 'playing') { this.cancelStroke(); this.queue = []; }
    const now = this.now();
    for (const swipe of room.swipes || []) {
      const key = swipe.seat + ':' + swipe.id;
      if (this.seen.has(key)) continue;
      this.seen.set(key, swipe.at);
      if (now - swipe.at > 950 || !['ready','playing'].includes(room.phase)) continue;
      const fruits = room.fruits.filter(f => swipe.hits.includes(f.id));
      const angle = Math.atan2(swipe.y2-swipe.y1, swipe.x2-swipe.x1);
      this.effects.push({swipe, angle, fruits, shownAt:now});
      if (this.sound && this.seat === swipe.seat && !document.hidden) playCut(this.audio, fruits.some(f => f.type==='bomb'));
    }
    for (const [key, at] of this.seen) if (now-at>3000) this.seen.delete(key);
    this.animate();
  }
  playable() {
    const now = this.now();
    return !document.hidden && this.room?.phase === 'playing' && this.seat >= 0
      && now >= this.room.startAt && now < this.room.endAt;
  }
  animate() {
    if (this.frame || document.hidden || !['ready','playing'].includes(this.room?.phase)) return;
    const frame = () => {
      this.frame = 0;
      if (document.hidden || !['ready','playing'].includes(this.room?.phase)) return;
      this.paint(this.now());
      this.frame = requestAnimationFrame(frame);
    };
    this.frame = requestAnimationFrame(frame);
  }
  paint(now) {
    const canvas = this.canvas, ctx = this.ctx, rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width*dpr), h = Math.round(rect.height*dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h; this.background = null;
    }
    ctx.setTransform(w/WIDTH,0,0,h/HEIGHT,0,0);
    if (!this.background) {
      this.background = ctx.createLinearGradient(0,0,0,HEIGHT);
      this.background.addColorStop(0,'#fff4e2');
      this.background.addColorStop(.48,'#ffe5d5');
      this.background.addColorStop(1,'#f6c6ac');
    }
    ctx.fillStyle = this.background; ctx.fillRect(0,0,WIDTH,HEIGHT);
    ctx.fillStyle = '#a16e482a'; ctx.fillRect(0,HEIGHT*.90,WIDTH,HEIGHT*.10);
    ctx.strokeStyle = '#ad765a30'; ctx.lineWidth = 2;
    for (const y of [HEIGHT*.90+5, HEIGHT*.97]) {
      ctx.beginPath(); ctx.moveTo(0,y);ctx.lineTo(WIDTH,y);ctx.stroke();
    }
    for (const fruit of this.room.fruits) {
      if (now < fruit.born || now >= fruit.until || fruit.cutBy.includes(this.seat)) continue;
      const p = trajectory(fruit,now);
      ctx.save(); ctx.translate(p.x,p.y);
      if (fruit.cutBy.includes(1-this.seat)) {
        ctx.strokeStyle = BLADES[1-this.seat]; ctx.lineWidth = 3;ctx.setLineDash([5,6]);
        ctx.beginPath();ctx.arc(0,0,fruit.r+5,0,TAU);ctx.stroke();
      }
      fruitSprite(ctx, fruit, (now-fruit.born)*.0007*(fruit.id%2?1:-1));
      ctx.restore();
    }
    this.effects = this.effects.filter(effect => now-effect.shownAt < 430);
    for (const effect of this.effects) this.paintCut(effect,now);
    this.localTrail = this.localTrail.filter(point => now-point[2]<170);
    blade(ctx,this.localTrail,BLADES[this.seat],.88);
    if (this.keyboard) {
      ctx.strokeStyle = BLADES[this.seat]; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(this.aim.x,this.aim.y,12,0,TAU);ctx.stroke();
    }
  }
  paintCut({swipe, angle, fruits, shownAt}, now) {
    const ctx = this.ctx, age = clamp((now-shownAt)/430,0,1);
    if (swipe.seat !== this.seat) {
      blade(ctx,[[swipe.x1,swipe.y1],[swipe.x2,swipe.y2]],BLADES[swipe.seat],.8*(1-age));
      return;
    }
    for (const fruit of fruits) {
      const {x,y} = trajectory(fruit,clamp(swipe.at,fruit.born,fruit.until));
      ctx.save(); ctx.translate(x,y); ctx.globalAlpha = 1-age;
      if (fruit.type === 'bomb') {
        ctx.strokeStyle='#ef7440';ctx.lineWidth=6*(1-age)+1;
        ctx.beginPath();ctx.arc(0,0,fruit.r*(1+age),0,TAU);ctx.stroke();
      } else {
        ctx.rotate(angle);
        for (const side of [-1,1]) {
          ctx.save(); ctx.translate(0,side*age*42+age*age*22);
          ctx.rotate(side*age*.55);
          ctx.save();ctx.beginPath();ctx.rect(-2*fruit.r,side===1?0:-2*fruit.r,4*fruit.r,2*fruit.r);ctx.clip();
          fruitSprite(ctx,fruit,-angle);ctx.restore();
          ctx.fillStyle=JUICE[TYPES.indexOf(fruit.type)];ctx.beginPath();
          ctx.ellipse(0,0,fruit.r*.96,fruit.r*.14,0,0,TAU);ctx.fill();ctx.restore();
        }
      }
      ctx.restore();
    }
  }
  point(event) {
    const rect = this.canvas.getBoundingClientRect();
    let timestamp = event.timeStamp;
    if (timestamp > 1e12) timestamp -= performance.timeOrigin;
    const lag = clamp(performance.now()-timestamp,0,200);
    return [Math.round(clamp((event.clientX-rect.left)*WIDTH/rect.width,0,WIDTH)),
            Math.round(clamp((event.clientY-rect.top)*HEIGHT/rect.height,0,HEIGHT)),
            Math.round(this.now()-lag)];
  }
  down(event) {
    if (!event.isPrimary || event.button !== 0 || !this.playable()) return;
    this.cancelStroke(); this.keyboard = false; event.preventDefault();
    this.canvas.focus({preventScroll:true}); this.canvas.setPointerCapture(event.pointerId);
    this.unlockAudio();
    this.begin(event.pointerId, this.point(event));
  }
  begin(id, point) {
    point[2] = Math.max(this.room.startAt,point[2]);
    this.pointer = id; this.stroke = [point]; this.localTrail = [point];
  }
  move(event) {
    if (event.pointerId !== this.pointer || !this.playable()) return;
    event.preventDefault();
    const samples = event.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [event]) this.append(this.point(sample));
  }
  append(point) {
    const last = this.stroke.at(-1);
    if (last[0] === point[0] && last[1] === point[1]) return;
    if (point[2]-last[2]>190) { this.flush(); this.stroke = [[last[0],last[1],point[2]-16]]; }
    point[2] = Math.max(this.stroke.at(-1)[2]+1,point[2]);
    this.stroke.push(point); this.localTrail.push(point);
    if (point[2]-this.stroke[0][2]>=120 || this.stroke.length>=20) this.flush();
  }
  flush() {
    if (!this.stroke || this.stroke.length<2) return;
    const points = this.stroke;
    this.stroke = [points.at(-1)];
    const travelled = points.reduce((sum,p,i)=>i ? sum+Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]) : 0,0);
    if (travelled < 6) return;
    this.queue.push({type:'slice',requestId:crypto.randomUUID(),points});
    if (this.queue.length>5) this.queue.shift();
    this.drain();
  }
  async drain() {
    if (this.sentStroke) return;
    while (this.room?.phase === 'playing' && this.queue.length) {
      const batch = this.queue.shift();
      if (this.now()-batch.points.at(-1)[2]>680) continue;
      this.sentStroke = batch;
      try { await this.sendSwipe(batch); } catch { /* The room UI handles network errors. */ }
      if (this.sentStroke !== batch) return;
      this.sentStroke = null;
    }
  }
  up(event) {
    if (event.pointerId !== this.pointer) return;
    if (this.playable()) this.append(this.point(event));
    if (this.room?.phase === 'playing') this.flush();
    this.cancelStroke();
  }
  cancelPointer(event) { if (event.pointerId === this.pointer) this.cancelStroke(); }
  cancelStroke() {
    const pointer = this.pointer; this.pointer = null; this.stroke = null;
    clearTimeout(this.keyTimer);
    if (typeof pointer === 'number' && this.canvas.hasPointerCapture(pointer)) this.canvas.releasePointerCapture(pointer);
  }
  key(event) {
    if (!this.playable() || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(event.key)) return;
    event.preventDefault(); this.keyboard = true; this.unlockAudio();
    const step = event.shiftKey ? 12 : 37;
    const offsets = {ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step]};
    if (event.key !== ' ') {
      const [dx,dy]=offsets[event.key];
      this.aim.x=clamp(this.aim.x+dx,0,WIDTH);this.aim.y=clamp(this.aim.y+dy,0,HEIGHT);return;
    }
    if (this.pointer !== null || event.repeat) return;
    const {x,y}=this.aim;
    this.begin('keyboard',[Math.max(0,x-75),y,this.now()]);
    this.keyTimer=setTimeout(()=>{
      if (this.pointer==='keyboard' && this.playable()) {this.append([Math.min(WIDTH,x+75),y,this.now()]);this.flush();}
      this.cancelStroke();
    },85);
  }
}
