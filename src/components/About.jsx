import { Calendar, MapPin } from 'lucide-react'
import { education, hackathons, profile, projects } from '../data/portfolio'
import SectionHeading from './SectionHeading'

export default function About() {
  return (
    <section id="about" className="portfolio-section about-me" aria-labelledby="about-title">
      <SectionHeading number="01" label="IDENTITY" id="about-title" title="About" accent="Me." />
      <div className="about-layout">
        <figure className="about-portrait">
          <img src={profile.photo} alt={profile.name} loading="lazy" decoding="async" width="600" height="750" />
          <figcaption><span>{profile.name}</span><small>{profile.location}, India</small></figcaption>
        </figure>
        <div className="about-text">
          <p className="bio-copy">{profile.bio}</p>
          <div className="identity-details">
            <div><h3>IDENTITY</h3><p><Calendar size={16} aria-hidden="true" /><span>DOB: {profile.dob}</span></p><p><MapPin size={16} aria-hidden="true" /><span>Location: {profile.location}</span></p></div>
            <div><h3>LANGUAGES</h3><ul>{profile.languages.map(language => <li key={language.name}><span>{language.name}</span><small>{language.level}</small></li>)}</ul></div>
          </div>
          <dl className="about-stat-row">
            <div><dt>Academic standing</dt><dd>{education[0].stat}</dd></div>
            <div><dt>Featured projects</dt><dd>{String(projects.length).padStart(2, '0')}</dd></div>
            <div><dt>Hackathon highlights</dt><dd>{String(hackathons.length).padStart(2, '0')}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
