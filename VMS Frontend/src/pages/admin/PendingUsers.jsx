import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCheck, MdClose, MdEmail, MdPhone, MdCalendarToday, MdBadge, MdBlock, MdVerifiedUser, MdOutlineVerifiedUser } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import { getPendingUsers, approveUser, rejectUser, blacklistUser, unblockUser, getBlacklistedUsers } from '../../services/api'
import useAutoRefresh from '../../hooks/useAutoRefresh'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import Badge from '../../components/common/Badge'
import ConfirmModal from '../../components/common/ConfirmModal'
import ReasonModal from '../../components/common/ReasonModal'
import { formatFullDate } from '../../utils/helpers'

const PendingUsers = () => {
  const [activeTab, setActiveTab] = useState('pending') // 'pending' or 'blacklisted'
  
  const { data, setData, loading, error, refetch } = useAutoRefresh(
    () => activeTab === 'pending' ? getPendingUsers() : getBlacklistedUsers(),
    10000,
    [activeTab]
  )
  
  const users = data?.results ? data.results : (Array.isArray(data) ? data : [])
  
  const [selectedUser, setSelectedUser] = useState(null)
  const [modalType, setModalType] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const handleApprove = async () => {
    setIsProcessing(true)
    try {
      await approveUser(selectedUser.id)
      toast.success(`${selectedUser.first_name} approved successfully`)
      setData(prev => {
        if (Array.isArray(prev)) return prev.filter(u => u.id !== selectedUser.id)
        return { ...prev, results: (prev.results || []).filter(u => u.id !== selectedUser.id) }
      })
      refetch()
    } catch (err) {
      toast.error('Failed to approve user')
    } finally {
      setIsProcessing(false)
      setModalType(null)
      setSelectedUser(null)
    }
  }

  const handleReject = async (reason) => {
    setIsProcessing(true)
    try {
      await rejectUser(selectedUser.id, reason)
      toast.success(`${selectedUser.first_name} rejected`)
      setData(prev => {
        if (Array.isArray(prev)) return prev.filter(u => u.id !== selectedUser.id)
        return { ...prev, results: (prev.results || []).filter(u => u.id !== selectedUser.id) }
      })
      refetch()
    } catch (err) {
      toast.error('Failed to reject user')
    } finally {
      setIsProcessing(false)
      setModalType(null)
      setSelectedUser(null)
    }
  }

  const handleBlacklist = async (reason) => {
    setIsProcessing(true)
    try {
      await blacklistUser(selectedUser.id, reason)
      toast.success(`${selectedUser.first_name} blacklisted`)
      setData(prev => {
        if (Array.isArray(prev)) return prev.filter(u => u.id !== selectedUser.id)
        return { ...prev, results: (prev.results || []).filter(u => u.id !== selectedUser.id) }
      })
      refetch()
    } catch (err) {
      toast.error('Failed to blacklist user')
    } finally {
      setIsProcessing(false)
      setModalType(null)
      setSelectedUser(null)
    }
  }

  const handleUnblock = async () => {
    setIsProcessing(true)
    try {
      await unblockUser(selectedUser.id)
      toast.success(`${selectedUser.first_name} unblocked`)
      setData(prev => {
        if (Array.isArray(prev)) return prev.filter(u => u.id !== selectedUser.id)
        return { ...prev, results: (prev.results || []).filter(u => u.id !== selectedUser.id) }
      })
      refetch()
    } catch (err) {
      toast.error('Failed to unblock user')
    } finally {
      setIsProcessing(false)
      setModalType(null)
      setSelectedUser(null)
    }
  }

  if (loading && !data) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4">Error loading users: {error.message}</div>

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const itemVariants = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } } }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-20">
      {/* Header with Tab Switcher */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Access Management</h1>
          <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
            Review and authorize system registration requests
          </p>
        </div>

        <div className="flex bg-white dark:bg-[#1a1d26] p-1 rounded-2xl border border-slate-100 dark:border-white/[0.06] shadow-sm">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
              activeTab === 'pending'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'text-slate-400 hover:text-blue-500'
            }`}
          >
            Pending Approval
          </button>
          <button
            onClick={() => setActiveTab('blacklisted')}
            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
              activeTab === 'blacklisted'
                ? 'bg-rose-500 text-white shadow-lg'
                : 'text-slate-400 hover:text-rose-500'
            }`}
          >
            Blacklisted
          </button>
        </div>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {users?.length > 0 ? (
            users.map((user, idx) => (
              <motion.div
                key={user.id}
                layout
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                whileHover={{ y: -6 }}
                className="group relative bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/[0.06] p-6 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10 cursor-default"
              >
                {/* Top Accent */}
                <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${activeTab === 'pending' ? 'from-blue-500 to-cyan-400' : 'from-rose-500 to-pink-500'} animate-gradient-shift`}></div>

                <div className="flex items-start justify-between mb-6">
                  <div className="relative">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${activeTab === 'pending' ? 'from-blue-500 to-blue-600' : 'from-rose-500 to-rose-600'} flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 overflow-hidden`}>
                      {user.profile_picture ? (
                        <img src={user.profile_picture} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-extrabold text-2xl uppercase">{(user.first_name || user.username || 'U')[0]}</span>
                      )}
                    </div>
                    {activeTab === 'pending' && (
                      <div className="absolute -bottom-2 -right-2 bg-blue-500 text-white p-1 rounded-lg shadow-lg border-2 border-white dark:border-[#1a1d26]">
                        <MdOutlineVerifiedUser className="text-sm" />
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <Badge status={user.is_blacklisted ? 'blacklisted' : 'pending'}>
                      {user.is_blacklisted ? 'Blocked' : 'Awaiting'}
                    </Badge>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                       {user.role} role
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-extrabold text-slate-800 dark:text-white tracking-tight leading-none mb-1">
                    {user.first_name} {user.last_name}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">{user.email}</p>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-slate-500 dark:text-gray-400">
                    <MdEmail className="text-sm text-blue-500 shrink-0" />
                    <span className="text-[11px] font-semibold">{user.email}</span>
                  </div>
                  {user.phone_number && (
                    <div className="flex items-center gap-3 text-slate-500 dark:text-gray-400">
                      <MdPhone className="text-sm text-blue-500" />
                      <span className="text-[11px] font-semibold">{user.phone_number}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-slate-500 dark:text-gray-400">
                    <MdCalendarToday className="text-sm text-blue-500" />
                    <span className="text-[11px] font-semibold">Joined {formatFullDate(user.date_joined || user.created_at)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-50 dark:border-white/[0.04]">
                  {user.is_blacklisted ? (
                    <button
                      onClick={() => { setSelectedUser(user); setModalType('unblock'); }}
                      className="col-span-2 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-emerald-500 text-white hover:bg-emerald-600 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
                    >
                      Restore Access
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => { setSelectedUser(user); setModalType('reject'); }}
                        className="py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-white/5 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all active:scale-95"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => { setSelectedUser(user); setModalType('approve'); }}
                        className="py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-blue-500 text-white hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => { setSelectedUser(user); setModalType('blacklist'); }}
                        className="col-span-2 py-2.5 mt-1 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-slate-800 text-orange-400 hover:bg-orange-500 hover:text-white transition-all active:scale-95"
                      >
                        Blacklist User
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div 
               variants={itemVariants}
               className="col-span-full py-20 bg-white dark:bg-[#1a1d26] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center text-center p-8"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center mb-4">
                <MdBadge className="text-3xl text-slate-300 dark:text-gray-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Registry is Empty</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs">No pending requests found for the selected category.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmModal
        isOpen={modalType === 'approve'}
        title="Approve User Registration"
        message={`Authorize system access for ${selectedUser?.first_name}? They will be notified via email.`}
        onConfirm={handleApprove}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
        confirmColor="primary"
        confirmText="Confirm Approval"
      />

      <ConfirmModal
        isOpen={modalType === 'unblock'}
        title="Remove from Blacklist"
        message={`Are you sure you want to unblock ${selectedUser?.first_name}? Their access privileges will be restored.`}
        onConfirm={handleUnblock}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
        confirmColor="success"
        confirmText="Yes, Restore"
      />

      <ReasonModal
        isOpen={modalType === 'reject'}
        title="Registration Rejection"
        placeholder={`Reason for rejecting ${selectedUser?.first_name}'s request...`}
        onConfirm={handleReject}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
      />

      <ReasonModal
        isOpen={modalType === 'blacklist'}
        title="Blacklist User"
        placeholder={`Official reason for blacklisting ${selectedUser?.first_name}...`}
        onConfirm={handleBlacklist}
        onCancel={() => setModalType(null)}
        isLoading={isProcessing}
      />
    </motion.div>
  )
}

export default PendingUsers
