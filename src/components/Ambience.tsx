import { useRef, useState } from 'react'

export default function Ambience() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  function toggle() {
    const el = audio.current
    if (!el) return
    if (playing) el.pause()
    else el.play()
    setPlaying(!playing)
  }

  return (
    <div className='mb-3 rounded-2xl border border-cream/10 bg-cream/5 p-4'>
      <p className='mb-2 text-[13px] font-semibold uppercase tracking-widest text-muted'>Ambience</p>
      <div className='flex items-center gap-3'>
        <button
          onClick={toggle}
          aria-label={playing ? 'Pause rain sounds' : 'Play rain sounds'}
          className='grid size-10 place-items-center rounded-full bg-gold text-espresso'
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <span className='text-sm font-semibold'>Rain on the window</span>
      </div>
      <audio ref={audio} src='/sounds/rain.mp3' loop />
    </div>
  )
}