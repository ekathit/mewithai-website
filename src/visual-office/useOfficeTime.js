import { useEffect, useMemo, useState } from 'react'
import { formatOfficeClock, resolveTimeOfDay } from './timeOfDay'

const nextMinuteDelay = (date = new Date()) => {
  const seconds = date.getSeconds()
  const milliseconds = date.getMilliseconds()
  return Math.max(1000, ((60 - seconds) * 1000) - milliseconds)
}

export function useOfficeTime() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let intervalId
    let timeoutId

    const startMinuteTicker = () => {
      setNow(new Date())
      intervalId = window.setInterval(() => setNow(new Date()), 60000)
    }

    timeoutId = window.setTimeout(startMinuteTicker, nextMinuteDelay(new Date()))

    return () => {
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [])

  return useMemo(() => ({
    now,
    clock: formatOfficeClock(now),
    timeOfDay: resolveTimeOfDay(now),
  }), [now])
}
