import { useEffect, useState } from 'react'
import { Box, Grid2X2, Menu, Search, X } from 'lucide-react'
import { NAVIGATION } from '../data/navigation'

export default function FloatingDock({ mode, setMode, openSearch }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('#hero')
  useEffect(() => {
    const sections = NAVIGATION.map(item => document.querySelector(item.href)).filter(Boolean)
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive('#' + entry.target.id) })
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 })
    sections.forEach(section => observer.observe(section))
    const dismiss = event => {
      if (event.key === 'Escape') setMenuOpen(false)
      if (event.type === 'pointerdown' && !event.target.closest('.navigation-hud')) setMenuOpen(false)
    }
    window.addEventListener('keydown', dismiss)
    window.addEventListener('pointerdown', dismiss)
    return () => { observer.disconnect(); window.removeEventListener('keydown', dismiss); window.removeEventListener('pointerdown', dismiss) }
  }, [])
  return (
    <nav className="navigation-hud" aria-label="Main navigation">
      <a className="hud-monogram" href="#hero" aria-label="Solanki Om Narendra, home" onClick={() => setMenuOpen(false)}>SO<span aria-hidden="true">.</span></a>
      <div id="hud-section-links" className={'hud-section-links' + (menuOpen ? ' is-open' : '')}>
        {NAVIGATION.map(item => <a key={item.href} href={item.href} aria-current={active === item.href ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
      </div>
      <div className="hud-controls">
        <button className="hud-view-switch" type="button" onClick={() => setMode(mode === 'world' ? 'grid' : 'world')} aria-label={mode === 'world' ? 'Switch projects to Grid View' : 'Switch projects to 3D World View'}>{mode === 'world' ? <Box size={16} aria-hidden="true" /> : <Grid2X2 size={16} aria-hidden="true" />}<span>{mode === 'world' ? '3D' : 'Grid'}</span></button>
        <button className="hud-search" type="button" onClick={() => { setMenuOpen(false); openSearch() }} aria-label="Search portfolio, Control or Command K"><Search size={17} aria-hidden="true" /><kbd>Ctrl K</kbd></button>
        <button className="hud-menu-toggle" type="button" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="hud-section-links">{menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}</button>
      </div>
    </nav>
  )
}
