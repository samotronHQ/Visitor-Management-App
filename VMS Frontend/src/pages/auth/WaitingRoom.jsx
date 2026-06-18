import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MdAccessTime, MdLogout, MdHourglassTop, MdFingerprint } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'

const WaitingRoom = () => {
  const { user, logout, checkApproval } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const interval = setInterval(async () => {
      const isApproved = await checkApproval()
      if (isApproved) {
        toast.success('Account approved! Access granted.')
        navigate('/')
      }
    }, 15000)

    return () => clearInterval(interval)
  }, [checkApproval, navigate])

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-50 dark:bg-[#0f1117]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full max-w-md bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/10 rounded-2xl shadow-2xl relative overflow-hidden p-10 text-center"
      >
        <div className="absolute top-0 left-0 w-full h-[2px] bg-slate-50 dark:bg-white/5">
          <motion.div 
            animate={{ x: ['-100%', '100%'] }} 
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-1/3 h-full bg-blue-500" 
          />
        </div>

        <motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-blue-500/20 bg-blue-500/5 flex items-center justify-center shadow-inner">
              {user?.profile_picture ? (
                <img src={user.profile_picture} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-extrabold text-blue-500">{user?.first_name?.[0]}</span>
              )}
            </div>
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-2xl border border-dashed border-blue-500/30 scale-125 pointer-events-none"
            />
          </div>
          
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight uppercase">
            {user?.first_name} {user?.last_name}
          </h2>
          <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">
             Status: {user?.role} Identity Recorded
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-6 mb-10">
          <div className="flex justify-center items-center gap-4 text-blue-500">
            <MdAccessTime className="text-3xl animate-pulse" />
            <MdHourglassTop className="text-3xl animate-spin-slow" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-700 dark:text-gray-300 uppercase tracking-tight">Security Handshake Pending</h3>
            <p className="text-slate-400 dark:text-gray-500 text-xs leading-relaxed max-w-[280px] mx-auto font-medium">
               Your credentials are being verified by the administrative board. 
               The terminal will auto-refresh upon authorization.
            </p>
          </div>

          <div className="flex justify-center gap-2">
            {[0, 0.2, 0.4].map((delay, i) => (
              <motion.div 
                key={i}
                animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 1.2, repeat: Infinity, delay }}
                className="w-1.5 h-1.5 rounded-full bg-blue-500"
              />
            ))}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="pt-8 border-t border-slate-50 dark:border-white/5 flex flex-col items-center gap-4">
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
            Identity Termination
          </p>
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-6 py-2 bg-slate-50 dark:bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all border border-slate-100 dark:border-white/10 active:scale-95"
          >
            <MdLogout className="text-base" /> Terminate Session
          </button>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default WaitingRoom
