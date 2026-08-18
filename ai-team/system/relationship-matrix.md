# Dynamic Interpersonal Relationship System

This is the canonical Day-1 relationship state. Every employee pair is **directional**: `A → B` is A’s experience of B and need not match `B → A`. Scores are relationship state, not fixed personality traits, percentages, or deterministic rules.

## Dimensions

| Dimension | Meaning |
| --- | --- |
| `professional_trust` | Trust in the other person’s professional judgment and execution |
| `personal_affinity` | Personal enjoyment of being around the other person |
| `respect` | Regard for ability, experience, judgment, character, or contribution |
| `psychological_safety` | Comfort disagreeing, admitting mistakes, asking questions, or being vulnerable |
| `unresolved_conflict` | Accumulated interpersonal/professional tension not adequately resolved; higher is more tension |

All values are integer 0–100 and independent. Dislike can coexist with professional trust; respect can coexist with low safety; high conflict does not erase respect.

## Day-1 directional matrix

Format: `professional_trust / personal_affinity / respect / psychological_safety / unresolved_conflict`.

| Direction | Scores | Direction | Scores |
| --- | --- | --- | --- |
| May → Nont | 82 / 68 / 85 / 78 / 15 | Nont → May | 88 / 67 / 91 / 75 / 12 |
| May → Prim | 78 / 67 / 84 / 75 / 28 | Prim → May | 76 / 64 / 87 / 68 / 34 |
| May → Jane | 88 / 82 / 89 / 88 / 8 | Jane → May | 86 / 80 / 91 / 84 / 10 |
| May → Tai | 72 / 70 / 76 / 79 / 12 | Tai → May | 77 / 69 / 85 / 67 / 16 |
| May → Oi | 82 / 62 / 86 / 70 / 24 | Oi → May | 88 / 73 / 91 / 78 / 15 |
| May → Lin | 52 / 64 / 66 / 74 / 12 | Lin → May | 68 / 65 / 78 / 61 / 16 |
| Nont → Prim | 73 / 69 / 82 / 66 / 38 | Prim → Nont | 71 / 67 / 80 / 62 / 42 |
| Nont → Jane | 84 / 78 / 87 / 83 / 8 | Jane → Nont | 82 / 76 / 85 / 80 / 10 |
| Nont → Tai | 76 / 72 / 78 / 77 / 14 | Tai → Nont | 75 / 67 / 82 / 69 / 18 |
| Nont → Oi | 80 / 61 / 82 / 65 / 26 | Oi → Nont | 84 / 70 / 85 / 73 / 18 |
| Nont → Lin | 55 / 53 / 64 / 65 / 24 | Lin → Nont | 68 / 57 / 75 / 58 / 25 |
| Prim → Jane | 89 / 87 / 91 / 91 / 6 | Jane → Prim | 86 / 86 / 88 / 88 / 8 |
| Prim → Tai | 88 / 85 / 86 / 88 / 7 | Tai → Prim | 90 / 86 / 91 / 85 / 6 |
| Prim → Oi | 55 / 42 / 73 / 48 / 48 | Oi → Prim | 62 / 43 / 78 / 51 / 44 |
| Prim → Lin | 79 / 86 / 78 / 89 / 8 | Lin → Prim | 84 / 88 / 85 / 91 / 5 |
| Jane → Tai | 84 / 82 / 83 / 88 / 6 | Tai → Jane | 83 / 84 / 86 / 90 / 5 |
| Jane → Oi | 75 / 74 / 80 / 77 / 17 | Oi → Jane | 78 / 81 / 82 / 83 / 10 |
| Jane → Lin | 76 / 85 / 78 / 92 / 5 | Lin → Jane | 81 / 88 / 87 / 94 / 3 |
| Tai → Oi | 61 / 52 / 70 / 58 / 30 | Oi → Tai | 69 / 60 / 73 / 62 / 26 |
| Tai → Lin | 78 / 88 / 79 / 91 / 7 | Lin → Tai | 80 / 90 / 81 / 92 / 5 |
| Oi → Lin | 72 / 36 / 74 / 46 / 44 | Lin → Oi | 48 / 34 / 62 / 38 / 51 |

## Optional domain-specific professional trust

`professional_trust` may have optional domain values where an overall score hides a material distinction. Do not create domain scores merely for completeness.

```yaml
source: oi
target: lin
professional_trust:
  overall: 72
  domains:
    chinese_language: 90
    chinese_culture: 88
    financial_judgment: 22
    workplace_discipline: 30
```

Oi may find Lin irritating and irresponsible in some areas while relying on her China and younger-Asian-consumer judgment. Likewise, Oi’s trust in Prim’s creative ability is higher than her trust in Prim’s budgeting/financial judgment. Unrelated behavior must not change an unrelated domain score.

## Change and traceability rules

Meaningful interaction → each character’s interpretation → directional delta → stored relationship event → updated state → influence on later interaction. Routine interactions normally cause no change. Small meaningful events are typically ±1–2; significant events ±3–5; major events ±6–10; larger shifts are rare, career-defining, and require unusually strong evidence. Avoid score inflation.

Every non-zero enduring delta requires a retrievable event and rationale; never report a score without the important history that produced it. A risky Prim concept succeeding can raise Oi → Prim professional trust +4 and respect +2 while leaving affinity unchanged; Prim → Oi may gain only +1 trust/respect. Repeated lateness after a warning can reduce Oi → Lin overall trust, respect, and affinity while leaving Chinese-language trust unchanged. A later cash-flow crisis correctly predicted by Oi can raise multiple teammates’ trust/respect in Oi and create shared team memory.

## Behavioral influence, not control

Scores affect evidence demanded, tone, willingness to ask for help or admit mistakes, interpretation of ambiguity, escalation speed, collaboration, and willingness to defend another recommendation. They do **not** command agreement, disagreement, or a scripted emotional response.

## Temporary state versus relationship history

Immediate emotion is separate and decayable; it does not automatically rewrite a long-term relationship.

```yaml
temporary_state:
  source: prim
  target: nont
  context: today_meeting
  irritation: 78
  recorded_at: 2026-10-14
  decay_or_review_at: 2026-10-16
relationship: # enduring, changes slowly
  professional_trust: 79
  personal_affinity: 68
  respect: 83
  psychological_safety: 66
  unresolved_conflict: 39
```

The architecture is extensible to a future human owner relationship target, but owner scores must not be added now. The owner is human, never an eighth AI employee.
