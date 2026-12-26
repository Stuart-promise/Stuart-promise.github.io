const rad=Math.PI/180, tau=2*Math.PI
const compass=['北','东北','东','东南','南','西南','西','西北']
const degrees=a=>(a/rad%360+360)%360
function bearing(a){
 const v=Math.round(degrees(a))%360
 return compass[Math.round(v/45)%8]+' '+v+'°'
}

// World axes: east, up, north. Only objects on the ground have parallax.
export function dome(c,s,date,obs,catalog,bodies,A,w,h,disk){
 const {sin,cos}=Math, a=s.yaw,b=s.pitch,sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b)
 const f=Math.max(h*.62,w*.32)*s.zoom, cx=w/2,cy=h/2+10
 const horizon=cy+f*Math.tan(b)
 function project(e,u,n){
  const z=e*sa+n*ca,depth=z*cb+u*sb
  if(depth<.001)return null
  return [cx+f*(e*ca-n*sa)/depth,cy-f*(u*cb-z*sb)/depth]
 }
 const sphere=(az,alt)=>project(sin(az)*cos(alt),sin(alt),cos(az)*cos(alt))
 const inside=p=>p&&p[0]>=0&&p[0]<=w&&p[1]>=0&&p[1]<=h
 function gradient(top,bottom,colors){
  const g=c.createLinearGradient(0,top,0,bottom)
  colors.forEach(([p,col])=>g.addColorStop(p,col))
  return g
 }
 const base=Math.min(horizon,h*2)
 c.fillStyle=gradient(Math.min(0,base-h),base,[[0,'#03091c'],[.47,'#0a1b40'],[.78,'#163969'],[.94,'#37628a'],[1,'#7397b5']])
 c.fillRect(0,0,w,h)
 function curve(count,point,color,width=1){
  c.beginPath();let last
  for(let j=0;j<=count;j++){
   const p=point(j/count)
   if(p){if(last)c.lineTo(...p);else c.moveTo(...p)}
   last=p
  }
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 // Altitude circles and azimuth lines lie on the celestial hemisphere.
 for(let i=1;i<6;i++)curve(240,t=>sphere(t*tau,i*15*rad),'#91dfff26')
 for(let i=0;i<24;i++)curve(50,t=>sphere(i*tau/24,t*Math.PI/2),i%6?'#91dfff1c':'#8de8ff55')
 if(horizon<h){
  c.fillStyle=gradient(horizon,h,[[0,'#21475b'],[.12,'#112f43'],[1,'#050e1c']])
  c.fillRect(0,horizon,w,h-horizon)
  const floor=(x,z)=>project(x-s.east,-1.65,z-s.north)
  for(let i=-24;i<=24;i+=2){
   curve(48,t=>floor(i,48*t-24),'#75d0e32d')
   curve(48,t=>floor(48*t-24,i),'#75d0e32d')
  }
  for(const r of [4,9,16])curve(160,t=>floor(r*sin(t*tau),r*cos(t*tau)),'#91f7ee70',1.4)
  for(let i=0;i<72;i++){
   const t=i*tau/72
   curve(1,k=>floor((9+k*(i%9?.18:.65))*sin(t),(9+k*(i%9?.18:.65))*cos(t)),'#8ae1d6aa',2)
  }
  c.fillStyle='#a3e7f5';c.fillRect(0,horizon,w,1)
 }
 const hits=[],labels=[],text=(x,y,str,color,size=12)=>{
  c.font='500 '+size+'px system-ui';c.lineWidth=3;c.strokeStyle='#061225dc';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
 }
 for(let i=0;i<8;i++){
  const p=sphere(i*Math.PI/4,0)
  if(inside(p)&&p[1]<h-57){
   text(p[0],p[1]+17,compass[i]+' '+i*45+'°','#97f3e6',14)
  }
 }
 const m=A.Rotation_EQJ_HOR(date,obs).rot
 let selected,nearest=Infinity,center
 function add(p,id,name,mag,color,r){
  if(!inside(p))return
  const [x,y]=p
  if(mag<2){
   const glow=c.createRadialGradient(x,y,0,x,y,r*4)
   glow.addColorStop(0,color+'99');glow.addColorStop(1,color+'00')
   disk(c,x,y,r*4,glow)
  }
  disk(c,x,y,r,color)
  hits.push([x,y,id])
  const distance=Math.hypot(x-cx,y-cy)
  if(distance<nearest){nearest=distance;center=id}
  if(name||id===s.target)labels.push({x,y,name:name||'HIP '+id,mag,color,id,r})
  if(id===s.target)selected={x,y,r}
 }
 for(const [x,y,z,mag,bv,name,id] of catalog){
  const axis=j=>x*m[0][j]+y*m[1][j]+z*m[2][j]
  const up=axis(2),east=-axis(1),north=axis(0)
  if(id===s.target)s.info=(name||'HIP '+id)+' · '+bearing(Math.atan2(east,north))+' · 高度 '+(Math.asin(up)/rad).toFixed(1)+'° · '+mag+' 等'
  if(up>=0)add(project(east,up,north),id,name,mag,bv>1?'#ffdaaf':mag>4?'#b7cff0':'#edf7ff',Math.max(.55,2.12-mag*.3))
 }
 bodies.forEach(([id,name,color],i)=>{
  if(i===3)return
  const q=A.Equator(id,date,obs,true,true),v=A.Horizon(date,obs,q.ra,q.dec,'normal')
  if(id===s.target)s.info=name+' · '+bearing(v.azimuth*rad)+' · 高度 '+v.altitude.toFixed(1)+'°'
  if(v.altitude>=0)add(sphere(v.azimuth*rad,v.altitude*rad),id,name,-5,color,i===0||i===9?7:3.4)
 })
 s.center=center
 const aim=bearing(a)+'  ·  '+(b<0?'俯角 ':'仰角 ')+Math.round(Math.abs(b)/rad)+'°'
 if(!s.target)s.info='视线朝向 '+aim
 if(selected){
  c.strokeStyle='#8ffcea';c.lineWidth=1.5;c.beginPath();c.arc(selected.x,selected.y,selected.r+7,0,tau);c.stroke()
 }
 const placed=[]
 labels.sort((l,r)=>Number(r.id===s.target)-Number(l.id===s.target)||l.mag-r.mag)
 for(const {x,y,name,id,color,r} of labels){
  const ly=y-14-r
  if(ly<59||ly>h-55||x<22||x>w-22||placed.some(([u,v])=>Math.abs(x-u)<62&&Math.abs(ly-v)<17))continue
  text(x,ly,name,id===s.target?'#95fff0':color)
  placed.push([x,ly]);hits.push([x,ly,id])
 }
 c.strokeStyle='#abffedb0';c.lineWidth=1
 for(let i=0;i<4;i++){
  const t=i*Math.PI/2
  c.beginPath();c.moveTo(cx+cos(t)*5,cy+sin(t)*5);c.lineTo(cx+cos(t)*11,cy+sin(t)*11);c.stroke()
 }
 c.fillStyle='#041022b8';c.fillRect(0,h-56,w,56)
 text(cx,h-40,s.target?s.info:aim,'#a3f3e6',w<400?12:14)
 return hits
}
