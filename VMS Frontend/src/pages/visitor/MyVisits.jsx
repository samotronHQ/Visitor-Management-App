import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdSearch, MdQrCode, MdChevronLeft, MdChevronRight, MdHistory, MdClose } from 'react-icons/md'
import { getMyVisits } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import QRGatePassCard from '../../components/common/QRGatePassCard'
import { formatFullDate, formatFullTime, formatUTCTime } from '../../utils/helpers'
import toast from 'react-hot-toast'

const MyVisits = () => {
  const [params, setParams] = useState({ page: 1, search: '' })
  const [selectedPass, setSelectedPass] = useState(null)
  const { data, loading, error, refetch } = useAutoRefresh(() => getMyVisits(params), 30000, [params])

  const visits = Array.isArray(data) ? data : (data?.results || [])
  const count = data?.count || 0
  const totalPages = Math.ceil(count / 10)

  const getHostName = (v) => v.host?.full_name || v.host_name || 'Staff Liaison'
  const getVisitPurpose = (v) => v.purpose_of_visit || v.purpose || 'Not stated'

  if (loading && !data) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading visits: {error.message}</div>

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-20">
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Your Visits</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
             Complete history of your entry authorizations and scheduled visits
          </p>
        </div>
      </motion.div>

      {/* Filter panel */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-[#1a1d26] p-5 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm">
        <div className="relative group max-w-md">
          <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-lg" />
          <input 
            type="text" 
            placeholder="Search by purpose or staff name..." 
            value={params.search}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-sm"
          />
        </div>
      </motion.div>

      {/* Table Container */}
      <motion.div variants={itemVariants} className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-white/5">
                <th className="px-6 py-4"># ID</th>
                <th className="px-6 py-4">Liaison Staff</th>
                <th className="px-6 py-4">Nature of Visit</th>
                <th className="px-6 py-4 text-center">Schedule</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Entry/Exit</th>
                <th className="px-6 py-4 text-center">Credential</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
              {visits.length > 0 ? (
                visits.map((visit, idx) => (
                  <tr key={visit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                    <td className="px-6 py-4">
                      <span className="text-xs font-mono font-semibold text-slate-400">#{visit.id}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">{getHostName(visit)}</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">Staff Host</p>
                    </td>
                    <td className="px-6 py-4">
                       <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">{getVisitPurpose(visit)}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-xs font-semibold text-slate-700 dark:text-gray-200">{formatFullDate(visit.visit_date)}</p>
                      <p className="text-[10px] text-blue-500 font-semibold mt-0.5 uppercase">
                        @ {visit.visit_time || 'TBD'}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge status={visit.status}>{visit.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col gap-0.5 text-[10px] font-semibold text-slate-400">
                        <span>IN: {visit.visit_log?.check_in_time ? formatFullTime(visit.visit_log.check_in_time) : (visit.check_in ? formatFullTime(visit.check_in) : '—')}</span>
                        <span>OUT: {visit.visit_log?.check_out_time ? formatFullTime(visit.visit_log.check_out_time) : (visit.check_out ? formatFullTime(visit.check_out) : '—')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {visit.status === 'approved' ? (
                          <button 
                            onClick={() => setSelectedPass(visit)}
                            className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all group"
                            title="View Gate Pass"
                          >
                            <MdQrCode className="text-lg group-hover:scale-110 transition-transform" />
                          </button>
                      ) : (
                        <span className="text-slate-300 dark:text-gray-600">—</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <p className="text-xs text-slate-400 font-medium">No visit history found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div variants={itemVariants} className="flex items-center justify-between p-4 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm">
          <p className="text-xs font-medium text-slate-400 px-2">
            Records: <span className="text-blue-500 font-bold">{count}</span>
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={params.page === 1}
              onClick={() => setParams({ ...params, page: params.page - 1 })}
              className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 hover:bg-blue-500 hover:text-white transition-all disabled:opacity-30"
            >
              <MdChevronLeft className="text-lg" />
            </button>
            <span className="text-xs font-semibold text-slate-600 dark:text-gray-300 px-3">{params.page} / {totalPages}</span>
            <button 
              disabled={params.page === totalPages}
              onClick={() => setParams({ ...params, page: params.page + 1 })}
              className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 hover:bg-blue-500 hover:text-white transition-all disabled:opacity-30"
            >
              <MdChevronRight className="text-lg" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Pass Overlay */}
      <AnimatePresence>
        {selectedPass && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm my-12"
            >
              <button 
                onClick={() => setSelectedPass(null)}
                className="absolute -top-12 right-0 z-50 p-2 bg-white/10 hover:bg-red-500 text-white rounded-xl transition-all"
              >
                <MdClose className="text-2xl" />
              </button>
              <QRGatePassCard visitData={selectedPass} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default MyVisits
