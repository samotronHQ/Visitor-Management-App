import { useNotificationContext } from '../context/NotificationContext'

const useNotifications = () => {
  const { 
    notifications, 
    unreadCount, 
    pendingCount,
    loading, 
    markRead, 
    markAllRead, 
    refetch 
  } = useNotificationContext()

  return {
    notifications,
    unreadCount,
    pendingCount,
    loading,
    markRead,
    markAllRead,
    refetch
  }
}

export default useNotifications
