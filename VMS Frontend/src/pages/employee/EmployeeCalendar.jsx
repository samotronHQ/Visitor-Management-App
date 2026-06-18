import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { getEmployeeCalendar } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import CalendarView from '../../components/common/CalendarView'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { format } from 'date-fns'

const EmployeeCalendar = () => {
  const [params, setParams] = useState({ 
    month: format(new Date(), 'M'), 
    year: format(new Date(), 'yyyy') 
  })
  
  const { data: events, loading, error } = useAutoRefresh(
    () => getEmployeeCalendar(params.month, params.year), 
    30000, 
    [params]
  )

  const handleMonthChange = (month, year) => {
    setParams({ month, year })
  }

  if (loading && !events) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading calendar: {error.message}</div>

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-20">
      <motion.header variants={itemVariants}>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Visit Management Calendar</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
           Your personal schedule for upcoming visitation arrivals and authorizations
        </p>
      </motion.header>

      <motion.div variants={itemVariants}>
        <CalendarView 
          events={events || []} 
          onMonthChange={handleMonthChange}
        />
      </motion.div>
    </motion.div>
  )
}

export default EmployeeCalendar
