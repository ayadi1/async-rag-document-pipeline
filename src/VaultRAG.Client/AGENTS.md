# VaultRAG Client

Read the root `AGENTS.md` first. This file adds only client-specific facts.

## Commands

Run these from the repo root.

- `pnpm --dir src/VaultRAG.Client dev` — Vite on :5173.
- `pnpm --dir src/VaultRAG.Client check` — lint, boundary proof, typecheck, format check.
- `pnpm --dir src/VaultRAG.Client lint:fix` — safe autofixes.
- `pnpm --dir src/VaultRAG.Client format` — write Prettier formatting.

## Layout

```text
src/app/                    shell, providers, router
src/features/<feature>/     api/ hooks/ pages/ components/ types.ts routes.tsx
src/shared/                 cross-feature UI and utilities; never imports features
tooling/eslint/boundaries.js        element types and dependency policies
tooling/eslint/check-boundaries.mjs proof that violations fail
```

## Facts

- React 19 with the React Compiler; ESLint 10; TanStack Query 5; React Router 8.
- `@eslint-react` owns component/JSX rules; `react-hooks` owns hooks and compiler rules.
- The Vite dev proxy forwards `/api` to `http://localhost:5213`, so the client uses
  relative URLs and no CORS configuration is needed.
- The current `users` feature is the reference slice for the feature pattern.
