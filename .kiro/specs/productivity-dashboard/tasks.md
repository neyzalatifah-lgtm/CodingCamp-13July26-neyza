# Implementation Plan: Productivity Dashboard

## Overview

Implement a single-page productivity dashboard as three static files (`index.html`, `css/style.css`, `js/app.js`). The implementation follows the module organization defined in the design: a top-level IIFE in `app.js` housing five controller objects (`Storage`, `Greeting`, `Timer`, `Todos`, `Links`, `App`). All state is persisted in `localStorage` via JSON. A Vitest + fast-check test suite validates the pure-function layer and correctness properties.

---

## Tasks

- [-] 1. Set up project skeleton and test infrastructure
  - Create `index.html` with semantic widget markup, all required IDs from the design's DOM contracts, and `<link>`/`<script>` tags using relative paths (`./css/style.css`, `./js/app.js`)
  - Create `css/style.css` with CSS custom properties for color palette and font, a baseline reset, and responsive layout using CSS grid/flexbox
  - Create `js/app.js` as an IIFE with empty stubs for `Storage`, `Greeting`, `Timer`, `Todos`, `Links`, and `App` namespace objects
  - Install Vitest and fast-check as dev dependencies (`package.json` with `"test"` script)
  - Create `tests/app.test.js` scaffold (imports, describe blocks, empty `it` placeholders)
  - _Requirements: 1.1, 1.2, 1.3, 2.2, 10.1, 10.2_

- [ ] 2. Implement the Storage module
  - [~] 2.1 Implement `Storage.save(key, value)` and `Storage.load(key, fallback)`
    - `save`: calls `JSON.stringify`, wraps `localStorage.setItem` in try/catch, logs `console.warn` on error
    - `load`: calls `localStorage.getItem`; returns fallback on `null`; wraps `JSON.parse` in try/catch, returns fallback on parse error
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ]* 2.2 Write property test for Storage fallback (Property 14)
    - **Property 14: localStorage fallback on missing or corrupt data**
    - Use `fc.string()` as corrupt JSON input; assert `Storage.load` returns the fallback without throwing
    - **Validates: Requirements 7.4**

  - [ ]* 2.3 Write unit tests for Storage module
    - Test `save` + `load` round-trip with valid object
    - Test `load` returns fallback when key is `null`
    - Test `save` silently catches quota errors
    - _Requirements: 7.2, 7.3, 7.4, 7.5_

- [ ] 3. Implement the Greeting Widget
  - [~] 3.1 Implement `Greeting.formatTime(date)` and `Greeting.formatDate(date)` pure functions
    - `formatTime`: returns zero-padded `HH:MM:SS` string
    - `formatDate`: returns human-readable date string (e.g., "Monday, July 14, 2025")
    - _Requirements: 3.1, 3.2_

  - [ ]* 3.2 Write property test for time display format (Property 2)
    - **Property 2: Time display format**
    - Use `fc.date()` arbitrary; assert output matches `/^\d{2}:\d{2}:\d{2}$/` and parts are in valid ranges
    - **Validates: Requirements 3.2**

  - [~] 3.3 Implement `Greeting.getGreeting(hour)` pure function
    - Returns "Good morning" for 5–11, "Good afternoon" for 12–16, "Good evening" for 17–20, "Good night" for 21–23 and 0–4
    - _Requirements: 3.3, 3.4, 3.5, 3.6_

  - [ ]* 3.4 Write property test for greeting message coverage (Property 1)
    - **Property 1: Greeting message coverage**
    - Use `fc.integer({min:0, max:23})`; assert return value is one of the four valid strings and every hour maps to exactly one
    - **Validates: Requirements 3.3, 3.4, 3.5, 3.6**

  - [~] 3.5 Implement `Greeting.setName(name)` with validation and `Greeting.init()`
    - `setName`: trims input, rejects if length < 1 or > 30 (shows `#greeting-name-error`), saves via `Storage.save('pd_name', ...)`, re-renders greeting
    - `init`: loads name from `Storage.load('pd_name', 'Friend')`, starts `setInterval` clock ticking every second, renders initial state
    - Gracefully handles `localStorage` unavailability (default name "Friend", no unhandled error)
    - _Requirements: 3.7, 3.8, 3.9, 3.10, 3.11_

  - [ ]* 3.6 Write property test for name validation boundaries (Property 3)
    - **Property 3: Name validation boundaries**
    - Use `fc.string()`; assert accepted iff trimmed length is 1–30; confirm rejected inputs do not write to localStorage
    - **Validates: Requirements 3.7, 3.11**

  - [ ]* 3.7 Write property test for name persistence round-trip (Property 4)
    - **Property 4: Name persistence round-trip**
    - Use `fc.string({minLength:1, maxLength:30})`; assert `Storage.load('pd_name', 'Friend')` equals the set name after `Greeting.setName`
    - **Validates: Requirements 3.8**

- [ ] 4. Implement the Focus Timer
  - [~] 4.1 Implement `Timer.formatDisplay(secs)` pure function
    - Converts total seconds (0–3600) to zero-padded `MM:SS` string
    - _Requirements: 4.1_

  - [ ]* 4.2 Write property test for timer display format (Property 5)
    - **Property 5: Timer display format**
    - Use `fc.integer({min:0, max:3600})`; assert output matches `MM:SS` pattern with valid ranges
    - **Validates: Requirements 4.1**

  - [~] 4.3 Implement `Timer.setDuration(mins)`, `Timer.init()`, `Timer.start()`, `Timer.stop()`, `Timer.reset()`, and `Timer.onComplete()`
    - `setDuration`: validates whole number 1–60, shows `#timer-duration-error` on rejection, saves via `Storage.save('pd_timer_duration', ...)`; defers applying new duration until after reset
    - `init`: loads duration from `Storage.load('pd_timer_duration', 25)`, renders initial display
    - `start`: begins `setInterval` countdown, no-op if already running
    - `stop`: clears interval, sets `isRunning = false`; no-op if not running (guarded by `isRunning` flag)
    - `reset`: clears interval, applies current `durationMins` to `remainingSecs`, re-renders
    - `onComplete`: clears interval, shows `#timer-complete-msg`, plays Web Audio beep (wrapped in try/catch for missing `AudioContext`)
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10_

  - [ ]* 4.4 Write property test for timer duration validation (Property 6)
    - **Property 6: Timer duration validation**
    - Use `fc.oneof(fc.integer(), fc.string(), fc.float())`; assert accepted iff whole number 1–60, rejected otherwise without writing to localStorage
    - **Validates: Requirements 4.7**

  - [ ]* 4.5 Write unit tests for Focus Timer
    - Test `remainingSecs` decrements on each tick
    - Test `stop()` no-op when `isRunning === false`
    - Test `onComplete()` fires at 0
    - Test new duration deferred while timer is running
    - _Requirements: 4.3, 4.4, 4.6, 4.7_

- [~] 5. Checkpoint — Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement the To-Do List
  - [~] 6.1 Implement `Todos.validateName(name)` pure function
    - Returns `{valid: true}` iff trimmed length is 1–200; otherwise `{valid: false, error: "Task name must not be empty"}` or an appropriate error for > 200 chars
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 6.2 Write property test for task name validation (Property 7)
    - **Property 7: Task name validation**
    - Use `fc.string()`; assert `valid: true` iff trimmed length is 1–200
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**

  - [~] 6.3 Implement `Todos.addTask(name)`, `Todos.deleteTask(id)`, `Todos.editTask(id, name)`, and `Todos.renderList(tasks)`
    - `addTask`: validates name, generates unique ID, appends to in-memory array with `insertOrder`, saves, renders
    - `deleteTask`: removes by ID, saves, renders
    - `editTask`: validates new name, updates name in array, saves, renders; shows `#task-edit-error` on rejection
    - `renderList`: full re-render of `#todo-list` from task array
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.6, 5.7_

  - [ ]* 6.4 Write property test for task add/persistence round-trip (Property 8)
    - **Property 8: Task list add/persistence round-trip**
    - Use `fc.string({minLength:1, maxLength:200})`; assert `Storage.load('pd_tasks', [])` contains an entry with the added name
    - **Validates: Requirements 5.1, 5.7**

  - [~] 6.5 Implement `Todos.toggleComplete(id)` and `Todos.sortTasks()`
    - `toggleComplete`: flips `completed` boolean, saves, renders (with strikethrough applied via CSS class)
    - `sortTasks`: renders pending tasks before completed tasks without mutating the localStorage array
    - _Requirements: 5.5, 5.8, 5.9_

  - [ ]* 6.6 Write property test for task completion toggle idempotence (Property 9)
    - **Property 9: Task completion toggle idempotence pair**
    - Use `fc.record({id: fc.uuid(), name: fc.string(), completed: fc.boolean(), insertOrder: fc.nat()})`; assert two consecutive toggles restore original `completed` value
    - **Validates: Requirements 5.5**

  - [ ]* 6.7 Write property test for task sort order invariant (Property 10)
    - **Property 10: Task sort order invariant**
    - Use `fc.array(fc.record({...}))`; assert all `completed === false` tasks appear before `completed === true` tasks after `sortTasks()`; assert localStorage array is unmodified
    - **Validates: Requirements 5.9**

  - [~] 6.8 Implement `Todos.init()`
    - Loads task array from `Storage.load('pd_tasks', [])`, renders list
    - _Requirements: 5.8_

  - [ ]* 6.9 Write unit tests for To-Do List
    - Test add increases list length; delete removes element; edit updates name
    - Test sort does not mutate localStorage order
    - _Requirements: 5.1, 5.6, 5.3, 5.9_

- [ ] 7. Implement Quick Links
  - [~] 7.1 Implement `Links.validateName(name)`, `Links.validateUrl(url)`, and `Links.normalizeUrl(url)` pure functions
    - `validateName`: returns `{valid: true}` iff trimmed length is 1–50
    - `validateUrl`: returns `{valid: true}` iff not empty/whitespace
    - `normalizeUrl`: prepends `https://` if URL does not begin with `http://` or `https://`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ]* 7.2 Write property test for URL normalization (Property 11)
    - **Property 11: URL normalization**
    - Use `fc.string()`; assert URLs without `http://`/`https://` prefix get `https://` prepended; already-prefixed URLs returned unchanged
    - **Validates: Requirements 6.4**

  - [~] 7.3 Implement `Links.addLink(name, url)`, `Links.deleteLink(id)`, `Links.openLink(url)`, and `Links.init()`
    - `addLink`: validates name and URL, normalizes URL, generates ID, saves, renders grid
    - `deleteLink`: removes by ID, saves, renders grid
    - `openLink`: calls `window.open(url, '_blank')`
    - `init`: loads links from `Storage.load('pd_links', [])`, renders grid
    - _Requirements: 6.1, 6.2, 6.3, 6.5, 6.6, 6.7, 6.8_

  - [ ]* 7.4 Write property test for Quick Links persistence round-trip (Property 12)
    - **Property 12: Quick Links persistence round-trip**
    - Use `fc.string({minLength:1, maxLength:50})` + `fc.webUrl()`; assert `Storage.load('pd_links', [])` contains an entry with normalized URL and exact name after `Links.addLink`
    - **Validates: Requirements 6.1, 6.7**

  - [ ]* 7.5 Write unit tests for Quick Links
    - Test `openLink` calls `window.open` with correct URL and `'_blank'`
    - Test add/delete operations update rendered grid
    - _Requirements: 6.5, 6.6_

- [~] 8. Checkpoint — Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement JSON serialization property tests and App bootstrap
  - [~] 9.1 Implement `App.init()` to wire all controllers on `DOMContentLoaded`
    - Calls `Greeting.init()`, `Timer.init()`, `Todos.init()`, `Links.init()` in sequence
    - Attaches all DOM event listeners (form submits, button clicks) to the appropriate controller methods
    - _Requirements: 1.3, 8.1, 8.2, 8.3_

  - [ ]* 9.2 Write property test for JSON serialization round-trip (Property 13)
    - **Property 13: localStorage serialization round-trip**
    - Use `fc.array(taskArbitrary)` and `fc.array(linkArbitrary)`; assert `JSON.parse(JSON.stringify(array))` is deeply equal to the original
    - **Validates: Requirements 7.2, 7.3**

- [ ] 10. Implement responsive layout and visual design in `css/style.css`
  - [~] 10.1 Define CSS custom properties, responsive grid layout, and widget styles
    - Define ≤ 5 base color custom properties and a single font family
    - Implement responsive CSS grid/flexbox layout covering viewport widths 320px–2560px (no horizontal scroll)
    - Apply at least three distinct font-size levels and differentiated font-weight/spacing for visual hierarchy
    - _Requirements: 8.4, 9.1, 9.2_

  - [~] 10.2 Implement focus styles, color contrast, and loading indicator
    - Add visible `:focus` / `:focus-visible` outlines on all interactive elements
    - Ensure all text and UI component color combinations meet WCAG 2.1 AA (4.5:1 normal text, 3:1 large text and UI)
    - Add skeleton/loading indicator shown within 200 ms of page load, hidden after `DOMContentLoaded`
    - _Requirements: 8.2, 9.3, 9.4_

- [~] 11. Final checkpoint — Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation before moving to the next phase
- Property tests use **fast-check** and validate universal correctness properties (Properties 1–14)
- Unit tests validate specific examples, edge cases, and integration points
- No framework, bundler, or transpilation step — the app must work via `file://` directly

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.1", "4.1"] },
    { "id": 3, "tasks": ["3.2", "3.3", "4.2", "6.1"] },
    { "id": 4, "tasks": ["3.4", "3.5", "4.3", "6.2"] },
    { "id": 5, "tasks": ["3.6", "3.7", "4.4", "4.5", "6.3", "7.1"] },
    { "id": 6, "tasks": ["6.4", "6.5", "7.2", "7.3"] },
    { "id": 7, "tasks": ["6.6", "6.7", "6.8", "7.4", "7.5"] },
    { "id": 8, "tasks": ["6.9", "9.1"] },
    { "id": 9, "tasks": ["9.2", "10.1"] },
    { "id": 10, "tasks": ["10.2"] }
  ]
}
```
