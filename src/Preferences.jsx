import { createContext, useContext, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { indonesian } from './indonesian'

const Preferences = createContext(null)
export const usePreferences = () => useContext(Preferences)

function remember(key, value) {
  try { localStorage.setItem(key, value) } catch { /* The selection still works for this visit. */ }
}

const english = text => text
const indonesia = text => indonesian[text] ?? text

export function PreferencesProvider({ children }) {
  const [lang, setLang] = useState(document.documentElement.lang)
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light')
  const t = lang === 'id' ? indonesia : english

  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#09181f' : '#fafaf9'
    document.querySelector('meta[name="description"]').content = t('Fahmi Syihaab’s portfolio of web development, mobile apps and UI/UX design.')
  }, [lang, theme, t])

  function chooseLanguage(next) {
    remember('portfolio-language', next)
    setLang(next)
  }

  function toggleTheme(event) {
    const next = theme === 'dark' ? 'light' : 'dark'
    remember('portfolio-theme', next)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next)
      return
    }
    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const root = document.documentElement
    root.style.setProperty('--wave-origin', `${x}px ${y}px`)
    root.style.setProperty('--wave-radius', `${Math.ceil(radius) + 2}px`)
    if (document.startViewTransition) {
      document.startViewTransition(() => flushSync(() => setTheme(next)))
    } else {
      setTheme(next)
      const wave = document.createElement('div')
      wave.className = 'theme-wave'
      document.body.append(wave)
      wave.animate([
        { clipPath: 'circle(0 at var(--wave-origin))', opacity: .8 },
        { clipPath: 'circle(var(--wave-radius) at var(--wave-origin))', opacity: 0 },
      ], { duration: 650, easing: 'ease-out' }).finished.finally(() => wave.remove())
    }
  }

  return (
    <Preferences.Provider value={{ lang, theme, t, chooseLanguage, toggleTheme }}>
      {children}
    </Preferences.Provider>
  )
}

export function PreferenceControls() {
  const { lang, theme, chooseLanguage, toggleTheme, t } = usePreferences()
  const dark = theme === 'dark'
  const modeLabel = dark ? t('Switch to light mode') : t('Switch to dark mode')
  return (
    <div className="preference-controls">
      <div className="language-switch" role="group" aria-label={t('Language')}>
        {['id', 'en'].map(code => (
          <button key={code} lang={code} type="button" aria-pressed={lang === code}
            aria-label={code === 'id' ? 'Bahasa Indonesia' : 'English'}
            onClick={() => chooseLanguage(code)}>
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <button type="button" className="theme-switch" aria-label={modeLabel} title={modeLabel} onClick={toggleTheme}>
        {dark ? <Moon size={19} fill="currentColor" /> : <Sun size={21} strokeWidth={2.25} />}
      </button>
    </div>
  )
}
