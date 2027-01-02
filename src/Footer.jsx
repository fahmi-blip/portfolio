import { usePreferences } from './Preferences'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react'
import { profile } from './content'
import { usePixelSignature } from './usePixelSignature'
import './footer.css'

const stickers = [
  <g fill="var(--sky)">
    <circle cx="40" cy="40" r="34" />
    <ellipse cx="40" cy="40" rx="17" ry="34" />
    <path fill="none" d="M6 40h68M12 21q28 12 56 0M12 59q28-12 56 0M40 6v68" />
  </g>,
  <path fill="#ffe598" d="M47 3 12 44l24 1-6 31 39-47-26 3Z" />,
  <g fill="var(--cream)">
    <rect x="4" y="12" width="72" height="56" rx="9" />
    <path d="M4 27h72M14 20h1m6 0h1m6 0h1" />
    <path stroke="var(--petrol)" strokeWidth="4" fill="none" d="m28 38-10 9 10 9m24-18 10 9-10 9M44 35 36 59" />
  </g>,
  <g>
    <circle cx="40" cy="40" r="34" fill="#ffce95" />
    <path strokeWidth="5" d="M30 26v10m20-10v10M22 46c5 20 31 20 36 0" />
  </g>,
  <g>
    <path fill="var(--sky)" d="M20 21 69 41 49 48 62 66 50 74 37 54 25 69Z" />
    <path strokeWidth="4" d="M15 12 10 5m18 7 4-8M11 25l-8 2" />
  </g>,
  <path fill="var(--cream)" d="M40 3Q44 34 76 40 44 45 40 77 34 45 4 40 34 34 40 3Z" />,
]

// Reuse a fixed set of stamps so mouse movement never re-renders the footer.
function useStickerTrail(panel, signature) {
  useEffect(() => {
    const card = panel.current
    const name = signature.current
    const stamps = card.querySelectorAll('.footer-sticker')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let last, target, frame, index = 0

    function stamp(x, y) {
      const sticker = stamps[index % stamps.length]
      const angle = (index % 2 ? -1 : 1) * (7 + Math.random() * 12)
      sticker.getAnimations().forEach(animation => animation.cancel())
      sticker.style.translate = `calc(${x}px - 50%) calc(${y}px - 50%)`
      sticker.style.zIndex = ++index
      sticker.animate([
        { opacity: 0, scale: .6, rotate: (angle * 2) + 'deg' },
        { opacity: 1, scale: 1.06, rotate: angle + 'deg', offset: .12 },
        { opacity: 1, scale: 1, rotate: angle + 'deg', offset: .48 },
        { opacity: 0, scale: .28, rotate: (-angle / 2) + 'deg', transform: 'translateY(-12px)' },
      ], { duration: 650 })
    }

    // Fill gaps between pointer events at a fixed distance, even during fast swipes.
    function draw() {
      frame = null
      const box = card.getBoundingClientRect()
      const x = target.x - box.left
      const y = target.y - box.top
      const step = stamps[0].clientWidth * .72
      if (!last) {
        stamp(x, y)
        last = { x, y }
        return
      }
      const dx = x - last.x
      const dy = y - last.y
      const distance = Math.hypot(dx, dy)
      const count = Math.floor(distance / step)
      if (!count) return
      for (let i = Math.max(1, count - stamps.length + 1); i <= count; i++) {
        const fraction = i * step / distance
        stamp(last.x + dx * fraction, last.y + dy * fraction)
      }
      last = { x: last.x + dx * count * step / distance, y: last.y + dy * count * step / distance }
    }

    function move(event) {
      if (reduced.matches || (event.pointerType === 'touch' && event.type === 'pointermove')) return
      if (event.target.closest('a, button, .footer-email, .footer-signature')) return reset()
      target = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = null
      last = null
    }

    function clearTrail() {
      reset()
      stamps.forEach(stamp => stamp.getAnimations().forEach(animation => animation.cancel()))
    }

    name.addEventListener('pointerenter', clearTrail)
    card.addEventListener('pointermove', move)
    card.addEventListener('pointerdown', move)
    card.addEventListener('pointerleave', reset)
    card.addEventListener('pointercancel', reset)
    return () => {
      reset()
      name.removeEventListener('pointerenter', clearTrail)
      card.removeEventListener('pointermove', move)
      card.removeEventListener('pointerdown', move)
      card.removeEventListener('pointerleave', reset)
      card.removeEventListener('pointercancel', reset)
    }
  }, [panel, signature])
}

function EmailContact() {
  const { t } = usePreferences()
  const [copyStatus, setCopyStatus] = useState('')
  useEffect(() => {
    if (!copyStatus) return
    const timer = setTimeout(() => setCopyStatus(''), 2500)
    return () => clearTimeout(timer)
  }, [copyStatus])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('Copied!')
    } catch {
      setCopyStatus('Select the email to copy it')
    }
  }

  return (
    <div className="footer-contact">
      <h2>{t('Let’s work together.')}</h2>
      <div className="footer-email">
        <span>{profile.email}</span>
        <button onClick={copyEmail} aria-label={t('Copy email address')} title={t('Copy email address')}>
          {copyStatus === 'Copied!' ? <Check size={18} /> : <Copy size={18} />}
        </button>
        <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.name}`}>
          <span>{t('Say hello')}</span><ArrowUpRight size={19} />
        </a>
        <span role="status">{t(copyStatus)}</span>
      </div>
    </div>
  )
}

export function Footer({ onBackToTop }) {
  const { t } = usePreferences()
  const panel = useRef(null)
  const signature = useRef(null)
  useStickerTrail(panel, signature)
  usePixelSignature(signature)

  return (
    <footer id="contact" tabIndex={-1} ref={panel}>
      <div className="wrap">
        <EmailContact />
        <div className="footer-signature" ref={signature}>
          <p>
            <span className="signature-letters">{profile.name}<i aria-hidden="true" /></span>
            <span className="signature-dot" aria-hidden="true" />
          </p>
          <canvas className="signature-pixels" aria-hidden="true" />
        </div>
        <div className="footer-bottom">
          <div className="footer-social">
            <a href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer"><Github /></a>
            <a href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin /></a>
            <a href={`mailto:${profile.email}`} aria-label="Email"><Mail /></a>
          </div>
          <small>© 2026 {profile.name}</small>
          <a className="footer-top" href="#top" onClick={onBackToTop} aria-label={t('Back to top')} title={t('Back to top')}>
            <ArrowUp size={21} aria-hidden="true" />
          </a>
        </div>
        <div className="footer-trail" aria-hidden="true">
          {stickers.map((art, i) => (
            <svg key={i} className="footer-sticker" viewBox="0 0 80 80">{art}</svg>
          ))}
        </div>
      </div>
    </footer>
  )
}
