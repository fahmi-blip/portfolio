import { usePreferences } from './Preferences'
import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { Mark } from './About'
import { processSteps } from './content'
import './process.css'

const illustrations = {
  research: (
    <>
      <path fill="var(--sky)" d="M46 49l7-7 23 23q6 7-1 12-5 3-10-3Z" />
      <circle cx="36" cy="34" r="27" fill="white" />
      <circle cx="36" cy="34" r="21" fill="var(--mist)" />
      <circle cx="36" cy="29" r="7" fill="white" />
      <path fill="var(--sky)" d="M22 49c2-15 26-15 28 0q-14 12-28 0Z" />
      <g className="accent">
        <path fill="white" d="M55 4h21q6 0 6 6v12q0 6-6 6H64l-10 7 1-7q-6 0-6-6V10q0-6 6-6Z" />
        <path strokeWidth="3.5" d="M58 16h.1m7 0h.1m7 0h.1" />
      </g>
      <path stroke="var(--cream)" strokeWidth="3" d="M6 59l-4 3m14 5-2 6m13-5 1 5" />
    </>
  ),
  design: (
    <>
      <g stroke="var(--cream)" strokeWidth="3">
        <path d="M22 19h16m-5-5 5 5-5 5M60 31v12m-5-5 5 5 5-5M45 59H30m5-5-5 5 5 5" />
      </g>
      <circle cx="13" cy="19" r="11" fill="var(--sky)" />
      <rect x="42" y="6" width="36" height="25" rx="5" fill="white" />
      <path d="M49 15h20m-20 7h12" />
      <path fill="var(--sky)" d="M60 43l18 16-18 16-18-16Z" />
      <path fill="none" d="M54 59l4 4 8-9" />
      <rect x="3" y="49" width="23" height="20" rx="5" fill="white" />
      <path className="accent" fill="white" d="M19 60l20 9-8 2-2 8Z" />
    </>
  ),
  build: (
    <g transform="rotate(-6 42 42)">
      <rect x="5" y="13" width="73" height="55" rx="7" fill="white" />
      <rect x="10" y="28" width="63" height="35" rx="3" fill="var(--ink)" />
      <path strokeWidth="3.3" d="M14 21h.1m6 0h.1m6 0h.1" />
      <path strokeWidth="3.2" stroke="var(--cream)" fill="none" d="M31 38l-10 8 10 7m21-15 10 8-10 7m-7-18-7 21" />
      <path className="accent" fill="var(--sky)" d="M69 2l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" />
    </g>
  ),
  launch: (
    <g transform="rotate(20 42 42)">
      <path fill="white" d="M31 36Q14 43 18 64l15-9m20-19q17 7 13 28l-15-9" />
      <path className="accent" fill="var(--sky)" d="M34 57Q32 68 42 81q10-13 8-24Z" />
      <path fill="white" d="M42 2Q20 21 31 57h22Q64 21 42 2Z" />
      <path fill="var(--sky)" d="M31 54h22v6H31Z" />
      <circle cx="42" cy="30" r="8" fill="var(--sky)" />
      <path d="M35 13h14M42 44v9" />
      <path stroke="var(--cream)" strokeWidth="2.8" d="M9 27h9m-4.5-4.5v9M67 17h10m-5-5v10" />
    </g>
  ),
}

// Draw between the actual icon centers so the path also follows wrapped text.
function curve(a, b, index, narrow) {
  const start = `M ${a.x} ${a.y}`
  const dy = b.y - a.y
  const dx = b.x - a.x
  if (narrow && index === 0) return `${start} Q ${b.x} ${a.y} ${b.x} ${b.y}`
  if (!narrow && index === 2) {
    // A small loop between the flow diagram and the code window.
    const at = (x, y) => `${a.x + x * dx} ${a.y + y * dy}`
    return `${start} C ${at(0, .73)} ${at(.55, .77)} ${at(.55, .24)}
      C ${at(.55, -.08)} ${at(.28, -.04)} ${at(.39, .41)}
      C ${at(.5, .89)} ${at(1, .48)} ${at(1, 1)}`
  }
  return `${start} C ${a.x} ${a.y + dy * .61} ${b.x} ${b.y - dy * .61} ${b.x} ${b.y}`
}

function useProcessPath(track) {
  useLayoutEffect(() => {
    const container = track.current
    const items = [...container.querySelectorAll('li')]
    const paths = [...container.querySelectorAll('.process-route path')]
    const tip = container.querySelector('.process-route circle')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = window.matchMedia('(max-width: 800px)')
    let points, lengths, frame, progress

    function draw() {
      const top = container.getBoundingClientRect().top
      const end = points.at(-1).y
      const revealAt = window.innerHeight * (mobile.matches ? .96 : .74)
      const target = reduced.matches ? end : Math.min(end, Math.max(0, revealAt - top))
      progress ??= target
      const moving = !reduced.matches && Math.abs(target - progress) > .5
      progress = moving ? progress + (target - progress) * .2 : target
      paths.forEach((path, i) => {
        const start = points[i].y
        const distance = points[i + 1].y - start
        const fraction = Math.max(0, Math.min(1, (progress - start) / distance))
        path.style.strokeDashoffset = 1 - fraction
        if (items[i]) items[i].toggleAttribute('data-upcoming', fraction < .96)
        if (fraction > 0 && fraction < 1) {
          const dot = path.getPointAtLength(lengths[i] * fraction)
          tip.setAttribute('cx', dot.x)
          tip.setAttribute('cy', dot.y)
        }
      })
      tip.style.opacity = progress > 0 && progress < end ? 1 : 0
      frame = moving ? requestAnimationFrame(draw) : null
    }

    function measure() {
      const box = container.getBoundingClientRect()
      const narrow = mobile.matches
      const centers = items.map(item => {
        const icon = item.querySelector('.process-icon').getBoundingClientRect()
        return { x: icon.left + icon.width / 2 - box.left, y: icon.top + icon.height / 2 - box.top }
      })
      const middle = box.width / 2
      points = [
        { x: narrow ? -box.left : middle, y: 0 },
        ...centers,
        { x: narrow ? centers.at(-1).x : middle, y: box.height },
      ]
      paths.forEach((path, i) => path.setAttribute('d', curve(points[i], points[i + 1], i, narrow)))
      lengths = paths.map(path => path.getTotalLength())
      cancelAnimationFrame(frame)
      progress = undefined
      draw()
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [track])
}

export function Process() {
  const { t } = usePreferences()
  const track = useRef(null)
  useProcessPath(track)
  return (
    <section id="process" className="process" aria-labelledby="process-title">
      <div className="wrap process-layout">
        <div className="process-lead reveal">
          {/* <p className="eyebrow mono"><Mark />Process</p> */}
          <h2 id="process-title">{t('From user needs')}<br />{t('to a live app.')}</h2>
          <p className="process-summary">{t('I start with a task people find difficult and build a simpler way to get it done.')}</p>
          <a className="text-link" href="#projects">{t('See my projects')} <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
        <div className="process-track" ref={track}>
          <svg className="process-route" aria-hidden="true">
            {processSteps.map(step => <path key={step.id} pathLength="1" />)}
            <path pathLength="1" />
            <circle r="7" />
          </svg>
          <ol className="process-steps">
            {processSteps.map(({ id, title, description }, index) => (
              <li key={id}>
                <div className="process-icon" aria-hidden="true">
                  <svg viewBox="0 0 84 84">{illustrations[id]}</svg>
                </div>
                <div className="process-caption">
                  <span className="mono" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{t(title)}</h3>
                  <p>{t(description)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
