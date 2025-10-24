import React, { useEffect, useMemo, useRef, useState } from 'react'
import { fetchKitchenOrders, updateOrderStatus } from '../lib/api'

const STATUS_LABEL = {
  pending: 'รอทำ',
  preparing: 'กำลังทำ',
  served: 'เสิร์ฟแล้ว',
  paid: 'ชำระเงินแล้ว',
}
const STATUS_COLOR = {
  pending: 'bg-amber-100 text-amber-800',
  preparing: 'bg-blue-100 text-blue-800',
  served: 'bg-emerald-100 text-emerald-800',
  paid: 'bg-slate-200 text-slate-700',
}

export default function Kitchen(){
  const [orders,setOrders]=useState([])
  const [filter,setFilter]=useState('all') // all|pending|preparing|served
  const [busyId,setBusyId]=useState(0)    // กันกดรัว/แสดงกำลังอัปเดต
  const lastIdsRef = useRef(new Set())

  async function load(){
    const rows = await fetchKitchenOrders()
    setOrders(rows)

    // แจ้งเตือนเบา ๆ เมื่อมีออเดอร์ใหม่
    const ids = new Set(rows.map(r=>r.order_id))
    let isNew = false
    ids.forEach(id=>{ if(!lastIdsRef.current.has(id)) isNew=true })
    if(isNew){
      try{ new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABYAAAAA').play() }catch{}
    }
    lastIdsRef.current = ids
  }

  useEffect(()=>{ load(); const i=setInterval(load,4000); return ()=>clearInterval(i) },[])

  // รวม row เป็นออเดอร์
  const list = useMemo(()=>{
    const map = new Map()
    orders.forEach(r=>{
      if(!map.has(r.order_id)) map.set(r.order_id, { order_id:r.order_id, table_name:r.table_name, status:r.status, items:[] })
      map.get(r.order_id).items.push({ name:r.product_name, qty:r.qty })
    })
    // sort ตามเลข order_id
    return Array.from(map.values()).sort((a,b)=>a.order_id-b.order_id)
  },[orders])

  // กรองตามสถานะ
  const filteredList = useMemo(()=>{
    if(filter==='all') return list
    return list.filter(o=>o.status===filter)
  },[list, filter])

  const changeStatus = async (order_id, next) => {
    try{
      setBusyId(order_id)
      // optimistic
      setOrders(cur => cur.map(r => r.order_id===order_id ? { ...r, status: next } : r))
      await updateOrderStatus(order_id, next)
    }catch(e){
      alert(e.message)
      // rollback
      await load()
      return
    }finally{
      setBusyId(0)
    }
    // refresh (เผื่อ sync กับหน้าจออื่น)
    load()
  }

  return (
    <div className="space-y-4">
      {/* filter tabs */}
      <div className="flex gap-2">
        {[
          {k:'all',      t:'ทั้งหมด'},
          {k:'pending',  t:'รอทำ'},
          {k:'preparing',t:'กำลังทำ'},
          {k:'served',   t:'เสิร์ฟแล้ว'},
        ].map(tab=>(
          <button key={tab.k}
            onClick={()=>setFilter(tab.k)}
            className={`px-4 py-2 rounded-xl border ${filter===tab.k?'bg-slate-900 text-white border-slate-900':'border-slate-300'}`}>
            {tab.t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {filteredList.map(o=>(
          <div key={o.order_id} className="card p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold">ออเดอร์ #{o.order_id}</div>
              <div className="flex items-center gap-2">
                <span className={`badge ${STATUS_COLOR[o.status]||''}`}>{STATUS_LABEL[o.status]||o.status}</span>
                <span className="badge">โต๊ะ {o.table_name}</span>
              </div>
            </div>

            <ul className="mt-3 space-y-1 text-sm">
              {o.items.map((it,idx)=>(
                <li key={idx} className="flex justify-between"><span>{it.name}</span><span>x{it.qty}</span></li>
              ))}
            </ul>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                className="btn"
                disabled={o.status!=='pending' || busyId===o.order_id}
                onClick={()=>changeStatus(o.order_id,'preparing')}
              >{busyId===o.order_id && o.status==='pending' ? 'กำลังอัปเดต...' : 'เตรียม'}</button>

              <button
                className="btn"
                disabled={o.status!=='preparing' || busyId===o.order_id}
                onClick={()=>changeStatus(o.order_id,'served')}
              >{busyId===o.order_id && o.status==='preparing' ? 'กำลังอัปเดต...' : 'เสิร์ฟ'}</button>

              <button
                className="btn btn-primary"
                disabled={o.status!=='served' || busyId===o.order_id}
                onClick={()=>changeStatus(o.order_id,'paid')}
              >{busyId===o.order_id && o.status==='served' ? 'กำลังอัปเดต...' : 'จ่ายบิล'}</button>
            </div>
          </div>
        ))}
        {filteredList.length===0 && <div className="text-slate-500">ยังไม่มีออเดอร์</div>}
      </div>
    </div>
  )
}
