// Points use the server's 0–1000 coordinates, regardless of the device's screen size.
export class Sketchpad {
  constructor(canvas, send, report) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.send = send;
    this.report = report;
    this.color = '#243a35';
    this.width = 8;
    this.strokes = [];
    this.pending = [];
    this.frame = 0;
    this.board = '';
    this.editable = false;
    canvas.addEventListener('pointerdown', e => this.start(e));
    canvas.addEventListener('pointermove', e => this.move(e));
    canvas.addEventListener('pointerup', e => this.finish(e));
    canvas.addEventListener('pointercancel', () => this.endStroke());
    canvas.addEventListener('lostpointercapture', () => this.endStroke());
  }

  query() {
    const p = new URLSearchParams();
    if (this.board) { p.set('board', this.board); p.set('after', this.strokes.length); }
    return p;
  }

  update(state, editable) {
    const board = state?.board || '';
    const offset = state?.strokeOffset || 0;
    // Concurrent GET and POST responses occasionally contain overlapping suffixes.
    // Signal a new full fetch if a response starts beyond the last known stroke.
    if ((board !== this.board && offset > 0) || offset > this.strokes.length) return false;
    if (board !== this.board || !editable) this.discardInput();
    if (board !== this.board || offset === 0) this.strokes = [];
    this.board = board;
    this.turn = state && {roomId:state.roomId, round:state.round, turnId:state.turnId};
    this.editable = editable;
    this.canvas.classList.toggle('draw', editable);
    if (state?.strokes) {
      this.strokes.splice(offset, this.strokes.length - offset, ...state.strokes);
      const saved = new Set(this.strokes.map(stroke => stroke.id));
      this.pending = this.pending.filter(item => !saved.has(item.stroke.id));
    }
    this.paint();
    return true;
  }

  discardInput() {
    clearInterval(this.chunkTimer);
    this.pointer = null;
    this.active = null;
    this.pending = [];
  }

  coordinates(e) {
    const r = this.canvas.getBoundingClientRect();
    const unit = n => Math.round(Math.max(0, Math.min(1, n)) * 1000);
    return [unit((e.clientX-r.left)/r.width), unit((e.clientY-r.top)/r.height)];
  }

  start(e) {
    if (!this.editable || this.pointer != null || e.button !== 0 || !e.isPrimary) return;
    if (this.pending.length >= 24) { this.report('画笔正在同步，请稍等。'); return; }
    e.preventDefault();
    this.canvas.setPointerCapture(e.pointerId);
    this.pointer = e.pointerId;
    this.active = {color:this.color, width:this.width, points:[this.coordinates(e)]};
    this.continuation = false;
    this.chunkTimer = setInterval(() => this.chunk(true), 280);
    this.paint();
  }

  move(e) {
    if (e.pointerId !== this.pointer || !this.active) return;
    const point = this.coordinates(e), last = this.active.points.at(-1);
    if (Math.abs(point[0]-last[0])+Math.abs(point[1]-last[1]) < 3) return;
    this.active.points.push(point);
    if (this.active.points.length >= 128) this.chunk(true);
    this.paint();
  }

  finish(e) {
    if (e.pointerId !== this.pointer) return;
    this.move(e);
    this.endStroke();
  }

  endStroke() {
    clearInterval(this.chunkTimer);
    if (this.active) this.chunk(false);
    this.active = null;
    this.pointer = null;
    this.paint();
  }

  chunk(continueLine) {
    const pen = this.active;
    if (!pen || (pen.points.length === 1 && (continueLine || this.continuation))) return;
    if (this.pending.length >= 24) {
      clearInterval(this.chunkTimer); this.active = null; this.pointer = null;
      this.report('连接较慢，请等笔画同步后继续。');
      return;
    }
    const stroke = {...pen,id:crypto.randomUUID()};
    this.pending.push({turn:this.turn, board:this.board, stroke});
    this.active = continueLine ? {color:pen.color,width:pen.width,points:[pen.points.at(-1)]} : null;
    this.continuation = true;
    this.paint(); this.flush();
  }

  async flush() {
    if (this.sending) return;
    this.sending = true;
    try {
      while (this.pending.length) {
        const item = this.pending[0];
        try {
          await this.send(item);
          // A poll can have already acknowledged this id while the POST was in flight.
          this.pending = this.pending.filter(queued => queued !== item);
        } catch (err) {
          if (this.board !== item.board || !this.editable) continue;
          if (!err.status && !item.retried) {
            item.retried = true;
            await new Promise(done => setTimeout(done, 700));
            continue;
          }
          this.discardInput(); this.report(err.message || '笔画未能同步，请重试。');
        }
        this.paint();
      }
    } finally { this.sending = false; }
  }

  paint() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const {ctx,canvas} = this, w=canvas.width/1000, h=canvas.height/1000;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const strokes = [...this.strokes, ...this.pending.map(item => item.stroke)];
      if (this.active) strokes.push(this.active);
      ctx.lineJoin = ctx.lineCap = 'round';
      for (const stroke of strokes) {
        const [first, ...points] = stroke.points;
        if (!first) continue;
        ctx.fillStyle = ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width*w;
        ctx.beginPath();
        if (!points.length) { ctx.arc(first[0]*w,first[1]*h,ctx.lineWidth/2,0,Math.PI*2); ctx.fill(); }
        else {
          ctx.moveTo(first[0]*w,first[1]*h);
          for (const point of points) ctx.lineTo(point[0]*w,point[1]*h);
          ctx.stroke();
        }
      }
    });
  }
}
