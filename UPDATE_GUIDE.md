# Maintaining the portfolio

## Content

Edit [portfolio.js](src/data/portfolio.js) for the profile, social links, education, experience, skills, hackathons, projects and contact form. The grid, project drawer, search and terminal share that data. Set a project’s optional `live` property to show its demo link and `research` to include it in the research list.

Keep project URLs public. When adding a project, choose an icon from [ProjectCover.jsx](src/components/ProjectCover.jsx) and assign a unique position in the `LOTS` array in [ProjectWorld.jsx](src/components/ProjectWorld.jsx). Add connections in `LINKS` using zero-based project indices.

The short display name and role are in [Hero.jsx](src/components/Hero.jsx). The full name appears in the profile, terminal and footer. Replace the portrait and résumé at `public/profile.jpg` and `public/resume.pdf`. For a name change, check the title in `index.html`, logo, résumé filename and terminal prompt as well.

## Layout and motion

[App.jsx](src/App.jsx) owns the project view and dialogs. Keep section IDs and [navigation.js](src/data/navigation.js) in sync. The first five navigation entries appear in the desktop center bar. Terminal and contact have dedicated controls.

Edit `src/index.css` for shared colors and buttons, `src/styles/orbit.css` for the header and hero, and `src/styles/sequence.css` for content sections. The terminal and dialogs also have component stylesheets.

The art direction pairs `public/fjord.webp` with transparent renders in `public/orbit.webp`, `public/helix.webp` and `public/pulse.webp`. If the scene changes, refresh these images from paused frames. Keep the canvas and landscape waterlines aligned at 81.5% of the scene height.

## Before publishing

Run the checks in the [README](README.md). Test narrow and wide viewports, reduced motion, WebGL disabled, keyboard navigation, the résumé download, both project layouts and contact validation. Mock Formspree requests in automated tests to avoid sending messages.
