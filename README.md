# Om Solanki · Interactive portfolio

[Visit the portfolio](https://solanki-portfolio-v4.vercel.app/) · [Edit content](UPDATE_GUIDE.md) · [Terminal commands](TERMINAL_INTEGRATION.md)

A React and Vite portfolio for my AI, computer vision and full-stack projects. Switch between three mechanical sculptures in the hero, open a project from the grid or the isometric map, or use the terminal to browse the same data.

## Local development

Use Node.js 22 or 24 and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Vite prints the development URL. To check and preview a production build, run the following commands.

```sh
npm run lint
npm test
npm run build
npm run preview
```

Deploy the contents of `dist/` at the domain root. The fonts, résumé and images ship with the site. The contact form posts to the Formspree endpoint in [portfolio.js](src/data/portfolio.js). Replace that endpoint if you reuse the project.

## Controls

- Move the pointer across the sculpture to tilt it. Use the arrows to switch between Orbit, Helix and Pulse. The center button pauses or resumes motion.
- Press Ctrl+K or ⌘K to find sections and projects. Escape closes an open dialog.
- Filter projects by technology. In World View, select a building or open the keyboard-accessible directory.
- Type `help` in the terminal to see its commands. The terminal is a local interface to portfolio data.

## Rendering

The hero loads its Three.js code separately. The illustrated night landscape is a WebP background. A transparent WebGL canvas renders the sculpture, atmosphere and lake reflection over it.

| Effect | Implementation |
| --- | --- |
| High-poly meshes | Swept bevelled tracks, swept knot tubes and a polished sphere in [sculpture.js](src/scene/sculpture.js) |
| Texture mapping | UV coordinates place panel seams, printed markings and surface relief on the tracks |
| GPU instancing | Repeated radial ticks share geometry and material in InstancedMesh draws |
| Night HDRI | [materials.js](src/scene/materials.js) generates an equirectangular floating-point environment for reflections and lighting |
| PBR | Metallic roughness materials on the tracks and a clear-coated central sphere |
| Emission and bloom | A painted emission map and filtered HDR mip levels create the light strips and glow |
| Volumetric light | [atmosphere.js](src/scene/atmosphere.js) integrates scattering through a moving mist field |
| Planar reflections | The orthographic scene is mirrored in screen space at the waterline, with animated ripple distortion |
| Particles | Seeded points drift and pulse in the vertex shader |
| Motion blur | Seven exposure samples during model transitions, confined to the canvas |

[renderer.js](src/scene/renderer.js) reduces resolution and disables volumetric light, reflections and motion blur after two slow frame windows. It also starts in light mode if floating-point render targets are unavailable. The canvas stops animating off screen, behind dialogs and in hidden tabs. Reduced-motion preferences start it paused. Browsers without WebGL2 can switch between three static renders.
