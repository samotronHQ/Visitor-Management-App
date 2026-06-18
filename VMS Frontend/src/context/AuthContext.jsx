import React, { createContext, useState, useEffect, useCallback } from 'react'
import { jwtDecode } from 'jwt-decode'
import { getMe, loginUser, switchRole } from '../services/api'
import { toast } from 'react-hot-toast'


export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem('vms_user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  const [accessToken, setAccessToken] = useState(sessionStorage.getItem('vms_access_token'))
  const [refreshToken, setRefreshToken] = useState(sessionStorage.getItem('vms_refresh_token'))
  const [isLoading, setIsLoading] = useState(true)

  const login = async (email, password) => {
    try {
      const res = await loginUser(email, password)
      const { access, refresh, user: userData } = res.data
      
      sessionStorage.setItem('vms_access_token', access)
      sessionStorage.setItem('vms_refresh_token', refresh)
      sessionStorage.setItem('vms_user', JSON.stringify(userData))
      
      setAccessToken(access)
      setRefreshToken(refresh)
      setUser(userData)
      return true
    } catch (err) {
      throw err
    }
  }

  const logout = useCallback(() => {
    sessionStorage.clear()
    setAccessToken(null)
    setRefreshToken(null)
    setUser(null)
    window.location.href = '/login'
  }, [])

  const updateUser = (newData) => {
    const updated = { ...user, ...newData }
    sessionStorage.setItem('vms_user', JSON.stringify(updated))
    setUser(updated)
  }

  const switchUserRole = async (newRole) => {
    try {
      const res = await switchRole(newRole)
      // The backend should return the updated user or at least success
      // Let's refresh the profile after switching
      const userRes = await getMe()
      const userData = userRes.data
      
      sessionStorage.setItem('vms_user', JSON.stringify(userData))
      setUser(userData)
      
      toast.success(`Switched to ${newRole} role`, {
        style: {
          background: '#191c24',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)'
        }
      })

      // Redirect based on role
      const role = newRole.toLowerCase()
      if (role === 'admin') window.location.href = '/admin/dashboard'
      else if (role === 'employee') window.location.href = '/employee/dashboard'
      else if (role === 'security') window.location.href = '/security/visitors'
      else if (role === 'visitor') window.location.href = '/visitor/request-visit'
      
      return true
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to switch role')
      return false
    }
  }


  const checkApproval = useCallback(async () => {
    if (!accessToken) return
    try {
      const res = await getMe()
      updateUser(res.data)
      return res.data.is_approved
    } catch (err) {
      if (err.response?.status === 401) logout()
    }
  }, [accessToken, logout])

  useEffect(() => {
    const initAuth = async () => {
      const token = sessionStorage.getItem('vms_access_token')
      if (token) {
        try {
          const decoded = jwtDecode(token)
          // If token expired, it will be handled by axios interceptor
          // Just setting state here
          const res = await getMe()
          setUser(res.data)
          sessionStorage.setItem('vms_user', JSON.stringify(res.data))
        } catch (err) {
          console.error("Auth initialization failed", err)
        }
      }
      setIsLoading(false)
    }
    initAuth()
  }, [])

  return (
    <AuthContext.Provider value={{ 
      user, 
      accessToken, 
      refreshToken, 
      isLoading, 
      login, 
      logout, 
      updateUser,
      switchUserRole,
      checkApproval,
      role: user?.role,
      isApproved: user?.is_approved,
      isAuthenticated: !!user && !!accessToken

    }}>
      {children}
    </AuthContext.Provider>
  )
}
