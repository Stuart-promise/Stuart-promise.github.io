import {createKey} from '../tools/keys.mjs'
const $=id=>document.getElementById(id), video=document.querySelector('video')
const match=location.hash.match(/^#(\d{6})\.([a-f0-9]{32})$/)
const host=!match
function key(parent,label,fn,width='100%',variant='subtle'){
 const el=createKey({label,width,height:44,variant,accent:'#a3402b'},fn)
 el.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 el.addEventListener('contextmenu',e=>e.preventDefault())
 el.update({ariaLabel:''})
 $(parent).append(el)
 return el
}
const status=text=>$('status').textContent=text
$('host').hidden=!host
$('title').textContent=host?'开一场放映':'好友邀请你一起看'
$('notice').textContent=host?'房主需使用电脑端 Chrome 或 Edge。好友将看到整个标签页，请勿切换到私人内容。':'无需登录房主的网盘。连接后点「开启声音」收听。'
if(!host)status('等待入场')
const start=key('actions',host?'选择播放标签页':'进入放映厅',begin,'100%','primary')
const copy=key('actions','复制邀请链接',async()=>{
 try{await navigator.clipboard.writeText($('invite').value);status('邀请已复制，等待好友入场')}
 catch{$('invite').focus();$('invite').select();status('请复制下方链接')}
})
const stop=key('actions',host?'结束放映':'离开放映厅',()=>end('已离开放映厅'))
const audio=key('controls','开启声音',async()=>{
 video.muted=!video.muted
 try{await video.play()}catch{video.muted=true;status('无法播放，请重新入场')}
 audio.update({label:video.muted?'开启声音':'静音'})
},96)
const full=key('controls','全屏',async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if($('screen').requestFullscreen)await $('screen').requestFullscreen()
  else video.webkitEnterFullscreen()
 }catch{status('当前浏览器不支持全屏')}
},74)
document.addEventListener('fullscreenchange',()=>full.update({label:document.fullscreenElement?'退出全屏':'全屏'}))
let session
function showInvite(on){
 copy.hidden=$('invite').hidden=!on
 if(!on)$('invite').value=''
}
function end(text){
 const s=session
 session=null
 clearTimeout(s?.timer)
 s?.peer?.destroy()
 s?.pc?.close()
 video.srcObject?.getTracks().forEach(t=>t.stop())
 video.srcObject=null
 video.muted=true
 audio.hidden=stop.hidden=true
 audio.update({label:'开启声音'})
 start.hidden=false
 showInvite(false)
 $('sound').textContent='尚未开映'
 if(text)status(text)
}
end()
window.addEventListener('pagehide',()=>end('已离开放映厅'))
if(host&&!navigator.mediaDevices?.getDisplayMedia){
 status('此设备可受邀观看，开房需使用电脑端 Chrome 或 Edge')
 start.update({disabled:true})
}
async function begin(){
 if(session)return
 const s=session={}
 start.hidden=true
 const fail=message=>{if(session===s)end(message)}
 const code=host?createRoomCode().slice(1):match[1]
 const token=host?crypto.randomUUID().replaceAll('-',''):match[2]
 try{
  if(host){
   status('等待选择标签页')
   const stream=await navigator.mediaDevices.getDisplayMedia({
    video:{displaySurface:'browser',frameRate:{ideal:24,max:30},width:{ideal:1920}},
    audio:true,selfBrowserSurface:'exclude',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude'
   })
   const track=stream.getVideoTracks()[0]
   if(session!==s||track?.getSettings().displaySurface!=='browser'){
    stream.getTracks().forEach(t=>t.stop())
    return fail('仅可共享浏览器标签页，请重新选择')
   }
   video.srcObject=stream
   track.onended=()=>fail('标签页共享已停止')
   $('sound').textContent=stream.getAudioTracks().length?'已共享声音 · 本地预览静音':'未共享声音 · 可结束后重新选择'
  }
  stop.hidden=false
  status('正在连接放映厅…')
  const peer=s.peer=createGamePeer('cinema','234-cinema-v1-',code,host)
  const link=peer.connect()
  peer.on('error',()=>fail(host?'开房失败，请重试':'房间已满、已关闭或网络不可用'))
  link.on('close',()=>fail('连接已断开，需重新邀请'))
  peer.on('open',()=>{
   if(session!==s||!host)return
   $('invite').value=location.href.split('#')[0]+'#'+code+'.'+token
   showInvite(true)
   status('等待好友入场 · 1 / 2')
  })
  const send=data=>{if(session===s)try{link.send(data)}catch{fail('连接中断')}}
  link.on('open',()=>{
   if(!host)send({join:token})
   s.timer=setTimeout(()=>fail('两端未能直连，请切换网络后重试'),35000)
  })
  let queue=Promise.resolve()
  link.on('data',msg=>{
   queue=queue.then(async()=>{
    if(session!==s)return
    if(!s.pc){
     if(host?msg.join!==token:msg.type!=='offer')return fail('邀请信息不匹配')
     showInvite(false)
     status('好友已入场，正在建立直连…')
     const pc=s.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.miwifi.com:3478','stun:stun.l.google.com:19302']}]})
     pc.onicecandidate=e=>{if(e.candidate)send({ice:e.candidate.toJSON()})}
     pc.onconnectionstatechange=()=>{
      if(session!==s)return
      if(pc.connectionState==='connected'){
       clearTimeout(s.timer)
       status('放映中 · 2 / 2')
      }else if(pc.connectionState==='failed')fail('直连失败，请切换网络后重试')
      else if(pc.connectionState==='disconnected')status('网络波动，正在恢复…')
     }
     if(host){
      for(const t of video.srcObject.getTracks())pc.addTrack(t,video.srcObject)
      await pc.setLocalDescription(await pc.createOffer())
      send(pc.localDescription.toJSON())
      return
     }
     pc.ontrack=e=>{
      if(session!==s)return
      video.srcObject=e.streams[0]
      audio.hidden=false
      $('sound').textContent=video.srcObject.getAudioTracks().length?'含声音':'仅画面'
      video.play().catch(()=>status('请点开启声音播放'))
     }
    }
    if(msg.ice)await s.pc.addIceCandidate(msg.ice)
    else if(msg.type===(host?'answer':'offer')){
     await s.pc.setRemoteDescription({type:msg.type,sdp:msg.sdp})
     if(!host){
      await s.pc.setLocalDescription(await s.pc.createAnswer())
      send(s.pc.localDescription.toJSON())
     }
    }
   }).catch(()=>fail('连接失败，请重新开房'))
  })
 }catch(e){fail(e.name==='NotAllowedError'?'未共享标签页':'无法启动放映，请检查浏览器权限')}
}
