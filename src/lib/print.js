export async function escposPrint(bytes){
  if (!('usb' in navigator)) throw new Error('WebUSB not supported, fallback to HTML print.')
  const device = await navigator.usb.requestDevice({ filters: [] })
  await device.open(); if (device.configuration === null) await device.selectConfiguration(1)
  let iface = device.configuration.interfaces.find(i => i.alternates.some(a => a.endpoints.some(e => e.direction === 'out')))
  if (!iface) throw new Error('No USB OUT endpoint found')
  await device.claimInterface(iface.interfaceNumber)
  const alt = iface.alternates[0]; const outEp = alt.endpoints.find(e => e.direction === 'out')
  await device.transferOut(outEp.endpointNumber, new Uint8Array(bytes)); try{ await device.close() }catch(e){}
}
export function buildEscposReceipt({ header='Just-iD Cafe', order }){
  const cmds=[]; const LF='\n'; cmds.push('\x1B\x40'); cmds.push(header+LF); cmds.push(`โต๊ะ ${order.table_name||'-'}`+LF); cmds.push(line())
  for (const it of order.items||[]){ cmds.push(`${it.name} x${it.qty}${LF}`); cmds.push(alignRight((it.price*it.qty).toFixed(2))+LF) }
  cmds.push(line()); cmds.push(`Sub Total: ${(order.sub_total||0).toFixed(2)}${LF}`); cmds.push(`Discount : ${(order.discount||0).toFixed(2)}${LF}`)
  cmds.push(`VAT ${order.vat_rate||0}%: ${(order.vat_amount||0).toFixed(2)}${LF}`); cmds.push(`Grand    : ${(order.grand_total||0).toFixed(2)}${LF}`); cmds.push(line()); cmds.push('ขอบคุณที่ใช้บริการ'+LF); cmds.push('\x1D\x56\x41\x10')
  const text=cmds.join(''); const bytes=[]; for(let i=0;i<text.length;i++){ if(text[i]==='\\'&&text[i+1]==='x'){ const hex=text.slice(i+2,i+4); bytes.push(parseInt(hex,16)); i+=3 } else { bytes.push(text.charCodeAt(i)) } } return bytes
}
function line(){ return '------------------------------\n' }
function alignRight(t){ const width=30; const pad=Math.max(0,width-t.length); return ' '.repeat(pad)+t }