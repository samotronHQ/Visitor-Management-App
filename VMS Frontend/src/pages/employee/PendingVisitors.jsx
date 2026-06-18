import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCheck, MdClose, MdBlock, MdEmail, MdRoom, MdSchedule, MdHistory } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import { getPendingVisitors, updateVisitStatus } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ConfirmModal from '../../components/common/ConfirmModal'
import ReasonModal from '../../components/common/ReasonModal'
import { formatFullDate, formatRelativeTime } from '../../utils/helpers'

const PendingVisitors = () => {
  const { data: pending, loading, error, refetch } = useAutoRefresh(getPendingVisitors, 10000)
  const [selectedVisit, setSelectedVisit] = useState(null)
  const [modalType, setModalType] = useState(null) // 'approve', 'reject', 'blacklist'
  const [isProcessing, setIsProcessing] = useState(false)

  const getVisitorName = (v) => v.visitor?.full_name || v.visitor_name || 'Anonymous Visitor'
  const getVisitorEmail = (v) => v.visitor?.email || v.visitor_email || 'No Email'
  const getVisitorPhoto = (v) => v.visitor?.profile_picture || v.visitor_photo || null
  const getVisitPurpose = (v) => v.purpose_of_visit || v.purpose || 'Not stated'

  const handleStatusUpdate = async (status, reason = '') => {
    setIsProcessing(true)
    try {
      await updateVisitStatus(selectedVisit.id, status, reason)
      toast.success(`Visit ${status} successfully`)
      refetch()
    } catch (err) {
      toast.error(`Failed to ${status} visit`)
    } finally {
      setIsProcessing(false)
      setModalType(null)
      setSelectedVisit(null)
    }
  }

  if (loading && !pending) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4 font-bold">Error loading visitors: {error.message}</div>

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const itemVariants = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-20">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Pending Arrivals</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
          {pending?.length || 0} visitation requests awaiting your authorization
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {pending?.length > 0 ? (
            pending.map((visit, idx) => (
              <motion.div
                key={visit.id}
                layout
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                whileHover={{ y: -6 }}
                className="group relative bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] p-6 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 cursor-default"
              >
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 to-indigo-400"></div>

                <div className="flex items-start justify-between mb-6">
                   <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 overflow-hidden">
                      {getVisitorPhoto(visit) ? (
                        <img src={getVisitorPhoto(visit)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-extrabold text-2xl uppercase">
                          {getVisitorName(visit)[0]}
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                        <Badge status="pending">In Review</Badge>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">{formatRelativeTime(visit.created_at)}</p>
                    </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-extrabold text-slate-800 dark:text-white tracking-tight leading-none mb-1">
                    {getVisitorName(visit)}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">{getVisitorEmail(visit)}</p>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 p-2.5 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
                    <MdRoom className="text-blue-500 text-lg shrink-0" />
                    <div className="min-w-0 pr-4 flex-1">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Purpose</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {getVisitPurpose(visit)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
                    <MdSchedule className="text-blue-500 text-lg shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Scheduled For</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {formatFullDate(visit.visit_date)} <span className="text-blue-500">@ {visit.visit_time || 'TBD'}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-50 dark:border-white/[0.04]">
                  <button
                    onClick={() => { setSelectedVisit(visit); setModalType('reject'); }}
                    className="py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-white/5 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all active:scale-95"
                  >
                    Reject Visit
                  </button>
                  <button
                    onClick={() => { setSelectedVisit(visit); setModalType('approve'); }}
                    className="py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-blue-500 text-white hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                  >
                    Allow Entry
                  </button>
                  <button
                    onClick={() => { setSelectedVisit(visit); setModalType('blacklist'); }}
                    className="col-span-2 py-2.5 mt-1 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-slate-800 text-orange-400 hover:bg-orange-500 hover:text-white transition-all active:scale-95"
                  >
                    Request Blacklist
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div 
               variants={itemVariants}
               className="col-span-full py-20 bg-white dark:bg-[#1a1d26] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center text-center p-8"
            >
              <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-4">
                <MdCheck className="text-3xl text-slate-300 dark:text-gray-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Inbox Zero</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs">No pending visitation requests for your department today.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmModal
        isOpen={modalType === 'approve'}
        title="Authorize Visitor Access?"
        message={`This will notify security that ${getVisitorName(selectedVisit || {})} is permitted to enter. Proceed?`}
        onConfirm={() => handleStatusUpdate('approved')}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
        confirmColor="primary"
        confirmText="Yes, Authorize"
      />

      <ReasonModal
        isOpen={modalType === 'reject'}
        title="Visit Rejection"
        placeholder={`Briefly explain the reason for declining this visit...`}
        onConfirm={(reason) => handleStatusUpdate('rejected', reason)}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
      />

      <ReasonModal
        isOpen={modalType === 'blacklist'}
        title="Blacklist Justification"
        placeholder={`Provide security reasoning for permanent restriction...`}
        onConfirm={(reason) => handleStatusUpdate('blacklisted', reason)}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
      />
    </motion.div>
  )
}

export default PendingVisitors
