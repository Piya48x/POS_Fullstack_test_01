import React, { forwardRef } from 'react'
const Receipt = forwardRef(({ title='ใบเสร็จรับเงิน/ใบกำกับภาษีอย่างย่อ', order }, ref)=>{
  const { items=[], sub_total=0, discount=0, vat_rate=7, vat_amount=0, grand_total=0, order_id, table_name } = order || {}
  return (<div ref={ref} className="p-4 w-[280px] text-xs font-mono">
    <div className="text-center"><div className="font-bold text-sm">{title}</div><div>Just-iD Cafe</div><div>โต๊ะ {table_name||'-'}</div><div>เลขที่ {order_id||'-'}</div><hr className="my-2" /></div>
    <div>{items.map((it,idx)=>(<div key={idx} className="flex justify-between"><span>{it.name} x{it.qty}</span><span>{(it.price*it.qty).toFixed(2)}</span></div>))}</div>
    <hr className="my-2" />
    <div className="flex justify-between"><span>Sub Total</span><span>{sub_total.toFixed(2)}</span></div>
    <div className="flex justify-between"><span>Discount</span><span>{discount.toFixed(2)}</span></div>
    <div className="flex justify-between"><span>VAT {vat_rate}%</span><span>{vat_amount.toFixed(2)}</span></div>
    <div className="flex justify-between font-bold"><span>Grand</span><span>{grand_total.toFixed(2)}</span></div>
    <div className="text-center mt-2">ขอบคุณที่ใช้บริการ</div>
  </div>)
})
export default Receipt
