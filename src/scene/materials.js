import * as T from 'three'

// Linear, floating-point equirectangular light probe. Intensities above 1
// preserve the moon and the bright banks of cloud in specular reflections.
export function nightProbe() {
  const w = 512, h = 256
  const pixels = new Float32Array(w * h * 4)
  const moon = new T.Vector3(.6, .68, -.4).normalize()
  const dir = new T.Vector3()
  for (let j = 0; j < h; j++) {
    const lat = Math.PI * ((j + .5) / h - .5)
    for (let i = 0; i < w; i++) {
      const lon = 2 * Math.PI * ((i + .5) / w - .5)
      dir.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon))
      const {x, y, z} = dir
      const disk = 76 * Math.pow(Math.max(0, dir.dot(moon)), 450)
      const cloud = Math.exp(-Math.pow((y - .07 + .03 * Math.sin(lon * 8)) * 9, 2))
      const key = 5 * Math.exp(-Math.pow((x + .52) * 6, 2)) * Math.max(y + .25, 0)
      const rim = 5 * Math.exp(-Math.pow((y + .28) * 23, 2)) * Math.max(-z, 0)
      const sky = .008 + .17 * Math.max(y, 0) + disk + key + rim
      const glint = .07 + .86 * Math.max(x, 0)
      pixels.set([sky * .89 + cloud * glint * .36, sky + cloud * glint,
        sky * 1.02 + cloud * glint * .82, 1], 4 * (w * j + i))
    }
  }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}

function paint(draw) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 256
  draw(canvas.getContext('2d'))
  const tex = new T.CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

export function alloy() {
  // UV horizontal = circumference, vertical = rounded cross section.
  const map = paint(ctx => {
    ctx.fillStyle = '#687279'
    ctx.fillRect(0, 0, 2048, 256)
    for (let i = 0; i < 256; i++) {
      ctx.fillStyle = 'rgba(0,0,0,' + (.12 + .11 * Math.sin(i * 8.41)) + ')'
      ctx.fillRect(0, i, 2048, 1)
    }
    for (const y of [0, 64, 128, 192]) {
      ctx.fillStyle = '#c7d5d9'
      ctx.fillRect(0, y, 2048, 5)
      ctx.fillStyle = '#0a1317'
      ctx.fillRect(0, y + 6, 2048, 4)
      ctx.fillRect(0, y + 46, 2048, 12)
      ctx.fillStyle = '#bfcad0'
      ctx.fillRect(0, y + 59, 2048, 1)
    }
    for (let x = 0; x < 2048; x += 128) {
      ctx.fillStyle = '#080e10'
      ctx.fillRect(x, 0, 3, 256)
      ctx.fillStyle = '#dde7e8'
      ctx.fillRect(x + 3, 0, 1, 256)
      for (let tick = 0; tick < 16; tick++) {
        ctx.fillRect(x + 8 * tick, 83, 1.6, tick % 4 ? 7 : 18)
        ctx.fillRect(x + 8 * tick, 22, 1, tick % 4 ? 5 : 12)
      }
      ctx.font = 'bold 17px monospace'
      ctx.fillText(String(x / 128).padStart(2, '0'), x + 14, 166)
    }
  })
  map.colorSpace = T.SRGBColorSpace
  const emissiveMap = paint(ctx => {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, 2048, 256)
    ctx.fillStyle = '#fff'
    for (let x = 0; x < 2048; x += 256) {
      ctx.fillRect(x + 3, 49, 244, 6)
      ctx.fillRect(x + 14, 114, 188, 4)
      ctx.fillRect(x + 2, 179, 251, 5)
      for (let k = 0; k < 6; k++) ctx.fillRect(x + k * 7 + 65, 151, 3, 12)
    }
  })
  return new T.MeshStandardMaterial({
    map, metalness: .87, roughness: .27, bumpMap: map, bumpScale: .005,
    emissive: 0x56ffd4, emissiveIntensity: 3.7, emissiveMap,
  })
}
