import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { MdSearch, MdFilterList, MdFileDownload, MdChevronLeft, MdChevronRight, MdHistory } from 'react-icons/md'
import { getVisitHistory } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatFullDate, formatFullTime, formatUTCTime, exportToCSV } from '../../utils/helpers'

const VisitHistory = () => {
  const [params, setParams] = useState({ page: 1, search: '', status: '' })
  const { data, loading, error } = useAutoRefresh(() => getVisitHistory(params), 15000, [params])

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous Visitor'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getVisitPurpose = (v) => v.purpose_of_visit || v.purpose || 'Not stated'

  const visits = Array.isArray(data) ? data : (data?.results || [])
  const count = data?.count || 0
  const totalPages = Math.ceil(count / 10)

  const handleExport = () => {
    if (!visits.length) return
    exportToCSV(visits, 'My_Visitor_History')
  }

  if (loading && !data) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading history: {error.message}</div>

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
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Visit History</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
             Archive of your hosted visitors and past sessions
          </p>
        </div>
        <button 
          onClick={handleExport}
          className="bg-white dark:bg-[#1a1d26] px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-gray-400 border border-slate-100 dark:border-white/[0.06] hover:bg-blue-500 hover:text-white transition-all shadow-sm flex items-center gap-2"
        >
          <MdFileDownload className="text-lg" /> Export Logs
        </button>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center gap-3 p-5 rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06]">
        <div className="relative flex-1 max-w-md group">
          <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-lg" />
          <input 
            type="text" 
            placeholder="Search by visitor name or purpose..." 
            value={params.search}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-sm"
          />
        </div>
        
        <div className="relative">
          <MdFilterList className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
          <select 
            value={params.status}
            onChange={(e) => setParams({ ...params, status: e.target.value, page: 1 })}
            className="h-11 pl-10 pr-8 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white appearance-none text-xs font-semibold uppercase tracking-wider"
          >
            <option value="" className="dark:bg-[#1a1d26]">All Status</option>
            <option value="approved" className="dark:bg-[#1a1d26]">Approved</option>
            <option value="rejected" className="dark:bg-[#1a1d26]">Rejected</option>
            <option value="completed" className="dark:bg-[#1a1d26]">Completed</option>
            <option value="blacklisted" className="dark:bg-[#1a1d26]">Blacklisted</option>
          </select>
        </div>
      </motion.div>

      {/* Data Table */}
      <motion.div variants={itemVariants} className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-white/5">
                <th className="px-6 py-4">Visitor</th>
                <th className="px-6 py-4">Purpose</th>
                <th className="px-6 py-4 text-center">Visit Date</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Check-In</th>
                <th className="px-6 py-4 text-center">Check-Out</th>
                <th className="px-6 py-4 text-center">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
              {visits.length > 0 ? (
                visits.map((visit, idx) => (
                  <tr key={visit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white shrink-0 overflow-hidden shadow-sm">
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
                      <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">
                        {getVisitPurpose(visit)}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-xs font-semibold text-slate-700 dark:text-gray-200">{formatFullDate(visit.visit_date)}</p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {visit.visit_time || (visit.created_at ? formatFullTime(visit.created_at) : 'N/A')}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge status={visit.status}>{visit.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-center text-xs font-medium text-slate-600 dark:text-slate-300">
                      {visit.visit_log?.check_in_time ? formatFullTime(visit.visit_log.check_in_time) : (visit.check_in_time ? formatFullTime(visit.check_in_time) : (visit.check_in ? formatFullTime(visit.check_in) : '—'))}
                    </td>
                    <td className="px-6 py-4 text-center text-xs font-medium text-slate-600 dark:text-slate-300">
                      {visit.visit_log?.check_out_time ? formatFullTime(visit.visit_log.check_out_time) : (visit.check_out_time ? formatFullTime(visit.check_out_time) : (visit.check_out ? formatFullTime(visit.check_out) : '—'))}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-1 rounded-md inline-block">
                        {visit.visit_log?.duration_display || visit.total_duration || visit.stay_duration || visit.duration || '—'}
                      </p>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <p className="text-xs text-slate-400 font-medium lowercase">no visitor records found.</p>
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
            Archived logs: <span className="text-blue-500 font-bold">{count}</span>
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
    </motion.div>
  )
}

export default VisitHistory
