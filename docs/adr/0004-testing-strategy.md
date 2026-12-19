# Testing is architecture-first, with Testcontainers for infrastructure

Backend tests split into three projects: unit tests for handlers and Application
primitives (no Docker), architecture tests with ArchUnitNET for layer direction, sealed
handlers and project references, and integration tests with `WebApplicationFactory` and
Testcontainers PostgreSQL (pgvector image) for infrastructure. xUnit v3 runs on the
Microsoft Testing Platform; Shouldly provides assertions (FluentAssertions v8 is
commercially licensed). The Application layer has a 70% line-coverage gate, and every
architecture rule has a deliberately broken fixture proving the rule can fail.

Considered options: VSTest + coverlet.msbuild (not supported on .NET 10's MTP
experience); NetArchTest (last release 2021); a single test project (slow unit tests and
Docker-coupled feedback).
