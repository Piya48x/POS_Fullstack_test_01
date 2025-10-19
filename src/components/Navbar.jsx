import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'
const NavItem=({to,children})=>(<NavLink to={to} className={({isActive})=>`px-3 py-2 rounded-xl text-sm sm:text-base ${isActive?'bg-slate-900 text-white':'hover:bg-slate-100'}`}>{children}</NavLink>)
export default function Navbar(){
  const { user, signOut } = useSession(); const nav=useNavigate()
  return (<header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-200">
    <div className="container px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3">
      <button className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl grid place-items-center bg-brand-600 text-white font-semibold shadow-soft">POS</button>
      <div className="font-semibold text-sm sm:text-base">Just-iD POS</div>
      <nav className="ml-auto flex items-center gap-1 sm:gap-2">
        <NavItem to="/">หน้าร้าน</NavItem><NavItem to="/kitchen">ครัว</NavItem>
        <NavItem to="/admin">แอดมิน</NavItem><NavItem to="/reports">รายงาน</NavItem>
        {user? <button className="btn" onClick={()=>{signOut(); nav('/')}}>ออกจากระบบ</button> : <NavItem to="/login">เข้าสู่ระบบ</NavItem>}
      </nav>
    </div>
  </header>)
}