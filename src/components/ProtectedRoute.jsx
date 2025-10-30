// src/components/ProtectedRoute.jsx
import React from 'react'
import { Navigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'

const ProtectedRoute = ({ children }) => {
  const { session, loading } = useSession()

  if (loading) return <div>กำลังโหลด...</div>

  // ถ้ายังไม่มี session → กลับไปหน้า login
  if (!session) {
    return <Navigate to="/login" replace />
  }

  // ถ้ามี session → ไปต่อได้
  return children
}

export default ProtectedRoute
