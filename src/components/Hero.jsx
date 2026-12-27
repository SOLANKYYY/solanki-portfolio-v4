import OrbitalScene from './OrbitalScene'
import { ArrowDown, Download, Github, Linkedin, Mail, MapPin } from 'lucide-react'
import { profile } from '../data/portfolio'

export default function Hero({ paused }) {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="landscape" aria-hidden="true" />
      <OrbitalScene paused={paused} />
      <div className="hero-copy">
        <p className="availability"><i />Open to opportunities</p>
        <h1 id="hero-title">Om<br/>Solanki<span>.</span></h1>
        <p className="role">AI/ML Engineer <span>&amp;</span> Full-Stack Developer</p>
        <div className="actions">
          <a href="#projects" className="primary-button">View projects <ArrowDown size={17} /></a>
          <a href={profile.resume} className="secondary-button" download="Solanki_Om_Narendra_CV.pdf">Résumé <Download size={17} /></a>
        </div>
      </div>
      <div className="hero-foot">
        <div className="socials">
          <a href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github /></a>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin /></a>
          <a href={'mailto:' + profile.email} aria-label="Email Om"><Mail /></a>
          <span><MapPin size={14} />{profile.location}, IN</span>
        </div>
      </div>
    </section>
  )
}
