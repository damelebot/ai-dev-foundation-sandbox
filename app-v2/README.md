# Todo App v2

A React + TypeScript TODO app built with Vite. Extends the baseline app with:

- **Inline editing** — double-click any todo text to edit it; press Enter to save or Escape to cancel.
- **Status filters** — filter the list by All / Active / Completed.
- **localStorage persistence** — todos survive page refresh (stored under the key `todos-v2`).
- **Full test suite** — core flows and malformed-storage edge cases covered with Vitest + Testing Library.

## Requirements

- Node 18+
- npm 9+

## Getting started

```bash
cd app-v2
npm install
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server at `http://localhost:5173` |
| `npm test` | Run tests once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Serve the production build locally |

## Project structure

```
app-v2/
├── src/
│   ├── types.ts          # Todo and Filter types
│   ├── useTodos.ts       # State hook (add/toggle/delete/edit/filter + localStorage)
│   ├── App.tsx           # UI component
│   ├── App.test.tsx      # Integration tests
│   ├── main.tsx          # Entry point
│   └── test/
│       └── setup.ts      # jest-dom + localStorage stub
├── index.html
├── vite.config.ts
├── vitest.config.ts
└── eslint.config.js
```
