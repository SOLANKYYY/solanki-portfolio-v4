import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useAnimationVisibility, useReducedMotionPreference } from '../hooks/useMotionPreferences'

const names = ['Orbit', 'Helix', 'Pulse']

export default function OrbitalScene({ paused }) {
  const canvas = useRef(null)
  const engine = useRef(null)
  const [ready, setReady] = useState(false)
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotionPreference()
  const [playing, setPlaying] = useState(!reduced)
  const active = useAnimationVisibility(canvas, !paused && playing)
  useEffect(() => { setPlaying(!reduced) }, [reduced])
  useEffect(() => {
    let cancelled = false
    const node = canvas.current
    const context = node.getContext('webgl2', {alpha: true, premultipliedAlpha: false, antialias: false})
    if (!context) return
    function lost(event) {
      event.preventDefault()
      engine.current?.play(false)
      setReady(false)
    }
    function restore() {
      if (engine.current) {
        engine.current.redraw()
        setReady(true)
      }
    }
    node.addEventListener('webglcontextlost', lost)
    node.addEventListener('webglcontextrestored', restore)
    import('../scene/renderer').then(({createRenderer}) => {
      if (cancelled) return
      engine.current = createRenderer(node, context)
      setReady(true)
    }).catch(() => setReady(false))
    return () => {
      cancelled = true
      node.removeEventListener('webglcontextlost', lost)
      node.removeEventListener('webglcontextrestored', restore)
      engine.current?.dispose()
      engine.current = null
    }
  }, [])
  useEffect(() => {
    if (!ready) return
    engine.current.play(active)
    engine.current.select(index)
  }, [ready, active, index])
  return (
    <>
      <div className={'scene' + (ready ? ' ready' : '')}>
        {!ready && <img className="scene-poster" src={'/' + names[index].toLowerCase() + '.webp'} alt="" />}
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="scene-controls" role="group" aria-label="3D sculpture controls">
        <span aria-live="polite"><b>0{index + 1}</b> / 03 <em>{names[index]}</em></span>
        <button aria-label="Previous sculpture" onClick={() => setIndex((index + 2) % 3)}><ArrowLeft /></button>
        {ready && <button className="play-toggle" aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</button>}
        <button aria-label="Next sculpture" onClick={() => setIndex((index + 1) % 3)}><ArrowRight /></button>
      </div>
    </>
  )
}
