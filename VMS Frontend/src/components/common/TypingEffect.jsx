import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TypingEffect = ({ text, speed = 50, delay = 0, className = "", pauseDuration = 3000 }) => {
  const [displayText, setDisplayText] = useState('')
  const [isTyping, setIsTyping] = useState(true)

  useEffect(() => {
    let timeout
    let interval

    const startTyping = () => {
      let i = 0
      setDisplayText('')
      setIsTyping(true)
      
      interval = setInterval(() => {
        setDisplayText(text.substring(0, i + 1))
        i++
        if (i === text.length) {
          clearInterval(interval)
          setIsTyping(false)
          // Pause and then restart
          timeout = setTimeout(() => {
            startTyping()
          }, pauseDuration)
        }
      }, speed)
    }

    const initialDelay = setTimeout(() => {
      startTyping()
    }, delay)

    return () => {
      clearTimeout(initialDelay)
      clearTimeout(timeout)
      clearInterval(interval)
    }
  }, [text, speed, delay, pauseDuration])

  return (
    <div className={`inline-flex items-center min-h-[1.5em] ${className}`}>
      <span className="relative">
        {displayText}
        {isTyping && (
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="ml-1 inline-block w-1 h-5 bg-primary align-middle"
          />
        )}
      </span>
    </div>
  )
}

export default TypingEffect
