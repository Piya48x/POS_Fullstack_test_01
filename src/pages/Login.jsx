// src/pages/Login.jsx
import React, { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useSession } from '../hooks/useSession'

export default function Login(){
  const { signIn } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const nav = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/pos'

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    console.log('Login submit', { email })
    try {
      // signIn คาดว่าจะโยน error หรือ return user-like object
      const res = await signIn(email, password)
      if (res?.error) throw res.error
      console.log('signIn result', res)
      // ถ้า signIn สำเร็จ ให้ไปหน้าเดิม (from)
      nav(from, { replace: true })
    } catch (err) {
      console.error('signIn error', err)
      // แสดงข้อความให้ user และเก็บเพื่อ debug
      setError(err?.message || 'เกิดข้อผิดพลาดไม่ทราบสาเหตุ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 border rounded-xl mt-10">
      <h3 className="font-semibold text-lg mb-4">เข้าสู่ระบบหลังบ้าน</h3>

      <form className="space-y-3" onSubmit={onSubmit}>
        <div>
          <label htmlFor="email" className="text-sm">อีเมล</label>
          <input id="email" name="email" type="email"
            className="block w-full border rounded px-3 py-2"
            value={email} onChange={e=>setEmail(e.target.value)} />
        </div>

        <div>
          <label htmlFor="password" className="text-sm">รหัสผ่าน</label>
          <input id="password" name="password" type="password"
            className="block w-full border rounded px-3 py-2"
            value={password} onChange={e=>setPassword(e.target.value)} />
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}

        <button type="submit"
          className="w-full px-4 py-2 rounded bg-black text-white"
          disabled={loading}
        >
          {loading ? 'กำลังเข้า...' : 'เข้าสู่ระบบ'}
        </button>
      </form>

      <div className="text-xs text-slate-500 mt-3 text-center">
        ยังไม่มีบัญชี? <Link to="/register" className="text-blue-600">สมัครสมาชิก</Link>
      </div>
    </div>
  )
}
