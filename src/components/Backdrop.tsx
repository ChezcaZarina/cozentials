import { useEffect, useState } from 'react'

function glow(hour: number) {
  if (hour >= 5 && hour < 11) return 'rgba(255, 214, 150, 0.14)'
  if (hour >= 11 && hour < 17) return 'rgba(232, 184, 109, 0.12)'
  if (hour >= 17 && hour < 21) return 'rgba(214, 120, 60, 0.16)'
  return 'rgba(120, 80, 50, 0.14)'
}

export default function Backdrop() {
  const [hour, setHour] = useState(new Date().getHours())

  useEffect(() => {
    const id = setInterval(() => setHour(new Date().getHours()), 60000)
    return () => clearInterval(id)
  }, [])

  const color = glow(hour)

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 -z-10 transition-all duration-1000'
      style={{
        background: `radial-gradient(900px 500px at 85% -10%, ${color}, transparent), radial-gradient(700px 500px at 0% 100%, rgba(160, 90, 50, 0.12), transparent)`,
      }}
    />
  )
}