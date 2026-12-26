import * as A from './engine.js'
const stars=await (await fetch('./stars.json')).json()
const rad=Math.PI/180,tau=2*Math.PI
const names={32349:'天狼星',30438:'老人星',69673:'大角星',91262:'织女星',24608:'五车二',24436:'参宿七',27989:'参宿四',11767:'北极星',97649:'牛郎星',102098:'天津四',65474:'角宿一',80763:'心宿二',37826:'北河三',49669:'轩辕十四',37279:'南河三',21421:'毕宿五'}
const catalog=stars.map(([id,ra,dec,mag,bv])=>[Math.cos(ra*rad)*Math.cos(dec*rad),Math.sin(ra*rad)*Math.cos(dec*rad),Math.sin(dec*rad),mag,bv,names[id]])
export const bodies=[
 ['Sun','太阳','#ffba50',23,0,0],['Mercury','水星','#bcaca1',5,88,.387],
 ['Venus','金星','#f3c188',8,224.7,.723],['Earth','地球','#469cff',9,365.26,1],
 ['Mars','火星','#ed7953',7,687,1.524],['Jupiter','木星','#dfa67e',17,4332.6,5.203],
 ['Saturn','土星','#ebce97',14,10759,9.54],['Uranus','天王星','#7cddd9',10,30687,19.19],
 ['Neptune','海王星','#527dfc',10,60190,30.07],['Moon','月亮','#fff4d2',7]]
const camera=new A.OrthographicCamera(-1,1,1,-1,.01,20)
camera.position.z=5;camera.updateMatrixWorld()
let orbits,epoch
function position(i,date){
 const [name,,,,,a]=bodies[i]
 const {vec:v}=A.Ecliptic(A.HelioVector(name,date))
 return new A.Vector3(v.x,v.z,-v.y).multiplyScalar((.12+i*.107)/a)
}
function disk(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function planet(c,x,y,r,i){
 const color=bodies[i][2]
 c.save();c.translate(x,y)
 if(i===5||i===6)c.rotate(-.2)
 function ring(a){c.beginPath();c.ellipse(0,0,r*1.74,r*.44,0,a,a+Math.PI);c.strokeStyle='#f3d8a6cd';c.lineWidth=r*.24;c.stroke()}
 if(i===6)ring(Math.PI)
 if(!i){c.shadowBlur=r*1.6;c.shadowColor='#ff8a21';disk(c,0,0,r,'#ffad36')}
 let g=c.createRadialGradient(-r*.35,-r*.4,0,0,0,r)
 g.addColorStop(0,i?'#fff2d9':'#fffede');g.addColorStop(.45,i?color:'#ffed9b');g.addColorStop(1,i?'#11192f':'#ff9e23')
 disk(c,0,0,r,g)
 if(i===5||i===3){
 c.save();c.clip();c.globalAlpha=.52
 if(i===5)for(let j=-4;j<5;j++){c.fillStyle=j%2?'#ffedcb':'#984d31';c.fillRect(-r,r*j/5,r*2,r*.095)}
 else {disk(c,-r*.34,-r*.34,r*.42,'#86d195');disk(c,r*.22,r*.3,r*.33,'#65ce90')}
 c.restore()
 }
 if(i===6)ring(0)
 c.restore()
}
export function render(el,s,date,obs){
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(2,devicePixelRatio),c=el.getContext('2d')
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 const cx=w/2,cy=h/2+12,R=Math.min(w-48,h-115)/2*s.zoom*(!s.sky&&w>h*1.32?1.24:1)
 const hits=[],labels=[]
 function label(x,y,text,color='#d7e7ff',force=false){
  const width=c.measureText(text).width/2+3
  x=Math.min(w-width,Math.max(width,x))
  if(y<61||y>h-35)return
  while(labels.some(([a,b,l])=>Math.abs(x-a)<l+width&&Math.abs(y-b)<15)){
   if(!force||y<80)return
   y-=16
  }
  labels.push([x,y,width]);c.fillStyle=color;c.strokeStyle='#081225';c.lineWidth=3;c.strokeText(text,x,y);c.fillText(text,x,y)
 }
 c.font='12px system-ui';c.textAlign='center';c.textBaseline='middle'
 if(!s.sky){
  for(let j=1;j<860;j++)disk(c,(j*347.381%997)*w/997,(j*j*11.217%991)*h/991,j%9===0?1:.54,j%7?'#a2c3ff58':'#ffebccaf')
  if(!orbits||Math.abs(date-epoch)>365.25*864e5*5){
   epoch=+date
   orbits=bodies.slice(0,9).map((b,i)=>i&&Array.from({length:128},(_,j)=>position(i,new Date(epoch+(j/128-.5)*b[4]*864e5))))
  }
  const rot=new A.Euler(s.pitch,s.yaw,0,'XYZ')
  function project(p){
   const v=p.clone().applyEuler(rot).project(camera)
   return [cx+v.x*R,cy-v.y*R,v.z]
  }
  orbits.forEach((arr,i)=>{
   if(!i)return
   c.beginPath();for(const v of arr){const [x,y]=project(v);c.lineTo(x,y)}
   c.closePath();c.lineWidth=1;c.strokeStyle=i===s.selected?'#77dfcdac':'#86b0da50';c.stroke()
  })
  const list=bodies.slice(0,9).map((b,i)=>[...project(i?position(i,date):new A.Vector3()),i])
  list.sort((a,b)=>b[2]-a[2])
  for(const [x,y,,i] of list){
   const r=bodies[i][3]*Math.min(1.15,Math.max(.56,R/305))
   planet(c,x,y,r,i)
   if(i===s.selected){c.beginPath();c.arc(x,y,r+5,0,tau);c.strokeStyle='#97f8e5';c.stroke()}
   hits.push([x,y,i,r])
  }
  for(const [x,y,i,r] of hits.slice().reverse())if(x>0&&x<w)label(x,y-r-13,bodies[i][1],i===s.selected?'#8bf5db':'#dce8fb',true)
  const b=bodies[s.selected]
  s.info=s.selected?'距太阳 '+A.HelioVector(b[0],date).Length().toFixed(3)+' AU · 公转约 '+b[4]+' 天':'太阳系中心的恒星，光到达地球约需 8 分 20 秒。'
 }else{
  disk(c,cx,cy,R,'#081729')
  for(let j=1;j<=3;j++){c.beginPath();c.arc(cx,cy,R*j/3,0,tau);c.strokeStyle=j===3?'#709ac3':'#213752';c.stroke()}
  function xy(az,alt){
   const a=az+s.yaw,r=R*(1-alt/90)
   return [cx-Math.sin(a)*r,cy-Math.cos(a)*r]
  }
  ;['北','东','南','西'].forEach((v,i)=>label(...xy(i*Math.PI/2,-1100/R),v,'#8de3d8',true))
  const m=A.Rotation_EQJ_HOR(date,obs).rot
  const bright=[]
  for(const [x,y,z,mag,bv,name] of catalog){
   const f=j=>x*m[0][j]+y*m[1][j]+z*m[2][j],up=f(2)
   if(up<0)continue
   const [u,v]=xy(Math.atan2(-f(1),f(0)),Math.asin(up)/rad)
   disk(c,u,v,Math.max(.42,1.55-mag*.24),bv>1?'#ffd4aa':mag>4?'#afc8ed88':'#d7e9ff')
   if(name)bright.push([u,v+12,name])
  }
  const visible=[]
  bodies.forEach(([name,cn,color],i)=>{
   if(i===3)return
   const q=A.Equator(name,date,obs,true,true),p=A.Horizon(date,obs,q.ra,q.dec,'normal')
   if(p.altitude<0)return
   const [x,y]=xy(p.azimuth*rad,p.altitude)
   disk(c,x,y,i===0||i===9?6:3,color);label(x,y-13,cn,color,true)
   visible.push(cn+' '+Math.round(p.altitude)+'°')
  })
  bright.forEach(([x,y,n])=>label(x,y,n))
  s.info='地平线上方 · 高度角 '+(visible.join('，')||'暂无日月与行星')
 }
 return hits
}
