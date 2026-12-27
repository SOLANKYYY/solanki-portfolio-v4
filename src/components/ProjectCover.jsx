import { useId } from 'react'
import { Activity, Code2, Eye, GitCompare, MailWarning, ScanFace, ShieldAlert, Utensils } from 'lucide-react'

const icons = {
  eye: Eye, utensils: Utensils, 'shield-alert': ShieldAlert, 'scan-face': ScanFace,
  activity: Activity, 'mail-warning': MailWarning, 'git-compare': GitCompare, 'code-2': Code2,
}
const colors = ['#70f7dc','#fcc592','#93befe','#bfa9ff','#98eabe','#ffa797','#a8d6ef','#ffe69e']

export default function ProjectCover({index = 0, icon}) {
  const id = useId().replace(/:/g, '')
  const Icon = icons[icon] || Code2
  const tint = colors[index % colors.length]
  return (
    <svg viewBox="0 0 480 280" className="project-art" aria-hidden="true" style={{ color: tint }}>
      <defs>
        <radialGradient id={id}>
          <stop stopColor={tint} stopOpacity=".28" />
          <stop offset="1" stopColor={tint} stopOpacity="0" />
        </radialGradient>
        <pattern id={id + 'dots'} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle r=".7" cx="6" cy="6" fill={tint} opacity=".22"/>
        </pattern>
      </defs>
      <rect width="480" height="280" fill="#081010"/>
      <rect width="480" height="280" fill={'url(#' + id + 'dots)'} />
      <rect width="480" height="280" fill={'url(#' + id + ')'} />
      <g transform="translate(240 140)" fill="none" stroke={tint}>
        {Array.from({length: 42}, (_, i) => {
          const a = i * Math.PI / 21
          const radius = 104 + Math.cos(a * (index % 4 + 2)) * 16
          return <ellipse key={i} rx={radius} ry={58 + 5 * Math.sin(a * 3)} transform={'rotate(' + (i * (index % 2 ? 4 : 7) + index * 23) + ')'} opacity={.12 + .32 * (1 + Math.sin(3 * a)) / 2} strokeWidth=".9" />
        })}
        <circle r="48" fill="#081210" strokeOpacity=".45"/>
        <Icon x="-23" y="-23" width="46" height="46" strokeWidth="1.25"/>
      </g>
    </svg>
  )
}
