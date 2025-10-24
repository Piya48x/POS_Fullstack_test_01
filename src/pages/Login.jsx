import React,{useState} from 'react'
import { useSession } from '../hooks/useSession'
import { useNavigate, Link } from 'react-router-dom'

export default function Login(){
  const { signIn }=useSession(); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [loading,setLoading]=useState(false); const nav=useNavigate()
  const onSubmit=async(e)=>{ e.preventDefault(); setLoading(true); try{ await signIn(email,password); nav('/admin') }catch(e){ alert(e.message) } finally{ setLoading(false) } }
  return (<div className="max-w-md mx-auto p-6 border rounded-xl mt-10">
    <h3 className="font-semibold text-lg mb-4">เข้าสู่ระบบหลังบ้าน</h3>
    <form className="space-y-3" onSubmit={onSubmit}>
      <div><label htmlFor="email" className="text-sm">อีเมล</label>
        <input id="email" name="email" type="email" className="block w-full border rounded px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)}/>
      </div>
      <div><label htmlFor="password" className="text-sm">รหัสผ่าน</label>
        <input id="password" name="password" type="password" className="block w-full border rounded px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)}/>
      </div>
      <button className="w-full px-4 py-2 rounded bg-black text-white" disabled={loading}>{loading?'...':'เข้าสู่ระบบ'}</button>
    </form>
    <div className="text-xs text-slate-500 mt-3 text-center">ยังไม่มีบัญชี? <Link to="/register" className="text-blue-600">สมัครสมาชิก</Link></div>
  </div>)
}