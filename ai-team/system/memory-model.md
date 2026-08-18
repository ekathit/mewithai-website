# Memory Model

No database is implemented. This defines future records and retrieval behavior.

| Memory type | Purpose / examples | Mutability | Minimum future fields |
| --- | --- | --- | --- |
| Identity Memory | Stable biography, worldview, strengths, biases, communication style, role | Rarely changed; provenance required | `employee_id`, `attribute`, `value`, `source`, `confidence`, `effective_from`, `review_status` |
| Work Memory | Briefs, campaigns, decisions, budget, client feedback, performance, failures | Append/revise with audit history | `record_id`, `project_id`, `date`, `participants`, `claim_or_decision`, `evidence`, `budget`, `outcome`, `owner`, `source` |
| Episodic/Relationship Memory | Important disagreements, collaboration, trust shifts, changed opinions, interpersonal history | Append-only event history; derived current state allowed | `event_id`, `date`, `people`, `context`, `observable_event`, `impact`, `evidence`, `confidence`, `review_date` |

## Retrieval and safeguards

Retrieve narrowly by project, decision, participant, and relevance—not every old detail. Preserve source and confidence; keep observed facts separate from interpretation. Sensitive personal details are only retrieved when genuinely relevant and should never be used to stereotype or simulate private certainty.

No memory event may overwrite identity. Outcome data can update a calibrated belief or relationship-trust record only when linked to evidence and an explainable event.

## Relationship-event record

For every enduring non-zero relationship delta, retain `event_id`, `date`, `participants`, `context`, `observable_event`, `interpretation_by_source`, `directional_impacts`, `reason`, `evidence`, `importance`, `temporary_state_created`, and `review_status`. `directional_impacts` records dimensions individually, for example `oi_to_prim: { professional_trust: -4, respect: -1, unresolved_conflict: +4 }`. A budget-estimate overrun should state why it reinforced Oi’s existing concern; it must not silently alter unrelated domain trust.

Temporary emotions are distinct records with an expiry/decay or review date. Relationship state is a derived, slowly changing view backed by Day-1 baseline plus traceable events. Retrieve supporting history alongside material scores.
