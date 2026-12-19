# Agent boundaries live in tooling

AI agents can ignore prose but cannot ignore a failing check. Every hard rule in this
repo — architecture, file layout, size budgets, async hygiene, formatting — is expressed
in ESLint, Roslyn analyzers, `dotnet format`, ArchUnitNET tests, or the coverage gate,
and the same commands run in Lefthook and CI. `AGENTS.md` documents the rules but is not
their source of truth; the check is.

Considered options: documenting rules only in `AGENTS.md` (too easy to bypass); relying
on a Claude-specific `CLAUDE.md` (not agent-agnostic); a bespoke script (reinvents lint).
