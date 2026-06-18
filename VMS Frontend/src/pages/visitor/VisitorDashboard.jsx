import React from 'react'
import { motion } from 'framer-motion'
import { MdAddCircle, MdHistory, MdQrCode, MdCheckCircle, MdSchedule, MdArrowForward, MdInfo } from 'react-icons/md'
import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import { getVisitorStats, getMyVisits } from '../../services/api'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import QRGatePassCard from '../../components/common/QRGatePassCard'
import Badge from '../../components/common/Badge'
import { formatFullDate } from '../../utils/helpers'

import MinimumDurationLoader from '../../components/common/MinimumDurationLoader'

const VisitorDashboard = () => {
  const { user } = useAuth()
  const { data: statsData, loading: statsLoading } = useAutoRefresh(getVisitorStats, 30000)
  const { data: visitsData, loading: visitsLoading } = useAutoRefresh(() => getMyVisits({ page: 1 }), 30000)

  if ((statsLoading && !statsData) || (visitsLoading && !visitsData)) {
    return <MinimumDurationLoader minDuration={1000}><LoadingSpinner fullScreen /></MinimumDurationLoader>
  }

  const { stats } = statsData || { stats: { total: 0, pending: 0, approved: 0, rejected: 0 } }
  const latestVisit = visitsData?.results?.[0]
  const hasActivePass = latestVisit?.status === 'approved'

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
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Visitor Console</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
            Welcome, {user?.first_name}. Plan your next visit or track active requests.
          </p>
        </div>
        <Link
          to="/visitor/request-visit"
          className="bg-blue-500 text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all active:scale-95 flex items-center gap-2 group"
        >
          <MdAddCircle className="text-lg group-hover:rotate-90 transition-transform" />
          Book New Visit
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Visits" value={stats.total} icon={MdHistory} color="blue" index={0} />
        <StatCard title="In Review" value={stats.pending} icon={MdSchedule} color="orange" index={1} />
        <StatCard title="Authorized" value={stats.approved} icon={MdCheckCircle} color="green" index={2} />
        <StatCard title="Declined" value={stats.rejected} icon={MdInfo} color="red" index={3} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latest Active Pass / QR */}
        <motion.div variants={itemVariants} className="lg:col-span-5">
          {hasActivePass ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Active Gate Pass</h3>
                <Badge status="approved">Valid Access</Badge>
              </div>
              <QRGatePassCard visitData={latestVisit} />
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1a1d26] p-10 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm flex flex-col items-center text-center h-full justify-center">
              <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-4">
                <MdQrCode className="text-3xl text-slate-300 dark:text-gray-600" />
              </div>
              <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">No Active Pass</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-[200px]">Your latest request is either concluded or still processing.</p>
              <Link to="/visitor/request-visit" className="mt-6 text-blue-500 font-bold text-[10px] uppercase tracking-widest hover:underline">
                Request Entry Now
              </Link>
            </div>
          )}
        </motion.div>

        {/* Recent Visits List */}
        <motion.div variants={itemVariants} className="lg:col-span-7 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-50 dark:border-white/5 flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Visit Ledger</h3>
            <Link to="/visitor/my-visits" className="text-blue-500 text-[10px] font-bold uppercase tracking-widest hover:underline flex items-center gap-1 group">
              View All <MdArrowForward className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-50 dark:border-white/5">
                  <th className="px-6 py-4">Liaison</th>
                  <th className="px-6 py-4">Schedule</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
                {visitsData?.results?.length > 0 ? (
                  visitsData.results.slice(0, 5).map((visit, idx) => (
                    <tr key={visit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                      <td className="px-6 py-4">
                        <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">{visit.host_name}</p>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">Employee Host</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">{formatFullDate(visit.visit_date)}</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">@ {visit.visit_time || 'TBD'}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge status={visit.status}>{visit.status}</Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-16 text-center">
                       <p className="text-xs text-slate-400 font-medium tracking-tight">No historical records found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default VisitorDashboard
