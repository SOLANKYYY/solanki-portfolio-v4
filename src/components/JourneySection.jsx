import { ArrowUpRight, BriefcaseBusiness, FlaskConical, GraduationCap, Trophy } from 'lucide-react'
import { education, experience, hackathons, projects } from '../data/portfolio'
import SectionHeading from './SectionHeading'

export default function JourneySection() {
  const researchHighlights = projects.filter(project => project.research)
  return (
    <section id="experience" className="portfolio-section journey-section" aria-labelledby="journey-title">
      <SectionHeading number="02" label="THE JOURNEY" id="journey-title" title="Education &" accent="Experience." />
      <div className="journey-columns">
        <div className="journey-group">
          <h3 className="journey-group-title"><GraduationCap size={21} aria-hidden="true" /> Education</h3>
          <ol className="journey-list">
            {education.map(item => <li key={item.institution}><span className="journey-dot" aria-hidden="true" />{item.period && <p className="journey-date">{item.period}</p>}<h4>{item.institution}</h4><p className="journey-org">{item.degree}</p><p className="journey-detail">{item.detail} <strong>{item.stat}</strong></p></li>)}
          </ol>
        </div>
        <div className="journey-group">
          <h3 className="journey-group-title"><BriefcaseBusiness size={21} aria-hidden="true" /> Experience</h3>
          <ol className="journey-list">
            {experience.map(item => <li key={item.title}><span className="journey-dot" aria-hidden="true" /><p className="journey-date">{item.period}</p><h4>{item.title}</h4><p className="journey-org">{item.org}</p><p className="journey-detail">{item.detail}</p></li>)}
          </ol>
        </div>
      </div>
      <div className="journey-highlights">
        <div><h3 className="journey-group-title"><Trophy size={21} aria-hidden="true" /> Hackathons</h3><div className="hackathon-cards">{hackathons.map(item => <article key={item.title}><p className="journey-date">{item.period}</p><h4>{item.title}</h4><p>{item.detail}</p></article>)}</div></div>
        <div className="research-highlights"><h3 className="journey-group-title"><FlaskConical size={21} aria-hidden="true" /> Research & experimentation</h3><div>{researchHighlights.map(project => <a key={project.title} href={project.github} target="_blank" rel="noreferrer"><span>{project.title}<small>{project.tags.join(' · ')}</small></span><ArrowUpRight size={18} aria-hidden="true" /></a>)}</div></div>
      </div>
    </section>
  )
}
