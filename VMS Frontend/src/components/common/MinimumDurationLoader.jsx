import React, { useState, useEffect } from 'react'
import LoadingSpinner from './LoadingSpinner'

const MinimumDurationLoader = ({ children, minDuration = 1000 }) => {
  const [isDone, setIsDone] = useState(false)
  const [isFadingOut, setIsFadingOut] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsFadingOut(true)
      // Allow some time for fade out animation if needed
      setTimeout(() => setIsDone(true), 400)
    }, minDuration)

    return () => clearTimeout(timer)
  }, [minDuration])

  if (isDone) return children

  return (
    <div className={`transition-opacity duration-400 ${isFadingOut ? 'opacity-0' : 'opacity-100'}`}>
      <LoadingSpinner fullScreen />
    </div>
  )
}

export default MinimumDurationLoader
