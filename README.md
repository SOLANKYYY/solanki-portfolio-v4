# Solanki Om Narendra — Interactive Portfolio

Explore Om Solanki’s projects through an isometric campus, a project directory or an interactive terminal. The portfolio uses React, Vite, Tailwind CSS and a Canvas scene. Project descriptions and navigation live in data files.

**[Explore the portfolio](https://solanki-portfolio-v4.vercel.app/)** · [Project data](src/data/portfolio.js) · [Terminal guide](TERMINAL_INTEGRATION.md) · [Content update guide](UPDATE_GUIDE.md)

## Run locally

Use Node.js 18 or newer. From the repository root, run the following commands.

~~~bash
npm install
npm run dev
~~~

Open the local URL printed by Vite. The default port is 5173. The original package
manifest and lockfile are retained; this update adds no dependencies.

~~~bash
npm run build
npm run preview
~~~

The production output is dist/. It can be served by any static host. No application
server, API key, database, or environment file is needed for the supplied setup.

## Page sequence

| Position | Section | Anchor | Component |
| --- | --- | --- | --- |
| 1 | Hero, typing headline, CV, quick links, floating navigation | #hero | Hero.jsx |
| 2 | About Me, original profile photo, bio, identity, languages, stats | #about | About.jsx |
| 3 | Education & Experience, hackathons, research and experimentation | #experience | JourneySection.jsx |
| 4 | Categorized skill badges | #arsenal | Skills.jsx |
| 5 | Project buildings, grid, tag filters, directory, dossiers | #projects | ProjectsShowcase.jsx |
| 6 | Meet Me Through The Terminal | #terminal | Terminal.jsx |
| 7 | Contact CTA, social links, footer | #contact | Contact.jsx |

App.jsx renders these components explicitly in this order. The floating navigation
and Ctrl/Cmd+K search use src/data/navigation.js in the same order.

## Cinematic intro

Preloader.jsx displays “Hello”, then “Welcome to Solanki Portfolio”, then reveals
the full name. It reads the two real Hero title rectangles and computes a FLIP
transform for each word group. “Solanki” docks into the charcoal title;
“Om Narendra” docks into the metallic gold title. The page fades in during flight.

The intro runs once per browser origin using the localStorage key
solanki:cinematic-intro:v1. A later page reload skips it. A fresh origin or cleared
site storage replays it. If browser storage is blocked, it may replay on reload.

Skip intro and Escape reveal the page immediately. Reduced-motion visitors and
direct section links bypass the intro. Resizing or hiding the tab during the
intro completes it gracefully. Font waiting is bounded and a six-second fallback
prevents an animation from blocking the page. The underlying page is inert until
the intro completes, after which focus moves to the Hero heading.

## Floating objects and project world

FloatingBackground.jsx renders five CSS glass orbs / wireframe nodes (three on
small screens). A single requestAnimationFrame loop applies drift, depth parallax,
pointer repulsion, and tilt through translate3d and rotation transforms. The
animation retains its phase when paused.

The project district uses lightweight 2D Canvas to draw six glass-and-gold
architectural structures in an isometric view. Hover lifts a building, lights
its paths, and expands a ground ripple. Selection eases the camera toward the
building and opens its project dossier. The directory provides the same action
through ordinary keyboard-accessible buttons.

Project filters use the exact tags in the existing data. The world dims projects
outside the filter; Grid View shows matching cards with original descriptions,
metrics, and GitHub links. On small screens the initial mode is Grid View, with
both modes available through the HUD or section switch.

Both animation loops use delta time, cap work at roughly 60 frames per second,
pause when their surface is outside the viewport or the tab is hidden, and clean
up observers, timers, and events. Canvas pixel density is capped at 1.6. Pointer
hit calculations run once per rendered frame. Ambient motion also pauses while
a modal or the intro is open. Reduced motion disables idle/flight effects.

60 FPS is a target, not a measured guarantee on every device. No browser/device
performance benchmark was run during this update.

## Contact drawer

The Contact section contains “Send a Message” and an “Email Me” link. It has no
embedded contact form. Send a Message opens ContactModal.jsx through DialogFrame.jsx.

The native dialog provides modal focus containment and background inertness.
Its glass panel slides in, with a blurred backdrop, a visible close control,
Escape handling, backdrop dismissal, and focus restoration.

The four fields are Name, Email Address, Subject, and Message. The existing
endpoint is already configured in src/data/portfolio.js:

https://formspree.io/f/mdalbzlw

The form validates input, sends a FormData POST with Accept: application/json,
disables repeat submission while sending, and displays loading, success, field
validation, network, timeout, and rate-limit feedback. Closing the drawer keeps
a draft; an in-progress submission can finish while the drawer is closed.
The form clears only after a successful response.

The helper uses Formspree's named email and subject fields. See the official
[subject field documentation](https://help.formspree.io/articles/building-your-form/email-subject-line).
The endpoint's activation, account limits, and email delivery remain controlled
by its existing Formspree account. No real message was submitted during verification.

## Source map

| Path | Purpose |
| --- | --- |
| src/App.jsx | Section order, intro state, view mode, global overlays, search shortcut |
| src/main.jsx | React entry and final stylesheet ordering |
| src/data/portfolio.js | Preserved profile, bio, education, experience, skills, projects, contact endpoint |
| src/data/navigation.js | Ordered section anchors |
| src/components/Preloader.jsx and Preloader.css | Welcome stages, measured word flight, skip and fallback |
| src/lib/intro.js | Once-per-visit storage policy and word geometry |
| src/components/FloatingBackground.jsx and FloatingBackground.css | Ambient objects and pointer motion |
| src/hooks/useMotionPreferences.js | Motion preference, visibility, reference-counted scroll locking |
| src/components/DialogFrame.jsx and DialogFrame.css | Shared native dialog shell |
| src/components/ContactModal.jsx and ContactModal.css | Four-field contact form and submission states |
| src/lib/contactForm.js | Validation and injectable Formspree request helper |
| src/components/FloatingDock.jsx | Desktop/mobile floating navigation and shortcuts |
| src/components/Hero.jsx | Measured title slots, typing headline, CV and links |
| src/components/About.jsx | Original biography, portrait, identity and statistics |
| src/components/JourneySection.jsx | Academic and professional journey, hackathons, experimental work |
| src/components/Skills.jsx | Category filtering and interactive badges |
| src/components/SectionHeading.jsx | Shared section heading |
| src/components/ProjectsShowcase.jsx | World/grid switch, project filters, directory |
| src/components/ProjectWorld.jsx | Isometric buildings, hover, camera and canvas lifecycle |
| src/components/ProjectGrid.jsx | Minimal project cards |
| src/components/ProjectCover.jsx | Existing procedural architectural cover artwork |
| src/components/ProjectDrawer.jsx | Accessible project dossier |
| src/components/CommandPalette.jsx | Project and section search |
| src/components/Terminal.jsx and Terminal.css | Existing interactive CLI |
| src/components/Contact.jsx | Contact CTA, direct links and footer |
| src/styles/sequence.css | Shared luxury theme, section layouts and responsive styling |
| src/index.css | Existing base/world/dossier styles |
| public/profile.jpg and public/resume.pdf | Original portrait and résumé |
| scripts/verify-sequence.mjs | Non-browser regression checks |

Earlier, unused component files are retained in the source archive for reference.
App.jsx no longer imports OverviewSections.jsx; it must not be added back to the
page because it bundles sections in the previous order.

## Data integrity

The profile data module, portrait, résumé, package manifest, lockfile, and terminal
component/style are byte-for-byte unchanged from the preceding project. Academic
statistics come from the supplied records; project and hackathon counts are
derived from those records. Research highlights link to existing experimental
projects and do not add publication or achievement claims.

Repository URLs are retained exactly. The source already flags the LeetCode URL
for verification; no replacement repository was invented. Live-demo links appear
only when supplied by a project's data. Existing architectural cover artwork is
preserved; it is not a photograph of a deployed project.

## Verification

~~~bash
node --test scripts/verify-sequence.mjs
~~~

Seven non-browser checks cover rendered section order and original content,
contact field validation, FormData names, success/error responses, rate limits,
network failures, aborts, intro visit policy, and word-flight geometry.

The production build passes. No live form message was sent, no site was deployed,
and no live-browser or device-specific performance test was performed. The supplied
live reference URL could not be loaded during this update; the implementation
follows the explicit seven-section sequence and the supplied project data.

See UPDATE_GUIDE.md for file integration and TERMINAL_INTEGRATION.md for CLI behavior.
