import React, { useEffect, useState } from 'react'
import { reportDaily, reportMonthly } from '../lib/api'
export default function Reports(){
  const today=new Date().toISOString().slice(0,10); const [from,setFrom]=useState(today); const [to,setTo]=useState(today); const [year,setYear]=useState(new Date().getFullYear())
  const [daily,setDaily]=useState([]); const [monthly,setMonthly]=useState([])
  const load=async()=>{ setDaily(await reportDaily(from,to)); setMonthly(await reportMonthly(year)) }
  useEffect(()=>{ load() },[])
  return (<div className="space-y-6">
    <div className="card p-3 sm:p-4"><h3 className="font-semibold">รายงานรายวัน</h3>
      <div className="flex flex-wrap gap-2 my-3"><input type="date" className="input" value={from} onChange={e=>setFrom(e.target.value)}/><input type="date" className="input" value={to} onChange={e=>setTo(e.target.value)}/><button className="btn btn-primary" onClick={load}>ดูรายงาน</button></div>
      <div className="overflow-auto"><table className="table min-w-[420px]"><thead><tr><th>วันที่</th><th>ออเดอร์</th><th>ยอดสุทธิ</th></tr></thead><tbody>{daily.map((r,idx)=>(<tr key={idx}><td>{r.day}</td><td>{r.count}</td><td>{(+r.total).toLocaleString()}</td></tr>))}</tbody></table></div>
    </div>
    <div className="card p-3 sm:p-4"><h3 className="font-semibold">รายงานรายเดือน</h3>
      <div className="flex flex-wrap gap-2 my-3"><input type="number" className="input max-w-[140px]" value={year} onChange={e=>setYear(+e.target.value||new Date().getFullYear())}/><button className="btn btn-primary" onClick={load}>ดูรายงาน</button></div>
      <div className="overflow-auto"><table className="table min-w-[420px]"><thead><tr><th>เดือน</th><th>ออเดอร์</th><th>ยอดสุทธิ</th></tr></thead><tbody>{monthly.map((r,idx)=>(<tr key={idx}><td>{r.month}</td><td>{r.count}</td><td>{(+r.total).toLocaleString()}</td></tr>))}</tbody></table></div>
    </div>
  </div>)
}
