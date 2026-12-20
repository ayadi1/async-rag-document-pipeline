# VaultRAG

Asynchronous document intelligence and RAG platform: an ASP.NET Core API and worker
(.NET 10), a React 19 + TypeScript client (Vite 8), and PostgreSQL with pgvector.

## The one rule

The repo's boundaries are enforced by tooling. A red gate is the answer: fix the code.
Keep the gate green without disabling a rule or weakening a threshold. If a rule blocks
correct work, stop and ask.

Run commands from the repo root; the gate is the root `check` script.

## Map

- **Frontend changes** — [client rules, HTTP/form/error patterns, feature recipe](docs/agents/frontend.md).
- **Backend changes** — [layer rules, use-case recipe, handler and architecture tests](docs/agents/backend.md).
- **Domain vocabulary or architecture decisions** — [glossary and ADRs](docs/agents/domain.md).
- **Issues** — [creating, reading, labeling and closing GitHub issues](docs/agents/issue-tracker.md).
- **Triage labels** — [the five canonical label strings](docs/agents/triage-labels.md).
- **Learning protocol** — [ticket modes, session loop and records](LEARNING.md); the resume state is [docs/learning/NEXT.md](docs/learning/NEXT.md).
- **Area facts** — [client](src/VaultRAG.Client/AGENTS.md) and [API](src/VaultRAG.Api/AGENTS.md): compiler and library caveats, local services, layout details.

## Done

- The gate is green.
- New behavior has tests; new rules have a proof fixture.
- `GLOSSARY.md` and `docs/adr/` are updated when a term or decision changes.
- The session's learning record is written and `docs/learning/NEXT.md` names the next exact action.
