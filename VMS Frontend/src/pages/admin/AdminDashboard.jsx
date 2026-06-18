import React from 'react'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { 
  MdPeople, 
  MdCheckCircle, 
  MdCancel, 
  MdBlock, 
  MdSensorDoor, 
  MdSchedule,
  MdArrowForward,
  MdTrendingUp,
  MdAccessTime
} from 'react-icons/md'
import { Link } from 'react-router-dom'
import { getDashboardStats } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import StatCard from '../../components/common/StatCard'
import VisitorBarChart from '../../components/charts/VisitorBarChart'
import StatusPieChart from '../../components/charts/StatusPieChart'
import MonthlyLineChart from '../../components/charts/MonthlyLineChart'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Badge from '../../components/common/Badge'
import MinimumDurationLoader from '../../components/common/MinimumDurationLoader'

const AdminDashboard = () => {
  const { data, loading, error } = useAutoRefresh(getDashboardStats, 15000)

  if (loading && !data) {
    return (
      <MinimumDurationLoader minDuration={1000}>
        <LoadingSpinner fullScreen />
      </MinimumDurationLoader>
    )
  }
  if (error) return <div className="text-red-500 p-4">Error loading dashboard: {error.message}</div>

  const stats = {
    totalUsers: data?.stats?.total_users || 0,
    blacklistedUsers: data?.stats?.blacklisted_users || data?.stats?.blacklisted_count || 0,
    totalVisitors: data?.stats?.total_visitors || 0,
    approvedVisits: data?.status_breakdown?.approved || 0,
    inside: data?.stats?.currently_inside || 0,
    avg: data?.stats?.avg_duration_display || '0m',
    pendingApprovals: data?.stats?.pending_approvals || 0,
  }

  const recent_activities = data?.recent_activities || []

  const statusArray = data?.status_breakdown 
    ? Object.entries(data.status_breakdown).map(([key, val]) => ({ name: key, value: val }))
    : []

  const rawMonthly = data?.monthly_trend || data?.monthly_visits || data?.monthly_stats || data?.monthly_data || []
  const monthlyData = rawMonthly.length > 0 
    ? rawMonthly.map(m => ({ ...m, total: m.total || m.count || 0 })) 
    : [{ month: format(new Date(), 'MMM yyyy'), total: data?.stats?.total_visitors || 0 }]

  const charts_data = {
    weekly: data?.visitors_per_day_last_7 || data?.visitors_per_day || [],
    status_breakdown: statusArray,
    monthly: monthlyData
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
  }

  const stats_items = [
    { title: "Total Visitors", value: stats.totalVisitors, icon: MdPeople, color: "blue" },
    { title: "Approved Visits", value: stats.approvedVisits, icon: MdCheckCircle, color: "green" },
    { title: "Currently Inside", value: stats.inside, icon: MdSensorDoor, color: "purple" },
    { title: "Pending Approvals", value: stats.pendingApprovals, icon: MdSchedule, color: "orange" },
  ]

  const getActivityIcon = (status) => {
    switch(status) {
      case 'approved': return <MdCheckCircle />
      case 'rejected': return <MdCancel />
      case 'pending': return <MdSchedule />
      default: return <MdPeople />
    }
  }

  const getActivityColor = (status) => {
    switch(status) {
      case 'approved': return 'bg-emerald-500'
      case 'rejected': return 'bg-rose-500'
      case 'pending': return 'bg-amber-500'
      default: return 'bg-blue-500'
    }
  }

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="show" 
      className="space-y-6 pb-10"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
            Welcome back — here's what's happening with your visitors today.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/[0.06] text-slate-400 dark:text-gray-500">
          <MdAccessTime className="text-sm" />
          <span className="text-[11px] font-medium">
            {format(new Date(), 'hh:mm aa')}
          </span>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats_items.map((stat, i) => (
          <StatCard key={i} {...stat} index={i} />
        ))}
      </motion.div>

      {/* Main Content */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visit Status */}
        <div className="lg:col-span-5">
          <div className="chart-glow-ring relative overflow-hidden rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Visit Status</h3>
              <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">Live</span>
            </div>
            
            <StatusPieChart data={charts_data.status_breakdown} />
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 transition-colors hover:border-blue-500/20 dark:hover:border-blue-500/20">
                <p className="text-xl font-extrabold text-slate-800 dark:text-white">{stats.totalUsers}</p>
                <p className="text-[9px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Users</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 transition-colors hover:border-rose-500/20 dark:hover:border-rose-500/20">
                <p className="text-xl font-extrabold text-slate-800 dark:text-white">{stats.blacklistedUsers}</p>
                <p className="text-[9px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Blocked</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 transition-colors hover:border-amber-500/20 dark:hover:border-amber-500/20">
                <p className="text-xl font-extrabold text-slate-800 dark:text-white">{stats.avg}</p>
                <p className="text-[9px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Avg Time</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Recent Activity</h3>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <Link to="/admin/visits" className="text-[10px] font-semibold text-primary hover:text-primary/80 transition-colors uppercase tracking-widest flex items-center gap-1 group">
                View All <MdArrowForward className="text-xs group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
            
            <div className="flex-1 space-y-0.5 overflow-y-auto">
              {recent_activities.length > 0 ? (
                recent_activities.slice(0, 6).map((activity, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + idx * 0.05, ease: 'easeOut' }}
                    className="flex items-center gap-3.5 py-3 px-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors duration-200 group"
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 ${getActivityColor(activity.status)} shadow-sm group-hover:shadow-md transition-shadow`}>
                      {getActivityIcon(activity.status)}
                    </div>
                    
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-[13px] font-semibold text-slate-700 dark:text-gray-200 transition-colors group-hover:text-blue-500">{activity.title}</p>
                      <p className="text-[11px] text-slate-400 dark:text-gray-500 font-medium">{activity.description}</p>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-slate-400 dark:text-gray-500 font-medium tabular-nums">{format(new Date(activity.timestamp), 'hh:mm aa')}</p>
                      <p className="text-[9px] font-semibold mt-0.5 capitalize" style={{ 
                        color: activity.status === 'approved' ? '#10b981' : 
                               activity.status === 'rejected' ? '#f43f5e' : 
                               activity.status === 'pending' ? '#f59e0b' : '#94a3b8'
                      }}>{activity.status}</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center mb-3">
                    <MdSchedule className="text-xl text-slate-300 dark:text-gray-600" />
                  </div>
                  <p className="text-sm text-slate-400 font-medium">No recent activity</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Charts Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Volume */}
        <div className="lg:col-span-5">
          <div className="chart-glow-ring relative overflow-hidden rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Weekly Volume</h3>
                <p className="text-[11px] text-slate-400 dark:text-gray-600 font-medium mt-0.5">Last 7 days</p>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/15">
                <MdTrendingUp className="text-xs text-blue-500" />
                <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">Weekly</span>
              </div>
            </div>
            <VisitorBarChart data={charts_data.weekly} />
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="lg:col-span-7">
          <div className="chart-glow-ring relative overflow-hidden rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Monthly Trend</h3>
                <p className="text-[11px] text-slate-400 dark:text-gray-600 font-medium mt-0.5">Visitor pattern over months</p>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/15">
                <span className="w-2 h-2 rounded-full bg-violet-500"></span>
                <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-400">Total Visits</span>
              </div>
            </div>
            <MonthlyLineChart data={charts_data.monthly} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default AdminDashboard
