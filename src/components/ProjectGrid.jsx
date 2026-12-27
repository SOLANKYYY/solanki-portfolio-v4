import { ArrowUpRight, Github } from 'lucide-react'
import ProjectCover from './ProjectCover'

export default function ProjectGrid({ projects, onInspect }) {
  return <div className="minimal-project-grid">{projects.map(project => (
    <article key={project.id} className="minimal-project-card">
      <button type="button" className="project-preview-button" onClick={() => onInspect(project)} aria-label={'Inspect ' + project.title} aria-haspopup="dialog">
        <ProjectCover index={project.index} icon={project.icon} />
        <span className="project-preview-number">{String(project.index + 1).padStart(2, '0')}</span>
        <span className="project-preview-open"><ArrowUpRight size={20} aria-hidden="true" /></span>
      </button>
      <div className="project-card-content">
        <h3><button type="button" onClick={() => onInspect(project)}>{project.title}</button></h3>
        <p>{project.description}</p>
        <div className="project-card-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        <dl className="project-card-metrics">{project.metrics?.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}</dl>
        <a className="project-repo-link" href={project.github} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
        {project.live && <a className="project-repo-link" href={project.live} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={15} aria-hidden="true" /></a>}
      </div>
    </article>
  ))}</div>
}
