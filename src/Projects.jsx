import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { profile, projects } from './content'
import { Mark } from './About'

function Preview({ project, index }) {
  const url = project.images?.[index]
  return (
    <span className="preview" role="img" aria-label={project.alt[index]} style={
      url ? { backgroundImage: `url("${url}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
          : { backgroundPosition: `${index * 50}% ${project.row * 100 / 3}%` }
    } />
  )
}

function Folder({ project, reveal }) {
  return (
    <a className={reveal ? 'project-card reveal' : 'project-card'} href={`#/projects/${project.id}`} aria-label={`View ${project.title} case study`}>
      <div className="folder" aria-hidden="true">
        <div className="folder-back" />
        {[0, 1, 2].map(i => (
          <div className={`print print-${i}`} key={i}><Preview project={project} index={i} /></div>
        ))}
        <div className="folder-front">
          <div className="glass">
            <div className="reflection">
              {[0, 1, 2].map(index => <Preview key={index} project={project} index={index} />)}
            </div>
            <strong>{project.title}</strong>
            <span>{project.subtitle}</span>
            <time>{project.year}</time>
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

export function Projects({ full }) {
  const section = useRef(null)
  const items = full ? projects : projects.slice(0, 4)
  const showcase = !full && items.length > 2
  useProjectScroll(section, showcase)

  return (
    <section id="projects" ref={section} className={showcase ? 'section wrap project-showcase' : 'section wrap'} aria-labelledby="projects-title">
      <div className="project-stage">
        <div className="project-heading reveal">
          <div>
            {/* <p className="eyebrow mono">{full ? 'Portfolio' : 'Selected work'}</p> */}
            {full ? <h1 id="projects-title">All projects</h1> : <h2 id="projects-title">Selected projects</h2>}
          </div>
          {!full && <div className="project-intro">
            {profile.projectsIntro && <p>{profile.projectsIntro}</p>}
            <a className="text-link" href="#/projects">View all projects <ArrowRight size={18} /></a>
          </div>}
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

export function CaseStudy({ project }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return (
    <article className="case wrap">
      <p className="eyebrow mono"><Mark />Case study · {project.year}</p>
      <h1>{project.title}</h1>
      <p className="case-summary">{project.subtitle}</p>
      <div className="case-gallery">
        {[0, 1, 2].map(index => <Preview key={index} project={project} index={index} />)}
      </div>
      <div className="case-body">
        <div><h2>My role</h2><p>{project.role}</p></div>
        <div>
          <h2>The problem</h2><p>{project.challenge}</p>
          <h2>The design</h2><p>{project.solution}</p>
        </div>
      </div>
      <div className="case-next">
        <a href="#/projects" className="text-link">All projects</a>
        <a href={`#/projects/${next.id}`} className="text-link">Next project <ArrowRight size={18} /></a>
      </div>
    </article>
  )
}
