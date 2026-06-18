import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' }
})

// Request interceptor: attach Bearer token
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('vms_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: handle 401
api.interceptors.response.use(
  res => res,
  async err => {
    const isLoginRequest = err.config?.url?.includes('/auth/login/')
    
    if (err.response?.status === 401 && !isLoginRequest) {
      const refresh = sessionStorage.getItem('vms_refresh_token')
      if (refresh) {
        try {
          const res = await axios.post('http://localhost:8000/api/auth/token/refresh/', { refresh })
          sessionStorage.setItem('vms_access_token', res.data.access)
          err.config.headers.Authorization = `Bearer ${res.data.access}`
          return api(err.config)
        } catch {
          sessionStorage.clear()
          window.location.href = '/login'
        }
      } else {
        sessionStorage.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

// AUTH
export const registerUser = (formData) => api.post('/auth/register/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const loginUser = (email, password) => api.post('/auth/login/', { email, password })
export const logoutUser = (refresh) => api.post('/auth/logout/', { refresh })
export const getMe = () => api.get('/auth/me/')
export const updateProfile = (formData) => api.patch('/auth/update-profile/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const refreshToken = (refresh) => api.post('/auth/token/refresh/', { refresh })

// ROLES
export const switchRole = (target_role) => api.post('/roles/switch/', { target_role })
export const getUserCurrentRoles = (userId) => api.get(`/roles/admin/users/${userId}/current/`)
export const assignRoles = (userId, roles) => api.post(`/roles/admin/users/${userId}/assign/`, { roles })
export const getMyRoles = () => api.get('/roles/my-roles/')





// ADMIN
export const getDashboardStats = () => api.get('/admin/dashboard/')
export const getAllVisits = (params) => api.get('/admin/all-visits/', { params })
export const getPendingUsers = () => api.get('/admin/pending-users/')
export const approveUser = (id) => api.post(`/admin/approve-user/${id}/`)
export const rejectUser = (id, reason) => api.post(`/admin/reject-user/${id}/`, { reason })
export const getAllUsers = (params) => api.get('/admin/all-users/', { params })
export const deleteUser = (id) => api.delete(`/admin/delete-user/${id}/`)
export const getReports = (params) => api.get('/admin/reports/', { params })
export const getAdminCalendar = (month, year) => api.get('/admin/calendar/', { params: { month, year } })
export const blacklistUser = (id, reason) => api.post(`/admin/blacklist-user/${id}/`, { reason })
export const getBlacklistedUsers = () => api.get('/admin/all-users/', { params: { blacklisted: true } })
export const unblockUser = (id) => api.post(`/admin/unblock-user/${id}/`)

// VISITOR
export const getVisitorStats = () => api.get('/visitor/dashboard/')
export const requestVisit = (data) => api.post('/visitor/request-visit/', data)
export const getMyVisits = (params) => api.get('/visitor/my-visits/', { params })
export const getEmployees = () => api.get('/visitor/employees-list/')
export const getMyQR = (visitId) => api.get(`/visitor/my-qr/${visitId}/`)

// EMPLOYEE
export const getPendingVisitors = () => api.get('/employee/pending-visitors/')
export const approveVisitor = (id) => api.post(`/employee/approve/${id}/`)
export const rejectVisitor = (id, reason) => api.post(`/employee/reject/${id}/`, { rejection_reason: reason })
export const blacklistVisitor = (id, reason) => api.post(`/employee/blacklist/${id}/`, { blacklist_reason: reason })
export const updateVisitStatus = (id, status, reason) => {
  if (status === 'approved') return approveVisitor(id)
  if (status === 'rejected') return rejectVisitor(id, reason)
  if (status === 'blacklisted') return blacklistVisitor(id, reason)
}
export const getVisitHistory = () => api.get('/employee/visit-history/')
export const getEmployeeCalendar = (month, year) => api.get('/employee/calendar/', { params: { month, year } })

// SECURITY
export const getSecurityStats = () => api.get('/security/dashboard/')
export const getSecurityVisitors = (params) => api.get('/security/visitors-list/', { params })
export const getActiveVisits = () => api.get('/security/active-visits/')
export const checkInVisitor = (visitRequestId) => api.post('/security/checkin/', { visit_request_id: visitRequestId })
export const checkOutVisitor = (visitId) => api.post('/security/checkout/', { visit_id: visitId })
export const getVisitByQR = (qrString) => api.get(`/security/verify-pass/${qrString}/`)
export const getSecurityCalendar = (month, year) => api.get('/security/calendar/', { params: { month, year } })

// NOTIFICATIONS
export const getNotifications = () => api.get('/notifications/')
export const getUnreadCount = () => api.get('/notifications/unread-count/')
export const markRead = (id) => api.post(`/notifications/mark-read/${id}/`)
export const markAllRead = () => api.post('/notifications/mark-all-read/')

export default api
