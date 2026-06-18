import React, { useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { 
  MdDashboard, 
  MdSupervisorAccount, 
  MdPersonSearch, 
  MdSchedule, 
  MdHistory, 
  MdAssessment, 
  MdNotifications, 
  MdLogout,
  MdFingerprint,
  MdBlock
} from 'react-icons/md'
import useAuth from '../../hooks/useAuth'
import useNotifications from '../../hooks/useNotifications'

const Sidebar = ({ isOpen, onToggle, width = 256, setWidth }) => {
  const { user, logout } = useAuth()
  const { pendingCount } = useNotifications()
  const resizeState = useRef({ active: false, startX: 0, startWidth: width })

  const handleResizeStart = (e) => {
    // only left mouse button
    if (e.pointerType === 'mouse' && e.button !== 0) return
    resizeState.current.active = true
    resizeState.current.startX = e.clientX
    resizeState.current.startWidth = width
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handleResizeMove = (e) => {
    if (!resizeState.current.active) return
    const dx = e.clientX - resizeState.current.startX
    const newWidth = Math.max(200, Math.min(480, resizeState.current.startWidth + dx))
    if (typeof setWidth === 'function') setWidth(newWidth)
  }

  const handleResizeEnd = (e) => {
    if (!resizeState.current.active) return
    resizeState.current.active = false
    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch (err) {}
  }
  
  const getNavItems = () => {
    switch (user?.role?.toLowerCase()) {
      case 'admin':
        return [
          { label: 'Dashboard', path: '/admin/dashboard', icon: <MdDashboard /> },
          { label: 'All Visits', path: '/admin/visits', icon: <MdSupervisorAccount /> },
          { label: 'Pending Users', path: '/admin/pending-users', icon: <MdSchedule /> },
          { label: 'All Users', path: '/admin/users', icon: <MdPersonSearch /> },
          { label: 'Reports', path: '/admin/reports', icon: <MdAssessment /> },
        ]
      case 'employee':
        return [
          { label: 'Dashboard', path: '/employee/dashboard', icon: <MdDashboard /> },
          { label: 'Pending Visitors', path: '/employee/pending-visitors', icon: <MdSchedule /> },
          { label: 'Visit History', path: '/employee/history', icon: <MdHistory /> },
        ]
      case 'security':
        return [
          { label: 'Visitors List', path: '/security/visitors', icon: <MdPersonSearch /> },
        ]
      case 'visitor':
        return [
          { label: 'Application', path: '/visitor/request-visit', icon: <MdSchedule /> },
          { label: 'My Visits', path: '/visitor/my-visits', icon: <MdHistory /> },
        ]
      default:
        return []
    }
  }

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        onClick={onToggle}
      />

      <aside
        className={`fixed top-0 h-full bg-[#191c24] text-gray-400 z-50 transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} border-r border-white/5`}
        style={{ left: 0, width: `${width}px` }}
      >
        <div className="flex flex-col h-full py-6">
          <div className="mb-8 px-6">
            <span className="text-sm uppercase tracking-[0.35em] text-slate-400">VMS PRO</span>
          </div>
          {/* resize handle (right edge) */}
          <div
            role="separator"
            aria-orientation="vertical"
            className="absolute top-0 right-0 h-full w-2 cursor-col-resize z-50"
            onPointerDown={handleResizeStart}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeEnd}
            onPointerCancel={handleResizeEnd}
          />
          <div className="mb-8 px-6">
            <span className="text-2xl font-black tracking-tighter text-white flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-info flex items-center justify-center text-white shadow-lg shadow-info/20">
                <MdFingerprint className="text-xl" />
              </span>
              <span>VMS PRO</span>
            </span>
          </div>

          <div className="px-6 mb-4">
            <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em] mb-4">Navigation</p>
          </div>

          <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
            {getNavItems().map((item) => (
              <NavLink 
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 py-3 px-4 rounded-xl font-bold text-xs tracking-wider transition-all duration-300
                  ${isActive 
                    ? 'bg-[#0f1015] text-white shadow-lg' 
                    : 'hover:text-white hover:bg-white/5'
                  }
                `}
              >
                <span className={`text-xl transition-colors ${item.path === window.location.pathname ? 'text-secondary' : 'text-gray-500 group-hover:text-white'}`}>
                  {React.cloneElement(item.icon, { 
                    className: `text-xl ${window.location.pathname === item.path ? 'text-secondary' : ''}`
                  })}
                </span>
                <span className="flex-1">{item.label}</span>
                {(item.label === 'Pending Users' || item.label === 'Pending Visitors') && pendingCount > 0 && (
                  <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-black text-white bg-danger rounded-lg shadow-lg animate-pulse">
                    {pendingCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto px-3 border-t border-white/5 pt-6">
            <button 
              onClick={logout}
              className="flex items-center gap-3 py-3 px-4 w-full rounded-xl font-bold text-xs tracking-wider text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300 group"
            >
              <MdLogout className="text-xl group-hover:text-red-500 transition-colors" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
