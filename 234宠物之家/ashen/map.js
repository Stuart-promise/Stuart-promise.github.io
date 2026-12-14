const cv=document.querySelector('canvas'),ctx=cv.getContext('2d'),world=$('world'),layer=document.createElement('canvas'),g=layer.getContext('2d')
layer.width=1500;layer.height=1200;g.translate(250,275)
let W,H,S,X,Y,min,points,drag,seed,portrait
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function line(x,y,u,v,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,1,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'transparent');circle(x,y,r,f)}
function house(x,y,w,h,c,lit=false){
 rect(x+10,y+15,w+10,h+18,'#0916198c');rect(x,y,w,h+17,'#152328');rect(x+3,y+h,w-6,15,'#374041')
 for(let j=6;j<w-7;j+=14)rect(x+j,y+h+4,7,6,lit?'#f0b76b':'#112025')
 rect(x-2,y-2,w+4,h+4,'#182328');rect(x,y,w,h,c)
 for(let i=3;i<w;i+=5)rect(x+i,y,2,h,'#111c222b')
 rect(x,y,w,h*.44,'#d6e6ce1e');rect(x,y,w,2,'#a8b8a982');rect(x,y+h*.44,w,3,'#17282d9e')
 if(w>62){rect(x+10,y+9,21,15,'#18282b');rect(x+10,y+6,19,14,'#81928d');circle(x+19,y+13,6,'#314249');line(x+14,y+13,x+24,y+13,'#617075',2)}
 if(lit)glow(x+w/2,y+h+8,w*.7,'#ffa03970')
}
function tree(x,y){
 let r=6+random()*12;circle(x+6,y+7,r,'#0917188c')
 for(let i=0;i<4;i++){let v=r*(1-i*.18);g.fillStyle=['#142c2a','#23403a','#365249','#526655'][i];g.beginPath();g.moveTo(x-v,y+5-i*6);g.lineTo(x,y-r-i*6);g.lineTo(x+v,y+5-i*6);g.fill()}
}
function road([x,y],[u,v]){
 line(x,y,u,v,'#68736a',50);line(x,y,u,v,'#303e41',44);line(x,y,u,v,'#15242a44',33);g.setLineDash([10,12]);line(x,y,u,v,'#b7a87b88',2);g.setLineDash([])
}
function paint(){
 seed=237+act()*91
 rect(-250,-275,1500,1200,['#31443f','#49553e','#384347','#424949','#354745'][act()])
 for(let i=0;i<19000;i++)rect(random()*1500-250,random()*1200-275,random()*10,random()*5,i%2?'#09151630':'#c8c28b10')
 for(let i=0;i<160;i++){let x=random()*1500-250,y=random()*1200-275;house(x,y,30+random()*55,24+random()*35,['#414e50','#59544a','#415459'][i%3])}
 for(let i=0;i<660;i++)tree(random()*1500-250,random()*1200-275)
 let river=portrait?905:970
 for(let i=-275;i<925;i++){let x=river+Math.sin(i/110)*39;rect(x-8,i,200,2,'#696958');rect(x,i,196,2,'#1b3942');rect(x+random()*180,i,random()*20,1,'#78989a42')}
 g.lineCap='round'
 const order=[0,2,4,3,0]
 for(let i=1;i<5;i++)road(points[order[i-1]],points[order[i]])
 points.forEach(p=>road(p,points[1]));road(points[1],[1180,325]);road(points[1],[-220,325])
 for(let i=0;i<45;i++){
 let p=points[i%5],k=random(),x=p[0]*k+points[1][0]*(1-k),y=p[1]*k+325*(1-k)
 rect(x,y,random()*7,3,'#142328')
 if(i%7===0){rect(x,y,31,16,'#121d1f');rect(x+1,y-3,28,14,'#95654d');rect(x+6,y-2,16,12,'#384548')}
 }
 points.forEach(([x,y],i)=>{
 g.save();g.translate(x,y)
 rect(-97,-56,194,120,'#212e30');rect(-92,-51,184,112,'#53605b')
 for(let j=0;j<65;j++)rect(random()*180-90,random()*107-50,random()*6,3,'#24333266')
 for(let j=-90;j<90;j+=15){rect(j,58,13,5,'#273333');rect(j,-55,13,5,'#89816c')}
 tree(-101,15);tree(100,-26);tree(108,0)
 if(i===1){
 let r=87+act()*5
 g.strokeStyle='#bba575';g.lineWidth=3;g.strokeRect(-r,-65,r*2,136)
 house(-64,-39,94,62,'#ac6545',true);house(35,-40,37,44,'#788988',true)
 for(let j=0;j<5;j++)if(owns(j))house(-80+j*33,35,28,19,'#a39168',true)
 line(53,-23,53,-91,'#c8c4ac',3);line(34,-34,53,-76,'#a2aaa7');line(72,-34,53,-76,'#a2aaa7')
 rect(54,-87,25,14,'#e18c49');glow(53,-91,22,'#ffb043')
 }else if(i===3){
 for(let j=0;j<3;j++)house(-80+j*36,-39,29,57,['#925138','#576866','#927447'][j])
 for(let j=0;j<6;j++){circle(49+j%2*20,-30+Math.floor(j/2)*24,13,'#1c2829');circle(49+j%2*20,-34+Math.floor(j/2)*24,11,'#657270')}
 }else if(i===2){
 house(-80,-38,95,52,'#768872');for(let j=0;j<6;j++)rect(26+j*10,-35,7,76,j%2?'#868456':'#656043')
 }else if(i===4){
 house(-72,-39,68,50,'#809699',true);rect(-45,-33,12,37,'#e2d9bd');rect(-57,-20,36,11,'#e2d9bd')
 for(let j=0;j<3;j++)house(14,-41+j*28,48,16,'#727763')
 }else{
 house(-78,-38,80,53,['#8b5140','#7f7749','#526676','#69605c','#b3bdb5'][act()],true)
 house(9,-30,64,32,'#66736d')
 for(let j=0;j<6;j++){circle(24+random()*51,34+random()*21,4,'#702c22');circle(24+j*9,40,2,'#da6947')}
 }
 for(let j of [-1,1]){circle(j*83,49,4,'#ffdf89');glow(j*83,49,39,'#ffac3e88')}
 g.restore()
 })
 for(let i=0;i<220;i++)glow(random()*1500-250,random()*1200-275,30+random()*70,'#b2c5ba0e')
}
function fit(){
 W=world.clientWidth;H=world.clientHeight;portrait=W/H<1.1
 points=portrait?[[352,134],[500,325],[648,134],[352,535],[648,535]]:[[190,159],[500,325],[810,159],[190,515],[810,515]]
 min=Math.min(W/(portrait?540:930),H/680);S=min;X=W/2-500*S;Y=H/2-325*S
 let d=Math.min(2,devicePixelRatio);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)
 renderMap()
}
function renderMap(){
 paint();$('pins').replaceChildren()
 ;[done()?'磐石城邦':'◆ '+scenes[s.i][0],era()[1],'补给市场','废料堆场','休整营地'].forEach((t,i)=>{
 let b=document.createElement('button');b.className='pin'+(i===(need()?1:0)?' prime':'');b.textContent=t;b.onclick=()=>visit(i);$('pins').append(b)
 });place()
}
function place(){
 X=Math.min(W/2-130*S,Math.max(W/2-870*S,X));Y=Math.min(H/2-80*S,Math.max(H/2-570*S,Y))
 points.forEach(([x,y],i)=>{let b=$('pins').children[i];b.style.left=X+x*S+'px';b.style.top=Y+(y-49)*S+'px'})
}
function zoom(k){let z=Math.max(min,Math.min(min*2.6,S*k));X=W/2+(X-W/2)*z/S;Y=H/2+(Y-H/2)*z/S;S=z;place()}
world.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.9:1.1)}
world.onpointerdown=e=>{if(e.target!==cv)return;drag=[e.clientX-X,e.clientY-Y];world.setPointerCapture(e.pointerId)}
world.onpointermove=e=>{if(drag){X=e.clientX-drag[0];Y=e.clientY-drag[1];place()}}
world.onpointerup=world.onpointercancel=()=>drag=null
let last=0,travel=null
function frame(t){
 requestAnimationFrame(frame);if(t-last<40)return;last=t
 ctx.fillStyle='#17282d';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(X,Y);ctx.scale(S,S);ctx.drawImage(layer,-250,-275)
 let [x,y]=points[s.pos]
 if(travel){
 const k=Math.min(1,Math.max(0,(t-travel.start)/780)),[a,b]=points[travel.from]
 x=a+(x-a)*k;y=b+(y-b)*k
 if(k===1)travel=null
 }
 ctx.strokeStyle='#88fae2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y+46,13+Math.sin(t/350)*3,0,7);ctx.stroke()
 ctx.fillStyle='#97ffdf';ctx.fillRect(x-5,y+39,10,13)
 for(let j=0;j<4+act()*2;j++){let a=j*6.28/(4+act()*2)+t/9000;ctx.fillStyle='#ff775a';ctx.fillRect(500+Math.cos(a)*139,325+Math.sin(a)*101,5,5)}
 ctx.restore()
 let v=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.61);v.addColorStop(0,'#00101208');v.addColorStop(1,'#001018a9');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)
 ctx.strokeStyle='#b7e1ee38';ctx.beginPath();for(let i=0;i<120;i++){let x=(i*137+t*.05)%W,y=(i*311+t*.35)%H;ctx.moveTo(x,y);ctx.lineTo(x+2,y+9)}ctx.stroke()
}
cv.onclick=e=>{
 if(moved)return
 const i=points.findIndex(([x,y])=>Math.abs(e.offsetX-X-x*S)<94*S&&Math.abs(e.offsetY-Y-y*S)<60*S)
 if(i>=0)visit(i)
}
let moved=false
world.addEventListener('pointerdown',()=>moved=false)
world.addEventListener('pointermove',e=>{if(drag&&Math.hypot(e.movementX,e.movementY)>1)moved=true})
window.onresize=fit;fit();save();requestAnimationFrame(frame)
