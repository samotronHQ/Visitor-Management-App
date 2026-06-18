import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdSearch, MdFilterList, MdQrCode, MdChevronLeft, MdChevronRight, MdPeople, MdLogin, MdLogout } from 'react-icons/md'
import { getSecurityVisitors, checkInVisitor, checkOutVisitor } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import QRGatePassCard from '../../components/common/QRGatePassCard'
import { formatFullDate, formatFullTime, formatUTCTime } from '../../utils/helpers'
import toast from 'react-hot-toast'

const VisitorsList = () => {
  const [params, setParams] = useState({ page: 1, search: '', status: '' })
  const [processing, setProcessing] = useState(null)
  const [selectedVisit, setSelectedVisit] = useState(null)
  const { data, loading, error, refetch } = useAutoRefresh(() => getSecurityVisitors(params), 15000, [params])

  const visitors = Array.isArray(data) ? data : (data?.results || [])
  const count = data?.count || 0
  const totalPages = Math.ceil(count / 10)

  const handleCheckIn = async (id) => {
    if (processing) return
    setProcessing(id)
    const tid = toast.loading('Processing Check-In...')
    try {
      await checkInVisitor(id)
      toast.success('Visitor Checked In Successfully!', { id: tid })
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-In failed.', { id: tid })
    } finally {
      setProcessing(null)
    }
  }

  const handleCheckOut = async (visitId) => {
    if (processing) return
    setProcessing(visitId)
    const tid = toast.loading('Processing Check-Out...')
    try {
      await checkOutVisitor(visitId)
      toast.success('Visitor Checked Out Successfully!', { id: tid })
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-Out failed.', { id: tid })
    } finally {
      setProcessing(null)
    }
  }

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getHostName = (v) => v.host?.full_name || v.host_name || 'System Auto'
  const getVisitPurpose = (v) => v.purpose_of_visit || v.purpose || 'Not stated'

  if (loading && !data) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading visitors: {error.message}</div>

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
      <div className="print:hidden space-y-6">
        <motion.header variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Access Registry</h1>
            <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
              Comprehensive logs of all authorized and historic visitation attempts
            </p>
          </div>
        </motion.header>

        {/* Control Panel */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center gap-3 p-5 rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] shadow-sm">
          <div className="relative flex-1 max-w-md group">
            <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-lg" />
            <input 
              type="text" 
              placeholder="Search by visitor ID or name..." 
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
              <option value="pending" className="dark:bg-[#1a1d26]">Pending</option>
              <option value="blacklisted" className="dark:bg-[#1a1d26]">Blacklisted</option>
            </select>
          </div>
        </motion.div>

        {/* Main Table */}
        <motion.div variants={itemVariants} className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-white/5">
                  <th className="px-6 py-4">Visitor Identity</th>
                  <th className="px-4 py-4">Liaison Host</th>
                  <th className="px-4 py-4">Purpose</th>
                  <th className="px-4 py-4 text-center">Schedule</th>
                  <th className="px-4 py-4 text-center">Telemetry Log</th>
                  <th className="px-4 py-4 text-center">Duration</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
                {visitors.length > 0 ? (
                  visitors.map((visitor, idx) => (
                    <tr key={visitor.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm transition-transform duration-500 group-hover:scale-110">
                            {getVisitorPhoto(visitor) ? (
                              <img src={getVisitorPhoto(visitor)} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xs font-extrabold uppercase">{getVisitorName(visitor)[0]}</span>
                            )}
                          </div>
                          <div className="min-w-0 pr-4 flex-1">
                            <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200 leading-tight">{getVisitorName(visitor)}</p>
                            <p className="text-[9px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">{visitor.visitor?.email || visitor.visitor_email || 'No Email'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">{getHostName(visitor)}</p>
                        <p className="text-[9px] text-slate-400 font-medium uppercase tracking-widest mt-0.5">Liaison Host</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">{getVisitPurpose(visitor)}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <p className="text-xs font-semibold text-slate-700 dark:text-gray-200">{formatFullDate(visitor.visit_date)}</p>
                        <p className="text-[9px] text-blue-500 font-bold uppercase tracking-widest mt-0.5">
                          {visitor.visit_time || (visitor.created_at ? formatFullTime(visitor.created_at) : 'N/A')}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex flex-col gap-0.5 items-center text-[10px] font-semibold text-slate-400">
                          <span>IN: {visitor.check_in_time ? formatFullTime(visitor.check_in_time) : (visitor.visit_log?.check_in_time ? formatFullTime(visitor.visit_log.check_in_time) : '—')}</span>
                          <span>OUT: {visitor.check_out_time ? formatFullTime(visitor.check_out_time) : (visitor.visit_log?.check_out_time ? formatFullTime(visitor.visit_log.check_out_time) : '—')}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-1 rounded-md inline-block">
                          {visitor.visit_log?.duration_display || visitor.stay_duration || visitor.total_duration || visitor.duration || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge status={visitor.status}>{visitor.status}</Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {visitor.status === 'approved' && (
                            <>
                              {!visitor.visit_log?.check_in_time ? (
                                <button 
                                  onClick={() => handleCheckIn(visitor.id)}
                                  disabled={processing === visitor.id}
                                  className={`w-8 h-8 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-all shadow-sm flex items-center justify-center group ${processing === visitor.id ? 'opacity-50' : ''}`}
                                  title="Override Check-In"
                                >
                                  <MdLogin className="text-lg" />
                                </button>
                              ) : !visitor.visit_log?.check_out_time ? (
                                <button 
                                  onClick={() => handleCheckOut(visitor.id)}
                                  disabled={processing === visitor.id}
                                  className={`w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm flex items-center justify-center group ${processing === visitor.id ? 'opacity-50' : ''}`}
                                  title="Override Check-Out"
                                >
                                  <MdLogout className="text-lg" />
                                </button>
                              ) : null}
                            </>
                          )}
                          <button 
                            onClick={() => setSelectedVisit(visitor)}
                            className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white transition-all shadow-sm flex items-center justify-center group"
                            title="View QR Pass"
                          >
                            <MdQrCode className="text-lg" />
                          </button>
                          <span className="text-[10px] font-mono font-bold text-slate-400 py-1 px-1.5 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-md">
                            #{visitor.gate_pass_id || visitor.id}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-20 text-center">
                      <p className="text-xs text-slate-400 font-medium">No records found in the perimeter registry.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Pagination Controls */}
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
      </div>

      {/* QR Pass Modal Overlay */}
      <AnimatePresence>
        {selectedVisit && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:bg-white print:p-0"
            onClick={() => setSelectedVisit(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm print:max-w-none print:m-0"
            >
              <QRGatePassCard 
                visitData={selectedVisit} 
                onClose={() => setSelectedVisit(null)}
                onDownload={() => toast.success('Downloading Gate Pass...')}
                onPrint={() => window.print()}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default VisitorsList
