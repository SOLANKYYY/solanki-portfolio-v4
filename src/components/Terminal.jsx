import { memo, useEffect, useId, useRef, useState } from 'react'
import { profile, skillGroups, projects, education, hackathons } from '../data/portfolio'
import './Terminal.css'

const PROMPT = 'guest@solanki-om:~$'
const BUFFER_LIMIT = 60
const HISTORY_LIMIT = 100
const COMMANDS = {
  help: 'List the available commands',
  about: 'Meet Om and explore his engineering focus',
  skills: 'Browse technical skills and IoT experience',
  projects: 'Explore featured projects and repositories',
  education: 'See university and degree details',
  contact: 'Find email, GitHub, and LinkedIn',
  resume: 'Open the résumé PDF in a new tab',
  clear: 'Clear the screen; keep command history',
  sudo: 'Try your luck with administrator access',
}
const QUICK_COMMANDS = ['help', 'about', 'skills', 'projects', 'education', 'contact', 'resume', 'clear']
const IOT_WORK = hackathons.filter(item => /\b(ESP32|IoT|MQTT|sensors)\b/i.test(item.detail))

function parseCommand(value) {
  const raw = value.trim()
  const [command, ...args] = raw.toLowerCase().split(/\s+/)
  if (!raw) return null
  if (!Object.prototype.hasOwnProperty.call(COMMANDS, command)) {
    return { raw, command, error: 'Command not found. Type help to see the available commands.' }
  }
  if (args.length && command !== 'sudo') {
    return { raw, command, error: `Usage: ${command} (no arguments needed).` }
  }
  return { raw, command }
}

function matchingCommands(value) {
  const prefix = value.trim().toLowerCase()
  if (!prefix || /\s/.test(prefix)) return []
  return Object.keys(COMMANDS).filter(command => command.startsWith(prefix))
}

function ExternalLink({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span className="terminal-sr-only"> (opens in a new tab)</span></a>
}

function CommandOutput({ entry }) {
  if (entry.error) return <p className="terminal-error">{entry.error}</p>
  switch (entry.command) {
    case 'welcome':
      return <><p className="terminal-bright">Welcome to {profile.name}’s terminal.</p><p>Explore the person behind the projects. Start with <code>help</code>, or tap a command above.</p></>
    case 'help':
      return <dl className="terminal-help">{Object.entries(COMMANDS).map(([name, description]) => <div key={name}><dt>{name}</dt><dd>{description}</dd></div>)}</dl>
    case 'about':
      return <><p className="terminal-bright">{profile.name}</p><p>{profile.role} · {profile.roleSecondary}</p><p>{profile.location}</p><p>{profile.bio}</p></>
    case 'skills':
      return <div className="terminal-groups">{skillGroups.map(group => <div key={group.title}><h4>{group.title}</h4><p>{group.skills.map(skill => group.badgeMap?.[skill] ? `${skill} (${group.badgeMap[skill]})` : skill).join(' · ')}</p></div>)}{IOT_WORK.length > 0 && <div><h4>IoT · project experience</h4>{IOT_WORK.map(item => <p key={item.title}>{item.detail}</p>)}</div>}</div>
    case 'projects':
      return <div className="terminal-groups">{projects.map((project, index) => <div key={project.title}><h4>{String(index + 1).padStart(2, '0')} / {project.title}</h4><p>{project.description}</p><p className="terminal-muted">{project.tags.join(' · ')}</p>{project.github && <ExternalLink href={project.github}>GitHub ↗ {project.github}</ExternalLink>}</div>)}{IOT_WORK.map(item => <div key={item.title}><h4>IoT / {item.title}</h4><p>{item.detail}</p><p className="terminal-muted">Repository link not supplied in the portfolio.</p></div>)}</div>
    case 'education':
      return <div className="terminal-groups">{education.map(item => <div key={item.institution}><h4>{item.institution}</h4><p>{item.degree}{item.period && ` · ${item.period}`}</p><p>{item.detail} {item.stat}</p></div>)}</div>
    case 'contact':
      return <dl className="terminal-help"><div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div><div><dt>GitHub</dt><dd><ExternalLink href={profile.socials.github}>{profile.socials.github}</ExternalLink></dd></div><div><dt>LinkedIn</dt><dd><ExternalLink href={profile.socials.linkedin}>{profile.socials.linkedin}</ExternalLink></dd></div></dl>
    case 'resume':
      return <><p>Requested your browser to open the résumé. If no tab appeared, use the link below.</p><p><ExternalLink href={profile.resume}>View résumé PDF ↗</ExternalLink>{' · '}<a href={profile.resume} download="Solanki-Om-Narendra-Resume.pdf">Download PDF ↓</a></p></>
    case 'sudo':
      return <p>Permission denied: You cannot sudo hire me, but you can <a href={`mailto:${profile.email}`}>send an email</a>!</p>
    default:
      return null
  }
}

// Memoized output is not rebuilt on every input keystroke.
const TerminalEntry = memo(function TerminalEntry({ entry }) {
  return <div className="terminal-entry">{entry.raw && <p className="terminal-echo"><span className="terminal-prompt">{PROMPT}</span>{' '}{entry.raw}</p>}<div className="terminal-result"><CommandOutput entry={entry} /></div></div>
})

export default function Terminal() {
  const id = useId()
  const [input, setInput] = useState('')
  const [entries, setEntries] = useState([{ id: 0, command: 'welcome' }])
  const [windowState, setWindowState] = useState('open')
  const [expanded, setExpanded] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [status, setStatus] = useState('')
  const inputRef = useRef(null)
  const outputRef = useRef(null)
  const nextId = useRef(1)
  const history = useRef([])
  const historyIndex = useRef(-1)
  const draft = useRef('')
  const focusOnOpen = useRef(false)

  useEffect(() => {
    if (windowState !== 'open') return
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
    if (focusOnOpen.current) {
      inputRef.current?.focus({ preventScroll: true })
      focusOnOpen.current = false
    }
  }, [entries, windowState, expanded])

  function run(value) {
    const entry = parseCommand(value)
    if (!entry) return
    history.current = [...history.current, entry.raw].slice(-HISTORY_LIMIT)
    historyIndex.current = -1
    draft.current = ''
    setInput('')
    setSuggestions([])
    setStatus('')
    setWindowState('open')

    if (!entry.error && entry.command === 'clear') {
      setEntries([])
      setStatus('Screen cleared. Command history is still available.')
      return
    }
    if (!entry.error && entry.command === 'resume') {
      // Called directly from Enter/click to preserve browser user activation.
      // Always render a fallback link: popup settings may prevent a new tab.
      window.open(profile.resume, '_blank', 'noopener,noreferrer')
    }
    const result = { ...entry, id: nextId.current++ }
    setEntries(previous => [...previous, result].slice(-BUFFER_LIMIT))
  }

  function changeInput(value) {
    setInput(value)
    historyIndex.current = -1
    setSuggestions([])
    setStatus('')
  }

  function onKeyDown(event) {
    if (event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (!history.current.length) return
      event.preventDefault()
      if (event.key === 'ArrowUp') {
        if (historyIndex.current === -1) {
          draft.current = input
          historyIndex.current = history.current.length - 1
        } else historyIndex.current = Math.max(0, historyIndex.current - 1)
        setInput(history.current[historyIndex.current])
      } else if (historyIndex.current !== -1) {
        historyIndex.current += 1
        if (historyIndex.current >= history.current.length) {
          historyIndex.current = -1
          setInput(draft.current)
        } else setInput(history.current[historyIndex.current])
      }
      setSuggestions([])
      setStatus('')
    } else if (event.key === 'Tab') {
      const matches = matchingCommands(input)
      // Empty / complete input, Shift+Tab, and a second ambiguous Tab retain
      // native focus navigation so completion never traps keyboard users.
      if (!matches.length || matches.includes(input.trim().toLowerCase()) || suggestions.length) return
      event.preventDefault()
      if (matches.length === 1) {
        changeInput(matches[0])
        setStatus(`Completed: ${matches[0]}. Press Enter to run.`)
      } else {
        setSuggestions(matches)
        setStatus(`Possible commands: ${matches.join(', ')}. Type more or choose below.`)
      }
    } else if (event.key === 'Escape') {
      setSuggestions([])
      setStatus('')
    }
  }

  function reopen() {
    focusOnOpen.current = true
    setWindowState('open')
  }

  return (
    <section id="terminal" className="terminal-section" aria-labelledby={`${id}-title`}>
      <div className="terminal-container">
        <header className="terminal-heading">
          <p className="terminal-eyebrow">A CONVERSATION IN COMMANDS</p>
          <h2 id={`${id}-title`}>Meet Me Through <em>The Terminal</em></h2>
          <p>Explore my profile, projects, and skills with a command. Type below or tap a shortcut to begin.</p>
        </header>

        <div className="terminal-shortcuts" role="group" aria-label="Run a terminal command">
          {QUICK_COMMANDS.map(command => <button type="button" key={command} onClick={() => run(command)} aria-controls={`${id}-output`}><span aria-hidden="true">~/</span>{command}</button>)}
        </div>

        {windowState === 'closed' ? (
          <div className="terminal-closed"><p>Terminal closed. Your session is still here.</p><button type="button" onClick={reopen}>Open terminal ↗</button></div>
        ) : (
          <div className={`terminal-window${expanded ? ' terminal-expanded' : ''}`}>
            <div className="terminal-titlebar">
              <div className="terminal-controls" role="group" aria-label="Terminal window controls">
                <button type="button" aria-label="Close terminal" title="Close terminal" onClick={() => setWindowState('closed')} className="terminal-control terminal-control-close"><span aria-hidden="true">×</span></button>
                <button type="button" aria-label={windowState === 'open' ? 'Minimize terminal' : 'Restore terminal'} title={windowState === 'open' ? 'Minimize terminal' : 'Restore terminal'} aria-expanded={windowState === 'open'} aria-controls={`${id}-body`} onClick={() => windowState === 'open' ? setWindowState('minimized') : reopen()} className="terminal-control terminal-control-minimize"><span aria-hidden="true">−</span></button>
                <button type="button" aria-label={expanded ? 'Reduce terminal height' : 'Expand terminal'} title={expanded ? 'Reduce terminal height' : 'Expand terminal'} aria-pressed={expanded} onClick={() => { setExpanded(value => !value); setWindowState('open') }} className="terminal-control terminal-control-expand"><span aria-hidden="true">↗</span></button>
              </div>
              <span className="terminal-window-title">solanki-om — portfolio</span>
              <span className="terminal-session">GUEST SESSION</span>
            </div>

            {windowState === 'minimized' ? <div className="terminal-minimized"><button type="button" onClick={reopen}>Restore terminal ↓</button></div> : (
              <div id={`${id}-body`}>
                <div id={`${id}-output`} ref={outputRef} className="terminal-output" role="log" aria-label="Terminal command output" aria-live="polite" aria-relevant="additions" aria-atomic="false" tabIndex={0}>
                  {entries.map(entry => <TerminalEntry key={entry.id} entry={entry} />)}
                </div>
                <form className="terminal-form" onSubmit={event => { event.preventDefault(); run(input) }}>
                  <label htmlFor={`${id}-input`} className="terminal-prompt">{PROMPT}<span className="terminal-sr-only"> Enter a command</span></label>
                  <div className="terminal-input-row">
                    <input id={`${id}-input`} ref={inputRef} value={input} onChange={event => changeInput(event.target.value)} onKeyDown={onKeyDown} aria-describedby={`${id}-hint`} placeholder="Type help to start…" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="send" maxLength={160} />
                    <button type="submit" disabled={!input.trim()}>Run <span aria-hidden="true">↵</span></button>
                  </div>
                </form>
                {suggestions.length > 0 && <div className="terminal-completions" role="group" aria-label="Command completions">{suggestions.map(command => <button type="button" key={command} onClick={() => { changeInput(command); inputRef.current?.focus({ preventScroll: true }) }}>{command}</button>)}</div>}
                <div className="terminal-status" role="status">{status}</div>
                <div id={`${id}-hint`} className="terminal-hints"><span>↑ ↓ history · Tab complete · Enter run</span><span>Tab again to move focus</span></div>
              </div>
            )}
          </div>
        )}
        <p className="terminal-footnote">A small window into how I think, build, and learn.</p>
      </div>
    </section>
  )
}
