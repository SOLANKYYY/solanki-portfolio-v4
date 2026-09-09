# Integrating the portfolio update

The complete project archive already contains all updated source files, original
assets, configuration, and the lockfile. Extract it into a new folder, run
npm install, then npm run dev. No placeholder endpoint or environment value is
required.

## Where the components are imported

The complete src/App.jsx in the archive imports:

~~~jsx
import Preloader from './components/Preloader'
import FloatingBackground from './components/FloatingBackground'
import ContactModal from './components/ContactModal'
import Hero from './components/Hero'
import About from './components/About'
import JourneySection from './components/JourneySection'
import Skills from './components/Skills'
import ProjectsShowcase from './components/ProjectsShowcase'
import Terminal from './components/Terminal'
import Contact from './components/Contact'
~~~

App owns the intro status, measured Hero title refs, active project view, contact
drawer state, project drawer state, and quick-search state. The complete App.jsx
includes all props, callbacks, and all seven sections. Use that full file instead
of merging the older OverviewSections component into the new layout.

Preloader, FloatingBackground, ContactModal, and DialogFrame each import their own
component CSS. src/main.jsx imports the existing src/index.css followed by
src/styles/sequence.css; this order ensures that the new page theme wins over
legacy layout rules.

## If updating an existing working copy

Copy the archive's complete src directory and its index.html and tailwind.config.js.
Retain the included public/profile.jpg, public/resume.pdf, package.json and
package-lock.json. The source data and these assets have not changed. Existing
installed dependencies are sufficient.

The new components depend on the included src/hooks/useMotionPreferences.js,
src/lib/intro.js, src/lib/contactForm.js and src/data/navigation.js.
Copying only Preloader.jsx or ContactModal.jsx without these support files will
not provide the full integration.

## Intro behavior

The Hero always mounts beneath the intro, so the destination word positions are
measurable. App passes stable first/rest refs to both Hero and Preloader. The
preloader reveals the page during the flight and releases inert/focus/scroll
state after completion. Only opacity is animated on the page wrapper, preserving
the measured word coordinates.

To replay the intro for your own review, remove only its storage key and reload:

~~~js
localStorage.removeItem('solanki:cinematic-intro:v1')
location.reload()
~~~

Do this on the home URL without a deep-link hash and with reduced motion disabled.
Visitors can always choose Skip intro or press Escape.

## Contact behavior

Contact.jsx receives App's onMessage callback. The callback opens ContactModal;
the page itself contains only the contact invitation and links.

ContactModal receives open and onClose props and stays mounted so a draft survives
closing. DialogFrame handles native modal focus behavior, overlay dismissal,
Escape, and the panel animation. The existing Formspree URL is read directly from
src/data/portfolio.js. Keep the actual account endpoint there if you later change
Formspree accounts; it is not a secret or an API key.

## Build and checks

~~~bash
npm run build
node --test scripts/verify-sequence.mjs
~~~

The checks inject fake request functions and do not send email. Email receipt,
live browser visuals and device frame rates were not verified in this update.
