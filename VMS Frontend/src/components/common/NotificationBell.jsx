import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  MdNotifications, 
  MdCheckCircle, 
  MdCancel, 
  MdInfo, 
  MdBlock, 
  MdMeetingRoom, 
  MdOutbox, 
  MdCelebration,
  MdBarChart 
} from 'react-icons/md'
import useNotifications from '../../hooks/useNotifications'
import useAuth from '../../hooks/useAuth'
import { formatRelativeTime } from '../../utils/helpers'

const NotificationBell = () => {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getIcon = (type) => {
    switch (type) {
      case 'visit_request': return <MdInfo className="text-blue-500" />
      case 'approved': return <MdCheckCircle className="text-green-500" />
      case 'rejected': return <MdCancel className="text-red-500" />
      case 'blacklisted': return <MdBlock className="text-orange-500" />
      case 'checkin': return <MdMeetingRoom className="text-yellow-500" />
      case 'checkout': return <MdOutbox className="text-purple-500" />
      case 'account_approved': return <MdCelebration className="text-green-500" />
      case 'account_rejected': return <MdCancel className="text-red-500" />
      case 'checkout_summary': return <MdBarChart className="text-teal-500" />
      default: return <MdNotifications className="text-slate-400" />
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-xl text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-300 relative group"
      >
        <motion.div
          animate={unreadCount > 0 ? {
            rotate: [0, -8, 8, -8, 0],
          } : {}}
          transition={{
            repeat: Infinity,
            duration: 0.5,
            repeatDelay: 5
          }}
        >
          <MdNotifications className="text-xl group-hover:scale-110 transition-transform" />
        </motion.div>
        
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 flex h-4 w-4 z-20">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 items-center justify-center text-[9px] font-black leading-none text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 15, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 15, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="absolute right-0 mt-4 w-[22rem] sm:w-[26rem] max-h-[580px] bg-white/70 dark:bg-[#111319]/80 backdrop-blur-2xl border border-slate-100 dark:border-white/10 rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] z-[100] overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-slate-50 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-white/[0.02]">
              <div>
                <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Activity Feed</h3>
                {unreadCount > 0 && <p className="text-[10px] text-primary font-bold uppercase tracking-[0.2em] leading-none mt-1.5">{unreadCount} active alerts</p>}
              </div>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllRead}
                  className="px-4 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-[9px] font-black text-slate-500 dark:text-gray-400 uppercase tracking-widest hover:bg-red-500 hover:text-white dark:hover:bg-red-500/20 dark:hover:text-red-400 transition-all border border-transparent hover:border-red-500/30"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="overflow-y-auto flex-1 custom-scrollbar scroll-smooth py-2 px-3">
              {notifications.length > 0 ? (
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.05 } }
                  }}
                  className="space-y-1"
                >
                  {notifications.map((n) => (
                    <motion.button 
                      variants={{
                        hidden: { opacity: 0, x: 20 },
                        visible: { opacity: 1, x: 0 }
                      }}
                      key={n.id}
                      onClick={() => {
                        if (!n.is_read) markRead(n.id)
                      }}
                      className={`w-full text-left p-4 rounded-2xl transition-all relative group mb-1 ${!n.is_read ? 'bg-primary/[0.05] border border-primary/10' : 'hover:bg-slate-50 dark:hover:bg-white/[0.03] border border-transparent'}`}
                    >
                      <div className="flex gap-4">
                        <div className={`w-11 h-11 rounded-xl bg-white dark:bg-[#1a1d26] flex items-center justify-center shrink-0 text-xl shadow-sm border border-slate-100 dark:border-white/5 group-hover:scale-110 transition-transform duration-300`}>
                          {getIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-0.5">
                            <p className={`text-[13px] font-bold dark:text-gray-100 ${!n.is_read ? 'text-slate-900' : 'text-slate-600'}`}>
                              {n.title}
                            </p>
                            {!n.is_read && (
                              <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_rgba(0,210,91,0.6)] mt-1.5 shrink-0"></div>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed font-medium">
                            {n.message}
                          </p>
                          <p className="text-[9px] text-slate-400 dark:text-gray-500 font-bold uppercase tracking-widest mt-2 flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-gray-700"></span>
                            {formatRelativeTime(n.created_at)}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              ) : (
                <div className="p-16 text-center">
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-16 h-16 bg-slate-50 dark:bg-white/[0.03] rounded-2xl flex items-center justify-center mx-auto mb-5 border border-slate-100 dark:border-white/5"
                  >
                    <MdNotifications className="text-3xl text-slate-300 dark:text-gray-600" />
                  </motion.div>
                  <p className="text-xs font-black text-slate-400 dark:text-gray-500 uppercase tracking-[0.2em]">Static Feed</p>
                  <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-widest opacity-60">Everything is synchronized</p>
                </div>
              )}
            </div>

            <div className="p-5 bg-slate-50/50 dark:bg-white/[0.01] border-t border-slate-100 dark:border-white/5 mt-auto">
              <button 
                onClick={() => {
                  setIsOpen(false)
                  if (user?.role) {
                    navigate(`/${user.role.toLowerCase()}/notifications`)
                  }
                }}
                className="w-full py-3.5 rounded-xl bg-slate-900 dark:bg-primary text-white dark:text-slate-900 text-[10px] font-black uppercase tracking-[0.25em] hover:opacity-90 transition-all shadow-xl shadow-slate-900/10 dark:shadow-primary/10 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Enter Control Hub
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NotificationBell
