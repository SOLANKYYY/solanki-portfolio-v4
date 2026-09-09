import { ArrowUpRight, Github, Linkedin, Mail, Send } from 'lucide-react'
import { contact, profile } from '../data/portfolio'

export default function Contact({ onMessage }) {
  return (
    <section id="contact" className="contact-finale" aria-labelledby="contact-title">
      <div className="contact-finale-inner">
        <p className="section-kicker">06 / LET’S CONNECT</p>
        <h2 id="contact-title">Have an idea?<br /><em className="metallic-text">Let’s build it.</em></h2>
        <p className="contact-invitation">{contact.tagline}</p>
        <div className="contact-cta-row">
          <button type="button" className="primary-button" onClick={onMessage} aria-haspopup="dialog"><Send size={17} aria-hidden="true" /> Send a Message</button>
          <a className="secondary-button" href={'mailto:' + profile.email}><Mail size={17} aria-hidden="true" /> Email Me</a>
        </div>
        <a className="contact-address" href={'mailto:' + profile.email}>{profile.email}<ArrowUpRight size={20} aria-hidden="true" /></a>
        <div className="contact-social-row">
          <a href={profile.socials.github} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden="true" /> LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
          <a href={profile.socials.twitter} target="_blank" rel="noreferrer">X / Twitter <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
        <footer className="portfolio-footer"><span>© {new Date().getFullYear()} {profile.name}</span><span>{profile.location}, India</span><a href="#hero">Back to top ↑</a></footer>
      </div>
    </section>
  )
}
