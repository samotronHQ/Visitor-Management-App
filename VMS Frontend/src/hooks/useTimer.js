import { useState, useEffect } from 'react'

const useTimer = (checkInTimeISO) => {
  const [elapsed, setElapsed] = useState('00:00:00')

  useEffect(() => {
    if (!checkInTimeISO) return

    const checkIn = new Date(checkInTimeISO)
    const update = () => {
      const now = new Date()
      const diff = Math.floor((now - checkIn) / 1000)
      if (diff < 0) {
        setElapsed('00:00:00')
        return
      }
      const h = Math.floor(diff / 3600)
      const m = Math.floor((diff % 3600) / 60)
      const s = diff % 60
      setElapsed(
        `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
      )
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [checkInTimeISO])

  return elapsed
}

export default useTimer
