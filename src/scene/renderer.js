import * as T from 'three'
import { nightProbe } from './materials'
import { sculpture } from './sculpture'
import { atmosphere, fireflies } from './atmosphere'

export function createRenderer(canvas, context) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, premultipliedAlpha: false })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, .1, 24)
  camera.position.z = 8
  scene.environment = nightProbe()
  scene.environmentIntensity = 1.35
  const moon = new T.DirectionalLight(0xe7faff, 3)
  moon.position.set(-3, 4, 2)
  scene.add(moon, new T.HemisphereLight(0xc0e6ff, 0x047761, .48))
  const pose = sculpture(scene)
  const drift = fireflies(scene)

  const hdr = !!context.getExtension('EXT_color_buffer_float')
  const frame = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true,
  })
  const composite = new T.Scene()
  const full = atmosphere(frame.texture, true)
  const light = atmosphere(frame.texture, false)
  const screen = new T.Mesh(new T.PlaneGeometry(2,2), hdr ? full : light)
  screen.frustumCulled = false
  composite.add(screen)
  let low = !hdr, last = 0, running = false, raf = 0, time = 0
  let current = 0, next = 0, transition = 0, x = 0, y = 0, tx = 0, ty = 0
  let sampleTime = 0, samples = 0, slow = 0
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const pixelRatio = Math.min(devicePixelRatio, (low ? 780 : 1450) / Math.max(w,h), low ? 1.2 : 2)
    renderer.setSize(Math.round(w * pixelRatio), Math.round(h * pixelRatio), false)
    frame.setSize(canvas.width, canvas.height)
    const span = 6 * h / w
    camera.top = .47 * span
    camera.bottom = -.53 * span
    camera.updateProjectionMatrix()
    canvas.dataset.quality = low ? 'light' : 'full'
    screen.material.uniforms.aspect.value = w / h
    draw()
  }
  function draw() {
    const phase = transition > .5 ? (transition - 1) : transition
    pose(current, time, x, y, phase)
    drift(time, canvas.width)
    renderer.setRenderTarget(frame)
    renderer.render(scene, camera)
    const { clock, motion } = screen.material.uniforms
    clock.value = time
    motion.value = transition ? .13 * Math.sin(Math.PI * transition) : 0
    renderer.setRenderTarget(null)
    renderer.render(composite, camera)
  }
  function tick(now) {
    raf = requestAnimationFrame(tick)
    if (!last) last = now
    const elapsed = now - last
    if (elapsed < (low ? 31 : 15)) return
    last = now
    // Ignore isolated compilation or focus stalls. Two slow windows
    // switch off volumetrics, the mirror and motion blur for this visit.
    if (!low) {
      sampleTime += elapsed
      if (++samples === 14) {
        slow = sampleTime / samples > 39 ? slow + 1 : 0
        if (slow >= 2) {
          low = true
          screen.material = light
          resize()
        }
        samples = sampleTime = 0
      }
    }
    const dt = Math.min(elapsed * .001, .065)
    time += dt
    x = T.MathUtils.damp(x, tx, 4, dt)
    y = T.MathUtils.damp(y, ty, 4, dt)
    if (transition > 0) {
      transition = Math.max(0, transition - dt / .72)
      if (transition <= .5) current = next
    }
    draw()
  }
  function play(active) {
    if (active === running) return
    running = active
    last = 0
    if (running) raf = requestAnimationFrame(tick)
    else {
      cancelAnimationFrame(raf)
      if (transition) { current = next; transition = 0; draw() }
    }
  }
  function move(e) {
    const bounds = canvas.getBoundingClientRect()
    tx = ((e.clientX - bounds.left) / bounds.width - .5) * 2
    ty = ((e.clientY - bounds.top) / bounds.height - .5) * 2
  }
  function reset() { tx = ty = 0 }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', reset)
  resize()
  return {
    play,
    redraw: draw,
    select(index) {
      if (index === next) return
      next = index
      if (running) transition = 1
      else { current = next; draw() }
    },
    dispose() {
      play(false)
      observer.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', reset)
      const materials = new Set([full, light])
      scene.traverse(obj => {
        obj.geometry?.dispose()
        if (obj.isInstancedMesh) obj.dispose()
        if (obj.material) materials.add(obj.material)
      })
      for (const mat of materials) {
        mat.map?.dispose()
        mat.emissiveMap?.dispose()
        mat.dispose()
      }
      scene.environment.dispose()
      screen.geometry.dispose()
      frame.dispose()
      renderer.dispose()
    },
  }
}
