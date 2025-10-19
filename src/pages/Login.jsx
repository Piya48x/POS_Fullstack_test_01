import React,{useState} from 'react'
import { useSession } from '../hooks/useSession'
import { useNavigate } from 'react-router-dom'
export default function Login(){
  const { signIn }=useSession(); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [loading,setLoading]=useState(false); const nav=useNavigate()
  const onSubmit=async(e)=>{ e.preventDefault(); setLoading(true); try{ await signIn(email,password); nav('/admin') }catch(e){ alert(e.message) } finally{ setLoading(false) } }
  return (<div className="max-w-md mx-auto card p-6"><h3 className="font-semibold text-lg mb-4">เข้าสู่ระบบหลังบ้าน</h3>
    <form className="space-y-3" onSubmit={onSubmit}><div><div className="label">อีเมล</div><input className="input" value={email} onChange={e=>setEmail(e.target.value)}/></div>
    <div><div className="label">รหัสผ่าน</div><input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)}/></div>
    <button className="btn btn-primary w-full" disabled={loading}>{loading?'...':'เข้าสู่ระบบ'}</button></form>
    <div className="text-xs text-slate-500 mt-3">* ใช้บัญชีที่สร้างใน Supabase Auth</div></div>)
}
