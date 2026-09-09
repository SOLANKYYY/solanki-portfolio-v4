import { memo, useEffect, useRef } from 'react'
import { useAnimationVisibility, useReducedMotionPreference } from '../hooks/useMotionPreferences'
import './FloatingBackground.css'

const OBJECTS = [
  { x: 7, y: 18, size: 110, depth: .2, kind: 'orb', phase: .2 },
  { x: 82, y: 16, size: 155, depth: .38, kind: 'wire', phase: 1.3 },
  { x: 91, y: 70, size: 78, depth: .55, kind: 'orb', phase: 2.1 },
  { x: 15, y: 76, size: 138, depth: .28, kind: 'wire', phase: 3.7 },
  { x: 56, y: 40, size: 48, depth: .15, kind: 'node', phase: 5.1 },
]

export default memo(function FloatingBackground({ paused = false }) {
  const root = useRef(null)
  const nodes = useRef([])
  const motionState = useRef({ elapsed: 0, offsets: OBJECTS.map(() => ({ x: 0, y: 0 })) })
  const reduced = useReducedMotionPreference()
  const active = useAnimationVisibility(root, !paused && !reduced)

  useEffect(() => {
    if (!active) return
    let frame = 0
    let last = 0
    let elapsed = motionState.current.elapsed
    let width = window.innerWidth
    let height = window.innerHeight
    let scroll = window.scrollY
    const pointer = { x: -9999, y: -9999 }
    const offsets = motionState.current.offsets
    const mouse = event => { if (event.pointerType !== 'touch') { pointer.x = event.clientX; pointer.y = event.clientY } }
    const leave = () => { pointer.x = -9999; pointer.y = -9999 }
    const onScroll = () => { scroll = window.scrollY }
    const resize = () => { width = window.innerWidth; height = window.innerHeight }
    const tick = now => {
      frame = requestAnimationFrame(tick)
      if (last && now - last < 1000 / 60 - .75) return
      const dt = Math.min((now - (last || now - 16.67)) / 1000, .05)
      last = now
      elapsed += dt
      motionState.current.elapsed = elapsed
      OBJECTS.forEach((object, index) => {
        const node = nodes.current[index]
        if (!node) return
        const driftX = Math.sin(elapsed * .2 + object.phase) * 22
        const driftY = Math.cos(elapsed * .16 + object.phase) * 26
        const parallax = -Math.min(scroll, height * 2) * object.depth * .11
        const x = width * object.x / 100 + driftX
        const y = height * object.y / 100 + driftY + parallax
        const dx = x - pointer.x
        const dy = y - pointer.y
        const distance = Math.hypot(dx, dy)
        const force = Math.max(0, 1 - distance / 240) * 44
        const targetX = dx / (distance || 1) * force
        const targetY = dy / (distance || 1) * force
        const ease = 1 - Math.exp(-5 * dt)
        offsets[index].x += (targetX - offsets[index].x) * ease
        offsets[index].y += (targetY - offsets[index].y) * ease
        node.style.transform = 'translate3d(' + (driftX + offsets[index].x).toFixed(2) + 'px,' + (driftY + parallax + offsets[index].y).toFixed(2) + 'px,0) rotateX(' + (-offsets[index].y * .35).toFixed(2) + 'deg) rotateY(' + (offsets[index].x * .4).toFixed(2) + 'deg) rotateZ(' + (Math.sin(elapsed * .13 + object.phase) * 12).toFixed(2) + 'deg)'
      })
    }
    frame = requestAnimationFrame(tick)
    window.addEventListener('pointermove', mouse, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', mouse)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
    }
  }, [active])

  return <div ref={root} className="floating-background" aria-hidden="true">
    {OBJECTS.map((object, index) => <div key={index} ref={node => { nodes.current[index] = node }} className={'ambient-object ambient-' + object.kind} style={{ left: object.x + '%', top: object.y + '%', width: object.size, height: object.size }}><i /><i /><i /></div>)}
  </div>
})
