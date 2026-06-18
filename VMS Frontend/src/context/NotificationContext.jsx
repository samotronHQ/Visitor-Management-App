import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'react-hot-toast'
import { getNotifications, getUnreadCount, markRead, markAllRead, getPendingUsers, getPendingVisitors } from '../services/api'
import useAuth from '../hooks/useAuth'

const NotificationContext = createContext()

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [loading, setLoading] = useState(false)
  
  const prevCountRef = useRef(0)
  const isLockedRef = useRef(false)
  const pollingIntervalRef = useRef(null)
  const lastPendingToastRef = useRef(0) // Track last time we showed a pending reminder

  const fetchAll = useCallback(async (isInitial = false) => {
    // If not authenticated or locked, skip
    if (!isAuthenticated || isLockedRef.current) return
    
    if (isInitial && notifications.length === 0) setLoading(true)
    
    try {
      // Parallel fetch for speed
      const [notificationsRes, unreadRes] = await Promise.all([
        getNotifications(),
        getUnreadCount()
      ])
      
      const newNotifications = notificationsRes.data
      const apiUnreadCount = unreadRes.data.unread_count || 0
      
      // Admin/Employee specific: Check for pending approvals
      let pendingApprovals = 0
      try {
        if (user?.role === 'admin') {
          const pendingRes = await getPendingUsers()
          pendingApprovals = Array.isArray(pendingRes.data) ? pendingRes.data.length : (pendingRes.data?.results?.length || 0)
        } else if (user?.role === 'employee') {
          const pendingRes = await getPendingVisitors()
          pendingApprovals = Array.isArray(pendingRes.data) ? pendingRes.data.length : (pendingRes.data?.results?.length || 0)
        }
      } catch (err) {
        console.error('Failed to fetch pending counts', err)
      }

      setPendingCount(pendingApprovals)

      // Sync local count
      const localUnread = newNotifications.filter(n => !n.is_read).length
      const newCount = Math.max(apiUnreadCount, localUnread)
      
      // Global alert logic
      const now = Date.now()
      if (pendingApprovals > 0 && (now - lastPendingToastRef.current) > 300000) { // Every 5 minutes
        toast.dismiss('pending-approval-alert')
        toast(`Action Required: ${pendingApprovals} item(s) awaiting your approval`, { 
          id: 'pending-approval-alert',
          icon: '⏳', 
          duration: 5000, 
          position: 'bottom-center',
          style: {
            background: '#F5C300',
            color: '#000',
            fontWeight: 'bold',
            border: '2px solid #000'
          }
        })
        lastPendingToastRef.current = now
      }
      
      // Native notification logic
      if (newCount > prevCountRef.current && prevCountRef.current !== 0) {
        toast.success(`New notification!`, { icon: '🔔', duration: 4000 })
        if (Notification.permission === 'granted') {
          new Notification('VMS PRO', { body: `You have new notification(s).` })
        }
      }
      
      setNotifications(newNotifications)
      setUnreadCount(newCount)
      prevCountRef.current = newCount
      
    } catch (err) {
      if (err.response?.status !== 401) {
        console.error('Failed to fetch notifications', err)
      }
    } finally {
      if (isInitial) setLoading(false)
    }
  }, [isAuthenticated, user?.role]) // Dependency optimized - only recreate if auth/role changes

  // Handle the Mark as Read functionality
  const handleMarkRead = async (id) => {
    // Optimistic update
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
    
    // Lock auto-refresh temporarily
    isLockedRef.current = true
    setTimeout(() => { isLockedRef.current = false }, 5000)

    try {
      await markRead(id)
    } catch (err) {
      console.error('Failed to mark read', err)
      fetchAll(true) // Re-sync on failure
    }
  }

  // Handle Mark All as Read
  const handleMarkAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    setUnreadCount(0)
    prevCountRef.current = 0
    
    isLockedRef.current = true
    setTimeout(() => { isLockedRef.current = false }, 5000)

    try {
      await markAllRead()
    } catch (err) {
      console.error('Failed to mark all read', err)
      fetchAll(true) // Re-sync on failure
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      // Immediate fetch when logging in
      fetchAll(true)
      
      // Cleanup previous interval if any
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
      
      // Global polling at 12 seconds - rapid updates
      pollingIntervalRef.current = setInterval(() => fetchAll(), 12000)
    } else {
      // Cleanup when logging out
      setNotifications([])
      setUnreadCount(0)
      setPendingCount(0)
      prevCountRef.current = 0
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
    }

    return () => {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current)
    }
  }, [isAuthenticated, fetchAll])

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      pendingCount,
      loading,
      markRead: handleMarkRead,
      markAllRead: handleMarkAllRead,
      refetch: () => fetchAll(true)
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotificationContext = () => {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotificationContext must be used within a NotificationProvider')
  return context
}
