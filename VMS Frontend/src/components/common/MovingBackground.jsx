import React, { useContext } from 'react'
import { motion } from 'framer-motion'
import { ThemeContext } from '../../context/ThemeContext'

const MovingBackground = ({ className = "" }) => {
  const { theme } = useContext(ThemeContext)
  const isDark = theme === 'dark'

  // Generate random particles
  const particles = Array.from({ length: 20 })

  return (
    <div className={`absolute inset-0 overflow-hidden transition-colors duration-1000 ${isDark ? 'bg-navy-deep' : 'bg-white'} ${className}`}>
      {/* Animated Mesh Gradient for Light Mode */}
      {!isDark && (
        <div className="absolute inset-0">
          <motion.div 
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-[20%] -left-[10%] w-[80%] h-[80%] bg-[radial-gradient(circle,rgba(99,102,241,0.2)_0%,transparent_70%)] blur-[100px]" 
          />
          <motion.div 
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-[20%] -right-[10%] w-[70%] h-[70%] bg-[radial-gradient(circle,rgba(244,63,94,0.1)_0%,transparent_70%)] blur-[120px]" 
          />
        </div>
      )}

      {/* Star Particles */}
      <div className="absolute inset-0 z-0">
        {particles.map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * 100 + '%', 
              y: Math.random() * 100 + '%',
              opacity: Math.random() * 0.5 + 0.1,
              scale: Math.random() * 0.5 + 0.5
            }}
            animate={{
              y: [null, '-=20px', '+=20px'],
              opacity: [null, 0.8, 0.3],
            }}
            transition={{
              duration: Math.random() * 5 + 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className={`absolute w-1 h-1 rounded-full shadow-sm ${isDark ? 'bg-primary shadow-primary/50' : 'bg-slate-400 opacity-20'}`}
          />
        ))}
      </div>

      {/* Dynamic Orbs */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          x: ['-10%', '10%', '-10%'],
          y: ['-5%', '5%', '-5%'],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 ${isDark ? 'bg-primary/50' : 'bg-indigo-400'}`}
      />
      
      <motion.div
        animate={{
          scale: [1, 1.6, 1],
          x: ['5%', '-5%', '5%'],
          y: ['5%', '-5%', '5%'],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`absolute bottom-[-10%] -right-10 w-[600px] h-[600px] rounded-full blur-[140px] opacity-10 ${isDark ? 'bg-primary/30' : 'bg-slate-500'}`}
      />

      {/* Central Glow */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full ${isDark ? 'bg-[radial-gradient(circle_at_center,rgba(245,195,0,0.05)_0%,transparent_70%)]' : 'bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.03)_0%,transparent_70%)]'}`} />

      {/* Grid line effect */}
      <div className={`absolute inset-0 bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] ${isDark ? 'bg-[linear-gradient(rgba(245,195,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(245,195,0,0.03)_1px,transparent_1px)]' : 'bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)]'}`}></div>

      {/* Grain/Noise */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light pointer-events-none" />
    </div>
  )
}

export default MovingBackground
