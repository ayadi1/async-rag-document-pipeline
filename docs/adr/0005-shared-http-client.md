# Network access lives in one shared HTTP client

The client sends every network request through `src/shared/http/`, built on native
`fetch`. Feature `api/` files declare endpoints and call that client; ESLint rejects
`fetch` anywhere else. The client owns the base headers, JSON encoding, the ten-second
timeout, response parsing, an optional zod schema per endpoint, and the normalized
`ApiError`, `NetworkError` and `ResponseValidationError` types. It adds no auth seam
until a login feature exists.

The previous rule let each feature `api/` call `fetch`, which duplicated transport
policy and made "network access" impossible to enforce with one check. A shared client
keeps the boundary provable and gives auth, telemetry and retry policy a single place
to change.

Considered options: Axios with interceptors (21–22 kB gzipped, and TanStack Query
already supplies cancellation and retries); raw `fetch` in each feature `api/` (the
previous rule, which duplicated headers, timeouts and error mapping); generated OpenAPI
clients (not yet worth the toolchain).
