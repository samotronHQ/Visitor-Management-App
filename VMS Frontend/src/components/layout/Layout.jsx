import React, { useState, Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import LoadingSpinner from '../common/LoadingSpinner'

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState(256)
  const [isLargeScreen, setIsLargeScreen] = useState(typeof window !== 'undefined' ? window.innerWidth >= 1024 : true)
  const location = useLocation()

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  useEffect(() => {
    const onResize = () => setIsLargeScreen(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="flex min-h-screen bg-bgMain-light dark:bg-bgMain-dark transition-colors duration-500 overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} width={sidebarWidth} setWidth={setSidebarWidth} />

      <div
        className="flex-1 flex flex-col min-h-screen"
        style={(isLargeScreen || isSidebarOpen) ? { marginLeft: `${sidebarWidth}px` } : undefined}
      >
        <Navbar onMenuClick={toggleSidebar} />
        
        <main className="flex-1 p-4 md:p-6 bg-inherit overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <Suspense fallback={<LoadingSpinner fullScreen />}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout
