function readSheet(buffer){
 return new Promise((resolve,reject)=>{
  const w=new Worker('./sheet-worker.js')
  const fail=msg=>{clearTimeout(timer);w.terminate();reject(Error(msg))}
  const timer=setTimeout(()=>fail('读取表格超时，请分月导出'),15000)
  w.onerror=()=>fail('无法加载本地表格解析器，请刷新重试')
  w.onmessage=({data})=>{
   if(data.error)return fail(data.error)
   clearTimeout(timer);w.terminate();resolve(data.bytes)
  }
  w.postMessage(buffer,[buffer])
 })
}
export async function readBill(file) {
 if(!file)throw Error('请先从手机文件管理器选择账单')
 if(!file.size)throw Error('文件为空，请先完整下载到手机')
 if(file.size>6*1024*1024)throw Error('文件超过 6 MB，请分月导出')
 let buf
 try{buf=await file.arrayBuffer()}catch{throw Error('文件读取失败，请先保存到手机本地后再选择')}
 let bytes=new Uint8Array(buf)
 const has=(...prefix)=>prefix.every((n,i)=>bytes[i]===n)
 const zip=has(80,75,3,4)
 if(zip){
  const tail=new TextDecoder('latin1').decode(bytes.subarray(-65536))
  if(!tail.includes('xl/workbook.xml')&&!tail.includes('[Content_Types].xml'))throw Error('检测到 ZIP 压缩包。请在手机文件管理器中解压，再选里面的交易明细。')
 }
 if(has(37,80,68,70)||has(137,80,78,71)||has(255,216,255))throw Error('文件内容是 PDF 或图片，请从支付宝下载交易明细，或使用截图识别')
 if(has(82,97,114,33)||has(55,122,188,175))throw Error('这是压缩包，请先解压')
 if(zip||has(208,207,17,224))bytes=await readSheet(buf)
 if(bytes.length>1800000)throw Error('明细超过 1.8 MB，请分月导出')
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result.split(',')[1])
  reader.onerror=()=>reject(Error('读取账单失败，请重新选择'))
  reader.readAsDataURL(new Blob([bytes]))
 })
}
