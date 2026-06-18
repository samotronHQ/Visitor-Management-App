import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCheckCircle, MdCancel, MdWarning } from 'react-icons/md'
import ActionButton from './ActionButton'

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Confirm', confirmColor = 'primary', isLoading = false }) => {
  const colorMap = {
    primary: 'bg-primary hover:bg-yellow-500 text-black shadow-primary/20',
    red: 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20',
    green: 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/20',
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
            className="relative w-full max-w-md bg-card-light dark:bg-card-dark border border-navy-mid/10 dark:border-primary/20 rounded-3xl shadow-2xl p-6 lg:p-8 overflow-hidden"
          >
            {/* Decorative Glow */}
            <div className={`absolute -top-12 -right-12 w-24 h-24 rounded-full blur-[40px] opacity-20 ${confirmColor === 'red' ? 'bg-red-500' : 'bg-primary'}`}></div>
            
            <div className="flex flex-col items-center text-center">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-3xl ${confirmColor === 'red' ? 'bg-red-500/10 text-red-500' : 'bg-primary/10 text-primary'}`}>
                {confirmColor === 'red' ? <MdWarning /> : <MdCheckCircle />}
              </div>
              
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white mb-2">
                {title}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
                {message}
              </p>
              
              <div className="flex w-full gap-3">
                <button
                  onClick={onCancel}
                  disabled={isLoading}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-all border border-navy-mid/10 dark:border-white/5"
                >
                  Cancel
                </button>
                <ActionButton
                  onClick={onConfirm}
                  isLoading={isLoading}
                  variant={confirmColor === 'red' ? 'danger' : 'primary'}
                  size="md"
                  className="flex-1"
                >
                  {confirmText}
                </ActionButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default ConfirmModal
