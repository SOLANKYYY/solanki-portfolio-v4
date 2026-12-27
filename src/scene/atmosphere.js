import * as T from 'three'

export function fireflies(scene) {
  const positions = []
  let seed = 17
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < 600; i++) positions.push((random() - .5) * 6, (random() - .5) * 5, random() * 5 - 2.5)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const mat = new T.ShaderMaterial({
    uniforms: { clock: {value: 0}, pixelScale: {value: 1} },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float clock, pixelScale;
      varying float glow;
      void main() {
        vec3 p = position;
        float seed = 40. * p.z;
        float speed = .04 + .045 * cos(seed);
        p.x += sin(seed + clock * .23) * .16;
        p.y = mod(p.y + clock * speed + 2.5, 5.) - 2.5;
        glow = (1. - smoothstep(1.3, 2.75, length(p.xy))) * (.61 + .39 * sin(seed + clock * .9));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = max(1., pixelScale * (1.65 + 2.8 * pow(abs(sin(seed)), 16.)));
      }`,
    fragmentShader: `
      varying float glow;
      void main() {
        float a = max(0., 1. - 2. * distance(gl_PointCoord, vec2(.5)));
        gl_FragColor = vec4(.42, 1.7, 1.32, a * a * glow);
      }`,
  })
  scene.add(new T.Points(geo, mat))
  return (t, width) => {
    mat.uniforms.clock.value = t
    mat.uniforms.pixelScale.value = width / 730
  }
}

// A single transparent composite keeps the HTML and landscape sharp. Generate
// mip levels on the HDR texture so bloom has both a tight and a diffuse halo.
export function atmosphere(texture, full) {
  return new T.ShaderMaterial({
    defines: full ? { FULL_QUALITY: 1 } : {},
    uniforms: {
      frame: {value: texture}, aspect: {value: 1}, motion: {value: 0},
      clock: {value: 0}, waterline: {value: .185},
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: `
      uniform sampler2D frame;
      uniform float motion, aspect, clock, waterline;
      varying vec2 vUv;
      const vec2 center = vec2(.5, .53);
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * .1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x),f.y);
      }
      vec3 blur(vec2 p, float level) {
        vec2 t = .49 * exp2(level) / vec2(textureSize(frame, 0));
        return .25 * (textureLod(frame,p+t,level).rgb + textureLod(frame,p-t,level).rgb
          + textureLod(frame,p+t*vec2(1,-1),level).rgb + textureLod(frame,p+t*vec2(-1,1),level).rgb);
      }
      vec3 bloom(vec2 p) {
        return textureLod(frame,p,1.6).rgb * .10
          + blur(p,3.2) * .16
          + blur(p,4.7) * .15;
      }
      #ifdef FULL_QUALITY
      // Orthographic projection onto a horizontal mirror plane. Perturb
      // the reflected ray with two moving fields of capillary waves.
      vec3 reflection(float depth) {
        vec2 p = vec2(vUv.x, waterline + depth * 1.14);
        float ripples = noise(vec2(p.x * 43., p.y * 530. - clock * 1.5)) - .5;
        ripples += .6 * noise(vec2(p.x * 90. + clock, p.y * 280.)) - .3;
        p += vec2(.04, .18) * ripples * (.42 + 4. * depth);
        vec3 light = textureLod(frame, p, 2.5).rgb + bloom(p);
        float shore = 1. - smoothstep(.52,.70,vUv.x);
        return light * .16 * shore * smoothstep(.0,.035,depth) * (1.-smoothstep(.07,.18,depth));
      }
      // Integrate a cone of light through a drifting, non-uniform mist.
      float shafts(vec2 xy) {
        vec3 ray = vec3(xy, -1.);
        float sum = 0.;
        for (int i=0; i<9; i++) {
          ray.z += .2;
          vec3 q = ray - vec3(.5,.58,0.);
          float d = dot(q, vec3(-.58,-.815,0.));
          float radius = .025 + .28 * d;
          float dist = max(.0, dot(q,q)-d*d);
          float fog = noise(vec2(ray.x*14. - ray.y*10. + clock*.09, ray.z*2.5));
          sum += smoothstep(0.,.5,d) * exp(-dist/(radius*radius+.001)) * fog / (1.+d*d);
        }
        return sum * .006;
      }
      #endif
      void main() {
        vec2 uv = vUv;
        vec2 p = (uv-center) * vec2(1.,1./aspect);
        vec4 layer = textureLod(frame, uv, 0.);
        vec3 glow = bloom(uv);
        #ifdef FULL_QUALITY
        if (motion > .001) {
          // Exposure samples along the screen-space motion of the spin.
          vec2 travel = vec2(-p.y, p.x * aspect) * motion;
          for (int i=1; i<7; i++) layer += textureLod(frame, uv - travel * float(i)/6., 0.);
          layer /= 7.;
        }
        if (uv.y < waterline) glow += reflection(waterline-uv.y);
        else glow += vec3(.22,1.,.8) * shafts(p) * (1. - layer.a);
        #endif
        float fade = smoothstep(.0,.09,uv.y) * (1. - smoothstep(.38,.5,abs(p.x))) * smoothstep(0.,.07,1.-uv.y);
        vec3 linear = layer.rgb + glow * vec3(.58,.96,.88);
        vec3 color = pow(1. - exp(-linear * 1.05),vec3(.50));
        float alpha = clamp(max(layer.a, max(color.r,max(color.g,color.b))),0.,1.);
        gl_FragColor = vec4(color / max(.001,alpha), alpha * fade);
      }
    `,
  })
}
