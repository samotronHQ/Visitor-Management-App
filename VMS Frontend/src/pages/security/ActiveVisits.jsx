import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdSearch, MdTimer, MdMeetingRoom, MdSensorDoor, MdArrowForward, MdWifi } from 'react-icons/md'
import { getActiveVisits } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import useTimer from '../../hooks/useTimer'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatFullTime } from '../../utils/helpers'

const ActiveVisits = () => {
  const [search, setSearch] = useState('')
  const { data: visits, loading, error } = useAutoRefresh(getActiveVisits, 5000)

  if (loading && !visits) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading active visits: {error.message}</div>

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getHostName = (v) => v.host?.full_name || v.host_name || 'System Auto'

  const filteredVisits = visits?.filter(v => 
    getVisitorName(v).toLowerCase().includes(search.toLowerCase()) || 
    getHostName(v).toLowerCase().includes(search.toLowerCase()) ||
    (v.gate_pass_id && v.gate_pass_id.toString().toLowerCase().includes(search.toLowerCase()))
  ) || []

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-20">
      <motion.header variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">On-Site Monitoring</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
             Real-time live presence tracking of all active visitation sessions inside the perimeter.
          </p>
        </div>
        <div className="relative group w-full md:w-80">
          <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-lg" />
          <input 
            type="text" 
            placeholder="Search active sessions..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-white dark:bg-[#1a1d26] border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-xs font-semibold shadow-sm"
          />
        </div>
      </motion.header>

      {/* Grid Layout for Active Visitors */}
      <div className="grid grid-cols-1 md:grid-cols-2 xxl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredVisits.length > 0 ? (
            filteredVisits.map((visit, idx) => (
              <ActiveVisitCard key={visit.id} visit={visit} idx={idx} />
            ))
          ) : (
            <motion.div 
               variants={itemVariants}
               className="col-span-full py-24 bg-white dark:bg-[#1a1d26] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center text-center p-8 transition-all"
            >
              <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-6">
                <MdSensorDoor className="text-3xl text-slate-300 dark:text-gray-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">No Active Sessions</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs">There are no visitors currently logged in within the perimeter.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

const ActiveVisitCard = ({ visit, idx }) => {
  const duration = useTimer(visit.check_in)
  
  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getHostName = (v) => v.host?.full_name || v.host_name || 'System Auto'

  return (
    <motion.div
      layout
      variants={{
        hidden: { opacity: 0, y: 30 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
      }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="bg-white dark:bg-[#1a1d26] p-6 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm hover:shadow-2xl hover:shadow-blue-500/[0.08] transition-all group overflow-hidden relative"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-50 dark:bg-white/[0.02]"></div>
      <div className={`absolute top-0 left-0 h-1 transition-all duration-1000 ${parseInt(duration.split(':')[0]) >= 2 ? 'w-full bg-rose-500' : 'w-1/3 bg-blue-500'}`}></div>

      <div className="flex flex-col">
        <div className="flex items-start justify-between mb-6">
           <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shrink-0 overflow-hidden shadow-lg transition-transform duration-500 group-hover:scale-110">
                {getVisitorPhoto(visit) ? (
                  <img src={getVisitorPhoto(visit)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl font-extrabold uppercase">{getVisitorName(visit)[0]}</span>
                )}
              </div>
              <div className="min-w-0">
                 <h3 className="text-base font-extrabold text-slate-800 dark:text-white tracking-tight leading-none mb-1 uppercase">{getVisitorName(visit)}</h3>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Entry UID: #{visit.gate_pass_id || visit.id}</p>
              </div>
           </div>
           <Badge status="active">Inside</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-3.5 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
            <p className="text-[9px] uppercase font-bold text-slate-400 dark:text-gray-500 tracking-widest mb-1.5 flex items-center gap-1.5">
              <MdTimer className="text-sm text-blue-500" /> Active Session
            </p>
            <p className="text-lg font-extrabold text-slate-700 dark:text-white font-mono tracking-tighter">
              {duration}
            </p>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
            <p className="text-[9px] uppercase font-bold text-slate-400 dark:text-gray-500 tracking-widest mb-1.5 flex items-center gap-1.5">
              <MdMeetingRoom className="text-sm text-blue-500" /> Check-In
            </p>
            <p className="text-xs font-extrabold text-slate-700 dark:text-white uppercase tracking-tight">
              {formatFullTime(visit.check_in)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between py-4 border-t border-slate-50 dark:border-white/[0.04]">
          <div className="min-w-0 pr-4 flex-1">
            <p className="text-[9px] uppercase font-bold text-slate-400 dark:text-gray-500 tracking-widest mb-0.5">Assigned Host Liaison</p>
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-tight">{getHostName(visit)}</p>
          </div>
        </div>
        
        <div className="mt-2 p-2.5 bg-blue-500/5 dark:bg-blue-500/5 rounded-xl border border-blue-500/10 flex items-center gap-3">
          <MdWifi className="text-sm text-blue-500 animate-pulse" />
          <p className="text-[9px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-[0.2em]">Live Heartbeat Encryption Active</p>
        </div>
      </div>
    </motion.div>
  )
}

export default ActiveVisits
