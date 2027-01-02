import { usePreferences } from './Preferences'
import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, AudioLines, Maximize2, Trophy, X } from 'lucide-react'
import { profile, projects } from './content'
import { Mark } from './About'

function ProjectBadge({ project }) {
  const { t } = usePreferences()
  if (project.award) return <span className="project-badge project-award"><Trophy aria-hidden="true" />{t(project.award)}</span>
  if (project.feature) return <span className="project-badge"><AudioLines aria-hidden="true" />{t(project.feature)}</span>
  return null
}

function Folder({ project, reveal }) {
  const { t } = usePreferences()
  const devices = project.mobile ? ['phone', 'phone', 'phone'] : ['tablet', 'laptop', 'phone']
  const images = (project.folderOrder ?? [0, 1, 2]).map(index => project.screens[index].src)
  if (project.phone) images[2] = project.phone
  const badge = project.award ?? project.feature

  return (
    <a className={reveal ? 'project-card reveal' : 'project-card'} href={`#/projects/${project.id}`}
      aria-label={`${t('Case study')} · ${project.title}${badge ? ', ' + t(badge) : ''}`}>
      <div className="folder" data-project={project.id} style={{ '--accent': project.accent }} aria-hidden="true">
        <div className="folder-back" />
        {images.map((src, i) => (
          <div className={`print print-${i}`} key={i}>
            <div className="device-scene">
              <div className={`device ${devices[i]}`}>
                <div className="device-screen"><img src={src} alt="" loading="lazy" /></div>
              </div>
            </div>
          </div>
        ))}
        <div className="folder-front">
          <div className="glass">
            <div className="reflection">
              {images.map((src, i) => <img className="preview" key={i} src={src} alt="" loading="lazy" />)}
            </div>
            <strong>{project.title}</strong>
            <span>{t(project.subtitle)}</span>
            <div className="folder-meta">
              {project.year && <time>{project.year}</time>}
              <ProjectBadge project={project} />
            </div>
            <span className="round-arrow"><ArrowRight /></span>
          </div>
        </div>
      </div>
    </a>
  )
}

function useProjectScroll(sectionRef, enabled) {
  useLayoutEffect(() => {
    if (!enabled) return
    const section = sectionRef.current
    const stage = section.querySelector('.project-stage')
    const viewport = section.querySelector('.project-window')
    const track = section.querySelector('.project-grid')
    const cards = [...track.children]
    let inView = false
    let keyboardFocus = false
    let steps = 0
    let distance = 0
    let stackTop = null
    let frame, lastTime
    let autoOffset = 0
    let scrollOffset = 0
    let resumeAt = 0

    viewport.style.setProperty('--layers', cards.length - 1)
    cards.forEach((card, index) => card.style.setProperty('--layer', index))

    // Mobile cards stick natively. Only their depth follows the scroll position.
    function renderStack() {
      const bounds = track.getBoundingClientRect()
      if (!bounds.height) return
      const progress = (stackTop - bounds.top) / (bounds.height / cards.length)
      track.style.setProperty('--stack-progress', Math.max(0, Math.min(cards.length - 1, progress)))
    }

    // Move a card to the far right only after it has fully left the viewport.
    // This keeps one link per project, even when the row loops.
    function render() {
      const start = (autoOffset + scrollOffset) % cards.length
      cards.forEach((card, index) => {
        const wrap = index < Math.floor(start) ? cards.length : 0
        card.style.setProperty('--shift', wrap - start)
      })
      const fraction = start % 1
      viewport.style.setProperty('--edge', Math.min(1, fraction * 9, (1 - fraction) * 9))
    }

    function update(time) {
      frame = 0
      if (!inView) return
      if (stackTop !== null) return renderStack()
      if (!steps) return
      const elapsed = Math.min(50, time - (lastTime ?? time))
      const progress = Math.min(1, Math.max(0, stage.offsetTop / distance))
      const target = progress * steps
      if (lastTime === undefined) scrollOffset = target
      lastTime = time

      // Retain both offsets so taking over and resuming never resets the row.
      scrollOffset += (target - scrollOffset) * (1 - Math.exp(-elapsed / 48))
      const moving = Math.abs(target - scrollOffset) > .001
      if (!moving) scrollOffset = target
      if (!moving && !keyboardFocus && time >= resumeAt) {
        autoOffset = (autoOffset + elapsed / 6500) % cards.length
      }
      render()
      if (!keyboardFocus || moving) schedule()
    }

    function schedule() {
      if (inView && (steps || stackTop !== null) && !frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      const cardStyle = getComputedStyle(cards[0])
      stackTop = cardStyle.position === 'sticky' ? parseFloat(cardStyle.top) : null
      if (stackTop === null) track.style.removeProperty('--stack-progress')
      const visible = Number(getComputedStyle(stage).getPropertyValue('--visible'))
      distance = section.clientHeight - stage.offsetHeight
      steps = visible && distance > 0 ? cards.length - visible : 0
      if (!steps) {
        // A switch to the vertical grid should restore the original card order.
        cancelAnimationFrame(frame)
        frame = 0
        lastTime = undefined
        autoOffset = scrollOffset = 0
        keyboardFocus = false
        cards.forEach(card => card.style.removeProperty('--shift'))
        viewport.style.removeProperty('--edge')
      }
      schedule()
    }

    function onScroll() {
      if (!inView) return
      if (steps) resumeAt = performance.now() + 150
      schedule()
    }

    // Tabbing to a clipped card should move the page to its place in the row.
    function showFocusedCard({ target }) {
      if (!steps || !target.matches(':focus-visible')) return
      keyboardFocus = true
      autoOffset = 0
      scrollOffset = Math.min(cards.indexOf(target), steps)
      const top = window.scrollY + section.getBoundingClientRect().top
      window.scrollTo({ top: top + scrollOffset / steps * distance, behavior: 'instant' })
      render()
    }

    function releaseFocus() {
      keyboardFocus = false
      schedule()
    }

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      lastTime = undefined
      schedule()
    })
    visibility.observe(viewport)
    const resize = new ResizeObserver(measure)
    resize.observe(stage)
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    track.addEventListener('focusin', showFocusedCard)
    track.addEventListener('focusout', releaseFocus)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', onScroll)
      track.removeEventListener('focusin', showFocusedCard)
      track.removeEventListener('focusout', releaseFocus)
    }
  }, [sectionRef, enabled])
}

const filters = ['All', 'Web Development', 'UI/UX', 'Mobile App']

export function Projects({ full }) {
  const { t } = usePreferences()
  const section = useRef(null)
  const [category, setCategory] = useState('All')
  const items = full
    ? projects.filter(project => category === 'All' || project.category === category)
    : projects.slice(0, 4)
  const showcase = !full && items.length > 2
  useProjectScroll(section, showcase)

  return (
    <section id="projects" ref={section} className={showcase ? 'section wrap project-showcase' : 'section wrap'} aria-labelledby="projects-title">
      <div className="project-stage">
        <div className="project-heading reveal">
          {full ? <h1 id="projects-title">{t('All projects')}</h1> : <h2 id="projects-title">{t('Selected projects')}</h2>}
          {full ? (
            <div className="project-filters" role="group" aria-label={t('Filter projects by category')}>
              {filters.map(filter => (
                <button type="button" key={filter} aria-pressed={category === filter}
                  onClick={() => setCategory(filter)}>
                  {t(filter)}
                </button>
              ))}
              <span className="sr-only" role="status">
                {items.length} {t(items.length === 1 ? 'project shown' : 'projects shown')}
              </span>
            </div>
          ) : (
            <div className="project-intro">
              {profile.projectsIntro && <p>{profile.projectsIntro}</p>}
              <a className="text-link" href="#/projects">{t('View all projects')} <ArrowRight size={18} /></a>
            </div>
          )}
        </div>
        <div className={showcase ? 'project-window reveal' : 'project-window'}>
          <div className="project-grid">
            {items.map(project => <Folder key={project.id} project={project} reveal={!showcase} />)}
          </div>
        </div>
      </div>
    </section>
  )
}

function ScreenshotGallery({ project }) {
  const { t } = usePreferences()
  const dialog = useRef(null)
  const [selected, setSelected] = useState(null)
  return (
    <figure className="case-visuals">
      <div className={project.portrait ? 'case-gallery mobile-screens' : 'case-gallery'}>
        {project.screens.map(screen => (
          <button type="button" key={screen.src} aria-label={`${t('Enlarge')} ${t(screen.alt)}`}
            onClick={() => {
              setSelected(screen)
              dialog.current.showModal()
            }}>
            <img src={screen.src} alt={t(screen.alt)} />
            <Maximize2 aria-hidden="true" />
          </button>
        ))}
      </div>
      <figcaption>{t(project.caption ?? 'Application screenshots with sample data')}</figcaption>
      <dialog ref={dialog} className="case-zoom" aria-label={t(selected?.alt)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}>
        <button type="button" aria-label={t('Close screenshot')} onClick={() => dialog.current.close()}><X /></button>
        {selected && <img src={selected.src} alt={t(selected.alt)} />}
      </dialog>
    </figure>
  )
}

function ProjectLink({ project }) {
  const { t } = usePreferences()
  const website = project.websiteUrl?.trim()
  const href = website || (project.repo ? `${profile.github}/${project.repo}` : project.designUrl?.trim())
  const label = website ? 'View website' : project.repo ? 'View on GitHub' : 'View design'
  const content = (
    <>
      <span>{t(label)}</span>
      <span><ArrowUpRight aria-hidden="true" /></span>
    </>
  )
  if (!href) {
    return <button type="button" className="pill" disabled title={t('Design link coming soon')}>{content}</button>
  }
  return <a className="pill" href={href} target="_blank" rel="noreferrer">{content}</a>
}

export function CaseStudy({ project }) {
  const { lang, t } = usePreferences()
  const story = project.story[lang]
  const sections = [
    ['The problem', story.problem],
    [project.teamProject ? 'Our solution' : 'My solution', story.solution],
    ['Why it helps', story.benefit],
    ['My contribution', story.contribution],
    ['Usability testing', story.testing],
  ].filter(([, text]) => text)
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return (
    <article className="case wrap">
      <p className="eyebrow mono"> {project.year ?? t(project.type)}</p>
      <div className="case-heading">
        <div className="case-title">
          <h1>{project.title}</h1>
          <ProjectBadge project={project} />
        </div>
        <ProjectLink project={project} />
      </div>
      <p className="case-summary">{story.summary}</p>
      <ScreenshotGallery project={project} />
      <div className="case-body">
        <div className="case-meta">
          <h2>{t(project.subtitle)}</h2>
          <p>{t(project.type)}</p>
          <ul className="stack-logos" aria-label={t('Tools & technologies')}>
            {project.stack.map(tool => {
              const icon = tool.toLowerCase().replace(/[. ]/g, '')
              return (
                <li key={tool} data-icon={icon} tabIndex={0}>
                  <img src={`/stack/${icon}.svg`} alt={tool} />
                  <span aria-hidden="true">{tool}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="case-details">
          {sections.map(([heading, text]) => (
            <section key={heading}>
              <h2>{t(heading)}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </div>
      <div className="case-next">
        <a href="#/projects" className="text-link">{t('All projects')}</a>
        <a href={`#/projects/${next.id}`} className="text-link">{t('Next project')} <ArrowRight size={18} /></a>
      </div>
    </article>
  )
}
