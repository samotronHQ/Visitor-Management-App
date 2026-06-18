import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MdPerson, MdRoom, MdSchedule, MdCheckCircle, MdArrowForward, MdSearch, MdInfo, MdCalendarToday, MdOutlineAccessTime } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import { requestVisit, getEmployees } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'

const RequestVisit = () => {
  const [formData, setFormData] = useState({
    host: '',
    purpose: '',
    visit_date: '',
    visit_time: ''
  })
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showHostSelector, setShowHostSelector] = useState(false)
  const [selectedHostName, setSelectedHostName] = useState('')
  
  const navigate = useNavigate()

  useEffect(() => {
    const fetchEmployees = async () => {
      setIsLoading(true)
      try {
        const res = await getEmployees()
        setEmployees(res.data)
      } catch (err) {
        toast.error('Failed to load employee directory')
      } finally {
        setIsLoading(false)
      }
    }
    fetchEmployees()
  }, [])

  const getEmpName = (emp) => {
    if (emp.full_name) return emp.full_name
    if (emp.user?.full_name) return emp.user.full_name
    const fName = emp.first_name || emp.user?.first_name || 'Unknown'
    const lName = emp.last_name || emp.user?.last_name || ''
    return `${fName} ${lName}`.trim()
  }

  const getEmpDept = (emp) => {
    return emp.department || emp.user?.department || emp.role || emp.user?.role || 'Staff'
  }

  const filteredEmployees = employees.filter(emp => 
    getEmpName(emp).toLowerCase().includes(search.toLowerCase()) ||
    getEmpDept(emp).toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.host || !formData.purpose || !formData.visit_date) {
      toast.error('Please complete all fields')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        host_id: formData.host,
        purpose_of_visit: formData.purpose,
        visit_date: formData.visit_date,
        visit_time: formData.visit_time 
      }
      await requestVisit(payload)
      toast.success('Visitation request submitted successfully!')
      navigate('/visitor/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit request')
    } finally {
      setIsSubmitting(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-4xl mx-auto space-y-8 pb-20">
      <motion.header variants={itemVariants}>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Request Visitation</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
          Submit your visitation request for internal review and authorization
        </p>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Info Column */}
        <motion.div variants={itemVariants} className="lg:col-span-4 space-y-4">
           <div className="bg-blue-500/5 dark:bg-blue-500/5 p-6 rounded-2xl border border-dashed border-blue-500/20">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-xl text-blue-500 mb-4">
                 <MdInfo />
              </div>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-2">Host Approval</h3>
              <p className="text-[11px] text-slate-500 dark:text-gray-400 font-medium leading-relaxed">
                 All visits must be authorized by an internal host. Select your liaison from the directory to proceed.
              </p>
           </div>
           
           <div className="bg-slate-900 p-6 rounded-2xl border border-white/[0.04] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-[30px]"></div>
              <h4 className="text-[10px] font-bold text-white uppercase tracking-widest mb-3">Security Protocol</h4>
              <p className="text-[11px] text-gray-400 leading-relaxed font-medium">
                 Ensure all visit details are accurate. Once approved, you will receive an encrypted QR gate pass for HQ access.
              </p>
           </div>
        </motion.div>

        {/* Form Column */}
        <motion.form variants={itemVariants} onSubmit={handleSubmit} className="lg:col-span-8 bg-white dark:bg-[#1a1d26] p-8 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm space-y-6">
           {/* Host Picker */}
           <div className="space-y-2 relative">
              <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1">Liaison Staff Member</label>
              <div 
                 onClick={() => setShowHostSelector(!showHostSelector)}
                 className={`w-full h-11 px-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center cursor-pointer transition-all ${showHostSelector ? 'ring-2 ring-blue-500/30 border-blue-500/40' : 'hover:border-slate-300 dark:hover:border-white/20'}`}
              >
                 <MdPerson className="text-lg text-blue-500 mr-3" />
                 <span className={`text-xs font-semibold ${selectedHostName ? 'text-slate-700 dark:text-gray-200' : 'text-slate-400'}`}>
                    {selectedHostName || 'Select host from directory...'}
                 </span>
                 <MdSearch className="ml-auto text-lg text-slate-300" />
              </div>

              <AnimatePresence>
                 {showHostSelector && (
                    <motion.div 
                       initial={{ opacity: 0, y: 8, scale: 0.98 }}
                       animate={{ opacity: 1, y: 0, scale: 1 }}
                       exit={{ opacity: 0, y: 8, scale: 0.98 }}
                       className="absolute top-[calc(100%+8px)] left-0 w-full bg-white dark:bg-[#242933] border border-slate-100 dark:border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-64"
                    >
                       <div className="p-3 border-b border-slate-100 dark:border-white/5">
                          <input 
                             autoFocus
                             placeholder="Search staff directory..."
                             className="w-full bg-transparent border-none focus:ring-0 text-xs font-semibold text-slate-700 dark:text-white placeholder:text-slate-400"
                             value={search}
                             onChange={(e) => setSearch(e.target.value)}
                             onClick={(e) => e.stopPropagation()}
                          />
                       </div>
                       <div className="overflow-y-auto flex-1 custom-scrollbar">
                          {isLoading ? (
                             <div className="p-4"><LoadingSpinner size="sm" /></div>
                          ) : filteredEmployees.length > 0 ? (
                             filteredEmployees.map(emp => (
                                <button
                                   key={emp.id}
                                   type="button"
                                   onClick={(e) => {
                                      e.stopPropagation()
                                      setFormData({ ...formData, host: emp.user?.id || emp.id })
                                      setSelectedHostName(getEmpName(emp))
                                      setShowHostSelector(false)
                                   }}
                                   className="w-full text-left px-4 py-3 hover:bg-blue-500 hover:text-white transition-all flex items-center justify-between group/item"
                                >
                                   <div className="min-w-0 pr-4">
                                      <p className="text-xs font-bold text-slate-800 dark:text-white group-hover/item:text-white transition-colors">{getEmpName(emp)}</p>
                                      <p className="text-[10px] font-medium opacity-70 uppercase tracking-widest">{getEmpDept(emp)}</p>
                                   </div>
                                   <MdArrowForward className="opacity-0 group-hover/item:opacity-100 transition-all text-sm" />
                                </button>
                             ))
                          ) : (
                             <div className="p-6 text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest">No matching personnel</div>
                          )}
                       </div>
                    </motion.div>
                 )}
              </AnimatePresence>
           </div>

           {/* Purpose Input */}
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1">Nature of Visit</label>
              <div className="relative group">
                 <MdRoom className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                 <input 
                    type="text"
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    placeholder="e.g. Project Consultation, Quarterly Audit..."
                    className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/40 transition-all dark:text-white text-xs font-semibold"
                 />
              </div>
           </div>

           {/* Schedule Row */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                 <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1">Visit Date</label>
                 <div className="relative group">
                    <MdCalendarToday className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-white dark:text-white group-focus-within:text-blue-400 transition-colors" />
                    <input 
                       type="date"
                       value={formData.visit_date}
                       onChange={(e) => setFormData({ ...formData, visit_date: e.target.value })}
                       className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-xs font-semibold"
                    />
                 </div>
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest ml-1">Arrival Time</label>
                 <div className="relative group">
                    <MdOutlineAccessTime className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-white dark:text-white group-focus-within:text-blue-400 transition-colors" />
                    <input 
                       type="time"
                       value={formData.visit_time}
                       onChange={(e) => setFormData({ ...formData, visit_time: e.target.value })}
                       className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white text-xs font-semibold"
                    />
                 </div>
              </div>
           </div>

           <div className="pt-4">
              <button
                 type="submit"
                 disabled={isSubmitting}
                 className="w-full h-11 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 text-xs uppercase tracking-widest"
              >
                 {isSubmitting ? <LoadingSpinner size="sm" showText={false} /> : "Confirm Visit Request"}
              </button>
           </div>
        </motion.form>
      </div>
    </motion.div>
  )
}

export default RequestVisit
