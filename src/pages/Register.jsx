// src/pages/Register.jsx
import React, { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate, Link } from 'react-router-dom'

export default function Register(){
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [name,setName]=useState('')
  const [role,setRole]=useState('customer')
  const [loading,setLoading]=useState(false)
  const nav = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, role } }  // << ใส่ metadata ตรงนี้
      })
      if (error) throw error

      alert('สมัครสมาชิกสำเร็จ! โปรดยืนยันอีเมลก่อนเข้าสู่ระบบ')
      nav('/login')
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto card p-6 mt-10">
      <h3 className="font-semibold text-lg mb-4">สมัครสมาชิก</h3>
      <form className="space-y-3" onSubmit={onSubmit}>
        <div>
          <label htmlFor="full_name" className="label">ชื่อเต็ม</label>
          <input id="full_name" name="full_name" className="input" value={name} onChange={e=>setName(e.target.value)} required/>
        </div>
        <div>
          <label htmlFor="email" className="label">อีเมล</label>
          <input id="email" name="email" type="email" className="input" value={email} onChange={e=>setEmail(e.target.value)} required/>
        </div>
        <div>
          <label htmlFor="password" className="label">รหัสผ่าน</label>
          <input id="password" name="password" type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} required/>
        </div>
        <div>
          <label htmlFor="role" className="label">บทบาท</label>
          <select id="role" name="role" className="input" value={role} onChange={e=>setRole(e.target.value)}>
            <option value="customer">ลูกค้า</option>
            <option value="admin">แอดมิน</option>
          </select>
        </div>
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก'}
        </button>
      </form>
      <div className="text-xs text-slate-500 mt-3 text-center">
        มีบัญชีอยู่แล้ว? <Link to="/login" className="text-blue-600 hover:underline">เข้าสู่ระบบ</Link>
      </div>
    </div>
  )
}
