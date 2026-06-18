import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import ProtectedRoute from './components/common/ProtectedRoute'
import Layout from './components/layout/Layout'
import LoadingSpinner from './components/common/LoadingSpinner'
import useAuth from './hooks/useAuth'
import { Toaster } from 'react-hot-toast'


const RootRedirect = () => {
  const { role } = useAuth()
  if (!role) return <Navigate to="/login" replace />
  if (role === 'visitor') return <Navigate to="/visitor/request-visit" replace />
  if (role === 'security') return <Navigate to="/security/visitors" replace />
  return <Navigate to={`/${role}/dashboard`} replace />
}

// Auth Pages
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const WaitingRoom = lazy(() => import('./pages/auth/WaitingRoom'))

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AllVisits = lazy(() => import('./pages/admin/AllVisits'))
const PendingUsers = lazy(() => import('./pages/admin/PendingUsers'))
const AllUsers = lazy(() => import('./pages/admin/AllUsers'))
const Reports = lazy(() => import('./pages/admin/Reports'))
const AdminCalendar = lazy(() => import('./pages/admin/AdminCalendar'))


// Employee Pages
const EmployeeDashboard = lazy(() => import('./pages/employee/EmployeeDashboard'))
const PendingVisitors = lazy(() => import('./pages/employee/PendingVisitors'))
const VisitHistory = lazy(() => import('./pages/employee/VisitHistory'))
const EmployeeCalendar = lazy(() => import('./pages/employee/EmployeeCalendar'))

// Security Pages
const SecurityDashboard = lazy(() => import('./pages/security/SecurityDashboard'))
const VisitorsList = lazy(() => import('./pages/security/VisitorsList'))
const ActiveVisits = lazy(() => import('./pages/security/ActiveVisits'))
const CheckInOut = lazy(() => import('./pages/security/CheckInOut'))
const SecurityCalendar = lazy(() => import('./pages/security/SecurityCalendar'))

// Visitor Pages
const VisitorDashboard = lazy(() => import('./pages/visitor/VisitorDashboard'))
const RequestVisit = lazy(() => import('./pages/visitor/RequestVisit'))
const MyVisits = lazy(() => import('./pages/visitor/MyVisits'))

// Common Pages
const NotificationsPage = lazy(() => import('./pages/common/NotificationsPage'))

import MinimumDurationLoader from './components/common/MinimumDurationLoader'

function App() {
  return (
    <MinimumDurationLoader minDuration={1000}>
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        <AnimatePresence mode="wait">


          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Waiting Room Route */}
            <Route path="/waiting" element={
              <ProtectedRoute>
                <WaitingRoom />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute roles={['admin']}>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="visits" element={<AllVisits />} />
              <Route path="pending-users" element={<PendingUsers />} />
              <Route path="users" element={<AllUsers />} />
              <Route path="reports" element={<Reports />} />
              <Route path="calendar" element={<AdminCalendar />} />

              <Route path="notifications" element={<NotificationsPage />} />
            </Route>

            {/* Employee Routes */}
            <Route path="/employee" element={
              <ProtectedRoute roles={['employee']}>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/employee/dashboard" replace />} />
              <Route path="dashboard" element={<EmployeeDashboard />} />
              <Route path="pending-visitors" element={<PendingVisitors />} />
              <Route path="history" element={<VisitHistory />} />
              <Route path="calendar" element={<EmployeeCalendar />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>

            <Route path="/security" element={
              <ProtectedRoute roles={['security']}>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/security/visitors" replace />} />
              <Route path="visitors" element={<VisitorsList />} />
              <Route path="calendar" element={<SecurityCalendar />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>

            {/* Visitor Routes */}
            <Route path="/visitor" element={
              <ProtectedRoute roles={['visitor']}>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/visitor/request-visit" replace />} />
              <Route path="dashboard" element={<Navigate to="/visitor/request-visit" replace />} />
              <Route path="request-visit" element={<RequestVisit />} />
              <Route path="my-visits" element={<MyVisits />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>

            {/* Default Redirection */}
            <Route path="/" element={<ProtectedRoute><RootRedirect /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </MinimumDurationLoader>
  )
}

export default App
