import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, Search, Terminal, X } from 'lucide-react'
import { NAVIGATION } from '../data/navigation'

export default function FloatingDock({ openSearch, onContact }) {
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('#hero')
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    const sections = NAVIGATION.map(item => document.querySelector(item.href))
    function update() {
      setScrolled(window.scrollY > 35)
      const section = sections.filter(el => el && el.getBoundingClientRect().top <= window.innerHeight * .35).pop()
      setActive('#' + (section?.id || 'hero'))
    }
    const dismiss = event => {
      if (event.key === 'Escape' && menu) toggle.current?.focus()
      if (event.key === 'Escape' || event.type === 'pointerdown' && !event.target.closest('.navigation-hud')) setMenu(false)
    }
    update()
    window.addEventListener('keydown', dismiss)
    window.addEventListener('pointerdown', dismiss)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('scroll', update)
    }
  }, [menu])
  return (
    <nav className={'navigation-hud' + (scrolled || menu ? ' solid' : '')} aria-label="Main navigation">
      <a href="#hero" aria-label="Om Solanki, home" onClick={() => setMenu(false)}><img width="59" height="37" src="/os.svg" alt="" /></a>
      <div id="nav-links" className={'nav-links' + (menu ? ' expanded' : '')}>
        {NAVIGATION.map(item => <a key={item.href} href={item.href} aria-current={active === item.href ? 'location' : undefined} onClick={() => setMenu(false)}>{item.label}</a>)}
      </div>
      <div className="nav-actions">
        <button onClick={() => { setMenu(false); openSearch() }} aria-label="Search portfolio" title="Search (Ctrl / ⌘ K)"><Search size={18} /></button>
        <a href="#terminal" title="Interactive terminal" aria-label="Interactive terminal" onClick={() => setMenu(false)}><Terminal size={20}/></a>
        <button className="talk" onClick={() => { setMenu(false); onContact() }}>Let’s talk <ArrowUpRight size={16} /></button>
        <button ref={toggle} aria-expanded={menu} aria-controls="nav-links" aria-label={menu ? 'Close menu' : 'Open menu'} className="menu-toggle" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </div>
    </nav>
  )
}
