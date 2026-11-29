import { useEffect, useState } from 'react'

export default function Home() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const hour = now.getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : hour < 22 ? 'Still up?' : 'Good night'

  return (
    <div>
      <p className="text-muted">
        {now.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>
      <h1 className="font-display text-4xl font-semibold mt-1">{greeting}</h1>
      <p className="font-display text-6xl mt-6 text-gold">
        {now.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}
      </p>
    </div>
  )
}