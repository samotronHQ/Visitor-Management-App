import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdInsertChart, MdDownload, MdPictureAsPdf, MdUpdate, MdPeople, MdCheckCircle, MdCancel, MdSchedule, MdInfo, MdBlock, MdCalendarToday } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import { getReports } from '../../services/api'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Badge from '../../components/common/Badge'
import VisitorBarChart from '../../components/charts/VisitorBarChart'
import StatusPieChart from '../../components/charts/StatusPieChart'
import MonthlyLineChart from '../../components/charts/MonthlyLineChart'
import { formatFullDate, formatFullTime, exportToCSV } from '../../utils/helpers'

const Reports = () => {
  const [dateRange, setDateRange] = useState({ 
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0], 
    to: new Date().toISOString().split('T')[0] 
  })
  const [reportData, setReportData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    fetchReport(dateRange)
  }, [])

  const fetchReport = async (range) => {
    setIsLoading(true)
    try {
      const res = await getReports(range)
      setReportData(res.data)
    } catch (err) {
      toast.error('Failed to generate report')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!dateRange.from || !dateRange.to) {
      toast.error('Please select both start and end dates')
      return
    }
    fetchReport(dateRange)
  }

  const handleCSVExport = () => {
    const rawData = reportData?.detailed_records || reportData?.visits || reportData?.results || []
    if (!rawData.length) {
      toast.error('No data available to export')
      return
    }
    
    const csvData = rawData.map(v => ({
      ID: v.id,
      Visitor: v.visitor?.full_name || v.visitor_name,
      Employee: v.host?.full_name || v.host_name,
      Purpose: v.purpose_of_visit || v.purpose,
      Date: v.visit_date,
      Status: v.status,
      Duration: v.total_duration || v.duration_display || v.duration || '—',
      Blacklisted: v.is_blacklisted ? 'Yes' : 'No'
    }))
    
    exportToCSV(csvData, `VMS_Report_${dateRange.from}_to_${dateRange.to}`)
  }

  const handlePDFExport = () => {
    window.print()
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-20">
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Report Insights</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
            Analyze historical visits and security logs across the system
          </p>
        </div>
      </motion.div>

      {/* Filter Panel */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-[#1a1d26] p-6 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px] pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row md:items-end gap-4 relative z-10">
          <div className="flex-1 space-y-2">
            <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-1.5">
              <MdCalendarToday className="text-blue-500" /> Start Date
            </label>
            <input 
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-sm font-semibold"
            />
          </div>
          <div className="flex-1 space-y-2">
            <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-1.5">
              <MdCalendarToday className="text-blue-500" /> End Date
            </label>
            <input 
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-sm font-semibold"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="h-11 px-8 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 min-w-[180px] text-xs uppercase tracking-widest"
          >
            {isLoading ? <LoadingSpinner size="sm" showText={false} /> : <><MdUpdate className="text-lg" /> Update Report</>}
          </button>
        </div>
      </motion.div>

      {reportData ? (
        <motion.div 
           variants={containerVariants}
           className="space-y-6"
        >
          {/* Summary Stats */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard title="Total Traffic" value={reportData?.total_visits || 0} icon={MdPeople} color="blue" index={0} />
            <StatCard title="Approved Rate" value={`${reportData?.total_visits ? Math.round(((reportData.status_breakdown?.approved || 0) / reportData.total_visits) * 100) : 0}%`} icon={MdCheckCircle} color="green" index={1} />
            <StatCard title="Rejected" value={reportData?.status_breakdown?.rejected || 0} icon={MdCancel} color="red" index={2} />
            <StatCard title="Blocked" value={reportData?.status_breakdown?.blacklisted || 0} icon={MdBlock} color="orange" index={3} />
            <StatCard title="Avg Session" value={reportData?.avg_duration_display || '0m'} icon={MdSchedule} color="purple" index={4} />
          </motion.div>

          {/* Charts Row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 chart-glow-ring relative overflow-hidden bg-white dark:bg-[#1a1d26] p-6 rounded-2xl border border-slate-100 dark:border-white/[0.06]">
               <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-6">Daily Traffic</h3>
               <VisitorBarChart data={reportData?.daily_stats || []} />
            </div>

            <div className="lg:col-span-3 chart-glow-ring relative overflow-hidden bg-white dark:bg-[#1a1d26] p-6 rounded-2xl border border-slate-100 dark:border-white/[0.06]">
               <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-6">Distribution</h3>
               <StatusPieChart data={reportData?.status_breakdown ? Object.entries(reportData.status_breakdown).map(([name, value]) => ({ name, value })) : []} />
            </div>

            <div className="lg:col-span-4 chart-glow-ring relative overflow-hidden bg-white dark:bg-[#1a1d26] p-6 rounded-2xl border border-slate-100 dark:border-white/[0.06]">
               <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-6">Growth Trends</h3>
               <MonthlyLineChart data={reportData?.monthly_trend || []} />
            </div>
          </motion.div>

          {/* Table Container */}
          <motion.div variants={itemVariants} className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Detailed Visitation Logs</h3>
              <div className="flex gap-2">
                <button 
                  onClick={handleCSVExport}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-gray-400 font-bold text-[10px] uppercase tracking-widest rounded-lg border border-slate-100 dark:border-white/5 hover:bg-blue-500 hover:text-white transition-all transition-colors"
                >
                  <MdDownload className="text-sm" /> CSV
                </button>
                <button 
                  onClick={handlePDFExport}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-gray-400 font-bold text-[10px] uppercase tracking-widest rounded-lg border border-slate-100 dark:border-white/5 hover:bg-rose-500 hover:text-white transition-all transition-colors"
                >
                  <MdPictureAsPdf className="text-sm" /> PDF
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-white/5">
                      <th className="px-6 py-4"># ID</th>
                      <th className="px-6 py-4">Visitor</th>
                      <th className="px-6 py-4">Employee</th>
                      <th className="px-6 py-4 text-center">Date</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-center">Duration</th>
                      <th className="px-6 py-4 text-center">Blacklisted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
                    {(Array.isArray(reportData?.detailed_records) ? reportData.detailed_records : (Array.isArray(reportData?.visits) ? reportData.visits : (Array.isArray(reportData?.results) ? reportData.results : (Array.isArray(reportData) ? reportData : [])))).map((visit, idx) => (
                      <tr key={visit.id} className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200">
                        <td className="px-6 py-4 text-xs font-mono font-semibold text-slate-400">#{visit.id}</td>
                        <td className="px-6 py-4">
                          <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200">{visit.visitor?.full_name || visit.visitor_name}</p>
                        </td>
                        <td className="px-6 py-4 text-[13px] font-medium text-slate-600 dark:text-slate-300">{visit.host?.full_name || visit.host_name}</td>
                        <td className="px-6 py-4 text-center text-xs font-semibold text-slate-700 dark:text-gray-200">{formatFullDate(visit.visit_date)}</td>
                        <td className="px-6 py-4 text-center">
                          <Badge status={visit.status}>{visit.status}</Badge>
                        </td>
                        <td className="px-6 py-4 text-center text-xs font-medium text-slate-500">{visit.total_duration || visit.duration_display || visit.duration || '—'}</td>
                        <td className="px-6 py-4 text-center">
                          {visit.is_blacklisted && <Badge status="blacklisted">Blocked</Badge>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>

          {/* Blacklist Section */}
          {reportData?.blacklist_records?.length > 0 && (
            <motion.div variants={itemVariants} className="space-y-4 pt-6">
              <h3 className="text-sm font-extrabold text-rose-500 uppercase tracking-tight px-2">Access Violations & Restrictions</h3>
              <div className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-rose-500/10 dark:border-rose-500/20 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead>
                      <tr className="bg-rose-50/50 dark:bg-rose-500/5 text-[10px] uppercase font-bold tracking-[0.2em] text-rose-600 border-b border-rose-500/10">
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Managed By</th>
                        <th className="px-6 py-4">Action Date</th>
                        <th className="px-6 py-4">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-500/5">
                      {reportData.blacklist_records.map((record, idx) => (
                        <tr key={`${idx}-${record.id}`} className="hover:bg-rose-500/[0.02] transition-colors">
                          <td className="px-6 py-4">
                            <p className="text-[13px] font-extrabold text-slate-800 dark:text-white tracking-tight">
                              {record.visitor_name || record.user_name || record.visitor_email || record.user_email || 'Restricted User'}
                            </p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                              {record.visitor_email || record.user_email || ''}
                            </p>
                          </td>
                          <td className="px-6 py-4 text-[13px] font-medium text-slate-600 dark:text-slate-300">
                            {record.blacklisted_by || record.admin_name || 'System Administrator'}
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-xs font-semibold text-slate-500">{formatFullDate(record.blacklisted_at || record.created_at)}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{formatFullTime(record.blacklisted_at || record.created_at)}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-start gap-2 bg-rose-500/5 p-2.5 rounded-lg border border-rose-500/10">
                               <MdInfo className="text-rose-500 shrink-0 mt-0.5 text-xs" />
                               <p className="text-[11px] font-medium text-slate-500 dark:text-gray-400 italic leading-relaxed">
                                 {record.reason || record.blacklist_reason || 'Administrative restriction applied.'}
                               </p>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="py-24 flex flex-col items-center justify-center text-center opacity-40">
          <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-4">
            <MdInsertChart className="text-3xl text-slate-300 dark:text-gray-600" />
          </div>
          <h3 className="text-xl font-bold dark:text-white uppercase tracking-widest">Reports System</h3>
          <p className="text-xs text-slate-500 mt-2 max-w-xs">Specify date range above and generate to visualize historical visitation insights.</p>
        </motion.div>
      )}
    </motion.div>
  )
}

export default Reports
