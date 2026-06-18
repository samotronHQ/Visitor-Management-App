import React from 'react'

const Badge = ({ children, status, className = '', ...props }) => {
  const getStyles = () => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'success':
        return 'bg-green-500/10 text-green-500 border-green-500/20'
      case 'rejected':
      case 'error':
        return 'bg-red-500/10 text-red-500 border-red-500/20'
      case 'pending':
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
      case 'blacklisted':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20'
      case 'active':
      case 'inside':
        return 'bg-primary/10 text-primary border-primary/20 animate-pulse'
      default:
        return 'bg-slate-500/10 text-slate-500 border-slate-500/20'
    }
  }

  return (
    <span 
      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getStyles()} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}

export default Badge
