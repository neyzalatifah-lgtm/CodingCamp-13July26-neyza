# Design Document

## Overview

The Productivity Dashboard is a single-page web application (SPA) built with pure HTML, CSS, and Vanilla JavaScript — no frameworks, no build tools, no backend. It runs entirely in the browser with all state persisted in `localStorage`. The application is structured as three static files (`index.html`, `css/style.css`, `js/app.js`) and is deployable as-is to GitHub Pages.

The dashboard composes four independent widgets on one screen:

1. **Greeting Widget** — displays the current time (live clock), date, and a time-aware personalized greeting.
2. **Focus Timer** — a configurable Pomodoro-style countdown timer with start/stop/reset and audio completion alert.
3. **To-Do List** — a CRUD task manager with completion toggling, inline editing, and sort-by-status.
4. **Quick Links** — a URL shortcut manager that opens links in new tabs.

All user-configurable data (name, timer duration, tasks, links) survives page reloads through `localStorage` serialized as JSON.

---

## Architecture

### High-Level Structure

```
index.html          ← Single HTML entry point; hosts widget markup
css/style.css       ← All styles; defines CSS custom properties
js/app.js           ← All logic; self-contained IIFE module pattern
```

No module bundler, no import/export (to preserve `file://` compatibility with all target browsers). The entire JavaScript codebase lives in `app.js` as a structured set of cooperating namespace objects wrapped in an IIFE.

### Module Organization (inside `app.js`)

```
(function () {
  const Storage     // localStorage read/write helpers
  const Greeting    // Greeting widget controller
  const Timer       // Focus Timer controller
  const Todos       // To-Do List controller
  const Links       // Quick Links controller
  const App         // Bootstrapper — wires everything on DOMContentLoaded
})();
```

Each controller is a plain object literal with `init()`, internal state, and DOM-manipulation methods. Controllers are deliberately decoupled — they read/write their own `localStorage` keys and manage their own DOM subtrees.

### Data Flow

```
User Interaction
      │
      ▼
DOM Event Listener (inside controller)
      │
      ▼
Controller updates in-memory state
      │
      ├──► renderToDOM()   — updates widget HTML
      └──► Storage.save()  — persists to localStorage (JSON.stringify)

Page Load
      │
      ▼
App.init()
      │
      └──► Controller.init() for each widget
                │
                └──► Storage.load() → JSON.parse in try/catch → default fallback
```

### Mermaid Architecture Diagram

```mermaid
graph TD
    HTML[index.html] -->|loads| CSS[css/style.css]
    HTML -->|loads| JS[js/app.js]
    JS --> AppInit[App.init]
    AppInit --> G[Greeting.init]
    AppInit --> T[Timer.init]
    AppInit --> TD[Todos.init]
    AppInit --> L[Links.init]
    G --> LS[(localStorage)]
    T --> LS
    TD --> LS
    L --> LS
    User((User)) -->|events| G
    User -->|events| T
    User -->|events| TD
    User -->|events| L
```

---

## Components and Interfaces

### Storage Module

```js
const Storage = {
  save(key, value) { ... },   // JSON.stringify, catches quota errors
  load(key, fallback) { ... } // JSON.parse in try/catch, returns fallback on null/error
}
```

**Keys used:**

| Key | Value type | Default |
|-----|-----------|---------|
| `pd_name` | `string` | `"Friend"` |
| `pd_timer_duration` | `number` (minutes, 1–60) | `25` |
| `pd_tasks` | `Task[]` JSON | `[]` |
| `pd_links` | `Link[]` JSON | `[]` |

---

### Greeting Widget

**DOM contract:**
- `#greeting-name` — editable `<span>` or `<input>` displaying the user's name
- `#greeting-message` — text node with time-aware phrase ("Good morning", etc.)
- `#greeting-time` — live clock display (HH:MM:SS)
- `#greeting-date` — current date string
- `#greeting-name-input` — text input for setting a new name
- `#greeting-name-error` — inline validation error element

**Controller interface:**
```js
Greeting.init()            // reads name from Storage, starts setInterval clock
Greeting.setName(name)     // validates (1–30 chars), saves, re-renders
Greeting.getGreeting(hour) // pure fn: returns greeting string for a given hour (0–23)
Greeting.formatTime(date)  // pure fn: returns "HH:MM:SS"
Greeting.formatDate(date)  // pure fn: returns e.g. "Monday, July 14, 2025"
```

---

### Focus Timer

**DOM contract:**
- `#timer-display` — MM:SS countdown text
- `#timer-start` — start button
- `#timer-stop` — stop button
- `#timer-reset` — reset button
- `#timer-duration-input` — number input for Pomodoro duration
- `#timer-complete-msg` — hidden "Session complete!" element
- `#timer-duration-error` — inline error for invalid duration input

**Controller interface:**
```js
Timer.init()               // loads duration from Storage, renders initial display
Timer.start()              // begins setInterval countdown
Timer.stop()               // pauses (clears interval), no-op if not running
Timer.reset()              // clears interval, restores display to current duration
Timer.setDuration(mins)    // validates (1–60 int), saves, takes effect after reset
Timer.formatDisplay(secs)  // pure fn: converts total seconds → "MM:SS"
Timer.onComplete()         // cancels interval, shows message, plays Web Audio beep
```

**State variables:**
```js
{ remainingSecs, totalSecs, intervalId, isRunning, durationMins }
```

---

### To-Do List

**DOM contract:**
- `#todo-input` — text input for new task name
- `#todo-add-btn` — add button
- `#todo-list` — `<ul>` containing task `<li>` elements
- `#todo-sort-btn` — sort button
- `#todo-input-error` — inline error for empty submission

Each task `<li>` has:
- `.task-name` — text display and inline-edit input
- `.task-complete-btn` — toggle completion
- `.task-edit-btn` — enter edit mode
- `.task-delete-btn` — delete task
- `.task-edit-error` — inline error for invalid edit

**Controller interface:**
```js
Todos.init()               // loads tasks from Storage, renders list
Todos.addTask(name)        // validates, appends, saves, renders
Todos.editTask(id, name)   // validates, updates, saves, renders
Todos.toggleComplete(id)   // flips completed flag, saves, renders
Todos.deleteTask(id)       // removes, saves, renders
Todos.sortTasks()          // pending-first render (does NOT mutate Storage order)
Todos.renderList(tasks)    // full re-render of #todo-list from task array
Todos.validateName(name)   // pure fn: returns {valid, error}
```

---

### Quick Links

**DOM contract:**
- `#links-name-input` — link label input
- `#links-url-input` — URL input
- `#links-add-btn` — add button
- `#links-grid` — container for shortcut buttons
- `#links-name-error` — inline error
- `#links-url-error` — inline error

Each shortcut renders as a `<button>` (or `<a>` styled as button) with a delete icon.

**Controller interface:**
```js
Links.init()               // loads links from Storage, renders grid
Links.addLink(name, url)   // validates, normalizes URL, saves, renders
Links.deleteLink(id)       // removes, saves, renders
Links.normalizeUrl(url)    // pure fn: prepends https:// if no http(s):// prefix
Links.openLink(url)        // calls window.open(url, '_blank')
Links.validateName(name)   // pure fn: returns {valid, error}
Links.validateUrl(url)     // pure fn: returns {valid, error}
```

---

## Data Models

### Task

```js
/**
 * @typedef {Object} Task
 * @property {string} id          - Unique ID (e.g. crypto.randomUUID() or Date.now().toString())
 * @property {string} name        - Task description, 1–200 chars
 * @property {boolean} completed  - Completion state
 * @property {number} insertOrder - Integer preserving original insertion order for sort
 */
```

Example:
```json
{
  "id": "1720958423001",
  "name": "Finish the design doc",
  "completed": false,
  "insertOrder": 0
}
```

Stored at `pd_tasks` as `JSON.stringify(Task[])`.

---

### Link

```js
/**
 * @typedef {Object} Link
 * @property {string} id    - Unique ID
 * @property {string} name  - Display label, 1–50 chars
 * @property {string} url   - Full URL (always starts with http:// or https://)
 */
```

Example:
```json
{
  "id": "1720958500234",
  "name": "GitHub",
  "url": "https://github.com"
}
```

Stored at `pd_links` as `JSON.stringify(Link[])`.

---

### Settings (scalar values in localStorage)

```
pd_name            → string (1–30 chars, default "Friend")
pd_timer_duration  → string of integer (1–60, default "25") — stored as string by localStorage
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting message coverage

*For any* hour value in 0–23, `Greeting.getGreeting(hour)` SHALL return exactly one of "Good morning", "Good afternoon", "Good evening", or "Good night" — and the mapping SHALL be exhaustive with no hour left unmapped.

**Validates: Requirements 3.3, 3.4, 3.5, 3.6**

---

### Property 2: Time display format

*For any* `Date` object, `Greeting.formatTime(date)` SHALL return a string matching the pattern `HH:MM:SS` where `HH` is the zero-padded 24-hour value (00–23), `MM` is the zero-padded minutes (00–59), and `SS` is the zero-padded seconds (00–59).

**Validates: Requirements 3.2**

---

### Property 3: Name validation boundaries

*For any* string input to `Greeting.setName`, the function SHALL accept the input if and only if its trimmed length is between 1 and 30 inclusive; all other inputs (empty, whitespace-only, or longer than 30) SHALL be rejected without writing to localStorage.

**Validates: Requirements 3.7, 3.11**

---

### Property 4: Name persistence round-trip

*For any* valid name string (1–30 chars), setting it via `Greeting.setName` and then reading `Storage.load('pd_name', 'Friend')` SHALL return the same string.

**Validates: Requirements 3.8**

---

### Property 5: Timer display format

*For any* total seconds value in 0–3600, `Timer.formatDisplay(secs)` SHALL return a string matching the pattern `MM:SS` where both parts are zero-padded to two digits and `SS` is in 0–59 and `MM` in 0–60.

**Validates: Requirements 4.1**

---

### Property 6: Timer duration validation

*For any* value submitted as Pomodoro duration, `Timer.setDuration` SHALL accept the value if and only if it is a whole number between 1 and 60 inclusive; all other values SHALL be rejected without writing to localStorage.

**Validates: Requirements 4.7**

---

### Property 7: Task name validation

*For any* string input to `Todos.validateName`, the function SHALL return `valid: true` if and only if the trimmed length is between 1 and 200 inclusive; empty or whitespace-only strings and strings exceeding 200 characters SHALL return `valid: false`.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

---

### Property 8: Task list add/persistence round-trip

*For any* valid task name, after calling `Todos.addTask(name)`, reading `Storage.load('pd_tasks', [])` and parsing SHALL return an array that contains an entry with that exact name.

**Validates: Requirements 5.1, 5.7**

---

### Property 9: Task completion toggle idempotence pair

*For any* task, toggling its `completed` state twice (via `Todos.toggleComplete`) SHALL return the task to its original `completed` value — i.e., toggle is its own inverse.

**Validates: Requirements 5.5**

---

### Property 10: Task sort order invariant

*For any* task list, after calling `Todos.sortTasks()`, all tasks where `completed === false` SHALL appear before all tasks where `completed === true` in the rendered list. The underlying localStorage array (insertion order) SHALL remain unmodified.

**Validates: Requirements 5.9**

---

### Property 11: URL normalization

*For any* URL string that does not begin with `http://` or `https://`, `Links.normalizeUrl(url)` SHALL prepend `https://`; URLs already beginning with `http://` or `https://` SHALL be returned unchanged.

**Validates: Requirements 6.4**

---

### Property 12: Quick Links persistence round-trip

*For any* valid link name and URL, after calling `Links.addLink(name, url)`, reading `Storage.load('pd_links', [])` SHALL return an array containing an entry with the normalized URL and that exact name.

**Validates: Requirements 6.1, 6.7**

---

### Property 13: localStorage serialization round-trip

*For any* valid `Task[]` or `Link[]` array, `JSON.parse(JSON.stringify(array))` SHALL produce a value deeply equal to the original array — verifying that the chosen data models are JSON-round-trip safe.

**Validates: Requirements 7.2, 7.3**

---

### Property 14: localStorage fallback on missing or corrupt data

*For any* localStorage key that either returns `null` or contains a non-JSON string, `Storage.load(key, fallback)` SHALL return the `fallback` value without throwing.

**Validates: Requirements 7.4**

---

## Error Handling

### Validation Errors (user-facing)

All input validation errors are surfaced inline — adjacent to the offending input — using dedicated error elements (e.g., `#greeting-name-error`). Errors clear when the user modifies the input or successfully submits.

| Scenario | Behavior |
|----------|----------|
| Name > 30 chars | Show inline error; do not save |
| Empty/whitespace task name | Show "Task name must not be empty"; do not add/edit |
| Task name > 200 chars | Show inline error; do not add/edit |
| Empty/whitespace link name or URL | Show inline error; do not add |
| Timer duration outside 1–60 | Show inline error; do not save |

### Runtime / localStorage Errors

- **Storage read failure** (`JSON.parse` throws, key is `null`): caught in `Storage.load()` — returns the supplied fallback value. Each widget's `init()` always provides a fallback, so no widget ever starts in an indeterminate state.
- **Storage write failure** (quota exceeded, SecurityError): caught in `Storage.save()` — logs a `console.warn` message and returns without crashing. The in-memory state is still updated, so the UI remains functional for the current session.
- **localStorage unavailable** (private browsing in some browsers): the same try/catch in `Storage.save/load` catches `SecurityError`; widgets operate on defaults and in-memory state only.

### Timer Edge Cases

- Calling `Timer.stop()` when not running: guarded by `isRunning` flag; no-op.
- Duration change while timer is active or paused: the new value is saved to localStorage but `totalSecs` is only updated on `Timer.reset()` — the running display is unaffected.
- Countdown reaching exactly 0: `onComplete()` explicitly clears the interval before rendering to prevent a negative display or a spurious extra tick.

### Web Audio API

- If `AudioContext` is not available (unlikely on target browsers but possible in restricted environments): the beep call is wrapped in a try/catch. The timer still completes and shows the visual "Session complete!" message; only the audio is silently omitted.

---

## Testing Strategy

### Overall Approach

The testing strategy uses a **dual approach**:
- **Unit tests** for specific examples, edge cases, validation rules, and integration points.
- **Property-based tests** for universal correctness properties that must hold across a wide range of inputs.

The target test runner is **Vitest** (or Jest) — both work in a Node.js environment and can exercise the pure-function layer of `app.js` without a browser. The DOM-interaction layer is tested with **jsdom** (built into Vitest's `jsdom` environment).

For property-based testing, the project uses **fast-check** (a mature TypeScript/JavaScript PBT library). Each property test runs a minimum of **100 iterations**.

### What is Tested with Property-Based Tests

Each correctness property from the section above maps to exactly one `fc.property` test. Tags follow the format:

```
// Feature: productivity-dashboard, Property N: <property text>
```

**Properties with PBT tests:**

| Property | `fast-check` arbitraries |
|----------|--------------------------|
| 1 — Greeting coverage | `fc.integer({min:0, max:23})` |
| 2 — Time display format | `fc.date()` |
| 3 — Name validation boundaries | `fc.string()` |
| 4 — Name persistence round-trip | `fc.string({minLength:1, maxLength:30})` |
| 5 — Timer display format | `fc.integer({min:0, max:3600})` |
| 6 — Timer duration validation | `fc.oneof(fc.integer(), fc.string(), fc.float())` |
| 7 — Task name validation | `fc.string()` |
| 8 — Task add/persistence round-trip | `fc.string({minLength:1, maxLength:200})` |
| 9 — Task toggle idempotence | `fc.record({id: fc.uuid(), name: fc.string(), completed: fc.boolean(), insertOrder: fc.nat()})` |
| 10 — Sort order invariant | `fc.array(fc.record({...}))` |
| 11 — URL normalization | `fc.string()` |
| 12 — Quick Links round-trip | `fc.string({minLength:1, maxLength:50})` + `fc.webUrl()` |
| 13 — JSON round-trip | `fc.array(taskArbitrary)`, `fc.array(linkArbitrary)` |
| 14 — Storage fallback | `fc.string()` (as corrupt JSON) |

### What is Tested with Unit/Integration Tests

- **Greeting time display**: `formatTime` and `formatDate` output format on fixed dates.
- **Timer countdown**: verify `remainingSecs` decrements correctly each tick; verify `onComplete()` fires at 0.
- **Focus timer stop no-op**: calling `stop()` when `isRunning === false` leaves state unchanged.
- **Task CRUD**: add → length increases; delete → element absent; edit → name updated.
- **Quick Links open**: `Links.openLink` calls `window.open` with the correct URL and `'_blank'`.
- **Sort does not mutate storage**: after `sortTasks()`, the raw localStorage JSON remains in insertion order.
- **localStorage fallback**: `Storage.load` with `null` and with `"{bad json"` both return the fallback.
- **Duration deferred update**: setting a new duration while timer is running does not change the displayed countdown.

### Accessibility

- Manual keyboard navigation test (Tab order, Enter/Space activation, visible focus ring).
- Run **axe-core** in a browser or jsdom environment against the rendered HTML to catch WCAG 2.1 AA issues automatically where detectable.

### Browser Smoke Tests

- Manually open `index.html` via `file://` in Chrome, Firefox, Edge, and Safari — verify all four widgets render and all interactions work.
- No automated cross-browser CI is required for a static personal dashboard; manual verification is sufficient.

### Performance

- No automated benchmark is required. The "within 2 seconds" and "within 100 ms" criteria are verified manually using browser DevTools (Lighthouse for load time, Event Listener timing for interaction latency).
