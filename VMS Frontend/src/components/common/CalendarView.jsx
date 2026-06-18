import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MdChevronLeft, 
  MdChevronRight, 
  MdCalendarToday, 
  MdClose, 
  MdCheckCircle, 
  MdCancel, 
  MdBlock, 
  MdMeetingRoom, 
  MdOutbox, 
  MdCelebration,
  MdBarChart,
  MdPerson,
  MdHistory,
  MdTopic,
  MdAccessTime,
  MdEventAvailable
} from 'react-icons/md'
import { formatFullTime } from '../../utils/helpers'
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  isToday
} from 'date-fns'

const CalendarView = ({ events = [], onMonthChange }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)

  const safeEvents = Array.isArray(events) ? events : (events?.events || [])
  
  // Updated Mature Color Palette
  const eventTypeColors = {
    checkin: '#10B981', // green
    checkout: '#6366F1', // indigo
    approved: '#3B82F6', // blue
    rejected: '#EF4444', // red
    blacklisted: '#F97316', // orange
    visit_request: '#F59E0B', // amber
    account_approved: '#14B8A6', // teal
  }

  const nextMonth = () => {
    const newMonth = addMonths(currentMonth, 1)
    setCurrentMonth(newMonth)
    onMonthChange?.(format(newMonth, 'M'), format(newMonth, 'yyyy'))
  }

  const prevMonth = () => {
    const newMonth = subMonths(currentMonth, 1)
    setCurrentMonth(newMonth)
    onMonthChange?.(format(newMonth, 'M'), format(newMonth, 'yyyy'))
  }

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)
  const dateFormat = "d"
  const rows = []

  let days = []
  let day = startDate
  let formattedDate = ""

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat)
      const cloneDay = day
      const dayEvents = safeEvents.filter(e => isSameDay(new Date(e.visit_date || e.event_date || e.date), cloneDay))
      
      days.push(
        <div
          key={day.toString()}
          className={`relative min-h-[110px] border border-slate-100 dark:border-white/[0.04] p-3 transition-all cursor-pointer hover:bg-blue-500/[0.03] group ${
            !isSameMonth(day, monthStart) ? 'bg-slate-50/50 dark:bg-white/[0.01] opacity-30' : 'bg-white dark:bg-transparent'
          } ${isToday(day) ? 'dark:bg-blue-500/5' : ''}`}
          onClick={() => {
            setSelectedDay(cloneDay)
            if (dayEvents.length > 0) setSelectedEvent(dayEvents[0])
          }}
        >
          <div className="flex justify-between items-center mb-2">
            <span className={`text-[11px] font-extrabold transition-all ${isToday(day) ? 'bg-blue-500 text-white w-6 h-6 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20' : 'text-slate-400 group-hover:text-blue-500'}`}>
              {formattedDate}
            </span>
            {dayEvents.length > 0 && (
              <div className="flex -space-x-1">
                {dayEvents.slice(0, 3).map((e, idx) => (
                   <div key={idx} className="w-1.5 h-1.5 rounded-full border border-white dark:border-[#1a1d26] shadow-sm" style={{ backgroundColor: eventTypeColors[String(e.type || e.status).toLowerCase()] || '#cbd5e1' }} />
                ))}
              </div>
            )}
          </div>
          
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map((event, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                key={idx}
                className="flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.05] overflow-hidden group/ev"
              >
                <div 
                  className="w-1.5 h-1.5 rounded-full shrink-0 shadow-sm" 
                  style={{ backgroundColor: eventTypeColors[String(event.type || event.status).toLowerCase()] || '#94a3b8' }}
                />
                <span className="text-[9px] font-bold text-slate-500 dark:text-gray-400 truncate tracking-tight uppercase group-hover/ev:text-blue-500 transition-colors">
                  {event.visitor_name || event.visitor?.full_name || 'Event'}
                </span>
              </motion.div>
            ))}
            {dayEvents.length > 2 && (
              <p className="text-[9px] font-black text-blue-500/60 pl-1 uppercase tracking-widest mt-1">
                + {dayEvents.length - 2} items
              </p>
            )}
          </div>
        </div>
      )
      day = addDays(day, 1)
    }
    rows.push(
      <div className="grid grid-cols-7" key={day.toString()}>
        {days}
      </div>
    )
    days = []
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  return (
    <div className="space-y-6">
      {/* Calendar Card */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm overflow-hidden relative"
      >
        {/* Header Section */}
        <div className="p-6 border-b border-slate-50 dark:border-white/5 flex items-center justify-between bg-slate-50/30 dark:bg-white/[0.01]">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-xl shadow-inner transition-transform hover:rotate-3">
              <MdCalendarToday />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <p className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-[0.2em] mt-0.5">
                Central Event Registry
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={prevMonth}
              className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 text-slate-400 hover:text-blue-500 transition-all shadow-sm"
            >
              <MdChevronLeft className="text-xl" />
            </button>
            <button 
              onClick={() => setCurrentMonth(new Date())}
              className="px-5 py-2.5 bg-blue-500 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
            >
              Today
            </button>
            <button 
              onClick={nextMonth}
              className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 text-slate-400 hover:text-blue-500 transition-all shadow-sm"
            >
              <MdChevronRight className="text-xl" />
            </button>
          </div>
        </div>

        {/* Days of Week */}
        <div className="grid grid-cols-7 bg-slate-50/50 dark:bg-white/5 border-b border-slate-100 dark:border-white/5">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
            <div key={d} className={`py-4 text-center text-[10px] font-black uppercase tracking-[0.25em] ${i === 0 || i === 6 ? 'text-rose-500/50' : 'text-slate-400 dark:text-gray-500'}`}>
              {d}
            </div>
          ))}
        </div>

        {/* The Grid */}
        <div className="divide-y divide-slate-100 dark:divide-white/[0.04]">
          {rows}
        </div>
      </motion.div>

      {/* Legend Card */}
      <motion.div 
        variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
        className="flex flex-wrap gap-4 p-4 px-6 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm justify-center md:justify-start"
      >
        {Object.entries(eventTypeColors).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-white/[0.02] rounded-full border border-slate-100 dark:border-white/5 hover:border-blue-500/20 transition-all group">
             <div className="w-2 h-2 rounded-full group-hover:scale-125 transition-transform" style={{ backgroundColor: color }} />
             <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">{type.replace('_', ' ')}</span>
          </div>
        ))}
      </motion.div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/10 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedEvent(null)}
                className="absolute top-5 right-5 z-10 p-2 bg-slate-50 dark:bg-white/5 hover:bg-rose-500 hover:text-white text-slate-400 rounded-xl transition-all"
              >
                <MdClose className="text-xl" />
              </button>

              <div className="flex flex-col md:flex-row">
                {/* Visual Section */}
                <div className="md:w-1/3 p-10 bg-slate-50/50 dark:bg-white/[0.02] border-b md:border-b-0 md:border-r border-slate-100 dark:border-white/10 flex flex-col items-center justify-center text-center">
                  <div 
                    className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-6 shadow-xl text-white transition-transform hover:scale-110"
                    style={{ backgroundColor: eventTypeColors[String(selectedEvent.type || selectedEvent.status).toLowerCase()] || '#3B82F6' }}
                  >
                    {String(selectedEvent.type || selectedEvent.status).toLowerCase().includes('approved') ? <MdCheckCircle /> : <MdEventAvailable />}
                  </div>
                  <Badge status={selectedEvent.type || selectedEvent.status}>
                    {selectedEvent.type || selectedEvent.status}
                  </Badge>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4">Record Identifier</p>
                  <p className="text-xs font-mono font-bold text-slate-700 dark:text-gray-300">#{selectedEvent.id}</p>
                </div>

                {/* Detail Section */}
                <div className="md:w-2/3 p-10 space-y-8">
                  <div className="space-y-4">
                    <div className="group">
                      <div className="flex items-center gap-2 text-slate-400 mb-1">
                         <MdPerson className="text-blue-500" />
                         <span className="text-[9px] font-bold uppercase tracking-widest">Involved Parties</span>
                      </div>
                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/[0.03] p-4 rounded-xl border border-slate-100 dark:border-white/5">
                         <div className="min-w-0">
                            <p className="text-sm font-extrabold text-slate-800 dark:text-white truncate uppercase tracking-tight">
                              {selectedEvent.visitor_name || selectedEvent.visitor?.full_name || 'N/A'}
                            </p>
                            <p className="text-[10px] text-slate-400 font-medium">Meeting with <span className="text-blue-500 font-bold">{selectedEvent.host_name || selectedEvent.host?.full_name || 'Staff Liaison'}</span></p>
                         </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="group">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                           <MdCalendarToday className="text-blue-500" />
                           <span className="text-[9px] font-bold uppercase tracking-widest">Scheduled On</span>
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-gray-200">{formatFullDate(selectedEvent.visit_date || selectedEvent.event_date || new Date())}</p>
                      </div>
                      <div className="group">
                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                           <MdAccessTime className="text-blue-500" />
                           <span className="text-[9px] font-bold uppercase tracking-widest">Arrival Target</span>
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-gray-200 uppercase">{selectedEvent.visit_time || 'TBD'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-50 dark:border-white/[0.05]">
                    <div className="flex items-center gap-2 text-slate-400 mb-3">
                       <MdTopic className="text-blue-500" />
                       <span className="text-[9px] font-bold uppercase tracking-widest">Visitation Purpose</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-white/[0.03] rounded-xl border border-slate-50 dark:border-white/5 text-xs font-medium text-slate-500 dark:text-gray-400 italic leading-relaxed">
                       "{selectedEvent.purpose_of_visit || selectedEvent.purpose || 'No description provided.'}"
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

const Badge = ({ children, status }) => {
  const getStyles = () => {
    switch (String(status || '').toLowerCase()) {
      case 'approved': return 'bg-green-500/10 text-green-500 border border-green-500/20 shadow-sm shadow-green-500/5'
      case 'rejected': return 'bg-rose-500/10 text-rose-500 border border-rose-500/20 shadow-sm shadow-rose-500/5'
      case 'blacklisted': return 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
      case 'checkin': case 'active': return 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
      case 'visit_request': case 'pending': return 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
      default: return 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
    }
  }
  return (
    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-extrabold uppercase tracking-widest transition-all ${getStyles()}`}>
      {String(children || status || 'event').replace('_', ' ')}
    </span>
  )
}

export default CalendarView
