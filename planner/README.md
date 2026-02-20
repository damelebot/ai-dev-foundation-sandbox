# Planner

A minimal vanilla-JavaScript task planner that runs entirely in the browser with no build step.

## How to run

Open `planner/index.html` in any modern browser — no installation or build step required.

## Features

1. **Create tasks** — add a task with a title and an optional deadline date.
2. **Persistent storage** — tasks are saved to `localStorage` and survive page reloads.
3. **Drag-and-drop reordering** — reorder tasks by dragging (desktop) or long-pressing the handle (mobile).
4. **Delete by completing** — check a task's checkbox to remove it from the list.
5. **Undo deletion** — a toast notification lets you restore the last deleted task within 5 seconds.
