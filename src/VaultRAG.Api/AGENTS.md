# VaultRAG API

Read the root `AGENTS.md` first. This file adds only API-specific facts.

## Commands

Run these from the repo root.

- `dotnet run --project src/VaultRAG.Api` — http://localhost:5213 (https :7213).
- Keycloak for local auth: `docker compose up -d my-keycloak` (http://localhost:7080).
- `pnpm check:api` — build, unit tests, coverage gate, architecture tests, format check.

## Layout

```text
src/VaultRAG.Application/Features/<Feature>/<UseCase>/
    <UseCase>Query.cs | <UseCase>Command.cs
    <UseCase>Handler.cs
    <UseCase>Response.cs
    <UseCase>Validator.cs        (optional)
src/VaultRAG.Api/Features/<Feature>/<Feature>Endpoints.cs
src/VaultRAG.Api/Common/ResultExtensions.cs
src/VaultRAG.Api/Middleware/ExceptionHandlingMiddleware.cs
```

## Facts

- Minimal APIs, one static endpoint class per feature. Routes live under `/api/<feature>`.
- The endpoint extracts `sub`, `email`, `name` and `role` claims and passes them into
  the query. Application code must not see `HttpContext`.
- `IDispatcher` is hand-rolled (no MediatR). Call it with explicit type arguments:
  `dispatcher.QueryAsync<GetCurrentUserQuery, CurrentUserResponse>(query, ct)`.
- `Result` maps to ProblemDetails: validation 400, forbidden 403, not found 404,
  conflict 409, unexpected 500.
- `tests/VaultRAG.ArchitectureTests` enforces layer direction, sealed handlers and the
  absence of ASP.NET Core references in `Application`.
