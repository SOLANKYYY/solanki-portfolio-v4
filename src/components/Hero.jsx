import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react'
import { profile } from '../data/portfolio'
import { useAnimationVisibility, useReducedMotionPreference } from '../hooks/useMotionPreferences'

const ROLES = [profile.role, 'Computer Vision Engineer', profile.roleSecondary]

function useTypewriter(active, reduced) {
  const [typing, setTyping] = useState({ index: 0, length: 0, deleting: false })
  useEffect(() => {
    if (!active || reduced) return
    const word = ROLES[typing.index]
    const atEnd = typing.length === word.length
    const delay = typing.deleting ? 28 : atEnd ? 1900 : 48
    const timer = window.setTimeout(() => {
      setTyping(previous => {
        if (!previous.deleting && previous.length === ROLES[previous.index].length) return { ...previous, deleting: true }
        if (previous.deleting && previous.length === 0) return { index: (previous.index + 1) % ROLES.length, length: 0, deleting: false }
        return { ...previous, length: previous.length + (previous.deleting ? -1 : 1) }
      })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [active, reduced, typing])
  return reduced ? ROLES[0] : ROLES[typing.index].slice(0, typing.length)
}

export default function Hero({ titleRefs, paused = false }) {
  const sectionRef = useRef(null)
  const reduced = useReducedMotionPreference()
  const active = useAnimationVisibility(sectionRef, !paused)
  const typedRole = useTypewriter(active, reduced)
  return (
    <section id="hero" ref={sectionRef} className="hero-stage" aria-labelledby="hero-title">
      <div className="hero-content">
        <p className="hero-location"><span aria-hidden="true" />{profile.location}, India · Open to opportunities</p>
        <h1 id="hero-title" className="hero-title" tabIndex={-1}>
          <span ref={titleRefs.first} className="hero-title-word hero-title-first">{profile.name.split(' ')[0]}</span>
          <em ref={titleRefs.rest} className="hero-title-word hero-title-rest metallic-text">{profile.name.split(' ').slice(1).join(' ')}</em>
        </h1>
        <p className="typing-headline">
          <span className="sr-only">{ROLES.join('. ')}.</span>
          <span aria-hidden="true">{typedRole}<span className={'typing-caret' + (active ? '' : ' is-paused')} /></span>
        </p>
        <div className="hero-cta-row">
          <a className="primary-button" href={profile.resume} download="Solanki_Om_Narendra_CV.pdf"><Download size={17} aria-hidden="true" /> Download CV</a>
          <a className="secondary-button" href="#projects">Explore my work <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <div className="hero-socials" aria-label="Quick links">
          <a href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={19} /></a>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={19} /></a>
          <a href={'mailto:' + profile.email} aria-label="Email"><Mail size={19} /></a>
        </div>
      </div>
      <a className="hero-scroll-link" href="#about"><span>GET TO KNOW ME</span><ArrowDown size={17} aria-hidden="true" /></a>
      <span className="hero-edition" aria-hidden="true">SO / DIGITAL PORTFOLIO</span>
    </section>
  )
}
