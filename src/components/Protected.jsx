// src/components/Protected.jsx
import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSession } from '../hooks/useSession'

export default function Protected({ children }) {
  const { user, loading } = useSession() // assume hook returns { user, loading, signOut, signIn... }
  const location = useLocation()

  // ถ้ายังโหลด session อยู่ ให้แสดง loading (ป้องกัน flash)
  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div>กำลังตรวจสอบสิทธิ์...</div>
      </div>
    )
  }

  // ถ้าไม่มี user -> ไปหน้า login พร้อม state.from เพื่อ redirect กลับ
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // ถ้ามี user -> render ลูกต่อ
  return <>{children}</>
}
