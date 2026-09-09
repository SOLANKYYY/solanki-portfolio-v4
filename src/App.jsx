import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import About from './components/About'
import CommandPalette from './components/CommandPalette'
import Contact from './components/Contact'
import ContactModal from './components/ContactModal'
import FloatingBackground from './components/FloatingBackground'
import FloatingDock from './components/FloatingDock'
import Hero from './components/Hero'
import JourneySection from './components/JourneySection'
import Preloader from './components/Preloader'
import ProjectDrawer from './components/ProjectDrawer'
import ProjectsShowcase from './components/ProjectsShowcase'
import Skills from './components/Skills'
import Terminal from './components/Terminal'
import { projects } from './data/portfolio'
import { shouldPlayIntro } from './lib/intro'

export default function App() {
  const [introPlaying, setIntroPlaying] = useState(shouldPlayIntro)
  const [revealed, setRevealed] = useState(!introPlaying)
  const [mode, setMode] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches ? 'grid' : 'world')
  const [selected, setSelected] = useState(null)
  const [projectOpen, setProjectOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const firstTitleRef = useRef(null)
  const restTitleRef = useRef(null)
  const completedIntro = useRef(false)
  const titleRefs = useMemo(() => ({ first: firstTitleRef, rest: restTitleRef }), [])
  const enhancedProjects = useMemo(() => projects.map((project, index) => ({ ...project, id: 'project-' + (index + 1), index })), [])
  const revealPage = useCallback(() => setRevealed(true), [])
  const finishIntro = useCallback(() => { completedIntro.current = true; setIntroPlaying(false) }, [])
  const inspectProject = useCallback(project => { setSelected(project); setProjectOpen(true) }, [])
  const closeProject = useCallback(() => setProjectOpen(false), [])
  const openContact = useCallback(() => setContactOpen(true), [])
  const closeContact = useCallback(() => setContactOpen(false), [])
  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const overlayOpen = projectOpen || contactOpen || searchOpen

  useEffect(() => {
    if (introPlaying || !completedIntro.current) return
    completedIntro.current = false
    const frame = requestAnimationFrame(() => document.getElementById('hero-title')?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [introPlaying])

  useEffect(() => {
    const shortcut = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!introPlaying && !projectOpen && !contactOpen) setSearchOpen(value => !value)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [introPlaying, projectOpen, contactOpen])

  return (
    <MotionConfig reducedMotion="user">
      <div className="portfolio-root">
        <FloatingBackground paused={introPlaying || overlayOpen} />
        <motion.div className={'page-content' + (introPlaying ? ' intro-pending' : '')} inert={introPlaying ? '' : undefined} aria-hidden={introPlaying ? true : undefined} initial={false} animate={{ opacity: revealed ? 1 : 0 }} transition={{ duration: .8, ease: 'easeOut' }}>
          <a className="skip-to-content" href="#about">Skip to content</a>
          <FloatingDock mode={mode} setMode={setMode} openSearch={openSearch} />
          <main>
            <Hero titleRefs={titleRefs} paused={introPlaying || overlayOpen} />
            <About />
            <JourneySection />
            <Skills />
            <ProjectsShowcase projects={enhancedProjects} mode={mode} setMode={setMode} onInspect={inspectProject} paused={overlayOpen || introPlaying} />
            <Terminal />
            <Contact onMessage={openContact} />
          </main>
        </motion.div>
        <ProjectDrawer project={selected} open={projectOpen} onClose={closeProject} />
        <ContactModal open={contactOpen} onClose={closeContact} />
        <CommandPalette open={searchOpen} projects={enhancedProjects} onClose={closeSearch} onProject={inspectProject} />
        {introPlaying && <Preloader titleRefs={titleRefs} onReveal={revealPage} onComplete={finishIntro} />}
      </div>
    </MotionConfig>
  )
}
