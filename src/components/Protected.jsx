import React from 'react'
import { Navigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'
export default function Protected({children}){
  const { user, loading } = useSession()
  if(loading) return <div className="p-4">กำลังโหลด...</div>
  if(!user) return <Navigate to="/login" replace />
  return children
}