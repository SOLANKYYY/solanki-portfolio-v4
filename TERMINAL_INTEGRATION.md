# Meet Me Through The Terminal

The terminal is already integrated as section six, immediately after Projects
and before Contact / Footer. It requires no additional packages.

## Component integration

1. Copy `Terminal.jsx` and `Terminal.css` into `src/components/`.
2. Keep your existing `src/data/portfolio.js` and `public/resume.pdf`.
3. Add this import to the top of `src/App.jsx`:

```jsx
import Terminal from './components/Terminal'
```

4. Place the terminal after Projects and before Contact inside `<main>`. The
   complete updated App.jsx already does this:

```jsx
<Terminal />
```

`Terminal.jsx` imports `./Terminal.css` automatically. Do not duplicate that CSS
in `index.css`. Do not reintroduce OverviewSections; App now renders each section
individually in the required order. See UPDATE_GUIDE.md for the complete update.

## Run

For a fresh copy of the complete ZIP, run from the folder containing `package.json`:

```bash
npm install
npm run dev
```

For your existing installed project, use `npm run dev` after copying the files.

## Commands

| Command | Result |
| --- | --- |
| `help` | All nine commands with descriptions |
| `about` | Name, AI/ML role, software engineering role, location, and exact bio |
| `skills` | Existing skill categories, including the React learning label, plus IoT project experience |
| `projects` | All six featured projects and supplied GitHub links, plus the ReGenX hackathon record |
| `education` | Original degree, university, periods, and academic results |
| `contact` | Email, GitHub, and LinkedIn links |
| `resume` | Requests a new PDF tab and prints view/download links |
| `clear` | Empties the screen; keeps in-session history |
| `sudo` | The hiring Easter egg; also accepts arguments |

Commands are case-insensitive. Extra arguments are rejected except for `sudo`.
Nothing is evaluated as JavaScript, executed as a shell command, or sent to a server.

## Keyboard and touch

- Enter runs the current command. Up/Down traverses command history and restores an
  unfinished draft when returning to the input line.
- Tab completes a partial command. Ambiguous prefixes show selectable completions;
  another Tab moves focus normally. Shift+Tab is always standard focus navigation.
- Quick-command pills do not automatically bring up the mobile keyboard.
- The terminal output scrolls internally after a command; typing does not scroll the page.
- Close and minimize preserve the session; reopen/restore returns to the input.
- Expand increases the output height in the document, without a fullscreen overlay.
- The existing portfolio Ctrl/Cmd+K shortcut remains unchanged.

## Data and performance

The existing `portfolio.js`, résumé, dependencies, and terminal code are
unchanged. No missing repository URLs or achievements were invented. ReGenX has no
repository URL in the source and is labeled accordingly. The existing LeetCode
URL is retained exactly; its source record already contains a verification TODO.

The terminal uses component-local state, memoized output entries, at most 60 output
blocks and 100 history entries. It has no polling, perpetual animation, background
request, or added dependency. Sessions are memory-only and reset on page reload.
Performance still depends on the visitor's device and the rest of the page.

## Checks completed

- Production Vite build passed.
- Command parsing/output, safe text escaping, case handling, argument validation,
  history/draft behavior, Tab focus escape, buffer limits, résumé trigger, and
  close/minimize/expand behavior passed non-browser unit checks.
- Data, résumé, package files, and terminal source matched their pre-edit hashes.
- No live-browser or device-specific performance testing was performed.

The external reference site could not be loaded during this update; the component
implements your supplied terminal specification with original code.
