# Portfolio terminal

[Terminal.jsx](src/components/Terminal.jsx) follows the project section in [App.jsx](src/App.jsx). It imports [Terminal.css](src/components/Terminal.css) and reads the shared [portfolio data](src/data/portfolio.js).

## Commands

| Command | Result |
| --- | --- |
| `help` | All nine commands with descriptions |
| `about` | Name, AI/ML role, software engineering role, location, and exact bio |
| `skills` | Existing skill categories, including the React learning label, plus IoT project experience |
| `projects` | All featured projects and supplied GitHub links, plus the ReGenX hackathon record |
| `education` | Original degree, university, periods, and academic results |
| `contact` | Email, GitHub, and LinkedIn links |
| `resume` | Requests a new PDF tab and prints view/download links |
| `clear` | Empties the screen and keeps in-session history |
| `sudo` | A hiring Easter egg that accepts arguments |

Commands are case-insensitive. Extra arguments are rejected except for `sudo`.
Nothing is evaluated as JavaScript, executed as a shell command, or sent to a server.

## Keyboard and touch

- Enter runs the current command. Up/Down traverses command history and restores an
  unfinished draft when returning to the input line.
- Tab completes a partial command. Ambiguous prefixes show selectable completions and
  another Tab moves focus normally. Shift+Tab is always standard focus navigation.
- Quick-command pills do not automatically bring up the mobile keyboard.
- The terminal output scrolls internally after a command; typing does not scroll the page.
- Close and minimize preserve the session; reopen/restore returns to the input.
- Expand increases the output height in the document, without a fullscreen overlay.
- The existing portfolio Ctrl/Cmd+K shortcut remains unchanged.

## Data and performance

The terminal uses component-local state, memoized output entries, at most 60 output
blocks and 100 history entries. It has no polling, perpetual animation, background
request, or added dependency. Sessions are memory-only and reset on page reload.
Performance still depends on the visitor's device and the rest of the page.
