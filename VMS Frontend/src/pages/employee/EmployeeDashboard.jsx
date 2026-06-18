import React from 'react'
import { motion } from 'framer-motion'
import { MdPendingActions, MdHistory, MdEvent, MdNotificationsActive, MdArrowForward } from 'react-icons/md'
import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import { getVisitHistory, getPendingVisitors } from '../../services/api'
import Badge from '../../components/common/Badge'
import { formatFullDate, formatRelativeTime } from '../../utils/helpers'

import MinimumDurationLoader from '../../components/common/MinimumDurationLoader'

const EmployeeDashboard = () => {
  const { user } = useAuth()
  
  const { data: history, loading: historyLoading } = useAutoRefresh(getVisitHistory, 30000)
  const { data: pending, loading: pendingLoading } = useAutoRefresh(getPendingVisitors, 10000)

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous Visitor'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getVisitPurpose = (v) => v.purpose_of_visit || v.purpose || 'Not stated'

  if ((historyLoading && !history) || (pendingLoading && !pending)) {
    return (
      <MinimumDurationLoader minDuration={1000}>
        <LoadingSpinner fullScreen />
      </MinimumDurationLoader>
    )
  }

  const pendingCount = pending?.length || 0
  const historyCount = history?.length || 0
  const recentItems = history?.slice(0, 5) || []

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-10">
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Employee Dashboard</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
             Welcome back, {user?.first_name}. You have {pendingCount} visitor requests awaiting your review.
          </p>
        </div>
        <Link 
          to="/employee/pending-visitors"
          className="bg-blue-500 text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all active:scale-95 flex items-center gap-2"
        >
          <MdPendingActions className="text-lg" />
          Review Requests
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Awaiting Approval" 
          value={pendingCount} 
          icon={MdPendingActions} 
          color="blue" 
          index={0}
        />
        <StatCard 
          title="Total History" 
          value={historyCount} 
          icon={MdHistory} 
          color="purple" 
          index={1}
        />
        <StatCard 
          title="Approved Visits" 
          value={history?.filter(v => v.status === 'approved').length || 0} 
          icon={MdEvent} 
          color="green" 
          index={2}
        />
        <StatCard 
          title="Inside Logs" 
          value={history?.filter(v => v.visit_log?.check_in_time && !v.visit_log?.check_out_time).length || 0} 
          icon={MdNotificationsActive} 
          color="orange" 
          index={3}
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Activity Table */}
        <motion.div variants={itemVariants} className="lg:col-span-8 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-50 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Recent Visitors</h3>
            <Link to="/employee/history" className="text-blue-500 text-[10px] font-bold uppercase tracking-widest hover:underline flex items-center gap-1 group">
              Full History <MdArrowForward className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-50 dark:border-white/5">
                  <th className="px-6 py-4">Visitor</th>
                  <th className="px-6 py-4">Purpose</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
                {recentItems.length > 0 ? (
                  recentItems.map((visit, idx) => (
                    <tr key={visit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                            {getVisitorPhoto(visit) ? (
                              <img src={getVisitorPhoto(visit)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-bold text-xs">{getVisitorName(visit)[0]}</span>
                            )}
                          </div>
                          <span className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">
                            {getVisitorName(visit)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-400 dark:text-gray-500 inline-block font-medium">
                          {getVisitPurpose(visit)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize">{formatFullDate(visit.visit_date)}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge status={visit.status}>{visit.status}</Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center">
                      <p className="text-xs text-slate-400 font-medium">No recent activity found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Info Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <motion.div variants={itemVariants} className="bg-blue-500/5 dark:bg-blue-500/5 border border-dashed border-blue-500/20 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500 text-2xl mb-4">
              <MdNotificationsActive />
            </div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-2">Live Registry Updates</h3>
            <p className="text-xs px-2 text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              Your control center auto-syncs periodically. New visitor requests will appear instantly without manual refreshes.
            </p>
            <div className="flex gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse delay-75"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse delay-150"></div>
            </div>
          </motion.div>
          
          <motion.div variants={itemVariants} className="bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] p-5 shadow-sm">
            <h3 className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest mb-4">Security Directives</h3>
            <div className="space-y-3">
              {[
                "Validate identification for all onsite visits.",
                "Flag persistent late arrivals for blacklist review.",
                "Ensure visitor checkout upon meeting conclusion."
              ].map((tip, i) => (
                <div key={i} className="flex gap-3 items-start p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors group">
                  <span className="text-[10px] font-black text-blue-500 bg-blue-500/10 w-5 h-5 rounded flex items-center justify-center shrink-0">0{i+1}</span>
                  <p className="text-[11px] text-slate-500 dark:text-gray-400 font-medium leading-relaxed group-hover:text-slate-700 dark:group-hover:text-gray-200 transition-colors">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default EmployeeDashboard
