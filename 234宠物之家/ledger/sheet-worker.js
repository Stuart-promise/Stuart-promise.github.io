// Read spreadsheets off the UI thread. Never run formulas or send the workbook.
importScripts('xlsx.full.min.js')
function readSheet(bytes) {
  const book=XLSX.read(bytes,{type:'array',cellDates:true,cellFormula:false,cellHTML:false,sheetRows:15002})
  for(const name of book.SheetNames){
    const sheet=book.Sheets[name]
    if(!sheet?.['!ref'])continue
    const area=XLSX.utils.decode_range(sheet['!ref'])
    if(area.e.c>255)continue
    const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:true,blankrows:false,defval:''})
    const start=rows.findIndex(row=>row.some(v=>/^交易(创建)?时间$/.test(String(v).trim()))&&row.some(v=>/收.?支/.test(String(v))))
    if(start<0)continue
    if(sheet['!fullref']&&XLSX.utils.decode_range(sheet['!fullref']).e.r>area.e.r)throw Error('表格行数过多，请分月导出后导入')
    const wx=rows[start].some(v=>String(v).trim()==='当前状态')
    const time=rows[start].findIndex(v=>/^交易(创建)?时间$/.test(String(v).trim()))
    const csv=rows.slice(start).map(row=>row.map((v,i)=>{
      if(i===time&&typeof v==='number'&&v>20000&&v<80000)v=XLSX.SSF.format('yyyy-mm-dd hh:mm:ss',v)
      if(v instanceof Date)v=XLSX.SSF.format('yyyy-mm-dd hh:mm:ss',v)
      const s=String(v).trim()
      return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
    }).join(',')).join('\r\n')
    const prefix=wx?'微信支付账单明细\r\n----------------------微信支付账单明细列表--------------------\r\n':''
    return new TextEncoder().encode(prefix+csv+'\r\n')
  }
  throw Error('已识别为 Excel，但找不到交易时间和收支列，请核对是否为交易明细')
}
self.onmessage=({data})=>{
 try{
  const bytes=readSheet(data)
  self.postMessage({bytes},[bytes.buffer])
 }catch(e){
  self.postMessage({error:/^(已识别|表格行数)/.test(e.message)?e.message:'无法读取工作簿，请检查是否加密，或解压后直接选择支付宝原始流水'})
 }
}
