import React from 'react'
import { useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import ThemeToggle from '../common/ThemeToggle'
import NotificationBell from '../common/NotificationBell'
import { MdMenu, MdSwapHoriz, MdCheckCircle, MdKeyboardArrowDown, MdAdminPanelSettings, MdSecurity, MdWork, MdPerson } from 'react-icons/md'


import { useState, useRef, useEffect } from 'react'


const Navbar = ({ onMenuClick }) => {
  const { user, switchUserRole, checkApproval } = useAuth()
  const [showRoleDropdown, setShowRoleDropdown] = useState(false)
  const [availableRoles, setAvailableRoles] = useState([])
  const [isLoadingRoles, setIsLoadingRoles] = useState(false)
  const dropdownRef = useRef(null)

  const roleIconMap = {
    admin: <MdAdminPanelSettings />,
    security: <MdSecurity />,
    employee: <MdWork />,
    visitor: <MdPerson />
  }

  const roleColorMap = {
    admin: 'text-rose-500 bg-rose-500/10',
    security: 'text-amber-500 bg-amber-500/10',
    employee: 'text-indigo-500 bg-indigo-500/10',
    visitor: 'text-emerald-500 bg-emerald-500/10'
  }





  // Cleaned up debug logs





  const location = useLocation()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowRoleDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggleDropdown = async () => {
    if (!showRoleDropdown) {
      setIsLoadingRoles(true)
      try {
        const { getMyRoles } = await import('../../services/api')
        const res = await getMyRoles()
        // Extract names from assigned_roles objects
        const roleNames = res.data.assigned_roles.map(r => r.name)
        setAvailableRoles(roleNames)
      } catch (err) {
        console.error("Failed to fetch roles", err)
        // Fallback to what we have in user object
        setAvailableRoles(user?.roles || [])
      } finally {
        setIsLoadingRoles(false)
      }
    }
    setShowRoleDropdown(!showRoleDropdown)
  }

  const handleRoleSwitch = async (roleName) => {
    if (roleName.toLowerCase() === user?.role?.toLowerCase()) return
    const success = await switchUserRole(roleName)
    if (success) setShowRoleDropdown(false)
  }




  return (
    <nav className="h-16 bg-card-light dark:bg-card-dark border-b border-slate-100 dark:border-white/5 sticky top-0 z-40 px-6 flex items-center justify-between transition-colors duration-300">
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-gray-500 hover:text-white transition-colors"
        >
          <MdMenu className="text-2xl" />
        </button>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        <NotificationBell />

        <ThemeToggle />

        <div className="h-6 w-px bg-slate-200 dark:bg-white/10 hidden md:block"></div>

        {/* Profile */}
        <div className="relative" ref={dropdownRef}>
          <div 
            className="flex items-center gap-3 cursor-pointer group pl-1 py-1 rounded-xl transition-all duration-300 hover:bg-slate-100 dark:hover:bg-white/5 pr-3"
            onClick={handleToggleDropdown}
          >






            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-slate-200 dark:border-white/10 ring-2 ring-transparent group-hover:ring-primary/30 transition-all duration-300">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5 text-sm font-black text-primary dark:text-primary">
                  {user?.first_name?.[0]}
                </div>
              )}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-slate-800 dark:text-white transition-colors group-hover:text-primary leading-tight">
                {user?.first_name} {user?.last_name}
              </p>
              <div className="text-[10px] text-slate-400 dark:text-gray-500 font-bold uppercase tracking-widest leading-tight flex items-center gap-1">
                {user?.role || 'User'}
                <div className="flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                  <MdSwapHoriz className="text-[12px]" />
                  <span className="text-[8px] font-black tracking-tighter">SWITCH</span>
                </div>
              </div>







            </div>
          </div>

          {/* Role Dropdown */}
          {showRoleDropdown && (
            <div className="absolute right-0 mt-3 w-56 bg-white/80 dark:bg-[#191c24]/90 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] py-2.5 z-50 animate-in fade-in zoom-in-95 slide-in-from-top-4 duration-300">
              <div className="px-5 py-3 border-b border-slate-100 dark:border-white/5 mb-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Available Roles</p>
                <p className="text-[8px] text-blue-500 font-bold uppercase tracking-widest">Select to transition</p>
              </div>
               <div className="px-2 space-y-1">
                {isLoadingRoles ? (
                  <div className="px-4 py-3 flex items-center justify-center gap-2">
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Loading...</span>
                  </div>
                ) : availableRoles.length > 0 ? (
                  availableRoles.map((r) => (
                     <button
                      key={r}
                      onClick={() => handleRoleSwitch(r)}
                      className={`w-full flex items-center justify-between px-4 py-3 text-[11px] font-black rounded-xl transition-all duration-500 transform hover:scale-[1.02] active:scale-95 ${
                        r.toLowerCase() === user?.role?.toLowerCase()
                          ? `${roleColorMap[r.toLowerCase()] || 'text-primary bg-primary/10'} shadow-md border border-current`
                          : 'text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-primary'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg opacity-80">{roleIconMap[r.toLowerCase()] || <MdPerson />}</span>
                        <span className="uppercase tracking-[0.1em]">{r}</span>
                      </div>
                    </button>


                  ))
                ) : (
                  <div className="px-4 py-5 text-center bg-slate-50 dark:bg-white/5 rounded-xl border border-dashed border-slate-200 dark:border-white/10 mx-1">
                    <p className="text-[10px] text-gray-500 font-bold italic">No other roles assigned</p>
                  </div>
                )}
              </div>


            </div>
          )}

        </div>

      </div>
    </nav>
  )
}

export default Navbar
