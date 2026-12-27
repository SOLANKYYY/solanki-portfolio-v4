import { useEffect, useRef } from 'react'
import { useAnimationVisibility, useReducedMotionPreference } from '../hooks/useMotionPreferences'

const ACCENTS = ['#7df9d9', '#76cbfd', '#b1affd', '#99e0ae', '#66e1f2', '#ebba84']
// Stagger rows to separate the eight selectable buildings even on phones.
const LOTS = [[-.25,-.17],[0,-.17],[.25,-.17],[-.37,.075],[.37,.075],[-.23,.29],[0,.20],[.23,.29]]
const LINKS = [[0, 1], [1, 2], [0, 3], [2, 4], [1, 6], [3, 5], [4, 7], [5, 6], [6, 7]]

export default function ProjectWorld({ projects, visibleIds, onInspect, focusId, onFocusComplete, paused = false }) {
  const canvasRef = useRef(null)
  const runtime = useRef({})
  const filters = useRef(new Set(visibleIds))
  const reduced = useReducedMotionPreference()
  const active = useAnimationVisibility(canvasRef, !paused)
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true })
    if (!ctx) return
    const state = { hover: -1, selected: -1, lift: projects.map(() => 0), cx: 0, cy: 0, zoom: 1, tx: 0, ty: 0, tz: 1, frame: 0, last: 0, time: 0, timer: 0 }
    let width = 0
    let height = 0
    let pointer = null
    let pointerDirty = false

    function project(x, y) {
      return { x: width / 2 + (x * width + state.cx) * state.zoom, y: height * .52 + (y * height + state.cy) * state.zoom }
    }
    function lot(index) {
      const position = LOTS[index % LOTS.length]
      const point = project(position[0], position[1])
      const u = Math.min(height * .074, width * .062) * state.zoom
      return { ...point, u, z: u * (1.9 + index % 3 * .3) }
    }
    function polygon(points, fill, stroke, line = 1) {
      ctx.beginPath()
      points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
      ctx.closePath()
      if (fill) { ctx.fillStyle = fill; ctx.fill() }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke() }
    }
    function prism(x, y, w, h, depth, color, illuminated) {
      const top = y - h
      ctx.save()
      if (illuminated) { ctx.shadowColor = color; ctx.shadowBlur = 14 }
      polygon([[x, top], [x + w, top + depth * .5], [x, top + depth], [x - w, top + depth * .5]], 'rgba(255,249,234,.87)', color, illuminated ? 1.6 : .8)
      polygon([[x - w, top + depth * .5], [x, top + depth], [x, y + depth], [x - w, y + depth * .5]], 'rgba(240,232,211,.3)', color, .75)
      polygon([[x + w, top + depth * .5], [x, top + depth], [x, y + depth], [x + w, y + depth * .5]], 'rgba(31,44,43,.63)', color, .75)
      ctx.restore()
    }
    function foundation(building, illuminated) {
      const { x, y, u } = building
      ctx.save()
      ctx.translate(x, y + 8)
      ctx.scale(1, .42)
      const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, u * 1.9)
      gradient.addColorStop(0, illuminated ? 'rgba(125,255,219,.38)' : 'rgba(0,0,0,.33)')
      gradient.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(0, 0, u * 1.9, 0, Math.PI * 2)
      ctx.fill()
      if (illuminated) {
        const phase = reduced ? .35 : state.time % 1300 / 1300
        ctx.strokeStyle = 'rgba(125,255,219,' + (.55 - phase * .48) + ')'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(0, 0, u * (1.1 + phase), 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.restore()
      polygon([[x, y - u * .72], [x + u * 1.5, y], [x, y + u * .72], [x - u * 1.5, y]], 'rgba(250,243,226,.09)', 'rgba(125,255,219,.28)')
    }
    function structure(building, index, y, illuminated) {
      const { x, u, z } = building
      const color = ACCENTS[index % ACCENTS.length]
      const draw = (px, py, w, h, d) => prism(px, py, w, h, d, color, illuminated)
      switch (index % 6) {
        case 0:
          draw(x - u * .35, y, u * .52, z * .72, u * .42)
          draw(x + u * .42, y, u * .38, z, u * .34)
          draw(x, y - z * .2, u * .88, z * .13, u * .26)
          break
        case 1:
          draw(x, y, u * .78, z * .32, u * .52)
          draw(x, y - z * .31, u * .6, z * .28, u * .42)
          draw(x, y - z * .58, u * .4, z * .33, u * .32)
          break
        case 2:
          for (let n = -2; n <= 2; n++) draw(x + n * u * .28, y - Math.abs(n) * u * .12, u * .18, z * (.82 - Math.abs(n) * .11), u * .18)
          break
        case 3:
          draw(x - u * .55, y, u * .27, z * .75, u * .26)
          draw(x + u * .55, y, u * .27, z * .75, u * .26)
          draw(x, y - z * .38, u * .9, z * .09, u * .22)
          break
        case 4:
          draw(x - u * .33, y, u * .34, z, u * .3)
          draw(x + u * .33, y, u * .34, z * .78, u * .3)
          draw(x, y - z * .48, u * .68, z * .06, u * .18)
          break
        default:
          for (let n = 0; n < 7; n++) {
            const angle = n * Math.PI * 2 / 7
            draw(x + Math.cos(angle) * u * .55, y + Math.sin(angle) * u * .22, u * .2, z * (.45 + n % 2 * .12), u * .17)
          }
      }
    }
    function hit(point) {
      if (!point) return -1
      let found = -1
      projects.forEach((item, index) => {
        if (!filters.current.has(item.id)) return
        const building = lot(index)
        if (point.x > building.x - building.u * 1.1 && point.x < building.x + building.u * 1.1 && point.y > building.y - building.z - 30 && point.y < building.y + building.u * .75) found = index
      })
      return found
    }
    function wake() {
      if (activeRef.current && !state.frame) state.frame = requestAnimationFrame(render)
    }
    function render(now) {
      state.frame = 0
      if (!activeRef.current) { state.last = 0; return }
      if (!reduced && state.last && now - state.last < 1000 / 60 - .75) { wake(); return }
      const dt = Math.min((now - (state.last || now - 16.67)) / 1000, .05)
      state.last = now
      state.time += reduced ? 0 : dt * 1000
      const ease = reduced ? 1 : 1 - Math.exp(-5 * dt)
      state.cx += (state.tx - state.cx) * ease
      state.cy += (state.ty - state.cy) * ease
      state.zoom += (state.tz - state.zoom) * ease
      if (pointerDirty && state.selected < 0) {
        const box = pointer ? canvas.getBoundingClientRect() : null
        state.hover = hit(pointer ? { x: pointer.clientX - box.left, y: pointer.clientY - box.top } : null)
        pointerDirty = false
        canvas.style.cursor = state.hover >= 0 ? 'pointer' : 'default'
      }
      const background = ctx.createRadialGradient(width * .5, height * .38, 0, width * .5, height * .5, width * .75)
      background.addColorStop(0, '#3f5250')
      background.addColorStop(.4, '#243434')
      background.addColorStop(1, '#0b1414')
      ctx.fillStyle = background
      ctx.fillRect(0, 0, width, height)
      for (let n = -16; n < 17; n++) {
        ctx.strokeStyle = 'rgba(244,231,205,.035)'
        ctx.beginPath()
        ctx.moveTo(0, height * .48 + n * 22)
        ctx.lineTo(width, height * .48 + n * 22)
        ctx.stroke()
      }
      const buildings = projects.map((_, index) => lot(index))
      LINKS.forEach(([a, b]) => {
        if (!buildings[a] || !buildings[b]) return
        const illuminated = [state.hover, state.selected].includes(a) || [state.hover, state.selected].includes(b)
        ctx.beginPath()
        ctx.moveTo(buildings[a].x, buildings[a].y)
        ctx.lineTo(buildings[b].x, buildings[b].y)
        ctx.strokeStyle = illuminated ? 'rgba(125,255,219,.67)' : 'rgba(255,239,204,.09)'
        ctx.lineWidth = illuminated ? 1.7 : .8
        ctx.stroke()
      })
      // Painter's order keeps foreground glass in front of the rear structures.
      buildings.map((building, index) => ({ building, index })).sort((a, b) => a.building.y - b.building.y).forEach(({ building, index }) => {
        ctx.save()
        const visible = filters.current.has(projects[index].id)
        ctx.globalAlpha = visible ? 1 : .15
        const illuminated = visible && (state.hover === index || state.selected === index)
        state.lift[index] += ((illuminated ? 18 : 0) - state.lift[index]) * (reduced ? 1 : 1 - Math.exp(-7 * dt))
        const idle = reduced ? 0 : Math.sin(state.time * .00125 + index * .87) * 3.2
        foundation(building, illuminated)
        structure(building, index, building.y - state.lift[index] - idle, illuminated)
        ctx.fillStyle = illuminated ? '#b5ffec' : 'rgba(255,247,231,.74)'
        ctx.font = '500 12px "DM Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText(String(index + 1).padStart(2, '0'), building.x, building.y + building.u + 12)
        ctx.restore()
      })
      if (!reduced) wake()
    }
    function resize() {
      const box = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6)
      width = box.width
      height = box.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      wake()
    }
    function inspect(index) {
      if (index < 0 || state.selected >= 0 || !filters.current.has(projects[index].id)) return
      if (reduced) { onInspect(projects[index]); return }
      state.selected = index
      state.hover = index
      const building = lot(index)
      state.tx += (width * .5 - building.x) / state.zoom
      state.ty += (height * .57 - building.y) / state.zoom
      state.tz = 1.42
      window.clearTimeout(state.timer)
      state.timer = window.setTimeout(() => {
        state.tx = 0
        state.ty = 0
        state.tz = 1
        state.selected = -1
        if (activeRef.current) onInspect(projects[index])
        wake()
      }, 760)
      wake()
    }
    function pointerPosition(event) {
      const box = canvas.getBoundingClientRect()
      return { x: event.clientX - box.left, y: event.clientY - box.top }
    }
    function move(event) { pointer = { clientX: event.clientX, clientY: event.clientY }; pointerDirty = true; wake() }
    function leave() { pointer = null; pointerDirty = true; wake() }
    function click(event) { inspect(hit(pointerPosition(event))) }
    const resizeObserver = new ResizeObserver(resize)
    runtime.current = {
      wake,
      inspect,
      pause() { cancelAnimationFrame(state.frame); state.frame = 0; state.last = 0 },
      resetFilter() {
        state.hover = -1
        pointerDirty = true
        if (state.selected >= 0 && !filters.current.has(projects[state.selected].id)) {
          window.clearTimeout(state.timer)
          state.selected = -1
          state.tx = 0
          state.ty = 0
          state.tz = 1
        }
        wake()
      },
    }
    resize()
    resizeObserver.observe(canvas)
    canvas.addEventListener('pointermove', move, { passive: true })
    canvas.addEventListener('pointerleave', leave)
    canvas.addEventListener('click', click)
    return () => {
      resizeObserver.disconnect()
      cancelAnimationFrame(state.frame)
      window.clearTimeout(state.timer)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('click', click)
      runtime.current = {}
    }
  }, [projects, onInspect, reduced])

  useEffect(() => {
    if (active) runtime.current.wake?.()
    else runtime.current.pause?.()
  }, [active])

  useEffect(() => {
    filters.current = new Set(visibleIds)
    runtime.current.resetFilter?.()
  }, [visibleIds])

  useEffect(() => {
    if (!focusId || !active) return
    runtime.current.inspect?.(projects.findIndex(project => project.id === focusId.id))
    onFocusComplete?.()
  }, [active, focusId, projects, onFocusComplete])

  return (
    <div className="world-frame">
      <canvas ref={canvasRef} aria-label="Architectural project district. Use the project directory below to inspect each building by keyboard." role="img" />
      <div className="world-hud"><span>THE PROJECT DISTRICT</span><b>Select a building to explore</b></div>
      <div className="coordinates">12.9716° N<br />77.5946° E</div>
      <div className="world-legend"><i /> ILLUMINATED CONNECTIONS</div>
    </div>
  )
}
