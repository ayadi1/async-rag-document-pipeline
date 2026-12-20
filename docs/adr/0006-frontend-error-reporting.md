# Frontend error reporting covers four surfaces behind one seam

Client errors reach the app through four different mechanisms, so each is handled
explicitly and funnelled into `reportError` in `src/shared/lib/error-reporting.ts`:
render errors through the app-level `ErrorBoundary`, route errors through the router's
`errorElement`, query and mutation failures through `QueryCache`/`MutationCache`
`onError`, and uncaught async errors through React 19's `onUncaughtError` /
`onRecoverableError` plus `window.unhandledrejection`. Sentry will implement the seam
later; until then it logs in development and does nothing in production.

Only unexpected failures are reported: 5xx, network failures, response-validation
failures and unknown errors. Expected 4xx failures (including route 404s) are handled
by the page and never sent to telemetry, mirroring the backend rule that expected
failures are `Result` errors, not exceptions. Render and route failures show a
full-page fallback; query and mutation failures stay in-page. `onCaughtError` is
deliberately not wired because the boundary and route handlers already report, and
using it would double-report.

Considered options: reporting every failure (telemetry noise for expected outcomes);
adding an error-reporting SDK now (Sentry needs a DSN and environment configuration
that does not exist yet); reporting only render errors (query and mutation failures
never reach an error boundary).
