import React from 'react'
import { motion } from 'framer-motion'

const ActionButton = ({ 
  children, 
  onClick, 
  isLoading = false, 
  disabled = false, 
  type = 'button',
  className = '',
  variant = 'primary', // 'primary', 'danger', 'outline', 'dark'
  size = 'md' // 'sm', 'md', 'lg'
}) => {
  const baseStyles = "relative font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 overflow-hidden"
  
  const variants = {
    primary: "bg-primary hover:bg-yellow-500 text-navy-deep shadow-lg shadow-primary/20",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20",
    outline: "bg-transparent border-2 border-primary/30 hover:border-primary text-primary hover:bg-primary/5",
    dark: "bg-slate-900 hover:bg-black text-white border border-white/10",
    ghost: "bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10"
  }

  const sizes = {
    sm: "h-10 px-4 rounded-xl text-[9px]",
    md: "h-14 px-8 rounded-2xl text-[10px]",
    lg: "h-16 px-10 rounded-[1.25rem] text-xs"
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isLoading || disabled}
      className={`
        ${baseStyles} 
        ${variants[variant]} 
        ${sizes[size]} 
        ${isLoading ? 'cursor-wait opacity-80' : ''}
        ${disabled && !isLoading ? 'opacity-40 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {isLoading ? (
        <>
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin absolute"></div>
          <span className="opacity-0">{children}</span>
        </>
      ) : (
        <span className="relative z-10">{children}</span>
      )}
      
      {/* Gloss effect on hover */}
      {!disabled && !isLoading && (
        <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity pointer-events-none"></div>
      )}
    </button>
  )
}

export default ActionButton
