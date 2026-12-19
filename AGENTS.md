# VaultRAG

Asynchronous document intelligence and RAG platform: an ASP.NET Core API and worker
(.NET 10), a React 19 + TypeScript client (Vite 8), and PostgreSQL with pgvector.

## The one rule

The boundaries in this repo are enforced by tooling. A red check is the answer:
fix the code. Do not disable a rule, add an ignore, weaken a threshold, or reach for
`any`/`!`/`#pragma` to get green. If a rule genuinely blocks correct work, stop and ask.

## Commands

Run everything from the repo root.

| Command | Purpose |
| --- | --- |
| `pnpm check` | The gate. Client lint + boundary proof + typecheck + format; backend build + unit tests + coverage gate + architecture tests + format. |
| `pnpm check:client` | Client half of the gate. |
| `pnpm check:api` | Backend half of the gate. |
| `pnpm check:integration` | Testcontainers tests. Requires Docker. Not part of `check`. |
| `pnpm format` | Write formatting for both sides. |
| `pnpm --dir src/VaultRAG.Client dev` | Vite dev server on :5173, proxying `/api` to :5213. |
| `dotnet run --project src/VaultRAG.Api` | API on http://localhost:5213. |
| `dotnet run --project src/VaultRAG.Worker` | Background worker. |

## Repo map

```text
src/VaultRAG.Domain/          entities and rules; references nothing
src/VaultRAG.Application/     use cases (CQRS), Result, messaging; references Domain
src/VaultRAG.Infrastructure/  adapters (database, storage, external services)
src/VaultRAG.Api/             HTTP adapter: minimal API endpoints
src/VaultRAG.Worker/          queue adapter: hosted services
src/VaultRAG.Client/          React client
tests/                        unit, integration and architecture tests
tooling/                      coverage gate and ESLint boundary proof
docs/adr/                     decisions worth remembering
```

## Frontend rules

- Feature-first. Product code lives in `src/features/<feature>/`; routes are composed
  in `src/app/router.tsx`.
- A feature owns `pages/`, `components/`, `hooks/`, `api/`, `types.ts`, `routes.tsx`.
- **Pages are smart**: they own routing, TanStack Query hooks, and composition.
  **UI Components are presentational**: props in, JSX out. They never fetch, use the
  router, or import a hook.
- Only `features/<feature>/api/` may call `fetch`. Hooks own server state.
- `src/shared/` never imports a feature. Features never import another feature's
  internals; share through `shared`.
- Named exports only. No default exports.
- Budgets: 120 lines per function, 200 lines per file, cognitive complexity 10,
  4 parameters, depth 3.
- Boundaries live in `tooling/eslint/boundaries.js`; the proof fixtures in
  `tooling/eslint/check-boundaries.mjs` prove a violation fails.

## Backend rules

- Dependencies point inward: `Api`/`Worker -> Infrastructure -> Application -> Domain`.
  `Api` and `Worker` never reference `Domain` directly.
- One use case per folder: `Application/Features/<Feature>/<UseCase>/` with the
  command/query, handler, response and optional validator. One public type per file.
- Commands and queries go through `IDispatcher`; handlers are sealed and return
  `Result<T>`. Expected failures are `Result` errors, not exceptions. Exceptions are
  bugs, handled once by `ExceptionHandlingMiddleware`.
- FluentValidation runs in the dispatcher. Application code never touches
  `HttpContext`; the endpoint extracts claims and passes them into the query.
- The worker dispatches the same Application use cases. No business logic in adapters.
- Size budgets: 40 lines per method, 30 statements, cyclomatic complexity 15,
  class coupling 40. Warnings are errors.
- Architecture tests in `tests/VaultRAG.ArchitectureTests` enforce all of the above.

## How to add a frontend feature

1. Create `src/features/<feature>/` with `api/`, `hooks/`, `pages/`, `components/`,
   `types.ts`, `routes.tsx`.
2. Put the DTO and prop types in `types.ts`; `api/` returns them.
3. Wrap network access in one `api/<feature>.api.ts` function per call.
4. Wrap TanStack Query in one `hooks/use<Thing>.ts` per query or mutation.
5. Build the page from presentational components in `components/`.
6. Export `RouteObject[]` from `routes.tsx` and compose it in `src/app/router.tsx`.
7. Run `pnpm check:client`.

## How to add a backend use case

1. Create `Application/Features/<Feature>/<UseCase>/`.
2. Add `<UseCase>Query.cs` or `<UseCase>Command.cs` implementing `IQuery<T>` /
   `ICommand<T>`.
3. Add a sealed `<UseCase>Handler.cs` returning `Result<T>`; use `Error` factories for
   expected failures.
4. Add a FluentValidation `<UseCase>Validator.cs` when input needs checking.
5. Add the thin endpoint in `Api/Features/<Feature>/<Feature>Endpoints.cs`; map the
   `Result` with `ToHttpResult()`.
6. Add handler tests under `tests/VaultRAG.UnitTests/Features/<Feature>/`.
7. Run `pnpm check:api`.

## Definition of done

- `pnpm check` is green.
- New handlers have unit tests; new rules have a proof fixture.
- No new suppressions, ignores, or disabled rules.
- Docs (`GLOSSARY.md`, ADRs) updated when a term or decision changes.

## Docs

- `GLOSSARY.md` — canonical vocabulary. Use these words.
- `docs/adr/` — why the architecture is shaped this way.
- `src/VaultRAG.Client/AGENTS.md`, `src/VaultRAG.Api/AGENTS.md` — area-specific facts.

## Agent skills

### Issue tracker

GitHub Issues in `ayadi1/async-rag-document-pipeline`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five canonical labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
