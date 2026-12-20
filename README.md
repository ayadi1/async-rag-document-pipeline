# VaultRAG — Asynchronous Document Intelligence & RAG Platform

A full-stack, event-driven Retrieval-Augmented Generation (RAG) system built with **ASP.NET Core (.NET)**, **React (TypeScript)**, and **PostgreSQL (`pgvector`)**. 

Unlike standard chat wrappers that route heavy files through the web server, VaultRAG uses **direct-to-storage pre-signed URLs** and an **asynchronous background worker pipeline** to decouple file ingestion from API responsiveness.

### Local Development

Prerequisites: .NET SDK 10, Node 22 with pnpm 11, and Docker (integration tests only).

```bash
pnpm install                      # installs root tooling (Lefthook git hooks)
pnpm --dir src/VaultRAG.Client install
pnpm check                        # the full gate: lint, types, tests, architecture, format
pnpm --dir src/VaultRAG.Client dev
dotnet run --project src/VaultRAG.Api
```

See [AGENTS.md](./AGENTS.md) for the engineering rules, [LEARNING.md](./LEARNING.md) for
how tickets and sessions keep the work a learning exercise, and [GLOSSARY.md](./GLOSSARY.md)
for the project vocabulary.

### Key Architectural Highlights
* **Zero-Bottleneck Uploads:** React clients request time-limited pre-signed URLs from the .NET API and upload PDF/DOCX assets directly to S3-compatible object storage.
* **Asynchronous Ingestion Pipeline:** Background workers extract text (`PdfPig` / `OpenXml`), apply overlapping semantic chunking, and generate vector embeddings without blocking HTTP threads.
* **Hybrid Storage with `pgvector`:** Unified relational metadata and cosine-similarity vector search inside PostgreSQL.
* **Grounded Citations:** Every AI response streams back to the UI with verifiable source document references and chunk similarity scores.
