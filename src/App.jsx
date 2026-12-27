import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import About from './components/About'
import CommandPalette from './components/CommandPalette'
import Contact from './components/Contact'
import ContactModal from './components/ContactModal'
import FloatingDock from './components/FloatingDock'
import Hero from './components/Hero'
import JourneySection from './components/JourneySection'
import ProjectDrawer from './components/ProjectDrawer'
import ProjectsShowcase from './components/ProjectsShowcase'
import Skills from './components/Skills'
import Terminal from './components/Terminal'
import { projects } from './data/portfolio'

const catalog = projects.map((project, index) => ({ ...project, id: 'project-' + (index + 1), index }))

export default function App() {
  const [mode, setMode] = useState('grid')
  const [selected, setSelected] = useState(null)
  const [overlay, setOverlay] = useState(null)
  const inspect = useCallback(project => { setSelected(project); setOverlay('project') }, [])
  const close = useCallback(() => setOverlay(null), [])
  const contact = () => setOverlay('contact')

  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOverlay(current => current === 'search' ? null : current || 'search')
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="portfolio-root">
        <a className="skip-to-content" href="#about">Skip to content</a>
        <FloatingDock openSearch={() => setOverlay('search')} onContact={contact} />
        <main>
          <Hero paused={!!overlay} />
          <About />
          <JourneySection />
          <Skills />
          <ProjectsShowcase projects={catalog} mode={mode} setMode={setMode} onInspect={inspect} paused={!!overlay} />
          <Terminal />
          <Contact onMessage={contact} />
        </main>
        <ProjectDrawer project={selected} open={overlay === 'project'} onClose={close} />
        <ContactModal open={overlay === 'contact'} onClose={close} />
        <CommandPalette open={overlay === 'search'} projects={catalog} onClose={close} onProject={inspect} />
      </div>
    </MotionConfig>
  )
}
