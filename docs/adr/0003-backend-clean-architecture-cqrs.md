# Backend uses Clean Architecture with vertical-slice CQRS

The API and worker are adapters around a Clean Architecture core:
`Domain <- Application <- Infrastructure <- Api/Worker`. Each use case is a vertical
slice under `Application/Features/<Feature>/<UseCase>/` containing a command or query,
a sealed handler, a response type and an optional FluentValidation validator. Handlers
return `Result<T>`; expected failures are errors, not exceptions. A small hand-rolled
`IDispatcher` validates and routes requests, with no MediatR dependency: MediatR moved
to a reciprocal/commercial license at v13, and the dispatcher is small enough to own.
The worker dispatches the same Application use cases as the API, so business logic
lives in one place.

Considered options: MediatR (licensing and indirection); layer-first folders (use cases
spread across projects); controllers with logic (untestable endpoints).
