import { usePreferences } from './Preferences'
import { useEffect, useLayoutEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { About, Header } from './About'
import { Opening } from './Opening'
import { Footer } from './Footer'
import { Process } from './Process'
import { CaseStudy, Projects } from './Projects'
import { Experience, Education, Records, Resume } from './History'
import { profile, projects } from './content'

function goToTop(event) {
  if (!location.hash.startsWith('#/')) return
  event.preventDefault()
  const main = document.getElementById('top')
  main.scrollIntoView()
  main.focus({ preventScroll: true })
}

const pages = {
  experience: <Experience full />,
  projects: <Projects full />,
  achievements: <Records name="Achievements" full />,
  certifications: <Records name="Certifications" full />,
  resume: <Resume />,
}

export default function App() {
  const { t } = usePreferences()
  const [hash, setHash] = useState(window.location.hash)
  const [slug, id] = hash.startsWith('#/') ? hash.slice(2).split('/') : []
  const page = Object.hasOwn(pages, slug) ? slug : null
  const project = page === 'projects' && projects.find(item => item.id === id)
  const route = page ? hash : ''

  useLayoutEffect(() => {
    const label = project?.title || (page ? t(page[0].toUpperCase() + page.slice(1)) : 'Software Engineer')
    document.title = `${profile.name} — ${label}`
  }, [page, project, t])

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    if (page || target) document.querySelector('main').focus({ preventScroll: true })

    const elements = document.querySelectorAll('.reveal')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.remove('waiting')
        observer.unobserve(entry.target)
      }
    })
    for (const el of elements) {
      if (el.getBoundingClientRect().top >= window.innerHeight) {
        el.classList.add('waiting')
        observer.observe(el)
      }
    }
    return () => observer.disconnect()
  }, [route])

  return (
    <>
      <Opening />
      <a className="skip" href="#top" onClick={goToTop}>{t('Skip to content')}</a>
      <Header page={page === 'resume' ? 'about' : page} />
      <main id="top" tabIndex={-1} key={route}>
        {page ? (
          <div className="subpage">
            <div className="wrap back-row">
              <a className="text-link" href={project ? '#/projects' : page === 'resume' ? '#about' : '#' + page}>
                <ArrowLeft size={18} />{t(project ? 'All projects' : 'Back to portfolio')}
              </a>
            </div>
            {project ? <CaseStudy project={project} /> : pages[page]}
          </div>
        ) : (
          <>
            <About />
            <Experience />
            <Process />
            <Projects />
            <Records name="Achievements" />
            <Records name="Certifications" />
            {/* <Education /> */}
          </>
        )}
      </main>
      <Footer onBackToTop={goToTop} />
    </>
  )
}
