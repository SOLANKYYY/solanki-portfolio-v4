import * as T from 'three'
import { alloy } from './materials'

const tau = Math.PI * 2

// Sweep a bevelled rectangular profile round the axis. Each face takes
// one quarter of the atlas, including its leading bevel.
function track(radius, width, depth) {
  const geom = new T.BufferGeometry()
  const points = [], normals = [], uv = [], indices = []
  const segments = 256, steps = 6, row = 4 * steps + 1
  const bevel = Math.min(width, depth) * .13
  for (let i = 0; i <= segments; i++) {
    const a = tau * i / segments, x = Math.cos(a), y = Math.sin(a)
    for (let j = 0; j < row; j++) {
      const face = Math.floor(j / steps)
      const b = (face - 1 + (j % steps) / (steps - 1)) * tau / 4
      const cr = Math.cos(b), cz = Math.sin(b)
      const r = radius + (face % 4 === 0 || face % 4 === 1 ? 1 : -1) * (width / 2 - bevel) + cr * bevel
      const z = (face % 4 === 1 || face % 4 === 2 ? 1 : -1) * (depth / 2 - bevel) + cz * bevel
      points.push(x * r, y * r, z)
      normals.push(x * cr, y * cr, cz)
      uv.push(i / segments, (face + .12 * (j % steps) / (steps - 1)) / 4)
      if (i < segments && j < row - 1) {
        const k = i * row + j
        indices.push(k, k + row, k + 1, k + 1, k + row, k + row + 1)
      }
    }
  }
  geom.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geom.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geom.setIndex(indices)
  return geom
}

function mesh(parent, geometry, material) {
  const object = new T.Mesh(geometry, material)
  parent.add(object)
  return object
}

function markers(parent, radius, count, material) {
  const ticks = new T.InstancedMesh(new T.BoxGeometry(.035, .009, .016), material, count)
  const pen = new T.Object3D()
  for (let i = 0; i < count; i++) {
    const a = tau * i / count
    pen.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0)
    pen.rotation.z = a
    pen.scale.x = (i % 12 === 0 ? 2.6 : 1)
    pen.updateMatrix()
    ticks.setMatrixAt(i, pen.matrix)
  }
  parent.add(ticks)
}

function gyroscope(parent, metal, chrome, neon) {
  const rings = [1.55, 1.20, .85].map((radius, i) => {
    const ring = new T.Group()
    parent.add(ring)
    const width = [.18, .17, .15][i]
    const depth = [.28, .24, .18][i]
    mesh(ring, track(radius, width, depth), metal)
    mesh(ring, new T.TorusGeometry(radius - width / 2 - .023, .012, 10, 256), neon)
    mesh(ring, new T.TorusGeometry(radius + width / 2 + .018, .013, 10, 256), chrome)
    if (i !== 1) markers(ring, radius + width / 2 + .073, 216, chrome)
    return ring
  })
  return t => {
    rings[0].rotation.set(.33 + Math.sin(t * .25) * .21, .89 + Math.sin(t * .32) * .19, t * .12, 'YXZ')
    rings[1].rotation.set(.9 + Math.sin(.45 * t) * .55, -.5, -t * .21, 'YXZ')
    rings[2].rotation.set(.25, -.64 + Math.sin(t * .5) * .73, t * .26)
    parent.rotation.z = -.59 + .1 * Math.sin(.31 * t)
  }
}

function helix(parent, metal, chrome, neon) {
  const knot = new T.TorusKnotGeometry(1, .224, 512, 48, 2, 3)
  mesh(parent, knot, metal)
  const edge = new T.TorusKnotGeometry(1, .25, 512, 36, 2, 3)
  const v = edge.getAttribute('position')
  for (const offset of [0, 3, 18, 21]) {
    const points = Array.from({length: 512}, (_, i) => new T.Vector3().fromBufferAttribute(v, 37 * i + offset))
    mesh(parent, new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 512, .011, 6, true), offset % 2 ? neon : chrome)
  }
  edge.dispose()
  return t => parent.rotation.set(.28 + Math.sin(t * .3) * .44, .25, t * .16)
}

function wave(parent, metal, chrome, neon) {
  const waves = Array.from({length: 16}, (_, i) => {
    const r = 1.46 * Math.sin(Math.PI * (i + 1) / 17)
    const loop = mesh(parent, track(r, .074, .076), i % 5 ? chrome : metal)
    loop.position.y = (i - 7.5) * .17
    mesh(loop, new T.TorusGeometry(r - .044, .009, 6, 160), neon)
    return loop
  })
  return t => {
    parent.rotation.z = -.54 + .22 * Math.sin(t * .31)
    waves.forEach((loop, i) => loop.rotation.set(Math.PI / 2 + .5 * Math.sin(t + .36 * i), 0, 0))
  }
}

export function sculpture(scene) {
  const pivot = new T.Group()
  scene.add(pivot)
  const metal = alloy()
  const chrome = new T.MeshStandardMaterial({color: 0xc9dddd, metalness: .94, roughness: .2})
  const neon = new T.MeshBasicMaterial({color: new T.Color(.25, 3.5, 2.65)})
  const core = mesh(pivot, new T.SphereGeometry(.385, 96, 64), new T.MeshPhysicalMaterial({
    metalness: .93, roughness: .15, clearcoat: 1, color: 0x77ddcf, emissive: 0x022520,
  }))
  const lattice = mesh(core, new T.IcosahedronGeometry(.409, 3), new T.MeshBasicMaterial({
    wireframe: true, color: 0x86ffe7, transparent: true, opacity: .32,
  }))
  const light = new T.PointLight(0x54ffcf, 5.5, 3.5)
  pivot.add(light)
  const orbit = new T.Group()
  pivot.add(orbit)
  mesh(orbit, new T.TorusGeometry(2.18, .0035, 6, 384), new T.MeshBasicMaterial({color: 0x7dc5bb}))
  for (const [angle, size] of [[.3, .06], [2.91, .035], [4.52, .022]]) {
    const dot = mesh(orbit, new T.SphereGeometry(size, 24, 16), size > .04 ? chrome : neon)
    dot.position.set(2.18 * Math.cos(angle), 2.18 * Math.sin(angle), 0)
  }
  const models = []
  return (index, time, x, y, phase) => {
    if (!models[index]) {
      const group = new T.Group()
      pivot.add(group)
      const animate = [gyroscope, helix, wave][index](group, metal, chrome, neon)
      models[index] = {group, animate}
    }
    models.forEach(({group}, i) => { group.visible = i === index })
    models[index].animate(time)
    core.visible = index !== 1
    lattice.rotation.set(.1 * time, -.13 * time, 0)
    orbit.rotation.set(1.31, 0, -.35 + .26 * time, 'ZXY')
    orbit.rotation.z = -.35 + .09 * Math.sin(time * .3)
    orbit.children.forEach((child, i) => {
      if (i) {
        const a = time * .21 + [0, .3, 2.91, 4.52][i]
        child.position.set(Math.cos(a) * 2.18, Math.sin(a) * 2.18, 0)
      }
    })
    pivot.position.y = .04 * Math.sin(time * .8)
    pivot.rotation.set(.23 * y, .32 * x + .145 * Math.sin(time * .38) + phase * Math.PI, 0)
    pivot.scale.setScalar(1 - .23 * Math.sin(Math.abs(phase) * Math.PI))
  }
}
