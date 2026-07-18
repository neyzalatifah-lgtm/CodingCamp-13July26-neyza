# Requirements Document

## Introduction

A personal productivity dashboard delivered as a single-page web application built with HTML, CSS, and Vanilla JavaScript. The app runs entirely in the browser with no backend — all data is persisted in the browser's Local Storage. It combines four productivity widgets (Greeting, Focus Timer, To-Do List, and Quick Links) into one clean, minimal interface, and is deployable as a static site via GitHub Pages.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **User**: The person interacting with the Dashboard in a browser.
- **Focus_Timer**: The Pomodoro-style countdown timer widget.
- **Task_List**: The to-do list widget that manages the User's tasks.
- **Task**: A single to-do item managed by the Task_List.
- **Quick_Links**: The widget that stores and displays the User's favorite website shortcuts.
- **Greeting_Widget**: The widget that displays the current time, date, and a personalized greeting.
- **Local_Storage**: The browser's `localStorage` API used to persist all data client-side.
- **Pomodoro_Duration**: The configurable countdown length for the Focus_Timer, defaulting to 25 minutes.
- **App_JS**: The single JavaScript file located at `js/app.js`.
- **Style_CSS**: The single CSS file located at `css/style.css`.

---

## Requirements

### Requirement 1: Project Structure and File Organization

**User Story:** As a developer, I want a clean, well-organized project structure, so that the codebase is easy to maintain and deploy.

#### Acceptance Criteria

1. THE Dashboard SHALL be structured with exactly one HTML entry point at `index.html`, one CSS file at `css/style.css`, and one JavaScript file at `js/app.js`.
2. THE Dashboard SHALL load `css/style.css` and `js/app.js` from `index.html` with no additional local or remote CSS or JavaScript files referenced (no extra local files and no external CDN or remote URLs).
3. THE Dashboard SHALL function as a fully self-contained static site such that opening `index.html` directly via the local filesystem in a browser renders the dashboard correctly without a dev server, backend process, or build step.

---

### Requirement 2: Browser Compatibility

**User Story:** As a User, I want the Dashboard to work in any modern browser, so that I can use it regardless of my preferred browser.

#### Acceptance Criteria

1. THE Dashboard SHALL render and operate correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari, such that all four widgets are visible, all interactive controls are operable, and no layout breakage or unhandled script errors occur.
2. THE App_JS SHALL use only Web APIs that have Baseline Widely Available status (as of 2022) and ES2020 syntax or earlier, with no polyfill scripts included and no transpilation step required.

---

### Requirement 3: Greeting Widget

**User Story:** As a User, I want to see the current time, date, and a personalized greeting when I open the Dashboard, so that I feel welcomed and oriented.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current date in a human-readable format (e.g., "Monday, July 14, 2025").
2. THE Greeting_Widget SHALL display the current time in HH:MM:SS 24-hour format, updating every second using `setInterval`.
3. WHEN the current local hour is between 5 and 11 inclusive, THE Greeting_Widget SHALL display the greeting "Good morning".
4. WHEN the current local hour is between 12 and 16 inclusive, THE Greeting_Widget SHALL display the greeting "Good afternoon".
5. WHEN the current local hour is between 17 and 20 inclusive, THE Greeting_Widget SHALL display the greeting "Good evening".
6. WHEN the current local hour is between 21 and 23 inclusive, or between 0 and 4 inclusive, THE Greeting_Widget SHALL display the greeting "Good night".
7. THE Greeting_Widget SHALL display a customizable name as part of the greeting (e.g., "Good morning, Neyza!") via an editable field or prompt that accepts a name of 1 to 30 characters.
8. WHEN the User sets a custom name, THE Greeting_Widget SHALL persist the name in Local_Storage so that the name is restored on the next page load.
9. IF Local_Storage contains no saved name, THEN THE Greeting_Widget SHALL display the default name "Friend".
10. IF Local_Storage is unavailable, THEN THE Greeting_Widget SHALL display the default name "Friend" and continue to display time and date without throwing an unhandled error.
11. WHEN the User saves a name that exceeds 30 characters, THE Greeting_Widget SHALL reject the input and display an inline validation message without saving to Local_Storage.

---

### Requirement 4: Focus Timer

**User Story:** As a User, I want a Pomodoro countdown timer, so that I can manage focused work sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL display a countdown in MM:SS format, zero-padded (e.g., "05:03").
2. WHEN the Dashboard first loads and no session is active, THE Focus_Timer SHALL display the Pomodoro_Duration as the initial countdown value.
3. WHEN the User activates the Start control, THE Focus_Timer SHALL begin counting down one second at a time using `setInterval`.
4. WHILE the Focus_Timer is running, WHEN the User activates the Stop control, THE Focus_Timer SHALL pause the countdown at the current remaining time and cancel the active interval.
5. WHEN the User activates the Reset control, THE Focus_Timer SHALL cancel any active interval and restore the display to the current Pomodoro_Duration.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL cancel the interval, display a visual indicator (e.g., a highlighted message "Session complete!"), and emit an audible beep via the Web Audio API.
7. WHEN the User submits a new Pomodoro_Duration value as a whole number of minutes between 1 and 60 inclusive, THE Focus_Timer SHALL accept the value; if a session is currently active or paused, the new duration SHALL take effect only after the current session ends or the User activates Reset.
8. WHEN the User sets a custom Pomodoro_Duration, THE Focus_Timer SHALL persist the value in Local_Storage so that the duration is restored on the next page load.
9. IF Local_Storage contains no saved Pomodoro_Duration, THEN THE Focus_Timer SHALL default to 25 minutes.
10. IF the User activates the Stop control while the Focus_Timer is not running, THEN THE Focus_Timer SHALL take no action and its display SHALL remain unchanged.

---

### Requirement 5: To-Do List

**User Story:** As a User, I want to manage a personal task list, so that I can track what I need to get done.

#### Acceptance Criteria

1. WHEN the User submits a non-empty task name of 1 to 200 characters, THE Task_List SHALL add the new Task to the list.
2. IF the User attempts to submit an empty or whitespace-only task name, THEN THE Task_List SHALL reject the submission and display an inline validation message reading "Task name must not be empty".
3. WHEN the User activates the edit control on a Task and submits a non-empty name of 1 to 200 characters, THE Task_List SHALL update the Task's name and save the change to Local_Storage.
4. IF the User activates the edit control on a Task and submits an empty or whitespace-only name, THEN THE Task_List SHALL reject the edit and display an inline validation message without altering the Task's existing name or Local_Storage.
5. WHEN the User activates the complete control on a Task, THE Task_List SHALL toggle the Task's completed state, applying strikethrough text to the task name when completed and removing it when toggled back to pending.
6. WHEN the User activates the delete control on a Task, THE Task_List SHALL remove the Task from the list.
7. WHEN the User performs any add, edit, complete, or delete operation, THE Task_List SHALL immediately write the full updated Task array (including each Task's name and completed state) to Local_Storage as a JSON string.
8. WHEN the Dashboard loads, THE Task_List SHALL read the Task array from Local_Storage, parse it, and restore all Tasks with their saved names and completed states.
9. WHEN the User activates the sort control, THE Task_List SHALL reorder the displayed Tasks so that all pending Tasks appear before all completed Tasks, without altering the Tasks' original insertion order stored in Local_Storage.

---

### Requirement 6: Quick Links

**User Story:** As a User, I want to store and quickly access my favorite websites, so that I can navigate to them without typing the URL each time.

#### Acceptance Criteria

1. WHEN the User submits a link name of 1 to 50 characters and a non-empty URL string, THE Quick_Links SHALL add a new shortcut button labeled with the link name to the display.
2. IF the User submits an empty or whitespace-only link name, THEN THE Quick_Links SHALL reject the submission and display an inline validation message without adding a shortcut.
3. IF the User submits an empty or whitespace-only URL, THEN THE Quick_Links SHALL reject the submission and display an inline validation message without adding a shortcut.
4. IF the submitted URL does not begin with `http://` or `https://`, THEN THE Quick_Links SHALL prepend `https://` to the URL before saving.
5. WHEN the User activates a shortcut button, THE Quick_Links SHALL open the associated URL in a new browser tab.
6. WHEN the User activates the delete control on a shortcut, THE Quick_Links SHALL remove that shortcut from the display.
7. THE Quick_Links SHALL persist all shortcuts in Local_Storage as a JSON array after every add or delete operation.
8. WHEN the Dashboard loads, THE Quick_Links SHALL read the shortcuts array from Local_Storage and restore all previously saved shortcut buttons.

---

### Requirement 7: Data Persistence

**User Story:** As a User, I want my data to survive page refreshes, so that I don't lose my settings and tasks.

#### Acceptance Criteria

1. THE Dashboard SHALL use Local_Storage as the sole persistence mechanism for all user data (tasks, custom name, Pomodoro_Duration, quick links), with no other storage mechanism (cookies, IndexedDB, sessionStorage) used for these values.
2. WHEN App_JS writes any data structure to Local_Storage, THE App_JS SHALL serialize the value as a JSON string using `JSON.stringify`.
3. WHEN the Dashboard loads and App_JS reads data from Local_Storage, THE App_JS SHALL parse the stored string using `JSON.parse` wrapped in a try-catch block.
4. IF Local_Storage data for any widget is missing (key returns `null`) or throws a parse error, THEN THE Dashboard SHALL fall back to that widget's default initial state: tasks → empty array; custom name → "Friend"; Pomodoro_Duration → 25 minutes; quick links → empty array.
5. IF a Local_Storage write operation throws an exception (e.g., storage quota exceeded), THEN THE App_JS SHALL catch the exception, log a warning to the console, and continue without crashing.

---

### Requirement 8: Performance and Responsiveness

**User Story:** As a User, I want the Dashboard to feel fast and responsive, so that it doesn't slow down my workflow.

#### Acceptance Criteria

1. WHEN the User opens the Dashboard on a connection of at least 10 Mbps, THE Dashboard SHALL complete its initial render and display all four widgets within 2 seconds.
2. WHEN the Dashboard begins loading, THE Dashboard SHALL display a loading indicator or skeleton state within 200 milliseconds so the User has immediate visual feedback.
3. WHEN the User triggers a discrete input event (click, keypress, or form submit) on any widget, THE Dashboard SHALL reflect the resulting UI update within 100 milliseconds.
4. THE Dashboard SHALL remain usable on viewport widths between 320px and 2560px by applying a responsive layout (e.g., CSS flexbox or grid) such that no widget requires horizontal scrolling and all interactive controls remain reachable.

---

### Requirement 9: Visual Design and Usability

**User Story:** As a User, I want the Dashboard to have a clean, readable interface, so that it is pleasant and easy to use daily.

#### Acceptance Criteria

1. THE Style_CSS SHALL define a clear visual hierarchy using at least three distinct font-size levels and differentiated font-weight or spacing to distinguish widget titles, primary content, and supporting text.
2. THE Dashboard SHALL use a consistent color palette (no more than 5 base colors) and a single font family across all widgets, defined as CSS custom properties in Style_CSS.
3. THE Dashboard SHALL provide a visible `:focus` or `:focus-visible` outline on all interactive elements (buttons, inputs, checkboxes) so keyboard users can track focus.
4. THE Dashboard SHALL use color combinations for all text and interactive elements that meet WCAG 2.1 AA contrast ratio requirements (minimum 4.5:1 for normal text, 3:1 for large text and UI components).

---

### Requirement 10: Deployment

**User Story:** As a developer, I want the Dashboard deployable via GitHub Pages, so that it is publicly accessible without a server.

#### Acceptance Criteria

1. THE Dashboard's deployable output SHALL consist exclusively of the static files `index.html`, `css/style.css`, and `js/app.js`, with no additional build artifacts, server configuration files, or package manifests required for the site to function when served by GitHub Pages.
2. THE Dashboard SHALL reference all assets (CSS, JS) using relative paths (e.g., `./css/style.css`, `./js/app.js`) so that the correct files are loaded regardless of the subdirectory from which GitHub Pages serves the site.
