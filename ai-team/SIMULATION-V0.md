# Simulation Engine V0

The internal evaluator lives at `/ai-team`. It reads the Character Bible files at runtime and has no persistent memory or relationship writes.

## Components

- `server/simulation/orchestrator.js`: selects relevant participants and explains why.
- `context-builder.js`: constructs a limited per-person context from that employee’s canonical record, relevant relationship lines, company context, and current brief.
- `character-agent.js`: deterministic test-mode fallbacks for opinions, discussion turns, and revised positions.
- `meeting-engine.js`: orchestrates independent opinions, one critique round, live revised positions, live May synthesis, and proposal-only relationship events.
- `providers.js`: provider seam. Default is deterministic test mode; `OPENAI_API_KEY`, optionally `LLM_BASE_URL` and `LLM_MODEL`, selects an OpenAI-compatible chat provider.

## Call and token budget

In deterministic mode, one meeting reports one internal generation per independent opinion, discussion turn, and revised position, plus May’s synthesis: **3 × selected participants + 1** when May participates. No calls are made for retrieval, selection, or relationship-event proposals. With six participants this reports 19 test-provider calls.

For the optional LLM provider, V0 makes the same calls: one independent opinion, discussion response, and revised position per selected employee, plus one May synthesis. Context is scoped per employee rather than sending the full Bible. Actual token/cost accounting depends on provider response metadata and is not yet surfaced. A six-person meeting is estimated at 30k–52k input tokens and 7k–12k output tokens; with GPT-5 mini’s current $0.25/M input and $2.00/M output pricing, that is roughly $0.022–$0.037 per meeting before retries/cache effects.

The meeting response now includes `usage`: total calls, calls by stage, calls by character, input tokens, output tokens, total tokens, and an estimated cost when `LLM_MODEL=gpt-5-mini`. Deterministic mode reports the same stage accounting with zero billable tokens.

## Explicit limitations

- The default provider is a controlled mock, not a claim that model behavior is validated.
- Long-term memory and relationship updates are not persisted; relationship events are proposals only.
- The optional provider accepts JSON-only responses but falls back to the deterministic shape on malformed output.
- No authentication, automation, publishing, analytics, visual office, or production database is included.
