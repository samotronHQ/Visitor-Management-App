import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MdNotifications, 
  MdCheckCircle, 
  MdCancel, 
  MdInfo, 
  MdBlock, 
  MdMeetingRoom, 
  MdOutbox, 
  MdCelebration,
  MdBarChart,
  MdCheck
} from 'react-icons/md'
import useNotifications from '../../hooks/useNotifications'
import { formatRelativeTime, formatFullTime } from '../../utils/helpers'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const NotificationsPage = () => {
  const { notifications, loading, markRead, markAllRead, unreadCount } = useNotifications()
  
  const getIcon = (type) => {
    switch (type) {
      case 'visit_request': return <MdInfo className="text-blue-500" />
      case 'approved': return <MdCheckCircle className="text-green-500" />
      case 'rejected': return <MdCancel className="text-rose-500" />
      case 'blacklisted': return <MdBlock className="text-orange-500" />
      case 'checkin': return <MdMeetingRoom className="text-blue-600" />
      case 'checkout': return <MdOutbox className="text-indigo-500" />
      case 'account_approved': return <MdCelebration className="text-green-500" />
      case 'account_rejected': return <MdCancel className="text-rose-500" />
      case 'checkout_summary': return <MdBarChart className="text-teal-500" />
      default: return <MdNotifications className="text-slate-400" />
    }
  }

  if (loading && notifications.length === 0) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-[#1a1d26] rounded-2xl p-6 border border-slate-100 dark:border-white/[0.06] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none text-blue-500">
           <MdNotifications className="text-8xl" />
        </div>
        <div className="relative">
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shadow-inner">
               <MdNotifications />
             </div>
             Activity Hub
          </h1>
          <p className="text-slate-400 dark:text-gray-500 font-medium text-xs mt-1">
            Real-time feed of all system alerts and visitation updates.
          </p>
        </div>
        
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="relative z-10 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-2 group"
          >
            <MdCheck className="text-base" />
            Mark all read ({unreadCount})
          </button>
        )}
      </motion.div>

      {/* Notifications List */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm overflow-hidden p-6 space-y-4">
        <AnimatePresence mode="popLayout">
          {notifications.length > 0 ? (
            notifications.map((n) => (
               <motion.div
                 layout
                 key={n.id}
                 initial={{ opacity: 0, scale: 0.98 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.98 }}
                 className={`relative p-5 rounded-2xl border transition-all duration-300 w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group ${
                   !n.is_read 
                    ? 'bg-blue-500/[0.03] dark:bg-blue-500/[0.05] border-blue-500/20' 
                    : 'bg-white dark:bg-white/[0.01] border-slate-50 dark:border-white/5 hover:border-slate-200 dark:hover:border-white/10'
                 }`}
               >
                 <div className="flex gap-4 items-start w-full">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl shadow-sm ${!n.is_read ? 'bg-white dark:bg-[#1f232d]' : 'bg-slate-50 dark:bg-white/5'}`}>
                      {getIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                       <p className={`text-sm font-bold tracking-tight dark:text-white ${!n.is_read ? 'text-blue-500' : 'text-slate-800'}`}>
                          {n.title}
                       </p>
                       <p className="text-[11px] font-medium text-slate-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                          {n.message}
                       </p>
                       <div className="flex items-center gap-2 mt-3">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            {formatRelativeTime(n.created_at)}
                          </p>
                          <span className="text-slate-200 dark:text-gray-700 font-bold px-1">•</span>
                          <p className="text-[10px] font-medium text-slate-400">
                             {formatFullTime(n.created_at)}
                          </p>
                       </div>
                    </div>
                 </div>

                 {!n.is_read && (
                   <button 
                      onClick={() => markRead(n.id)}
                      className="shrink-0 ml-auto mr-0 sm:mr-2 p-2 rounded-xl text-blue-500 hover:bg-blue-500/10 transition-all opacity-0 group-hover:opacity-100"
                      title="Mark as read"
                   >
                      <MdCheckCircle className="text-xl" />
                   </button>
                 )}
               </motion.div>
            ))
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-6">
                <MdNotifications className="text-4xl text-slate-300 dark:text-gray-600" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1 uppercase tracking-tight">System Silenced</h3>
              <p className="text-[11px] text-slate-400 dark:text-gray-500 font-medium italic">
                All records have been synchronized. No new activity detected.
              </p>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

export default NotificationsPage
