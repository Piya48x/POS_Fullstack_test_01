import React, { useEffect, useState } from 'react'
import { fetchKitchenOrders, updateOrderStatus } from '../lib/api'
export default function Kitchen(){
  const [orders,setOrders]=useState([])
  async function load(){ setOrders(await fetchKitchenOrders()) }
  useEffect(()=>{ load(); const i=setInterval(load,5000); return ()=>clearInterval(i) },[])
  const grouped=orders.reduce((acc,row)=>{ acc[row.order_id]=acc[row.order_id]||{order_id:row.order_id,table_name:row.table_name,status:row.status,items:[]}; acc[row.order_id].items.push({name:row.product_name,qty:row.qty}); return acc },{})
  const list=Object.values(grouped)
  return (<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
    {list.map(o=>(<div key={o.order_id} className="card p-3 sm:p-4">
      <div className="flex items-center justify-between"><div className="font-semibold">ออเดอร์ #{o.order_id}</div><div className="badge">โต๊ะ {o.table_name}</div></div>
      <ul className="mt-3 space-y-1 text-sm">{o.items.map((it,idx)=>(<li key={idx} className="flex justify-between"><span>{it.name}</span><span>x{it.qty}</span></li>))}</ul>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button className="btn" onClick={()=>updateOrderStatus(o.order_id,'preparing').then(load)}>เตรียม</button>
        <button className="btn" onClick={()=>updateOrderStatus(o.order_id,'served').then(load)}>เสิร์ฟ</button>
        <button className="btn btn-primary" onClick={()=>updateOrderStatus(o.order_id,'paid').then(load)}>จ่ายบิล</button>
      </div>
    </div>))}
    {list.length===0 && <div className="text-slate-500">ยังไม่มีออเดอร์</div>}
  </div>)
}
