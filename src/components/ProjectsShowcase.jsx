import { useCallback, useMemo, useState } from 'react'
import { Box, Grid2X2, Map } from 'lucide-react'
import ProjectWorld from './ProjectWorld'
import ProjectGrid from './ProjectGrid'
import SectionHeading from './SectionHeading'
import { useReducedMotionPreference } from '../hooks/useMotionPreferences'

export default function ProjectsShowcase({ projects, mode, setMode, onInspect, paused }) {
  const [filter, setFilter] = useState('All')
  const [focusId, setFocusId] = useState(null)
  const reduced = useReducedMotionPreference()
  const finishFocus = useCallback(() => setFocusId(null), [])
  const tags = useMemo(() => ['All', ...new Set(projects.flatMap(project => project.tags))], [projects])
  const matching = useMemo(() => filter === 'All' ? projects : projects.filter(project => project.tags.includes(filter)), [projects, filter])
  const visibleIds = useMemo(() => matching.map(project => project.id), [matching])
  function flyTo(project) {
    setMode('world')
    document.querySelector('#projects .world-frame')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' })
    setFocusId({ id: project.id, request: performance.now() })
  }
  return (
    <section id="projects" className="portfolio-section project-district" aria-labelledby="projects-title">
      <SectionHeading number="04" label="SELECTED WORK" id="projects-title" title="Projects with" accent="perspective." description="Explore the architecture of my work. Select a building to open its project dossier, or browse the grid." />
      <div className="project-toolbar"><p aria-live="polite">{String(matching.length).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} PROJECTS</p><div className="project-view-toggle" role="group" aria-label="Project view"><button type="button" aria-pressed={mode === 'world'} onClick={() => setMode('world')}><Box size={16} aria-hidden="true" />3D World View</button><button type="button" aria-pressed={mode === 'grid'} onClick={() => setMode('grid')}><Grid2X2 size={16} aria-hidden="true" />Grid View</button></div></div>
      <div className="filter-pills project-filters" role="group" aria-label="Filter projects by technology">{tags.map(tag => <button type="button" key={tag} aria-pressed={filter === tag} onClick={() => { setFilter(tag); setFocusId(null) }}>{tag}</button>)}</div>
      {mode === 'world' ? <ProjectWorld projects={projects} visibleIds={visibleIds} onInspect={onInspect} focusId={focusId} onFocusComplete={finishFocus} paused={paused} /> : <ProjectGrid projects={matching} onInspect={onInspect} />}
      {mode === 'world' && <details className="project-directory"><summary><Map size={16} aria-hidden="true" /> Project directory <span>{matching.length} buildings</span></summary><div>{matching.map(project => <button type="button" key={project.id} onClick={() => flyTo(project)}><span>{String(project.index + 1).padStart(2, '0')}</span>{project.title}<span aria-hidden="true">↗</span></button>)}</div></details>}
    </section>
  )
}
