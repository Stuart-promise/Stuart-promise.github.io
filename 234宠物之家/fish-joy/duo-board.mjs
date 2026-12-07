const width = 1000, height = 600;
const ports = [300, 700], colors = ['#ffdb73', '#7ee8ff'];

export class SharedSea {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.angles = [0, 0];
  }
  async load() {
    if (this.ready) return;
    const atlas = window.fish.R;
    const entries = await Promise.all(atlas.sources.map(async ({id, src}) => {
      const image = new Image();
      image.src = src.split('?')[0];
      await image.decode();
      return [id, {image}];
    }));
    atlas.init(Object.fromEntries(entries));
    this.atlas = atlas;
    this.ready = true;
  }
  setRoom(room) {
    if (this.room?.roomId !== room.roomId) {
      this.angles = [0, 0];
      this.localPower = null;
    }
    this.room = room;
    this.received = performance.now();
    this.seat = room.players.findIndex(p => p.uid === room.you);
    room.players.forEach((player, i) => {
      if (i !== this.seat || this.localPower === null) this.aim(i, player.aimX, player.aimY);
    });
  }
  now() { return this.room.serverNow + performance.now() - this.received; }
  aim(seat, x, y) { this.angles[seat] = Math.atan2(x - ports[seat], 560 - y); }
  target() {
    const theta = this.angles[this.seat];
    return {x: Math.round(ports[this.seat] + 295*Math.sin(theta)), y: Math.round(560 - 295*Math.cos(theta))};
  }
  point(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {x: Math.round((event.clientX-rect.left)*width/rect.width), y: Math.round((event.clientY-rect.top)*height/rect.height)};
  }
  sprite(image, rect, x, y, w, h) {
    this.ctx.drawImage(image, ...rect, x, y, w, h);
  }
  paint() {
    if (!this.ready || !this.room) return;
    const room = this.room, now = this.now(), ctx = this.ctx, atlas = this.atlas;
    ctx.drawImage(atlas.mainbg, 0, 0, width, height);
    const delta = Math.min(1, (now-room.serverNow)/1000);
    for (const f of room.fish) {
      const type = atlas.fishTypes[f.type];
      const frames = type.frames.findIndex(frame => frame.label === 'capture');
      const index = (Math.floor(now/125) + f.id) % Math.max(1, frames);
      ctx.save();
      ctx.translate(f.x + f.vx*delta, f.y + f.vy*delta);
      ctx.rotate(Math.atan2(f.vy, f.vx));
      this.sprite(type.image, type.frames[index].rect, -f.w/2,-f.h/2,f.w,f.h);
      ctx.restore();
    }
    for (const shot of room.shots) {
      const seat = shot.seat, age = now - shot.impactAt;
      if (age < -2500 || age > 550) continue;
      ctx.save();
      if (age < 0) {
        const portion = Math.max(0, Math.min(1, (now-shot.firedAt)/Math.max(1,shot.impactAt-shot.firedAt)));
        ctx.translate(ports[seat]+(shot.x-ports[seat])*portion, 560+(shot.y-560)*portion);
        ctx.rotate(Math.atan2(shot.x-ports[seat],560-shot.y));
        const b = atlas.bullets[shot.power-1];
        this.sprite(b.image, b.rect, -11,-14,22,28);
      } else {
        ctx.globalAlpha = Math.min(1,(550-age)/240);
        const radius = shot.netRadius * (.65+.35*Math.min(1,age/110));
        const web = atlas.webs[shot.power-1];
        this.sprite(web.image, web.rect, shot.x-radius,shot.y-radius,radius*2,radius*2);
        if (shot.captured.length) {
          ctx.fillStyle = colors[seat]; ctx.strokeStyle = '#16363d'; ctx.lineWidth = 4;
          ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
          const text = '+' + shot.captured.length + ' 条';
          ctx.strokeText(text,shot.x,shot.y-radius-age*.035); ctx.fillText(text,shot.x,shot.y-radius-age*.035);
        }
      }
      ctx.restore();
    }
    room.players.forEach((p, seat) => {
      const power = (seat === this.seat && this.localPower) || p.power;
      const cannon = atlas.cannonTypes[power];
      ctx.save(); ctx.translate(ports[seat],560);
      ctx.fillStyle='#14383e'; ctx.strokeStyle=colors[seat]; ctx.lineWidth=5;
      ctx.beginPath(); ctx.ellipse(0,8,44,18,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.rotate(this.angles[seat]);
      const rect=cannon.frames[0].rect;
      this.sprite(cannon.image,rect,-cannon.mixin.regX,-cannon.mixin.regY,rect[2],rect[3]);
      ctx.restore();
      ctx.fillStyle=colors[seat];ctx.textAlign='center';ctx.font='bold 17px sans-serif';
      ctx.fillText((seat+1)+'P',ports[seat],594);
    });
  }
}
