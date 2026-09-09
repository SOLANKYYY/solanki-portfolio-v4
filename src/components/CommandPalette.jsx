import { useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { NAVIGATION } from '../data/navigation'
import { useReducedMotionPreference } from '../hooks/useMotionPreferences'
import DialogFrame from './DialogFrame'

export default function CommandPalette({ open, projects, onClose, onProject }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const reduced = useReducedMotionPreference()
  const normalized = query.trim().toLowerCase()
  const results = useMemo(() => projects.filter(project => (project.title + ' ' + project.tags.join(' ')).toLowerCase().includes(normalized)), [projects, normalized])
  const sections = NAVIGATION.filter(item => (item.label + ' ' + item.href).toLowerCase().includes(normalized))
  function go(href) {
    onClose()
    // Native dialog focus restoration must finish before anchor navigation.
    window.setTimeout(() => {
      const section = document.querySelector(href)
      section?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
    }, reduced ? 0 : 240)
  }
  return (
    <DialogFrame open={open} onClose={onClose} titleId="search-title" className="search-dialog" initialFocusRef={inputRef}>
      <h2 className="sr-only" id="search-title">Search portfolio</h2>
      <div className="palette-input"><Search size={21} aria-hidden="true" /><input ref={inputRef} aria-label="Search sections and projects" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects, tags, sections…" /><button type="button" onClick={onClose} aria-label="Close search"><X size={19} aria-hidden="true" /></button></div>
      <div className="palette-results">
        {sections.length > 0 && <p className="section-kicker">NAVIGATE</p>}
        {sections.map(item => <button type="button" key={item.href} onClick={() => go(item.href)}><span>{item.label}</span><small>{item.href}</small></button>)}
        {results.length > 0 && <p className="section-kicker">PROJECTS</p>}
        {results.map(project => <button type="button" key={project.id} onClick={() => { onClose(); window.setTimeout(() => onProject(project), reduced ? 0 : 240) }}><span>{project.title}<small>{project.tags.slice(0, 2).join(' · ')}</small></span><ArrowUpRight size={16} aria-hidden="true" /></button>)}
        {!results.length && !sections.length && <p className="palette-empty" role="status">No matches. Try “Python”, “About”, or “Contact”.</p>}
      </div>
      <p className="palette-hint">Tab to navigate · Enter to select · Esc to close</p>
    </DialogFrame>
  )
}
