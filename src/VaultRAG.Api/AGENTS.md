# VaultRAG API

Read the root `AGENTS.md` and `docs/agents/backend.md` first. This file adds only
API-specific facts.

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
- Local auth uses Keycloak: `docker compose up -d my-keycloak` (http://localhost:7080).
