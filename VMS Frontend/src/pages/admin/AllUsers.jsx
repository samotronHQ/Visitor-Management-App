import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { MdSearch, MdFilterList, MdDelete, MdCheckCircle, MdBlock, MdChevronLeft, MdChevronRight, MdSettings, MdShield, MdAdminPanelSettings, MdSecurity, MdWork, MdPerson } from 'react-icons/md'


import { toast } from 'react-hot-toast'
import { getAllUsers, deleteUser, blacklistUser, unblockUser, assignRoles, getUserCurrentRoles } from '../../services/api'


import useAutoRefresh from '../../hooks/useAutoRefresh'
import Badge from '../../components/common/Badge'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import ConfirmModal from '../../components/common/ConfirmModal'
import ReasonModal from '../../components/common/ReasonModal'
import { formatFullDate } from '../../utils/helpers'

const AllUsers = () => {
  const [params, setParams] = useState({ page: 1, search: '', role: '', blacklisted: '' })
  const { data, setData, loading, error, refetch } = useAutoRefresh(() => getAllUsers(params), 15000, [params])
  
  const [selectedUser, setSelectedUser] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showBlacklist, setShowBlacklist] = useState(false)
  const [isBlacklisting, setIsBlacklisting] = useState(false)
  const [showUnblockConfirm, setShowUnblockConfirm] = useState(false)
  const [isUnblocking, setIsUnblocking] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [isAssigningRoles, setIsAssigningRoles] = useState(false)
  const [tempRoles, setTempRoles] = useState([])
  const [isFetchingCurrentRoles, setIsFetchingCurrentRoles] = useState(null) // Stores which user id IS being fetched



  const users = Array.isArray(data) ? data : (data?.results || [])
  const count = Array.isArray(data) ? data.length : (data?.count || 0)
  const totalPages = Math.ceil(count / 10)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteUser(selectedUser.id)
      toast.success('User deleted successfully')
      setData(prev => {
        if (Array.isArray(prev)) return prev.filter(u => u.id !== selectedUser.id)
        if (!prev?.results) return prev
        return { ...prev, results: prev.results.filter(u => u.id !== selectedUser.id), count: (prev.count || 1) - 1 }
      })
      refetch()
    } catch (err) {
      toast.error('Failed to delete user')
    } finally {
      setIsDeleting(false)
      setSelectedUser(null)
    }
  }

  const handleBlacklist = async (reason) => {
    setIsBlacklisting(true)
    try {
      await blacklistUser(selectedUser.id, reason)
      toast.success(`${selectedUser.first_name || 'User'} has been blacklisted`)
      setData(prev => {
        const update = (u) => u.id === selectedUser.id ? { ...u, is_blacklisted: true } : u
        if (Array.isArray(prev)) return prev.map(update)
        if (!prev?.results) return prev
        return { ...prev, results: prev.results.map(update) }
      })
      setShowBlacklist(false)
      setSelectedUser(null)
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to blacklist user')
    } finally {
      setIsBlacklisting(false)
    }
  }

  const handleUnblock = async () => {
    setIsUnblocking(true)
    try {
      await unblockUser(selectedUser.id)
      toast.success(`${selectedUser.first_name || 'User'} has been unblocked`)
      setData(prev => {
        const update = (u) => u.id === selectedUser.id ? { ...u, is_blacklisted: false } : u
        if (Array.isArray(prev)) return prev.map(update)
        if (!prev?.results) return prev
        return { ...prev, results: prev.results.map(update) }
      })
      setShowUnblockConfirm(false)
      setSelectedUser(null)
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to unblock user')
    } finally {
      setIsUnblocking(false)
    }
  }

  const handleRoleAssign = async () => {
    setIsAssigningRoles(true)
    try {
      // Send roles as lowercase to match backend expectations
      const rolesToPayload = tempRoles.map(r => r.toLowerCase())
      const res = await assignRoles(selectedUser.id, rolesToPayload)
      
      // Handle the fallback message or success message from backend
      const successMsg = res.data.message || 'Roles updated successfully'
      toast.success(successMsg)
      
      const newActiveRole = res.data.active_role || tempRoles[0] || 'User'
      // If was fallback, the roles list in UI should likely reflect the new active role
      const finalRolesList = res.data.is_fallback ? [newActiveRole] : tempRoles

      setData(prev => {
        const update = (u) => u.id === selectedUser.id ? { 
          ...u, 
          roles: finalRolesList, 
          role: newActiveRole 
        } : u
        if (Array.isArray(prev)) return prev.map(update)
        if (!prev?.results) return prev
        return { ...prev, results: prev.results.map(update) }
      })
      setShowRoleModal(false)
      setSelectedUser(null)
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update roles')
    } finally {
      setIsAssigningRoles(false)
    }
  }



  if (loading && !data) return <LoadingSpinner size="lg" />
  if (error) return <div className="text-red-500 p-4">Error loading users: {error.message}</div>

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
  const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } } }

  const roleColors = {
    admin: 'bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-[0_0_10px_rgba(244,63,94,0.1)]',
    security: 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]',
    employee: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.1)]',
    visitor: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]'
  }


  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 pb-10">
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">All Users</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 font-medium mt-1">
          Manage all registered users across the system
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center gap-3 p-5 rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06]">
        <div className="relative flex-1 max-w-md group">
          <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors text-lg" />
          <input 
            type="text" 
            placeholder="Search users by name or email..." 
            value={params.search}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all dark:text-white placeholder:text-slate-400 text-sm"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <MdFilterList className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
            <select 
              value={params.role}
              onChange={(e) => setParams({ ...params, role: e.target.value, page: 1 })}
              className="h-11 pl-10 pr-8 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white appearance-none text-xs font-semibold uppercase tracking-wider"
            >
              <option value="" className="dark:bg-[#1a1d26]">All Roles</option>
              <option value="admin" className="dark:bg-[#1a1d26]">Admin</option>
              <option value="employee" className="dark:bg-[#1a1d26]">Employee</option>
              <option value="security" className="dark:bg-[#1a1d26]">Security</option>
              <option value="visitor" className="dark:bg-[#1a1d26]">Visitor</option>
            </select>
          </div>

          <div className="relative">
            <MdBlock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400 text-lg" />
            <select 
              value={params.blacklisted}
              onChange={(e) => setParams({ ...params, blacklisted: e.target.value, page: 1 })}
              className="h-11 pl-10 pr-8 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] focus:ring-2 focus:ring-blue-500/30 transition-all dark:text-white appearance-none text-xs font-semibold uppercase tracking-wider"
            >
              <option value="" className="dark:bg-[#1a1d26]">All Status</option>
              <option value="true" className="dark:bg-[#1a1d26]">Blacklisted</option>
              <option value="false" className="dark:bg-[#1a1d26]">Active</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={itemVariants} className="rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-white/[0.02] text-[10px] uppercase font-semibold tracking-[0.15em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-white/5">
                <th className="px-5 py-4">Photo</th>
                <th className="px-5 py-4">Full Name</th>
                <th className="px-5 py-4">Email Address</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                <th className="px-5 py-4 text-center">Approved</th>
                <th className="px-5 py-4 text-center">Blacklisted</th>
                <th className="px-5 py-4 text-center">Joined Date</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-white/[0.03]">
              {users.length > 0 ? (
                users.map((user, idx) => (
                  <motion.tr 
                    key={user.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03, ease: 'easeOut' }}
                    className="hover:bg-slate-50/60 dark:hover:bg-white/[0.015] transition-colors duration-200"
                  >
                    <td className="px-5 py-4">
                      <div className="w-9 h-9 rounded-lg overflow-hidden bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shrink-0">
                        {user.profile_picture ? (
                          <img src={user.profile_picture} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-bold text-xs">{(user.first_name || user.username || 'U')[0]}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[13px] font-semibold text-slate-700 dark:text-gray-200 block">
                        {user.first_name} {user.last_name}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400 dark:text-slate-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex flex-wrap justify-center gap-1.5 max-w-[200px] mx-auto">
                        {user.roles && user.roles.length > 0 ? (
                          user.roles.map((r, idx) => (
                            <span 
                              key={idx}
                              className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter border ${roleColors[r.toLowerCase()] || 'bg-slate-500/10 text-slate-500 border-slate-500/20'}`}
                            >
                              {r}
                            </span>
                          ))
                        ) : (
                          <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter border ${roleColors[user.role?.toLowerCase()] || 'bg-slate-500/10 text-slate-500 border-slate-500/20'}`}>
                            {user.role || 'No Role'}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-center">
                      {user.is_approved ? (
                        <MdCheckCircle className="text-lg text-emerald-500 mx-auto" />
                      ) : (
                        <MdBlock className="text-lg text-rose-400 mx-auto" />
                      )}
                    </td>
                    <td className="px-5 py-4 text-center">
                      {user.is_blacklisted ? (
                        <div className="flex flex-col items-center">
                           <Badge status="blacklisted" className="scale-75">Yes</Badge>
                           {user.blacklist_info?.reason && (
                             <p className="text-[8px] text-slate-500 font-medium italic mt-0.5 max-w-[150px]" title={user.blacklist_info.reason}>
                               {user.blacklist_info.reason}
                             </p>
                           )}
                        </div>
                      ) : (
                        <span className="text-slate-300 dark:text-gray-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="text-[11px] font-medium text-slate-400">
                        {formatFullDate(user.created_at || user.date_joined)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {user.role?.toLowerCase() === 'visitor' && (
                          user.is_blacklisted ? (
                            <button 
                              onClick={() => { setSelectedUser(user); setShowUnblockConfirm(true); }}
                              className="p-1.5 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-all group"
                              title="Unblock User"
                            >
                              <MdCheckCircle className="text-lg group-hover:scale-110 transition-transform" />
                            </button>
                          ) : (
                            <button 
                              onClick={() => { setSelectedUser(user); setShowBlacklist(true); }}
                              className="p-1.5 text-orange-500 hover:bg-orange-500/10 rounded-lg transition-all group"
                              title="Blacklist User"
                            >
                              <MdBlock className="text-lg group-hover:scale-110 transition-transform" />
                            </button>
                          )
                        )}
                        <button
                          disabled={isFetchingCurrentRoles === user.id}
                          onClick={async () => {
                            setIsFetchingCurrentRoles(user.id)
                            try {
                              const res = await getUserCurrentRoles(user.id)
                              // Extract names and capitalize first letter to match buttons (e.g. 'admin' -> 'Admin')
                              const currentRoles = (res.data.assigned_roles || []).map(r => 
                                r.name.charAt(0).toUpperCase() + r.name.slice(1).toLowerCase()
                              )
                              
                              setSelectedUser(user)
                              setTempRoles(currentRoles)
                              setShowRoleModal(true)
                            } catch (err) {

                              toast.error("Failed to fetch current roles")
                              // Fallback
                              setSelectedUser(user)
                              setTempRoles(user.roles || [user.role])
                              setShowRoleModal(true)
                            } finally {
                              setIsFetchingCurrentRoles(null)
                            }
                          }}
                          className={`group relative p-1.5 transition-all duration-300 ${isFetchingCurrentRoles === user.id ? 'text-blue-300 cursor-wait' : 'text-blue-500 hover:text-blue-600'}`}
                          title="Manage Roles"
                        >
                          <div className="flex items-center gap-1">
                            {isFetchingCurrentRoles === user.id ? (
                               <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <MdShield className="text-xl group-hover:scale-110 transition-transform" />
                            )}
                            <span className="text-[10px] font-black uppercase tracking-tighter hidden group-hover:block transition-all animate-in fade-in slide-in-from-left-2 ml-1">🛡️ Roles</span>
                          </div>
                        </button>


                        <button 
                          onClick={() => setSelectedUser(user)}
                          className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all group"
                          title="Delete User"
                        >
                          <MdDelete className="text-lg group-hover:scale-110 transition-transform" />
                        </button>

                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center">
                    <p className="text-sm text-slate-400 font-medium">No users found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div variants={itemVariants} className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06]">
          <p className="text-xs font-medium text-slate-400">
            Total users: <span className="text-blue-500 font-semibold">{count}</span>
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={params.page === 1}
              onClick={() => setParams({ ...params, page: params.page - 1 })}
              className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 hover:bg-blue-500 hover:text-white transition-all disabled:opacity-30"
            >
              <MdChevronLeft className="text-lg" />
            </button>
            <span className="text-xs font-semibold text-slate-600 dark:text-gray-300 px-3">{params.page} / {totalPages}</span>
            <button 
              disabled={params.page === totalPages}
              onClick={() => setParams({ ...params, page: params.page + 1 })}
              className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 hover:bg-blue-500 hover:text-white transition-all disabled:opacity-30"
            >
              <MdChevronRight className="text-lg" />
            </button>
          </div>
        </motion.div>
      )}

      <ConfirmModal
        isOpen={!!selectedUser && !showBlacklist && !showUnblockConfirm}
        title="Delete User Account?"
        message={`This action will permanently remove ${selectedUser?.first_name || 'this user'} from the system. This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setSelectedUser(null)}
        isLoading={isDeleting}
        confirmColor="red"
        confirmText="Yes, Delete Account"
      />

      <ConfirmModal
        isOpen={showUnblockConfirm}
        title="Unblock User?"
        message={`Are you sure you want to unblock ${selectedUser?.first_name || 'this user'}? Their access will be restored.`}
        onConfirm={handleUnblock}
        onCancel={() => { setShowUnblockConfirm(false); setSelectedUser(null); }}
        isLoading={isUnblocking}
        confirmColor="green"
        confirmText="Yes, Unblock"
      />

      <ReasonModal
        isOpen={showBlacklist}
        title={`Blacklist ${selectedUser?.first_name}?`}
        placeholder="Provide a reason for blacklisting this user..."
        onConfirm={handleBlacklist}
        onCancel={() => { setShowBlacklist(false); setSelectedUser(null); }}
        isLoading={isBlacklisting}
      />

      <ConfirmModal
        isOpen={showRoleModal}
        title={`Manage Roles for ${selectedUser?.first_name}`}
        message={
          <div className="space-y-4 pt-2">
            <p className="text-xs text-slate-500 dark:text-gray-400">Select one or more roles for this user:</p>
            <div className="grid grid-cols-2 gap-2">
              {['Admin', 'Employee', 'Security', 'Visitor'].map(r => {
                const icons = {
                  Admin: <MdAdminPanelSettings />,
                  Employee: <MdWork />,
                  Security: <MdSecurity />,
                  Visitor: <MdPerson />
                }
                return (
                  <button
                    key={r}
                    onClick={() => {
                      setTempRoles(prev => 
                        prev.some(x => x.toLowerCase() === r.toLowerCase()) 
                          ? prev.filter(x => x.toLowerCase() !== r.toLowerCase()) 
                          : [...prev, r]
                      )
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 text-xs font-black transition-all duration-500 transform hover:scale-[1.02] active:scale-95 ${
                      tempRoles.some(x => x.toLowerCase() === r.toLowerCase())
                        ? `${roleColors[r.toLowerCase()]} border-current !bg-opacity-20 shadow-md`
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400'
                    }`}
                  >

                    <span className="text-xl mb-2 opacity-80">{icons[r]}</span>
                    <span className="uppercase tracking-[0.2em]">{r}</span>
                  </button>
                )
              })}


            </div>
          </div>
        }
        onConfirm={handleRoleAssign}
        onCancel={() => { setShowRoleModal(false); setSelectedUser(null); }}
        isLoading={isAssigningRoles}
        confirmText="Update Roles"
        confirmColor="blue"
      />

    </motion.div>

  )
}

export default AllUsers
