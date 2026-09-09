import { useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import DialogFrame from './DialogFrame'
import ProjectCover from './ProjectCover'

export default function ProjectDrawer({ project, open, onClose }) {
  const closeRef = useRef(null)
  if (!project) return null
  return (
    <DialogFrame open={open} onClose={onClose} titleId="project-dossier-title" className="project-dialog" initialFocusRef={closeRef}>
      <button ref={closeRef} type="button" className="dialog-close" onClick={onClose}><X aria-hidden="true" /> Close</button>
      <div className="drawer-cover"><ProjectCover index={project.index} title={project.title} /><span>PROJECT DOSSIER</span></div>
      <p className="drawer-kicker">SELECTED WORK / {String(project.index + 1).padStart(2, '0')}</p>
      <h2 id="project-dossier-title">{project.title}</h2>
      <p className="drawer-copy">{project.description}</p>
      <dl className="dossier-metrics">{project.metrics?.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}</dl>
      <div className="impact"><span>REAL-WORLD IMPACT</span><p>{project.impact}</p></div>
      <div className="drawer-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      <div className="drawer-links"><a href={project.github} target="_blank" rel="noreferrer">GitHub repository <ArrowUpRight aria-hidden="true" /></a>{project.live && <a href={project.live} target="_blank" rel="noreferrer">Live demo <ArrowUpRight aria-hidden="true" /></a>}</div>
    </DialogFrame>
  )
}
