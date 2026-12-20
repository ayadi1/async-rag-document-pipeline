# Learning protocol

VaultRAG is a learning project as much as a product. This file is the contract that keeps
shipping from replacing learning. Read it with `AGENTS.md`.

## The rule

Every ticket names **what ships**, **what you can do afterwards**, and **how much AI does**.
A ticket without a learning goal is not ready.

## Ticket fields

Every issue carries:

- **Acceptance criteria** — the observable behavior that makes the ticket done.
- **Learning goal** — one sentence, written as a capability you can demonstrate without AI.
- **AI mode** — `mode:hands-on`, `mode:pair`, or `mode:delegate`.
- **Out of scope** — what this ticket deliberately does not do.
- **Blocked by** — the tickets that must close first.

## AI modes

| Mode | AI may | You must | Use when |
| --- | --- | --- | --- |
| `mode:hands-on` | explain, quiz, point to docs, review your diff; write no feature code | write all the code; debug unaided for the first 10 minutes | first time with a pattern; anything you want to keep |
| `mode:pair` | draft small pieces, explain each hunk, suggest tests | predict the approach first, modify the draft, own the decisions | second time; boilerplate with a twist |
| `mode:delegate` | implement the ticket against the acceptance criteria | write the spec, review against it, reconstruct the diff, explain it back | third or later time; config and plumbing |

The progression rule: **first time by hand, second time paired, third time delegated.**
Never delegate a pattern you have not built once yourself. Debugging is where AI costs the
most learning, so debugging stays unaided first.

## Explain-back gate

Before closing a `mode:delegate` ticket, answer without notes:

1. What changed, file by file?
2. Why this design and not the obvious alternative?
3. What would break first, and which test would catch it?
4. Where does the next similar change go?

If you cannot answer, the ticket is not done. Downgrade the next one to `mode:pair`.

## Session loop: 5-45-10

The repo carries state, not your memory. Every session starts cold and productive.

### Start — 5 minutes

1. Read `docs/learning/NEXT.md`.
2. Answer its two recall questions without notes.
3. Open the ticket and restate its learning goal in one sentence.

### Work — one ticket, about 45 minutes

1. Before AI or code, write three bullets predicting the approach.
2. Work in the ticket's AI mode.
3. Debug unaided for the first 10 minutes.
4. If the ticket will not fit the block, stop and split it. A ticket that does not fit
   is a sizing bug, not a discipline failure.

### Close — 10 minutes

1. Run `pnpm check` (and `pnpm check:integration` when the ticket touches the database).
2. Write `docs/learning/records/YYYY-MM-DD-<slug>.md` from the template.
3. Update `docs/learning/NEXT.md` with one exact next action: file, function, question.
4. Commit the code and the record together.

### Weekly — 20 minutes

- Reread two older records and answer their open questions.
- Pick the next three unblocked tickets, alternating `area:api` and `area:client`.
- Update `docs/learning/skill-ledger.md`.

## Skill chain

Use the full chain once per feature, not per ticket.

1. **Grill** the feature once, timeboxed to 30 minutes. Output: decisions, non-goals,
   open questions.
2. **Spec** it in one issue: context, acceptance criteria, out of scope, learning goals.
3. **Split** it into vertical tickets that each fit one session; set mode and blockers.
4. **TDD** on `mode:hands-on` tickets. Tests are retrieval practice, not just verification.
5. **Review** prediction-first: write the findings you expect, then run the review, then
   compare. Review the diff against the spec, not only style.
6. **Record** settled terms in `GLOSSARY.md` and decisions in `docs/adr/`.
7. **PR** when the feature is done, not every ticket.

Use `/research` for facts (library, API, version), not decisions. Use `/prototype` for
questions a spec cannot settle.

## Where things live

| Artifact | Location |
| --- | --- |
| This protocol | `LEARNING.md` |
| Resume state | `docs/learning/NEXT.md` |
| One record per session | `docs/learning/records/` |
| Skill status | `docs/learning/skill-ledger.md` |
| Feature map and tickets | GitHub issues, per `docs/agents/issue-tracker.md` |
| Conceptual courseware | the separate teaching workspace |

## Definition of done for a session

- The ticket's acceptance criteria are met and `pnpm check` is green.
- The learning record is written.
- `NEXT.md` names the next exact action.
- The explain-back gate passed if the mode was `mode:delegate`.
