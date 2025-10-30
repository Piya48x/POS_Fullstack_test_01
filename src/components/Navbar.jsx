import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useSession } from '../hooks/useSession'

const NavItem = ({ to, children, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `block px-3 py-2 rounded-xl text-sm sm:text-base transition-colors ${
        isActive
          ? 'bg-slate-900 text-white'
          : 'hover:bg-slate-100 text-slate-700'
      }`
    }
  >
    {children}
  </NavLink>
)

export default function Navbar() {
  const { user, signOut } = useSession()
  const nav = useNavigate()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // ✅ ซ่อน Navbar ในหน้า order
  if (location.pathname.startsWith('/order/')) return null

  // ✅ ปิดเมนูเมื่อเปลี่ยนหน้า
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location.pathname])

  // ✅ ฟังก์ชันออกจากระบบ
  const handleLogout = async () => {
    try {
      await signOut()
      nav('/login', { replace: true })
      window.location.reload()
    } catch (e) {
      console.error('Logout failed:', e)
      alert('เกิดข้อผิดพลาดในการออกจากระบบ')
    }
  }

  const closeMobileMenu = () => setIsMobileMenuOpen(false)

  return (
    <>
      {/* 🔥 Header: มี z-50 เพื่ออยู่เหนือ overlay */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="container px-3 sm:px-4 py-2 sm:py-3 relative">
          <div className="flex items-center justify-between">
            {/* Logo Section */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg grid place-items-center bg-slate-900 text-white font-semibold shadow-sm text-xs sm:text-sm"
                onClick={() => nav('/')}
              >
                POS
              </button>
              <div className="font-semibold text-sm sm:text-base text-slate-900">Just-iD POS</div>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-2">
              {!user ? (
                <>
                  <NavItem to="/login">เข้าสู่ระบบ</NavItem>
                  <NavItem to="/register">สมัครสมาชิก</NavItem>
                  <NavItem to="/contact">ติดต่อเรา</NavItem>
                  <NavItem to="/about">เกี่ยวกับเรา</NavItem>
                  <NavItem to="/service">บริการ</NavItem>
                </>
              ) : (
                <>
                  <NavItem to="/pos">หน้าร้าน</NavItem>
                  <NavItem to="/kitchen">ครัว</NavItem>
                  <NavItem to="/admin">แอดมิน</NavItem>
                  <NavItem to="/reports">รายงาน</NavItem>
                  <button
                    className="px-3 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm transition-colors"
                    onClick={handleLogout}
                  >
                    ออกจากระบบ
                  </button>
                </>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden w-9 h-9 rounded-lg flex flex-col items-center justify-center gap-1 hover:bg-slate-100 transition-colors z-50 relative"
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
              aria-label="Toggle mobile menu"
            >
              <div
                className={`w-5 h-0.5 bg-slate-700 transition-all duration-300 ${
                  isMobileMenuOpen ? 'rotate-45 translate-y-1.5' : ''
                }`}
              />
              <div
                className={`w-5 h-0.5 bg-slate-700 transition-all duration-300 ${
                  isMobileMenuOpen ? 'opacity-0' : ''
                }`}
              />
              <div
                className={`w-5 h-0.5 bg-slate-700 transition-all duration-300 ${
                  isMobileMenuOpen ? '-rotate-45 -translate-y-1.5' : ''
                }`}
              />
            </button>
          </div>

          {/* ✅ Mobile Menu Panel */}
          <div
            className={`md:hidden absolute right-0 left-0 top-full transition-all duration-300 ease-in-out origin-top ${
              isMobileMenuOpen
                ? 'opacity-100 translate-y-2 scale-100'
                : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'
            }`}
          >
            <nav className="bg-white rounded-2xl p-3 mt-2 shadow-xl border border-slate-200 space-y-1">
              {!user ? (
                <>
                  <NavItem to="/login" onClick={closeMobileMenu}>🔐 เข้าสู่ระบบ</NavItem>
                  <NavItem to="/register" onClick={closeMobileMenu}>📝 สมัครสมาชิก</NavItem>
                  <NavItem to="/contact" onClick={closeMobileMenu}>📞 ติดต่อเรา</NavItem>
                  <NavItem to="/about" onClick={closeMobileMenu}>ℹ️ เกี่ยวกับเรา</NavItem>
                  <NavItem to="/service" onClick={closeMobileMenu}>🛠️ บริการ</NavItem>
                </>
              ) : (
                <>
                  <NavItem to="/pos" onClick={closeMobileMenu}>🏪 หน้าร้าน</NavItem>
                  <NavItem to="/kitchen" onClick={closeMobileMenu}>👨‍🍳 ครัว</NavItem>
                  <NavItem to="/admin" onClick={closeMobileMenu}>⚙️ แอดมิน</NavItem>
                  <NavItem to="/reports" onClick={closeMobileMenu}>📊 รายงาน</NavItem>

                  <div className="pt-2 mt-2 border-t border-slate-200">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm"
                    >
                      🚪 ออกจากระบบ
                    </button>
                  </div>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* ✅ Overlay อยู่ "นอก" header เพื่อคลิกได้ถูก */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  )
}
