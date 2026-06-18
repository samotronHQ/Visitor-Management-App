import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdQrCodeScanner, MdFingerprint, MdSearch, MdCheckCircle, MdCancel, MdMeetingRoom, MdSensorDoor, MdWarning, MdArrowForward } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import { getVisitByQR, checkInVisitor, checkOutVisitor } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Badge from '../../components/common/Badge'
import { formatFullDate, formatFullTime } from '../../utils/helpers'

const CheckInOut = () => {
  const [qrString, setQrString] = useState('')
  const [visit, setVisit] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)

  const handleScan = async (e) => {
    e?.preventDefault()
    if (!qrString.trim()) {
      toast.error('Please enter a valid QR code or Pass ID')
      return
    }

    setIsLoading(true)
    setError(null)
    setVisit(null)
    
    try {
      const res = await getVisitByQR(qrString)
      setVisit(res.data)
      toast.success('Pass verification successful')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid QR code or Pass ID')
      toast.error('Verification failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAction = async (type) => {
    setIsProcessing(true)
    try {
      if (type === 'checkin') {
        await checkInVisitor(visit.id)
        toast.success(`Check-in successful: Welcome ${visit.visitor_name}`)
      } else {
        await checkOutVisitor(visit.id)
        toast.success(`Check-out successful: Thank you ${visit.visitor_name}`)
      }
      setVisit(null)
      setQrString('')
    } catch (err) {
      toast.error(`Failed to complete ${type}`)
    } finally {
      setIsProcessing(false)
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
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-4xl mx-auto space-y-6 pb-20">
      <motion.header variants={itemVariants}>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Security Terminal</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
          Verify visitor gate passes and authorize entry/exit transactions
        </p>
      </motion.header>

      {/* Input Terminal */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-[#1a1d26] p-6 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-[2px] bg-slate-50 dark:bg-white/[0.02]">
            {isLoading && <motion.div animate={{ x: ['-100%', '100%'] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-1/3 h-full bg-blue-500" />}
         </div>
         
         <form onSubmit={handleScan} className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
               <MdQrCodeScanner className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-xl" />
               <input 
                  type="text" 
                  value={qrString}
                  onChange={(e) => setQrString(e.target.value)}
                  placeholder="Scan QR or Enter Pass ID..." 
                  className="w-full h-12 pl-12 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white font-mono font-semibold tracking-wider text-sm uppercase"
               />
            </div>
            <button 
               type="submit"
               disabled={isLoading}
               className="h-12 px-8 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 min-w-[200px] text-xs uppercase tracking-widest"
            >
               {isLoading ? <LoadingSpinner size="sm" showText={false} /> : <><MdFingerprint className="text-xl" /> Verify Pass</>}
            </button>
         </form>

         {error && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-4 p-3 bg-rose-500/5 border border-rose-500/10 rounded-lg flex items-center gap-3 text-rose-500 text-[10px] font-bold uppercase tracking-widest">
               <MdWarning className="text-lg shrink-0" />
               <p>{error}</p>
            </motion.div>
         )}
      </motion.div>

      <AnimatePresence mode="wait">
        {visit && (
          <motion.div
            key={visit.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6"
          >
            {/* Visitor Detail Card */}
            <div className="md:col-span-5">
               <div className="bg-slate-900 p-8 rounded-2xl border border-white/[0.04] shadow-2xl relative overflow-hidden h-full">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[40px]"></div>
                  
                  <div className="flex flex-col items-center text-center">
                     <div className="relative mb-6">
                        <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/10 bg-white/5 flex items-center justify-center shadow-inner group transition-transform hover:scale-105">
                           {visit.visitor_photo ? (
                              <img src={visit.visitor_photo} alt="" className="w-full h-full object-cover" />
                           ) : (
                              <span className="text-4xl font-extrabold text-blue-500">{visit.visitor_name[0]}</span>
                           )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-lg border-2 border-slate-900 flex items-center justify-center text-white">
                           <MdCheckCircle className="text-sm" />
                        </div>
                     </div>

                     <h3 className="text-xl font-extrabold text-white tracking-tight mb-2 uppercase">
                        {visit.visitor_name}
                     </h3>
                     <Badge status={visit.status}>Verified {visit.status}</Badge>

                     <div className="w-full space-y-3 mt-8 pt-6 border-t border-white/[0.05]">
                        <div className="flex justify-between items-center text-left">
                           <div>
                              <p className="text-[9px] uppercase font-bold text-gray-500 tracking-widest mb-0.5">Assigned Host</p>
                              <p className="text-xs font-bold text-gray-200 uppercase">{visit.host_name}</p>
                           </div>
                           <div className="text-right">
                              <p className="text-[9px] uppercase font-bold text-gray-500 tracking-widest mb-0.5">Date</p>
                              <p className="text-xs font-bold text-blue-500">{formatFullDate(visit.visit_date)}</p>
                           </div>
                        </div>
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-left">
                           <p className="text-[9px] uppercase font-bold text-gray-500 tracking-widest mb-0.5">Purpose</p>
                           <p className="text-[11px] font-medium text-gray-400 italic">"{visit.purpose_of_visit || visit.purpose || 'Official Business'}"</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Terminal Actions */}
            <div className="md:col-span-7">
               <div className="bg-white dark:bg-[#1a1d26] p-8 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-8">
                     <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-2xl">
                        <MdQrCodeScanner />
                     </div>
                     <div>
                        <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Access Control</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Transaction Authorization</p>
                     </div>
                  </div>

                  <div className="flex-1 space-y-6">
                     <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                        {!visit.check_in ? (
                           <div className="space-y-6">
                              <div className="flex items-center gap-4 text-green-500">
                                 <MdMeetingRoom className="text-4xl animate-pulse" />
                                 <div>
                                    <p className="text-lg font-extrabold uppercase tracking-tight">Expected Entry</p>
                                    <p className="text-xs font-medium text-slate-500">Scheduled for {visit.visit_time || 'today'}.</p>
                                 </div>
                              </div>
                              <button 
                                 onClick={() => handleAction('checkin')}
                                 disabled={isProcessing}
                                 className="w-full h-14 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
                              >
                                 {isProcessing ? <LoadingSpinner size="sm" showText={false} /> : <><MdCheckCircle className="text-xl" /> Confirm Check-In</>}
                              </button>
                           </div>
                        ) : !visit.check_out ? (
                           <div className="space-y-6">
                              <div className="flex items-center gap-4 text-indigo-500">
                                 <MdSensorDoor className="text-4xl animate-pulse" />
                                 <div>
                                    <p className="text-lg font-extrabold uppercase tracking-tight">Active Session</p>
                                    <p className="text-xs font-medium text-slate-500">On-site since {formatFullTime(visit.check_in)}.</p>
                                 </div>
                              </div>
                              <button 
                                 onClick={() => handleAction('checkout')}
                                 disabled={isProcessing}
                                 className="w-full h-14 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
                              >
                                 {isProcessing ? <LoadingSpinner size="sm" showText={false} /> : <><MdSensorDoor className="text-xl" /> Confirm Check-Out</>}
                              </button>
                           </div>
                        ) : (
                           <div className="text-center py-8">
                              <MdCheckCircle className="text-5xl text-slate-200 dark:text-white/5 mx-auto mb-4" />
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Entry/Exit Concluded</p>
                           </div>
                        )}
                     </div>

                     <div className="p-4 bg-rose-500/5 rounded-xl border border-rose-500/10">
                        <p className="text-[10px] text-slate-500 dark:text-gray-400 leading-relaxed font-medium">
                           <span className="text-rose-500 font-bold uppercase tracking-widest block mb-1">Standard Operating Procedure</span>
                           Always verify visitor identity matching the photo on record. Reports discrepancies to the security supervisor immediately.
                        </p>
                     </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default CheckInOut
