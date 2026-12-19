# VaultRAG

An asynchronous document intelligence and retrieval platform: documents are ingested
in the background, chunked, embedded, and retrieved with citations.

## Architecture

**Feature**:
A product capability that owns its UI and its use cases (for example, `users`).
_Avoid_: module, slice, domain

**Use Case**:
A single command or query in the Application layer.
_Avoid_: action, operation, endpoint

**Vertical Slice**:
The folder, types and tests that implement one use case end to end.
_Avoid_: layer folder, feature folder

**Command**:
An instruction that changes state.
_Avoid_: request, mutation

**Query**:
A request for data that does not change state.
_Avoid_: read request, getter

**Handler**:
The sealed class that executes exactly one command or query.
_Avoid_: service, processor, manager

**Dispatcher**:
The single entry point that validates and routes commands and queries to their handler.
_Avoid_: mediator, bus, broker

**Result**:
The success-or-error return value of a handler; expected failures are errors, not exceptions.
_Avoid_: response, outcome, wrapper

**Layer**:
One of Domain, Application, Infrastructure, Api, Worker. Dependencies point inward.
_Avoid_: tier, level

**Page**:
A route-level, smart component that owns data fetching, routing and composition.
_Avoid_: container, smart component, screen

**UI Component**:
A presentational component that receives props and renders JSX; it does not fetch or route.
_Avoid_: dumb component, presentational component, widget

**Shared Module**:
Code under `src/shared/` that any feature may use and that imports no feature.
_Avoid_: common, utils, core

## Product

**Document**:
A user-uploaded source file (PDF, DOCX) and its metadata.
_Avoid_: file, asset, attachment

**Ingestion**:
The asynchronous pipeline that extracts, chunks and embeds a document.
_Avoid_: upload, import, processing

**Chunk**:
A bounded, overlapping passage extracted from a document for embedding and citation.
_Avoid_: fragment, segment, snippet

**Embedding**:
The vector representation of a chunk used for similarity search.
_Avoid_: vector (when referring to the stored representation of a chunk)

**Retrieval**:
Finding the most relevant chunks for a query by vector similarity.
_Avoid_: search, lookup

**Citation**:
A reference from an answer back to the document and chunk that supports it.
_Avoid_: source, reference, footnote
