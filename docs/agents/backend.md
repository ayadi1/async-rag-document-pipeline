# Backend rules

Read the root `AGENTS.md` first. Run backend scripts from the repo root. Area facts and
local services live in `src/VaultRAG.Api/AGENTS.md`.

## Structure

- Dependencies point inward: `Api`/`Worker -> Infrastructure -> Application -> Domain`.
  `Api` and `Worker` never reference `Domain` directly.
- One use case per folder: `Application/Features/<Feature>/<UseCase>/` with the
  command/query, handler, response and optional validator. One public type per file.
- Commands and queries go through `IDispatcher`; handlers are sealed and return
  `Result<T>`.
- FluentValidation runs in the dispatcher. Application code never touches
  `HttpContext`; the endpoint extracts claims and passes them into the query.
- The worker dispatches the same Application use cases. No business logic in adapters.
- Size budgets: 40 lines per method, 30 statements, cyclomatic complexity 15,
  class coupling 40.

## Failures

- Expected failures are `Result` errors, not exceptions.
- Exceptions are bugs; `ExceptionHandlingMiddleware` handles them once.
- `Result` maps to ProblemDetails: validation 400, forbidden 403, not found 404,
  conflict 409, unexpected 500.

## Verification

- Architecture tests in `tests/VaultRAG.ArchitectureTests` enforce layer direction,
  sealed handlers, and the absence of ASP.NET Core references in `Application`.
- Handler tests live under `tests/VaultRAG.UnitTests/Features/<Feature>/`.

## Use-case recipe

1. Create `Application/Features/<Feature>/<UseCase>/`.
2. Add `<UseCase>Query.cs` or `<UseCase>Command.cs` implementing `IQuery<T>` /
   `ICommand<T>`.
3. Add a sealed `<UseCase>Handler.cs` returning `Result<T>`; use `Error` factories for
   expected failures.
4. Add a FluentValidation `<UseCase>Validator.cs` when input needs checking.
5. Add the thin endpoint in `Api/Features/<Feature>/<Feature>Endpoints.cs`; map the
   `Result` with `ToHttpResult()`.
6. Add handler tests under `tests/VaultRAG.UnitTests/Features/<Feature>/`.
7. Run the backend gate from the repo root.
