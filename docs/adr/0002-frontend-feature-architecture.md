# Frontend uses feature folders with enforced boundaries

The client is organized by feature (`src/features/<feature>/`) rather than by global
`components/`, `hooks/` and `pages/` folders. A feature owns its pages, presentational
components, hooks, API calls, types and routes. `src/app/` composes features and
`src/shared/` holds cross-feature primitives. `eslint-plugin-boundaries` enforces the
dependency policy: pages may use their own feature's parts, components stay
presentational and same-feature, only `api/` calls `fetch`, features never import each
other's internals, and `shared/` never imports a feature.

Considered options: a global container/presentational split (harder to delete a feature
and easy to leak across features); unenforced feature folders (drift).

_Amended by ADR-0005_: network access lives in `src/shared/http/`; feature `api/` files
declare endpoints and call that client instead of calling `fetch` directly.
