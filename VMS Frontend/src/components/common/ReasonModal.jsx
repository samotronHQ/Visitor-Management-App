import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdChat, MdWarning } from 'react-icons/md'
import ActionButton from './ActionButton'

const ReasonModal = ({ isOpen, title, placeholder, onConfirm, onCancel, isLoading = false }) => {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  const handleConfirm = () => {
    if (!reason.trim()) {
      setError('Please provide a reason')
      return
    }
    setError('')
    onConfirm(reason)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-card-light dark:bg-card-dark border border-navy-mid/10 dark:border-primary/20 rounded-3xl shadow-2xl p-6 lg:p-8"
          >
            <div className="flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-2xl mb-4">
                <MdChat />
              </div>
              
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mb-1">
                {title}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                This action requires a mandatory explanation.
              </p>
              
              <div className="space-y-4">
                <div className="relative">
                  <textarea
                    rows={4}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={placeholder || "Type your reason here..."}
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-navy-mid/10 dark:border-white/10 focus:ring-2 focus:ring-primary focus:border-transparent text-sm resize-none dark:text-white transition-all placeholder:text-slate-400"
                  />
                  {error && (
                    <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1 ml-1 flex items-center gap-1">
                      <MdWarning /> {error}
                    </p>
                  )}
                </div>
                
                <div className="flex w-full gap-3">
                  <button
                    onClick={onCancel}
                    disabled={isLoading}
                    className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all border border-navy-mid/10 dark:border-white/5"
                  >
                    Cancel
                  </button>
                  <ActionButton
                    onClick={handleConfirm}
                    isLoading={isLoading}
                    variant="primary"
                    size="md"
                    className="flex-1"
                  >
                    Submit
                  </ActionButton>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default ReasonModal
