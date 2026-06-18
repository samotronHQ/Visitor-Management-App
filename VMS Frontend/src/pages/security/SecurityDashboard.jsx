import React from 'react'
import { motion } from 'framer-motion'
import { MdQrCodeScanner, MdPeople, MdCheckCircle, MdCancel, MdSensorDoor, MdSchedule, MdArrowForward } from 'react-icons/md'
import { Link } from 'react-router-dom'
import { getSecurityStats } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Badge from '../../components/common/Badge'
import { formatFullTime } from '../../utils/helpers'

import MinimumDurationLoader from '../../components/common/MinimumDurationLoader'

const SecurityDashboard = () => {
  const { data, loading, error } = useAutoRefresh(getSecurityStats, 15000)

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getHostName = (v) => v.host?.full_name || v.host_name || 'System Auto'

  if (loading && !data) {
    return (
      <MinimumDurationLoader minDuration={1000}>
        <LoadingSpinner fullScreen />
      </MinimumDurationLoader>
    )
  }
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading security data: {error.message}</div>

  const stats = data?.stats || { total_today: 0, approved: 0, rejected: 0, inside: 0, expected: 0 }
  const recent_scans = data?.recent_scans || []
  const active_visitors = data?.active_visitors || []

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
      <motion.header variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Security Terminal</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
             Real-time monitoring of perimeter access and visitor verification logs.
          </p>
        </div>
        <Link 
          to="/security/checkin-checkout"
          className="bg-blue-500 text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all active:scale-95 flex items-center gap-2 group"
        >
          <MdQrCodeScanner className="text-lg group-hover:rotate-12 transition-transform" />
          Scanner Interface
        </Link>
      </motion.header>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Today's Traffic" value={stats.total_today} icon={MdPeople} color="blue" index={0} />
        <StatCard title="Authorized" value={stats.approved} icon={MdCheckCircle} color="green" index={1} />
        <StatCard title="Rejected" value={stats.rejected} icon={MdCancel} color="red" index={2} />
        <StatCard title="Inside HQ" value={stats.inside} icon={MdSensorDoor} color="orange" index={3} />
        <StatCard title="Expected" value={stats.expected} icon={MdSchedule} color="purple" index={4} />
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Active Visitors */}
        <motion.div variants={itemVariants} className="xl:col-span-8 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-50 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Active On-Site Registry</h3>
            <Link to="/security/active-visits" className="text-blue-500 text-[10px] font-bold uppercase tracking-widest hover:underline flex items-center gap-1 group">
              Full Registry <MdArrowForward className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-50 dark:border-white/5">
                  <th className="px-6 py-4">Visitor Identity</th>
                  <th className="px-6 py-4">Host Employee</th>
                  <th className="px-6 py-4 text-center">Entry Time</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
                {active_visitors.length > 0 ? (
                  active_visitors.map((visit, idx) => (
                    <tr key={visit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white overflow-hidden shadow-sm">
                            {getVisitorPhoto(visit) ? (
                              <img src={getVisitorPhoto(visit)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-bold text-xs uppercase">{getVisitorName(visit)[0]}</span>
                            )}
                          </div>
                          <div className="min-w-0 pr-4 flex-1">
                            <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200 leading-tight">{getVisitorName(visit)}</p>
                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">Pass: #{visit.gate_pass_id || visit.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[13px] font-semibold text-slate-600 dark:text-slate-300">{getHostName(visit)}</p>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">Liaison Staff</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-xs font-bold text-blue-500 dark:text-blue-400">
                          {formatFullTime(visit.check_in)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge status="active">Inside</Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center">
                       <p className="text-xs text-slate-400 font-medium tracking-tight">No active visitors on premises.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Recent Activity Feed */}
        <div className="xl:col-span-4 space-y-6">
          <motion.div variants={itemVariants} className="bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] p-6 shadow-sm">
            <h3 className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest mb-6">Recent Check-In/Out</h3>
            <div className="space-y-5">
              {recent_scans.length > 0 ? (
                recent_scans.map((scan, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="relative">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-sm ${scan.type === 'checkin' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'}`}>
                        {scan.type === 'checkin' ? <MdCheckCircle /> : <MdSensorDoor />}
                      </div>
                      {i !== recent_scans.length - 1 && (
                        <div className="absolute top-9 left-1/2 -translate-x-1/2 w-px h-5 bg-slate-100 dark:bg-white/5"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200 transition-colors group-hover:text-blue-500">{scan.visitor_name || 'System User'}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                        {scan.type?.replace('_', ' ')} <span className="text-slate-300 dark:text-gray-600 px-1">•</span> {formatFullTime(scan.time)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 opacity-30">
                   <MdSchedule className="text-3xl mx-auto mb-2" />
                   <p className="text-[10px] font-bold uppercase tracking-widest">No activity</p>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-slate-900 rounded-2xl p-6 relative overflow-hidden border border-white/[0.04]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px]"></div>
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-3 relative z-10">Emergency Line</h3>
            <p className="text-[11px] text-gray-400 leading-relaxed mb-6 font-medium relative z-10">
              For security bypass or biometric failures, use the internal override command or contact station admin.
            </p>
            <button className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all">
              Internal Comms
            </button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default SecurityDashboard
