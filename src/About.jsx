import { usePreferences, PreferenceControls } from './Preferences'
import { ArrowDown, ArrowUpRight, CodeXml, Globe } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { profile } from './content'
import { useLanyard } from './useLanyard'

export const navigation = ['About', 'Experience', 'Projects', 'Achievements', 'Certifications']

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
      <use href="/mark.svg?v=fs#fs" />
    </svg>
  )
}

function Links({ current, onNavigate }) {
  const { t } = usePreferences()
  return navigation.map((item, index) => {
    const id = item.toLowerCase()
    return (
      <a key={id} href={`#${id}`} style={{ '--link-index': index }} aria-current={current === id ? 'location' : undefined} onClick={onNavigate}>
        {t(item)}
      </a>
    )
  })
}

export function Header({ page }) {
  const { t } = usePreferences()
  const [active, setActive] = useState('about')
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  const menuButton = useRef(null)

  useEffect(() => {
    if (page) return
    const sections = navigation.map(name => document.getElementById(name.toLowerCase())).filter(Boolean)
    function update() {
      const current = sections.findLast(el => el.getBoundingClientRect().top <= window.innerHeight * 0.36)
      setActive(current?.id || 'about')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [page])

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!header.current.contains(event.target)) setOpen(false)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const close = () => setOpen(false)
  function showContact(event) {
    close()
    if (!page) return
    event.preventDefault()
    document.getElementById('contact').scrollIntoView()
    document.getElementById('contact').focus({ preventScroll: true })
  }
  return (
    <header ref={header} className="header">
      <div className="dock">
        <nav className="desktop-links" aria-label={t('Main')}>
          <Links current={page || active} onNavigate={close} />
        </nav>
        <button className="menu-toggle" ref={menuButton} aria-label="Menu" aria-expanded={open} aria-controls="mobile-links" onClick={() => setOpen(!open)}>
          <svg className="menu-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18" />
            <path d="M3 12h18" />
            <path d="M3 18h18" />
          </svg>
        </button>
        <div className="dock-cta">
          <a href="#contact" className="pill" onClick={showContact}>
            <span>{t('Let’s talk')}</span><span><ArrowUpRight aria-hidden="true" /></span>
          </a>
        </div>
        <PreferenceControls />
      </div>
      <nav className="mobile-links" id="mobile-links" aria-label={t('Mobile')} aria-hidden={!open} inert={!open}>
        <Links current={page || active} onNavigate={close} />
      </nav>
    </header>
  )
}

function Portrait() {
  const { t } = usePreferences()
  const { card, strap } = useLanyard()
  return (
    <div className="portrait">
      <svg className="lanyard" ref={strap} viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id="clasp" x2="1" y2=".3">
            <stop stopColor="#758c96" />
            <stop offset=".3" stopColor="#f5faff" />
            <stop offset=".62" stopColor="#93a9b1" />
            <stop offset=".82" stopColor="#fff" />
            <stop offset="1" stopColor="#6b818d" />
          </linearGradient>
        </defs>
        {['left', 'right'].map(side => (
          <g key={side} fill="none" stroke="var(--navy)" strokeWidth="9">
            <path id={`strap-${side}`} />
            <use href={`#strap-${side}`} stroke="var(--petrol)" strokeWidth="8" />
            <use href={`#strap-${side}`} stroke="var(--sky)" strokeWidth="7" strokeDasharray=".16 .62" opacity=".46" />
            <use href={`#strap-${side}`} stroke="var(--cream)" strokeWidth="1.4" strokeDasharray="4 5" opacity=".8" />
          </g>
        ))}
        <g className="lanyard-clasp" transform="translate(50 -10)">
          <rect x="-6" y="-9" width="12" height="11" rx="3" fill="none" stroke="#58717b" strokeWidth="2.2" />
          <rect x="-6" y="-9" width="12" height="11" rx="3" fill="none" stroke="url(#clasp)" strokeWidth="1.7" />
          <rect x="-6.8" y="-13" width="13.6" height="6" rx="1.4" fill="url(#clasp)" />
        </g>
      </svg>
      <button type="button" ref={card} className="id-card" title={t('Drag and release to swing')}>
        <span className="id-band" aria-hidden="true">
          <Mark />
          <span className="id-clip" />
          <CodeXml />
        </span>
        <img className="id-photo" src={profile.photo} alt="" draggable={false} fetchPriority="high" />
        <span className="id-details">
          <strong>{profile.name}</strong>
          <span className="id-role" lang="en">{profile.role}</span>
          <span className="id-location">
            <Globe aria-hidden="true" /> {profile.location}
          </span>
        </span>
        <span className="sr-only">{t('Swing ID card')}</span>
      </button>
    </div>
  )
}

export function About() {
  const { t } = usePreferences()
  const words = profile.role.split(' ')
  const accent = words.pop()
  return (
    <section id="about" className="hero wrap" aria-labelledby="hero-title">
      <div className="intro">
        {/* {profile.availability && <p className="availability mono"><span />{profile.availability}</p>} */}
        <h1 id="hero-title">
          <span className="greeting">{t('Hi, I’m')} {profile.firstName}.</span>{' '}
          <span className="role" lang="en">{words.join(' ')} <span className="highlight">{accent}
            <svg viewBox="0 0 360 34" preserveAspectRatio="none" aria-hidden="true">
              <path fill="currentColor" d="M1 21C73 7 231 -5 326 5L352 10L344 14L359 20L320 18Q117 14 6 33L10 28L0 28Z" />
            </svg>
          </span></span>
        </h1>
        <p className="intro-text">{t(profile.intro)}</p>
        <div className="actions">
          <a className="pill resume-link" href={profile.resumeUrl || '#/resume'} {...(profile.resumeUrl && { target: '_blank', rel: 'noopener' })}>
            <span>{t('View resume')}</span><span><ArrowUpRight aria-hidden="true" /></span>
          </a>
          <a className="text-link" href="#projects">{t('View projects')} <ArrowDown size={19} aria-hidden="true" /></a>
        </div>
      </div>
      <Portrait />
    </section>
  )
}
