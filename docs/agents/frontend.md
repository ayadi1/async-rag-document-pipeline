# Frontend rules

Read the root `AGENTS.md` first. Run client scripts from the repo root. Area facts live
in `src/VaultRAG.Client/AGENTS.md`.

## Structure

- Feature-first. Product code lives in `src/features/<feature>/`; routes are composed
  in `src/app/router.tsx`.
- A feature owns `pages/`, `components/`, `hooks/`, `api/`, `schemas.ts`, `types.ts`,
  `routes.tsx`. `schemas.ts` holds form schemas and their `z.infer` value types;
  `types.ts` stays DTO and prop types.
- **Pages are smart**: they own routing, TanStack Query hooks, form hooks, and
  composition. **UI Components are presentational**: props in, JSX out. They receive
  reactive state as props.
- `src/shared/` never imports a feature. Features never import another feature's
  internals; share through `shared`.
- Named exports only. No default exports.

## Network

- Only `src/shared/http/` calls `fetch`. Feature `api/` files declare endpoints and
  call the shared HTTP client.
- The client normalizes failures into `ApiError`, `NetworkError` and
  `ResponseValidationError`, applies a ten-second timeout, and accepts an optional zod
  schema per endpoint.

## Forms

- `hooks/use<Thing>Form.ts` owns `useForm` and the zod resolver.
- A presentational form component receives the form object plus the derived state it
  renders; it imports react-hook-form types only.
- The page owns the mutation and passes the form state down.
- Subscribe with `useWatch`. `watch` and `useFormContext` are compiler-unsafe and
  rejected by the gate.
- Return reactive form values as primitives from the hook so the page re-renders when
  validation changes.

## Errors

- Render errors: the app `ErrorBoundary`.
- Route errors: `RouteErrorPage`.
- Query and mutation errors: `QueryCache`/`MutationCache` `onError`.
- Uncaught async errors: React 19 root handlers plus `window.unhandledrejection`.
- `reportError` is the telemetry seam: unexpected failures are reported, expected 4xx
  failures stay local. In development it logs; in production it no-ops until Sentry.

## Verification

- Budgets: 120 lines per function, 200 lines per file, cognitive complexity 10,
  4 parameters, depth 3.
- Boundaries live in `tooling/eslint/boundaries.js`; rule options in
  `tooling/eslint/rules.js`; the proof fixtures in
  `tooling/eslint/check-boundaries.mjs`.
- Tests are co-located as `*.test.ts(x)` and run through `vitest.config.ts`, which
  merges the Vite config so the React Compiler transforms test components.

## Feature recipe

1. Create `src/features/<feature>/` with `api/`, `hooks/`, `pages/`, `components/`,
   `types.ts`, `routes.tsx`, and `schemas.ts` when the feature has forms.
2. Put DTO and prop types in `types.ts`; `api/` returns them.
3. Wrap network access in one `api/<feature>.api.ts` function per call, using the
   shared HTTP client.
4. Wrap TanStack Query in one `hooks/use<Thing>.ts` per query or mutation. For forms,
   add `hooks/use<Thing>Form.ts`; the page owns the mutation.
5. Build the page from presentational components in `components/`.
6. Export `RouteObject[]` from `routes.tsx` and compose it in `src/app/router.tsx`.
7. Add co-located `*.test.ts(x)` tests for new HTTP, form and error behavior.
8. Run the client gate from the repo root.
