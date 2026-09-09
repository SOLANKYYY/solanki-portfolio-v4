import { useState } from 'react'
import { BrainCircuit, Code2, LayoutTemplate, Server } from 'lucide-react'
import { skillGroups } from '../data/portfolio'
import SectionHeading from './SectionHeading'

const ICONS = { 'brain-circuit': BrainCircuit, 'server': Server, 'code-2': Code2, 'layout-template': LayoutTemplate }

export default function Skills() {
  const [category, setCategory] = useState('All')
  const groups = category === 'All' ? skillGroups : skillGroups.filter(group => group.title === category)
  return (
    <section id="arsenal" className="portfolio-section skills-section" aria-labelledby="skills-title">
      <SectionHeading number="03" label="TOOLKIT" id="skills-title" title="Skills &" accent="possibilities." description="The tools, languages, and systems behind my work." />
      <div className="filter-pills skill-filters" role="group" aria-label="Filter skill categories">
        {['All', ...skillGroups.map(group => group.title)].map(title => <button type="button" key={title} aria-pressed={category === title} onClick={() => setCategory(title)}>{title}</button>)}
      </div>
      <div className="skill-panels">
        {groups.map(group => {
          const Icon = ICONS[group.icon]
          return <article className="skill-panel" key={group.title}><div className="skill-panel-title"><Icon size={23} aria-hidden="true" /><h3>{group.title}</h3></div><ul className="skill-badges">{group.skills.map(skill => <li key={skill} className="skill-badge">{skill}{group.badgeMap?.[skill] && <small>{group.badgeMap[skill]}</small>}</li>)}</ul></article>
        })}
      </div>
    </section>
  )
}
