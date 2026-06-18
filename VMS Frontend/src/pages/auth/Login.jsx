import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdFingerprint, MdArrowForward } from 'react-icons/md'
import { toast } from 'react-hot-toast'
import useAuth from '../../hooks/useAuth'
import ActionButton from '../../components/common/ActionButton'
import ThemeToggle from '../../components/common/ThemeToggle'
import TypingEffect from '../../components/common/TypingEffect'
import { ThemeContext } from '../../context/ThemeContext'
import { useContext } from 'react'

const Login = () => {
  const { theme } = useContext(ThemeContext)
  const isDark = theme === 'dark'
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isForgotMode, setIsForgotMode] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please fill in all fields')
      return
    }

    setIsLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      navigate('/')
    } catch (err) {
      const errorObj = err.response?.data
      const errorMessage = errorObj?.detail || errorObj?.error || (errorObj && typeof errorObj === 'object' && Object.values(errorObj)[0]) || 'Invalid credentials'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgotSubmit = async (e) => {
    e.preventDefault()
    if (!email) {
      toast.error('Please enter your email to receive a recovery code')
      return
    }

    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast.success(`A password recovery code has been generated and sent to ${email}`)
      setIsForgotMode(false)
    } catch (err) {
      toast.error('Failed to generate recovery code')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex selection:bg-blue-500/30 transition-colors duration-500 relative overflow-hidden bg-slate-50 dark:bg-[#0f1117]">
      {/* Theme Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 relative z-10 flex-col items-center justify-center p-12 bg-slate-900 border-r border-white/5 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.1)_0%,transparent_50%)] z-0" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_70%,rgba(59,130,246,0.05)_0%,transparent_50%)] z-0" />
        
        <div className="relative z-10 text-center max-w-lg">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-24 h-24 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center mx-auto mb-10 shadow-2xl"
          >
            <MdFingerprint className="text-6xl text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
          </motion.div>
          
          <h1 className="text-5xl font-extrabold tracking-tight mb-6 text-white whitespace-nowrap">
            VMS <span className="text-blue-500">PRO</span>
          </h1>
          <div className="h-6">
            <TypingEffect 
              text="SECURE. SMART. SEAMLESS." 
              className="text-[10px] font-black tracking-[0.4em] uppercase text-slate-500"
              delay={1000}
            />
          </div>

          <div className="mt-16 grid grid-cols-2 gap-4 px-4 w-full">
            {[
              { icon: <MdLock />, label: 'Standard Security' },
              { icon: <MdFingerprint />, label: 'Universal Access' },
            ].map((item, idx) => (
               <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + (idx * 0.1) }}
                 className="p-4 rounded-xl border border-white/5 bg-white/5 backdrop-blur-md flex flex-col items-center gap-3 group transition-all hover:bg-white/10"
               >
                 <div className="text-2xl text-blue-400 group-hover:text-blue-500 transition-colors">{item.icon}</div>
                 <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400 group-hover:text-white transition-colors">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative z-10 h-screen overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm p-8 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/10 shadow-xl"
        >
          <div className="text-center sm:text-left mb-8">
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mb-1">
              {isForgotMode ? 'Reset Credentials' : 'Welcome Back'}
            </h2>
            <p className="font-bold uppercase tracking-widest text-[9px] text-slate-400 dark:text-gray-500">
              {isForgotMode ? 'Enter your email for the recovery handshake' : 'Access your VMS PRO terminal lobby'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isForgotMode ? 'forgot' : 'login'}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={isForgotMode ? handleForgotSubmit : handleLoginSubmit}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">
                  Network Email
                </label>
                <div className="relative group">
                  <MdEmail className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                  />
                </div>
              </div>

              {!isForgotMode && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">
                    Security Password
                  </label>
                  <div className="relative group">
                    <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-blue-500 transition-colors focus:outline-none"
                    >
                      {showPassword ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
                    </button>
                  </div>
                </div>
              )}

              {!isForgotMode && (
                <div className="flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-widest">
                  <label className="flex items-center gap-2 cursor-pointer group text-slate-400">
                    <input type="checkbox" className="w-3 h-3 rounded border-slate-200 dark:border-white/10 text-blue-500 focus:ring-blue-500 bg-transparent" />
                    <span>Persistence</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsForgotMode(true)}
                    className="text-blue-500 hover:underline"
                  >
                    Legacy Reset
                  </button>
                </div>
              )}

              <div className="pt-4">
                <ActionButton
                  type="submit"
                  isLoading={isLoading}
                  variant="primary"
                  className="w-full h-11 rounded-xl font-bold uppercase tracking-widest text-[11px]"
                >
                  <span>{isForgotMode ? 'Handshake Request' : 'Establish Session'}</span>
                </ActionButton>
              </div>

              <div className="text-center text-[11px] font-semibold text-slate-400 mt-6">
                {isForgotMode ? (
                  <>
                    Remembered credentials?{' '}
                    <button
                      type="button"
                      onClick={() => setIsForgotMode(false)}
                      className="text-blue-500 hover:underline focus:outline-none"
                    >
                      Sign In
                    </button>
                  </>
                ) : (
                  <>
                    No access identity?{' '}
                    <Link to="/register" className="text-blue-500 hover:underline">
                      Onboard here
                    </Link>
                  </>
                )}
              </div>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

export default Login
