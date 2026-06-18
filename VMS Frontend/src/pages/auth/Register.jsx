import React, { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeContext } from '../../context/ThemeContext'
import { 
  MdPerson, 
  MdEmail, 
  MdLock, 
  MdPhone, 
  MdFingerprint, 
  MdCheckCircle,
  MdVisibility,
  MdVisibilityOff,
  MdWork, 
  MdSecurity, 
  MdAdminPanelSettings
} from 'react-icons/md'
import { toast } from 'react-hot-toast'
import { registerUser } from '../../services/api'
import ActionButton from '../../components/common/ActionButton'
import TypingEffect from '../../components/common/TypingEffect'

const Register = () => {
  const { theme } = useContext(ThemeContext)
  const isDark = theme === 'dark'
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    password: '',
    confirm_password: '',
    role: 'visitor'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const navigate = useNavigate()

  const passwordStrength = (pass) => {
    if (!pass) return 0
    let strength = 0
    if (pass.length > 7) strength += 1
    if (/[A-Z]/.test(pass)) strength += 1
    if (/[0-9]/.test(pass)) strength += 1
    if (/[^A-Za-z0-9]/.test(pass)) strength += 1
    return strength
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.password !== formData.confirm_password) {
      toast.error('Passwords do not match')
      return
    }

    setIsLoading(true)
    try {
      const data = new FormData()
      Object.keys(formData).forEach(key => data.append(key, formData[key]))

      await registerUser(data)
      setIsSuccess(true)
      toast.success('Registration successful!')
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      let errorMessage = 'Registration failed'
      if (err.response?.data) {
        if (err.response.data.detail) {
          errorMessage = err.response.data.detail
        } else {
          const firstKey = Object.keys(err.response.data)[0]
          if (firstKey && Array.isArray(err.response.data[firstKey])) {
            errorMessage = err.response.data[firstKey][0]
          } else if (typeof err.response.data[firstKey] === 'string') {
            errorMessage = err.response.data[firstKey]
          }
        }
      }
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex selection:bg-blue-500/30 relative overflow-hidden bg-slate-50 dark:bg-[#0f1117]">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-2/5 relative z-10 flex-col items-center justify-center p-12 bg-slate-900 border-r border-white/5 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.1)_0%,transparent_50%)] z-0" />
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_70%,rgba(59,130,246,0.05)_0%,transparent_50%)] z-0" />

        <div className="relative z-10 text-center max-w-lg">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-20 h-20 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-center mx-auto mb-10 shadow-2xl"
          >
            <MdFingerprint className="text-5xl text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
          </motion.div>
          
          <h1 className="text-4xl font-extrabold tracking-tight mb-4 text-white">
            Access <span className="text-blue-500">Universal</span>
          </h1>
          <div className="h-6">
            <TypingEffect 
              text="ENTERPRISE VISITOR ECOSYSTEM." 
              className="text-[10px] font-black tracking-[0.4em] uppercase text-slate-500"
              delay={1000}
            />
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-3/5 overflow-y-auto h-screen flex justify-center items-center py-12 px-6 sm:px-12">
        <AnimatePresence mode="wait">
          {!isSuccess ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-xl"
            >
              <div className="mb-8 text-center sm:text-left">
                <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight mb-1">
                  Create Account
                </h2>
                <p className="text-slate-400 dark:text-gray-500 font-bold uppercase tracking-widest text-[10px]">
                  Secure onboarding for the <span className="text-blue-500">VMS PRO</span> platform
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">First Name</label>
                    <div className="relative group">
                      <MdPerson className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                      <input
                        type="text"
                        required
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                        placeholder="John"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">Last Name</label>
                    <div className="relative group">
                      <MdPerson className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                      <input
                        type="text"
                        required
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">Email Address</label>
                    <div className="relative group">
                      <MdEmail className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                        placeholder="john@company.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">Phone Number</label>
                    <div className="relative group">
                      <MdPhone className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                      <input
                        type="tel"
                        maxLength="10"
                        value={formData.phone_number}
                        onChange={(e) => setFormData({ ...formData, phone_number: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                        className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                        placeholder="10-digit number"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">Select Identity Role</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'visitor', label: 'Visitor', icon: <MdPerson /> },
                      { id: 'employee', label: 'Employee', icon: <MdWork /> },
                      { id: 'security', label: 'Security', icon: <MdSecurity /> },
                      { id: 'admin', label: 'Admin', icon: <MdAdminPanelSettings /> },
                    ].map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: role.id })}
                        className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-1.5 ${
                          formData.role === role.id 
                            ? 'bg-blue-500 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                            : 'bg-white dark:bg-white/5 border-slate-100 dark:border-white/5 text-slate-400 dark:text-gray-500 hover:border-blue-500/30'
                        }`}
                      >
                        <span className="text-xl">{role.icon}</span>
                        <span className="text-[9px] uppercase font-bold tracking-widest">{role.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">Security Password</label>
                    <div className="relative group">
                      <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full h-11 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-blue-500 transition-colors"
                      >
                        {showPassword ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest ml-1 text-slate-400 dark:text-gray-500">Confirm Password</label>
                    <div className="relative group">
                      <MdLock className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors text-lg text-slate-300 group-focus-within:text-blue-500" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={formData.confirm_password}
                        onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                        className="w-full h-11 pl-11 pr-11 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white focus:ring-2 focus:ring-blue-500/30 transition-all text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-blue-500 transition-colors"
                      >
                        {showConfirmPassword ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <ActionButton
                    type="submit"
                    isLoading={isLoading}
                    variant="primary"
                    className="w-full h-11 rounded-xl font-bold uppercase tracking-widest text-[11px]"
                  >
                    <span>Establish Identity</span>
                  </ActionButton>

                  <div className="text-center text-[11px] font-semibold text-slate-400">
                    Already registered?{' '}
                    <Link to="/login" className="text-blue-500 hover:underline">
                      Sign In here
                    </Link>
                  </div>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-sm text-center p-12 bg-white dark:bg-[#1a1d26] rounded-2xl border border-slate-100 dark:border-white/10 shadow-2xl"
            >
              <MdCheckCircle className="text-6xl text-blue-500 mx-auto mb-6" />
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white mb-2 uppercase tracking-tight">Identity Established</h2>
              <p className="text-xs text-slate-400 leading-relaxed mb-6">
                Registration successful. Redirecting to terminal lobby...
              </p>
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Register
