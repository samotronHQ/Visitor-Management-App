import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

const ProtectedRoute = ({ children, roles }) => {
  const { accessToken, isLoading, role, isApproved } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-bgMain-light dark:bg-bgMain-dark">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Not logged in
  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Not approved and not admin
  if (role !== 'admin' && !isApproved) {
    // Only allow them to be on the waiting room
    if (location.pathname !== '/waiting') {
      return <Navigate to="/waiting" replace />
    }
  }

  // Approved but on waiting room
  if (isApproved && location.pathname === '/waiting') {
    const dashboardRoot = `/${role}/dashboard`
    return <Navigate to={dashboardRoot} replace />
  }

  // Check roles
  if (roles && !roles.includes(role)) {
    // Redirect to correct dashboard
    const dashboardRoot = `/${role}/dashboard`
    return <Navigate to={dashboardRoot} replace />
  }

  return children
}

export default ProtectedRoute
