import { usePreferences } from './Preferences'
import { useEffect, useState } from 'react'
import './opening.css'

const reducedMotion = '(prefers-reduced-motion: reduce)'
const duration = 1800
const wibHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  hourCycle: 'h23',
})

function greetingAt(hour, lang) {
  if (lang === 'id' && hour >= 15) return hour < 18 ? 'Good evening' : 'Good night'
  if (hour < 5 || hour >= 22) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function Opening() {
  const { t, lang } = usePreferences()
  const [progress, setProgress] = useState(() =>
    window.location.hash || window.matchMedia(reducedMotion).matches ? null : 0
  )
  const [hour] = useState(() => Number(wibHour.format(new Date())))
  const active = progress !== null

  useEffect(() => {
    if (!active) return

    const motion = window.matchMedia(reducedMotion)
    const finish = () => setProgress(null)
    let start, frame
    function count(now) {
      start ??= now
      const t = Math.min((now - start) / duration, 1)
      setProgress(Math.floor(100 * t * t * (3 - 2 * t)))
      if (t < 1) frame = window.requestAnimationFrame(count)
    }

    function skip(event) {
      if (event.key === 'Escape' || event.key === 'Tab') finish()
    }

    frame = window.requestAnimationFrame(count)
    // Always release the page if an animation is interrupted.
    const fallback = window.setTimeout(finish, duration + 1600)
    motion.addEventListener('change', finish)
    window.addEventListener('hashchange', finish)
    window.addEventListener('keydown', skip)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
      motion.removeEventListener('change', finish)
      window.removeEventListener('hashchange', finish)
      window.removeEventListener('keydown', skip)
    }
  }, [active])

  if (!active) return null

  return (
    <button
      type="button"
      className="opening"
      data-phase={progress === 100 ? 'revealing' : 'loading'}
      aria-label={t('Skip intro')}
      onClick={() => setProgress(null)}
      onAnimationEnd={event => {
        if (event.animationName === 'opening-rise') setProgress(null)
      }}
    >
      <span className="opening-status" aria-hidden="true">
        <span className="opening-greeting" data-local={progress >= 36}>
          <span>{t('Hello')}</span>
          <span>{t(greetingAt(hour, lang))}</span>
        </span>
        <span>{t('Loading')}</span>
        <span className="opening-percent">{progress}%</span>
        <span className="opening-track">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </span>
      </span>
    </button>
  )
}
