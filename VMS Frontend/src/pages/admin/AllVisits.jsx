import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdSearch, MdFilterList, MdQrCode, MdChevronLeft, MdChevronRight, MdClose, MdCalendarToday } from 'react-icons/md'
import { getAllVisits } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import QRGatePassCard from '../../components/common/QRGatePassCard'
import { formatFullDate, formatFullTime, formatUTCTime } from '../../utils/helpers'

const AllVisits = () => {
  const [params, setParams] = useState({ page: 1, search: '', status: '', date: '' })
  const [selectedPass, setSelectedPass] = useState(null)
  const { data, loading, error, refetch } = useAutoRefresh(() => getAllVisits(params), 15000, [params])

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous Visitor'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getHostName = (v) => v.host?.full_name || v.host_name || 'System Auto'
  const getVisitPurpose = (v) => v.purpose_of_visit || v.purpose || 'Not stated'

  const handleSearch = (e) => setParams(prev => ({ ...prev, search: e.target.value, page: 1 }))
  const handleStatusFilter = (e) => setParams(prev => ({ ...prev, status: e.target.value, page: 1 }))
  const handleDateFilter = (e) => setParams(prev => ({ ...prev, date: e.target.value, page: 1 }))
  const handlePageChange = (newPage) => setParams(prev => ({ ...prev, page: newPage }))

  if (loading && !data) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4">Error loading visits: {error.message}</div>

  const visits = data?.results || []
  const count = data?.count || 0
  const totalPages = Math.ceil(count / 10)

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-10">
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">All Visits</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
            {count} total visit records in the system
          </p>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center gap-3 p-5 rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06]">
        <div className="relative flex-1 max-w-md group">
          <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-lg" />
          <input 
            type="text" 
            placeholder="Search visitor, host or ID..." 
            value={params.search}
            onChange={handleSearch}
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all dark:text-white placeholder:text-slate-400 text-sm"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <MdFilterList className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
            <select 
              value={params.status}
              onChange={handleStatusFilter}
              className="h-11 pl-10 pr-8 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white appearance-none text-xs font-semibold uppercase tracking-wider"
            >
              <option value="" className="dark:bg-[#1a1d26]">All Status</option>
              <option value="pending" className="dark:bg-[#1a1d26]">Pending</option>
              <option value="approved" className="dark:bg-[#1a1d26]">Approved</option>
              <option value="rejected" className="dark:bg-[#1a1d26]">Rejected</option>
              <option value="blacklisted" className="dark:bg-[#1a1d26]">Blacklisted</option>
            </select>
          </div>
          
          <div className="relative">
            <MdCalendarToday className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none" />
            <input 
              type="date" 
              value={params.date}
              onChange={handleDateFilter}
              className="h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-xs font-semibold"
            />
          </div>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={itemVariants} className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-white/5">
                <th className="px-6 py-4"># ID</th>
                <th className="px-6 py-4">Visitor</th>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Purpose</th>
                <th className="px-6 py-4 text-center">Date / Time</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Check-In</th>
                <th className="px-6 py-4 text-center">Check-Out</th>
                <th className="px-6 py-4 text-center">QR Pass</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
              {visits.length > 0 ? (
                visits.map((visit, idx) => (
                  <motion.tr 
                    key={visit.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03, ease: 'easeOut' }}
                    className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200"
                  >
                    <td className="px-6 py-4">
                      <span className="text-xs font-mono font-semibold text-slate-400">#{visit.id}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shrink-0">
                          {getVisitorPhoto(visit) ? (
                            <img src={getVisitorPhoto(visit)} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-white font-bold text-xs">{getVisitorName(visit)[0]}</span>
                          )}
                        </div>
                        <span className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">
                          {getVisitorName(visit)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-[13px] font-medium text-slate-600 dark:text-slate-300">{getHostName(visit)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{getVisitPurpose(visit)}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-xs font-semibold text-slate-700 dark:text-gray-200">{formatFullDate(visit.visit_date)}</p>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                        {visit.visit_time || (visit.created_at ? formatFullTime(visit.created_at) : 'N/A')}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge status={visit.status}>{visit.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{visit.visit_log?.check_in_time ? formatFullTime(visit.visit_log.check_in_time) : (visit.check_in ? formatFullTime(visit.check_in) : '—')}</p>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{visit.visit_log?.check_out_time ? formatFullTime(visit.visit_log.check_out_time) : (visit.check_out ? formatFullTime(visit.check_out) : '—')}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {visit.status === 'approved' ? (
                        <button 
                          onClick={() => setSelectedPass(visit)}
                          className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-all duration-200 group"
                        >
                          <MdQrCode className="text-lg group-hover:scale-110 transition-transform" />
                        </button>
                      ) : <span className="text-slate-300 dark:text-gray-600">—</span>}
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="px-6 py-20 text-center">
                    <p className="text-sm text-slate-400 font-medium">No visitation logs found matching current filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div variants={itemVariants} className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06]">
          <p className="text-xs font-medium text-slate-400 dark:text-gray-500">
            Showing {visits.length} of {count} visits
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={params.page === 1}
              onClick={() => handlePageChange(params.page - 1)}
              className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-blue-500 hover:text-white transition-all disabled:opacity-30"
            >
              <MdChevronLeft className="text-lg" />
            </button>
            <span className="text-xs font-semibold text-slate-600 dark:text-gray-300 px-3">
              {params.page} / {totalPages}
            </span>
            <button 
              disabled={params.page === totalPages}
              onClick={() => handlePageChange(params.page + 1)}
              className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-blue-500 hover:text-white transition-all disabled:opacity-30"
            >
              <MdChevronRight className="text-lg" />
            </button>
          </div>
        </motion.div>
      )}

      {/* QR Pass Overlay */}
      <AnimatePresence>
        {selectedPass && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm overflow-y-auto">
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

export default AllVisits
