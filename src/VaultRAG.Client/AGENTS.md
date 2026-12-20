# VaultRAG Client

Read the root `AGENTS.md` and `docs/agents/frontend.md` first. This file adds only
client-specific facts.

## Layout

```text
src/app/                    shell, providers, router, query client, route error page
src/features/<feature>/     api/ hooks/ pages/ components/ schemas.ts types.ts routes.tsx
src/shared/http/            the only module that calls fetch; ApiError and friends
src/shared/forms/           server-validation mapping and the form pattern
src/shared/lib/             error reporting seam
src/shared/components/      cross-feature presentational components
tooling/eslint/boundaries.js        element types and dependency policies
tooling/eslint/rules.js             shared rule options for the app and fixtures
tooling/eslint/check-boundaries.mjs proof that violations fail
vitest.config.ts / vitest.setup.ts  test runner, jsdom, jest-dom and cleanup
```

## Facts

- The React Compiler is enabled. `@eslint-react` owns component/JSX rules;
  `react-hooks` owns hooks and compiler rules.
- React Hook Form 7.94 + zod 4.6 + `@hookform/resolvers` 7. RHF v7 is not fully
  compiler-safe: use `useWatch`, pass the form object as a prop, and keep
  `react-hooks/incompatible-library` enabled. RHF v8 has full compiler support but
  resolvers does not accept it yet.
- The current `users` feature is the reference slice for the feature pattern.
