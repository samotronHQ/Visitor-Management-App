import React, { useEffect, useRef } from 'react'
import { motion, useSpring, useTransform, animate } from 'framer-motion'

const StatCard = ({ title, value, icon: Icon, color, index = 0 }) => {
  const numericValue = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^\d.]/g, '')) || 0
  const count = useSpring(0, {
    mass: 1,
    tension: 170,
    friction: 26,
    damping: 20,
    stiffness: 100
  })
  
  const displayValue = useTransform(count, (latest) => Math.floor(latest))

  useEffect(() => {
    count.set(numericValue)
  }, [numericValue, count])

  const gradientMap = {
    blue: 'from-blue-500 to-cyan-400',
    green: 'from-emerald-500 to-teal-400',
    red: 'from-rose-500 to-pink-400',
    orange: 'from-orange-500 to-amber-400',
    yellow: 'from-amber-400 to-yellow-300',
    purple: 'from-violet-500 to-purple-400',
  }

  const iconGradientMap = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-emerald-500 to-emerald-600',
    red: 'from-rose-500 to-rose-600',
    orange: 'from-orange-500 to-orange-600',
    yellow: 'from-amber-400 to-amber-500',
    purple: 'from-violet-500 to-violet-600',
  }

  const shadowMap = {
    blue: 'hover:shadow-blue-500/15',
    green: 'hover:shadow-emerald-500/15',
    red: 'hover:shadow-rose-500/15',
    orange: 'hover:shadow-orange-500/15',
    yellow: 'hover:shadow-amber-400/15',
    purple: 'hover:shadow-violet-500/15',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -4 }}
      className={`relative overflow-hidden rounded-2xl bg-white dark:bg-[#1a1d26] border border-slate-100 dark:border-white/[0.06] p-6 group transition-all duration-500 hover:shadow-xl cursor-default ${shadowMap[color] || ''}`}
    >
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${gradientMap[color] || gradientMap.blue}`}></div>
      <div className={`absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-br ${gradientMap[color] || gradientMap.blue} rounded-full opacity-[0.04] blur-2xl group-hover:opacity-[0.1] transition-opacity duration-700`}></div>

      <div className="relative z-10 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-[0.15em] mb-2">
            {title}
          </p>
          <motion.h3 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight leading-none">
            {typeof value === 'number' ? (
              <motion.span>{displayValue}</motion.span>
            ) : (
                value
            )}
          </motion.h3>
        </div>

        <motion.div 
          className={`w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br ${iconGradientMap[color] || iconGradientMap.blue} text-white shadow-lg`}
          whileHover={{ rotate: 8, scale: 1.1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <Icon className="text-lg" />
        </motion.div>
      </div>
    </motion.div>
  )
}

export default StatCard
