import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '../data/portfolio'
import { rememberIntro, wordFlight } from '../lib/intro'
import { useBodyScrollLock, useReducedMotionPreference } from '../hooks/useMotionPreferences'
import './Preloader.css'

export default function Preloader({ titleRefs, onReveal, onComplete }) {
  const [stage, setStage] = useState('hello')
  const firstWord = useRef(null)
  const otherWords = useRef(null)
  const curtain = useRef(null)
  const skipButton = useRef(null)
  const finishRef = useRef(() => {})
  const reduced = useReducedMotionPreference()
  useBodyScrollLock(true)

  useEffect(() => {
    let cancelled = false
    let completed = false
    const timers = []
    const animations = []
    const schedule = (callback, delay) => {
      const timer = window.setTimeout(callback, delay)
      timers.push(timer)
      return timer
    }
    const finish = () => {
      if (cancelled || completed) return
      completed = true
      timers.forEach(window.clearTimeout)
      rememberIntro()
      onReveal()
      onComplete()
    }
    finishRef.current = finish
    skipButton.current?.focus({ preventScroll: true })

    async function fly() {
      if (cancelled || completed) return
      // Wait briefly for fonts; never hold the page hostage to a font request.
      await Promise.race([
        document.fonts?.ready?.catch(() => {}) || Promise.resolve(),
        new Promise(resolve => schedule(resolve, 900)),
      ])
      if (cancelled || completed) return
      const pairs = [[firstWord.current, titleRefs.first.current], [otherWords.current, titleRefs.rest.current]]
      if (pairs.some(([source, target]) => !source || !target || !source.animate)) return finish()

      // Read all layout and typography before changing any styles.
      const measurements = pairs.map(([source, target]) => ({
        source,
        box: target.getBoundingClientRect(),
        start: source.getBoundingClientRect(),
        font: getComputedStyle(target),
      }))
      setStage('flight')
      onReveal()
      measurements.forEach(({ source, box, start, font }, index) => {
        const delta = wordFlight(start, box)
        if (!delta) return
        Object.assign(source.style, {
          position: 'fixed',
          left: box.left + 'px',
          top: box.top + 'px',
          width: box.width + 'px',
          height: box.height + 'px',
          margin: '0',
          font: font.font,
          fontFamily: font.fontFamily,
          fontSize: font.fontSize,
          fontWeight: font.fontWeight,
          fontStyle: font.fontStyle,
          lineHeight: font.lineHeight,
          letterSpacing: font.letterSpacing,
          transformOrigin: 'top left',
          whiteSpace: 'nowrap',
        })
        const transform = 'translate3d(' + delta.x + 'px,' + delta.y + 'px,0) scale(' + delta.scaleX + ',' + delta.scaleY + ')'
        animations.push(source.animate(
          [{ transform }, { transform: 'translate3d(0,0,0) scale(1,1)' }],
          { duration: 1050, delay: index * 90, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' },
        ))
      })
      animations.push(curtain.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }))
      await Promise.all(animations.map(animation => animation.finished.catch(() => {})))
      finish()
    }

    if (reduced) {
      finish()
    } else {
      schedule(() => setStage('welcome'), 620)
      schedule(() => setStage('name'), 1740)
      schedule(fly, 2330)
      // Also handles a suspended animation or a browser without working WAAPI.
      schedule(finish, 6000)
    }
    const escape = event => {
      if (event.key === 'Escape') { event.preventDefault(); finish() }
      if (event.key === 'Tab') { event.preventDefault(); skipButton.current?.focus() }
    }
    const hidden = () => { if (document.hidden) finish() }
    const resized = () => finish()
    window.addEventListener('keydown', escape)
    window.addEventListener('resize', resized)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      cancelled = true
      timers.forEach(window.clearTimeout)
      animations.forEach(animation => animation.cancel())
      window.removeEventListener('keydown', escape)
      window.removeEventListener('resize', resized)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [titleRefs, reduced, onReveal, onComplete])

  const first = profile.name.split(' ')[0]
  const rest = profile.name.split(' ').slice(1).join(' ')
  return (
    <div className={'intro-screen intro-' + stage} role="dialog" aria-modal="true" aria-label="Welcome to Solanki Portfolio">
      <div ref={curtain} className="intro-curtain" />
      <span className="intro-signature" aria-hidden="true">SO / PORTFOLIO</span>
      <div className="intro-center" aria-hidden="true">
        <AnimatePresence>
          {stage === 'hello' && <motion.p className="intro-hello" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -22 }} transition={{ duration: .4 }}>Hello</motion.p>}
        </AnimatePresence>
        {stage !== 'hello' && (
          <div className="intro-name-group">
            <p className="intro-welcome">Welcome to</p>
            <span ref={firstWord} className="intro-first">{first}</span>
            <span className="intro-portfolio">Portfolio</span>
            <em ref={otherWords} className="intro-rest metallic-text">{rest}</em>
          </div>
        )}
      </div>
      <button ref={skipButton} type="button" className="intro-skip" onClick={() => finishRef.current()}>Skip intro <span aria-hidden="true">↗</span></button>
    </div>
  )
}
