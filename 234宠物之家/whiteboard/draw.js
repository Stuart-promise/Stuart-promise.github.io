export const colors=['#20364a','#207565','#3066d3','#e05b42','#8947b5','#dd8a14']
export const shapes=['pen','mark','line','arrow','rect','circle','text']
export function valid(s){
 return s&&typeof s.id==='string'&&/^[a-f0-9-]{36}$/.test(s.id)&&shapes.includes(s.type)&&colors.includes(s.color)&&
 Number.isFinite(s.w)&&s.w>0&&s.w<=510&&typeof s.text==='string'&&s.text.length<=240&&
 Array.isArray(s.p)&&s.p.length>=2&&s.p.length<=40000&&s.p.length%2===0&&s.p.every(n=>Number.isFinite(n)&&Math.abs(n)<1e8)
}
const cache=new WeakMap()
export function bounds(s){
 let v=cache.get(s)
 if(v)return v
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
 const p=s.p
 for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1])}
 if(s.type==='text'){
 const lines=s.text.split('\n');r+=s.w*Math.max(...lines.map(x=>x.length))*1.1;b+=s.w*lines.length*1.35
 }
 const m=s.type==='arrow'?16+s.w*3:s.w
 v={l:l-m,r:r+m,t:t-m,b:b+m};cache.set(s,v);return v
}
export function extent(items){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
 for(const s of items){const v=bounds(s);l=Math.min(l,v.l);r=Math.max(r,v.r);t=Math.min(t,v.t);b=Math.max(b,v.b)}
 return {l,r,t,b}
}
const paths=new WeakMap()
function path(s){
 const p=s.p,a=p[0],b=p[1],x=p.at(-2),y=p.at(-1)
 const g=new Path2D()
 if(s.type==='circle')g.ellipse((a+x)/2,(b+y)/2,Math.abs(x-a)/2,Math.abs(y-b)/2,0,0,7)
 else if(s.type==='rect')g.rect(a,b,x-a,y-b)
 else{
 g.moveTo(a,b)
 for(let i=2;i<p.length-2;i+=2)g.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2)
 g.lineTo(x+(p.length===2?.001:0),y)
 if(s.type==='arrow'){
 const angle=Math.atan2(y-b,x-a),len=Math.min(Math.hypot(x-a,y-b)*.45,10+s.w*2)
 for(const u of [angle-.49,angle+.49]){g.moveTo(x,y);g.lineTo(x-len*Math.cos(u),y-len*Math.sin(u))}
 }
 }
 return g
}
function geometry(s,temp){
 if(temp)return path(s)
 if(!paths.has(s))paths.set(s,path(s))
 return paths.get(s)
}
export function draw(c,s,temp=false){
 c.strokeStyle=c.fillStyle=s.color;c.lineWidth=s.w;c.lineCap=c.lineJoin='round'
 if(s.type==='text'){
 c.font=s.w+'px system-ui';c.textBaseline='top'
 s.text.split('\n').forEach((line,i)=>c.fillText(line,s.p[0],s.p[1]+1.35*s.w*i))
 }else{
 c.globalAlpha=s.type==='mark'?.29:1;c.stroke(geometry(s,temp));c.globalAlpha=1
 }
}
const probe=document.createElement('canvas').getContext('2d')
export function hit(s,x,y,radius){
 const v=bounds(s)
 if(v.l>x+radius||v.r<x-radius||v.t>y+radius||v.b<y-radius)return false
 if(s.type==='text')return true
 probe.lineWidth=s.w+radius*2;probe.lineJoin=probe.lineCap='round'
 return probe.isPointInStroke(geometry(s,false),x,y)
}
export function grid(c,w,h,ox,oy,z,style){
 c.fillStyle='#f7f9f7';c.fillRect(0,0,w,h)
 if(style===0)return
 let gap=24*z
 while(gap<16)gap*=2
 while(gap>36)gap/=2
 c.beginPath()
 for(let x=ox%gap;x<w;x+=gap){
 if(style===1){for(let y=oy%gap;y<h;y+=gap)c.rect(x,y,1.5,1.5)}
 else{c.moveTo(x,0);c.lineTo(x,h)}
 }
 if(style===1){c.fillStyle='#c7d6cf';c.fill()}
 else{
 for(let y=oy%gap;y<h;y+=gap){c.moveTo(0,y);c.lineTo(w,y)}
 c.strokeStyle='#dce7e2';c.lineWidth=.8;c.stroke()
 }
}


