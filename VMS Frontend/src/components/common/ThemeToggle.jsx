import React, { useContext } from 'react'
import { motion } from 'framer-motion'
import { MdLightMode, MdDarkMode } from 'react-icons/md'
import { ThemeContext } from '../../context/ThemeContext'

const ThemeToggle = () => {
  const { theme, toggleTheme } = useContext(ThemeContext)

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all duration-300"
      aria-label="Toggle Theme"
    >
      <motion.div
        key={theme}
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 10, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {theme === 'dark' ? (
          <MdLightMode className="text-xl" />
        ) : (
          <MdDarkMode className="text-xl text-gray-400 group-hover:text-gray-900" />
        )}
      </motion.div>
    </button>
  )
}

export default ThemeToggle
