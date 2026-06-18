import React from 'react'

const LoadingSpinner = ({ fullScreen = false, showText = true, size = 'md', className = '' }) => {
  const isSmall = size === 'sm'
  
  const content = (
    <div className={`flex flex-col items-center justify-center ${showText ? 'p-8' : ''} ${className}`}>
      <div 
        className="loader" 
        style={isSmall ? { transform: 'scale(0.4)', height: '40px', width: '30px', marginBottom: '-20px' } : {}}
      >
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__ball"></div>
      </div>
      {showText && (
        <p className={`${isSmall ? 'mt-2 text-[10px]' : 'mt-8 text-xs'} font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest animate-pulse`}>
          Processing...
        </p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm animate-fade-in">
        {content}
      </div>
    )
  }

  return content
}

export default LoadingSpinner
