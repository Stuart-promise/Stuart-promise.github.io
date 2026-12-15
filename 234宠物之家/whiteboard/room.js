// Stay below relay limits (16 KiB per message and 60 messages/sec).
export function connect(code,host,events){
 const peer=createGamePeer('whiteboard','234-board-v1-',code,host)
 let link,ended=false,queue=[],incoming='',preview=null
 const timer=setInterval(()=>{
  if(!link?.open)return
  try{
   if(queue.length)link.send({part:queue.shift()})
   else if(preview){link.send({sketch:preview});preview=null}
  }catch{finish('连接已断开')}
 },42)
 function finish(reason){
  if(ended)return
  ended=true;clearInterval(timer);peer.destroy()
  if(reason)events.end(reason)
 }
 peer.on('error',()=>finish(host?'开房失败，请重新创建':'无法进入，请核对房间码或让对方重新开房'))
 peer.on('open',events.ready)
 function bind(channel){
  link=channel
  link.on('open',events.start)
  link.on('close',()=>finish('对方已离开或网络中断'))
  link.on('data',data=>{
   if(data?.sketch){events.preview(data.sketch);return}
   const a=data?.part
   if(!Array.isArray(a)||typeof a[0]!=='string'||incoming.length+a[0].length>2000000)return finish('同步内容过大或无效')
   incoming+=a[0]
   if(a[1]){
    try{events.change(JSON.parse(incoming))}catch{finish('无法读取本次笔迹')}
    incoming=''
   }
  })
 }
 if(host)peer.on('connection',bind);else bind(peer.connect())
 return {
  close:()=>finish(''),
  preview:s=>{preview=s},
  send(data){
   preview=null
   const msg=JSON.stringify(data)
   if(msg.length>2000000||queue.length>600){finish('同步积压，已保留画面并退出联机');return}
   for(let i=0;i<msg.length;i+=3500)queue.push([msg.slice(i,i+3500),i+3500>=msg.length])
  }
 }
}

