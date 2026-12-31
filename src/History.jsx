import { ArrowRight, ArrowUpRight, Award, Plus, Printer, Trophy } from 'lucide-react'
// import { Mark } from './About'
import { achievements, certifications, education, experience, profile } from './content'

// const labels = {
//   Experience: 'Career path',
//   Achievements: 'Recognition',
//   Certifications: 'Credentials',
//   Education: 'Academic background',
// }

function Section({ name, full, hasMore, children }) {
  const id = name.toLowerCase()
  const Title = full ? 'h1' : 'h2'
  return (
    <section id={id} className="section wrap" aria-labelledby={id + '-title'}>
      <div className="section-heading reveal">
        <div>
          <Title id={id + '-title'}>{name}</Title>
        </div>
        {hasMore && !full &&
          <a className="text-link" href={`#/${id}`}>View all <span className="sr-only">{id}</span><ArrowRight size={18} /></a>
        }
      </div>
      {children}
    </section>
  )
}

function Timeline({ items, full }) {
  return items.map(entry => (
    <div className="timeline-row reveal" key={entry.date}>
      <span className="date">{entry.date}</span>
      <div>
        <h3>{entry.title}</h3>
        <p>{entry.company}</p>
        <p className="location">{entry.location}</p>
        {full && entry.description && <p className="details">{entry.description}</p>}
      </div>
    </div>
  ))
}

export function Experience({ full }) {
  return (
    <Section name="Experience" full={full}>
      <Timeline items={full ? experience : experience.slice(0, 3)} full={full} />
    </Section>
  )
}

export function Education() {
  return <Section name="Education"><Timeline items={education} /></Section>
}

function Record({ item, featured, isAward }) {
  const Icon = isAward ? Trophy : Award
  const original = item.url || item.certificate
  return (
    <details className={`record reveal${featured ? ' featured' : ''}`}>
      <summary>
        <span className="date">{item.date}</span>
        {featured && (item.certificate ? (
          <span className="record-art certificate">
            <img src={item.certificate} alt="" loading="lazy" />
          </span>
        ) : (
          <span className={`record-art ${isAward ? 'gold' : 'mist'}`}><Icon size={34} strokeWidth={1.55} /></span>
        ))}
        <span className="record-label">
          <strong>{item.title}</strong>
          <span>{item.issuer}</span>
          {featured && <span className="record-link mono">View {isAward ? 'award' : 'credential'} <ArrowUpRight size={15} /></span>}
        </span>
        <Plus className="plus" size={20} />
      </summary>
      <div className="details">
        {item.details && <p>{item.details}</p>}
        {item.credentialId && <p>Credential ID <span className="credential-id">{item.credentialId}</span></p>}
        {item.expires && <p>Expires {item.expires}</p>}
        {item.certificate && <img src={item.certificate} alt={`${item.issuer} certificate for ${profile.name} — ${item.title}`} loading="lazy" />}
        {original && <a className="text-link" href={original} target="_blank" rel="noreferrer">{item.linkLabel || 'Open original'} <ArrowUpRight size={16} /></a>}
      </div>
    </details>
  )
}

export function Records({ name, full }) {
  const isAward = name === 'Achievements'
  const items = isAward ? achievements : certifications
  const featured = items.slice(0, isAward ? 2 : 1)
  const others = items.slice(featured.length)
  const visibleOthers = full ? others : others.slice(0, 2)
  if (!items.length) return <Section name={name} full><p>Nothing to share yet.</p></Section>
  return (
    <Section name={name} full={full} hasMore={others.length > visibleOthers.length}>
      <h3 className="category mono">{isAward ? 'Featured awards' : 'Latest certification'}</h3>
      {featured.map(item => <Record key={item.title} item={item} featured isAward={isAward} />)}
      {visibleOthers.length > 0 && <h3 className="category mono">{isAward ? 'Other achievements' : 'Other certifications'}</h3>}
      {visibleOthers.map(item => <Record key={item.title} item={item} isAward={isAward} />)}
    </Section>
  )
}

export function Resume() {
  return (
    <article className="resume wrap">
      <div className="resume-title">
        <div><h1>{profile.name}</h1><p>{profile.role}</p></div>
        <button className="pill" onClick={() => window.print()}><span>Print / Save PDF</span><span><Printer /></span></button>
      </div>
      <p>{profile.location} · <a href={`mailto:${profile.email}`}>{profile.email}</a></p>
      <p>{profile.intro}</p>
      <h2>Experience</h2>
      <Timeline items={experience} full />
      <h2>Education</h2>
      <Timeline items={education} />
      <h2>Skills</h2>
      <p>{profile.skills.join(' · ')}</p>
      <h2>Selected awards and certifications</h2>
      {[achievements[0], certifications[0]].filter(Boolean).map(item => <p key={item.title}>{item.title} · {item.issuer} · {item.date}</p>)}
    </article>
  )
}
