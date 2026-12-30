const ink='#171619', green='#105625', red='#a01920'
const dotRows=[
 [],[],['g','k'],['k','r','g'],['kg','gk'],['kg','r','gk'],
 ['gg','rr','rr'],['ggg','rr','rr'],['kk','kk','kk','kk'],['ggg','rrr','kkk']
]
const bambooRows=[[],[],['g','g'],['g','gg'],['gg','gg'],['gg','r','gg'],
 ['ggg','ggg'],['r','ggg','ggg'],[],['grg','grg','grg']]
const palette={g:green,r:red,k:ink}

function circle(c,x,y,r,color,width=0){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2)
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 else {c.fillStyle=color;c.fill()}
}
function line(c,path,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))
}
function rosette(c){
 c.save();c.translate(60,74)
 circle(c,0,0,44,ink,4)
 circle(c,0,0,39,green,3)
 for(let i=0;i<16;i++){
  c.rotate(Math.PI/8)
  line(c,'M-2 -20 C-17 -41 17 -41 2 -20',green,3.7)
  if(i%2===0)line(c,'M0 -6 L0 -16',red,3)
 }
 circle(c,0,0,18,red,5)
 circle(c,0,0,5,red)
 c.restore()
}
function dots(c,n){
 if(n===1)return rosette(c)
 const r=[0,0,25,18,18,17,17,16,15,15][n]
 const rows=dotRows[n]
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
   const x=60+(n===3?(j-1)*25:(i-(row.length-1)/2)*(n<=5?49:2*r+2))
   const y=74+(j-(rows.length-1)/2)*(n===8?32:n<=4?65/(rows.length-1):40)+(n===7&&j===0?(i-1)*9:0)
   const color=palette[row[i]]
   circle(c,x,y,r*.875,color,r*.25)
   circle(c,x,y,r*.55,color,r*.13)
   circle(c,x,y,r*.17,color)
  }
 })
}
function bird(c){
 const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
 fill('M47 65 Q43 97 74 135 L63 92 L77 106 L66 65Z',red)
 line(c,'M51 73 Q51 93 67 119 M58 72 L68 95','#fff5dc',2.6)
 fill('M34 31 Q22 20 37 10 Q35 20 45 16 Q55 11 59 21 L48 30Z',red)
 fill('M42 31 L23 40 L42 42Z',ink)
 fill('M36 34 C40 11 79 20 74 49 Q70 64 85 52 Q100 43 104 62 Q92 57 77 70 Q57 86 40 70 L19 86 Q11 59 32 62 Q47 61 45 51Z',green)
 circle(c,51,38,12,'white');circle(c,51,38,8,red);circle(c,49,36,3,'white')
 line(c,'M38 67 Q61 73 65 49 M23 73 L28 69 M83 61 L92 56','white',3)
 line(c,'M32 77 L18 93 M74 72 L83 82 L95 80',green,4)
}
function bamboo(c,n){
 if(n===1)return bird(c)
 if(n===8){
  for(const flip of [1,-1]){
   c.save();c.translate(60,74);c.scale(1,flip)
   const path='M-36 -52 V-15 L0 -49 L36 -15 V-52'
   line(c,path,green,16);line(c,path,'#fffaf0',2.5)
   for(const x of [-36,36])for(const y of [-48,-32,-17])line(c,`M${x-7} ${y}h14`,green,5)
   c.restore()
  }
  return
 }
 const rows=bambooRows[n]
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
   const x=60+(i-(row.length-1)/2)*(n<6?54:33)
   const y=74+(j-(rows.length-1)/2)*(n===5?30:n<7?61:40)
   c.save();c.translate(x,y);c.scale(n>=7?.78:1,n>=7?.68:1)
   for(const h of [-17,0,17]){
    c.fillStyle=palette[row[i]]
    c.beginPath();c.roundRect(-11,h-10,22,20,7);c.fill()
    line(c,`M-1 ${h-6}v12`,'#fffdf1',3)
   }
   c.restore()
  }
 })
}
export function face(c,t){
 c.save();c.lineCap='round';c.lineJoin='round'
 function word(text,size,y,color,height=1){
  c.save();c.translate(60,y);c.scale(1,height)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=color;c.strokeStyle=color;c.lineWidth=1.5
  c.font='bold '+size+'px KaiTi, STKaiti, "Kaiti SC", "Noto Serif CJK SC", serif'
  c.strokeText(text,0,0,102);c.fillText(text,0,0,102)
  c.restore()
 }
 if(t<9){
  word('一二三四五六七八九'[t],83,39,ink,.72)
  word('萬',73,104,red)
 }else if(t<18)dots(c,t-8)
 else if(t<27)bamboo(c,t-17)
 else if(t===33){
  c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.roundRect(19,18,82,112,6);c.stroke()
  line(c,'M32 31 H88 V117 H32Z M32 48 L48 31 M72 31 L88 48 M88 100 L72 117 M48 117 L32 100',ink,4)
 }else word('東南西北中發'[t-27],103,75,t===31?red:t===32?green:ink,1.13)
 c.restore()
}
