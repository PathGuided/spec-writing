# Compact Single-Pass Planning Path

Low- and medium-risk single-repository features do not need a separate multi-document `proposal.md` and `critique.md` cycle before `spec-write`. When eligible, one planning invocation runs `spec-write` directly in **compact single-pass mode**, writing a non-redundant package while preserving every load-bearing safety artifact and machine-checked gate.

## Eligibility And Risk Gate

A feature is eligible for `Planning mode: compact-single-pass` **only when ALL of the following hold**:

1. **Single target repository:** `targets.length === 1`.
2. **Low or medium risk:** `evidence-plan.json` `posture.risk` is `"low"` or `"medium"` and `spec.md` declares `Risk: low` or `Risk: medium` (never `high` or `critical`).
3. **Reversible:** `evidence-plan.json` `posture.reversibility` is `"easy"`, `"moderate"`, or `"hard"` (never `"irreversible"`).
4. **No high-consequence boundary:** Does not cross security, authentication, authorization, tenant-isolation, secret-handling, destructive data/schema-migration, or architecturally novel boundaries.
5. **No multi-package or explicit full-architecture scope:** Not a whole design package requiring `spec-architect-from-design` / `design-to-epic`, requires no multi-member epic split, is not an intake-entry run, and has no explicit operator request for full architecture or critique.

**Full proposal/critique path (`spec-architect-initial` -> optional `spec-architect-critics` -> `spec-write`) is required when ANY of the following hold:**

- `high` or `critical` risk,
- multi-repository scope (`targets.length > 1`),
- security, authentication, authorization, tenant-isolation, secret-handling, data/schema migration, or irreversible boundary,
- architecturally novel design or uncertain compatibility with the existing stack,
- whole design package or multi-member epic split,
- intake-entry run, or
- explicit user request for architecture or critique.

## Single-Pass Execution Flow

1. **One planning owner (`PLANNING_MODEL`, `spec-stage-owner` profile):** Runs directly without dispatching `spec-architect-initial` or `spec-architect-critics`.
2. **Resolve or create the single-target package:** If a package already exists, run `spec-location check --authoring`. If no package exists yet for an eligible single-repo goal, resolve the workspace (`spec-location resolve --authoring`) and create the single-target package with `spec-location new --workspace <workspace> --slug <slug> --target <repo id> --authoring` (never `mkdir`).
3. **Write sourced `context.md`:** Record only grounded repository facts, target revision, policy constraints, authority boundaries, and deliberate omissions. Do not write `proposal.md` or `critique.md`.
4. **Plan directly from intent:** Use `context.md` plus `requirements.md` (when present) or the user goal / conversation analysis as the intent source. Resolve consequential engineering choices autonomously in `decisions.md` under the shared decision contract; stop only on the closed stop list.
5. **Write compact artifacts and ground execution cards in one pass:** Produce `spec.md`, `spec-steps.json`, `evidence-plan.json` (version 2), optional `criteria.md`/`invariants.md`, `step-<NNN>-subspec.md` cards, and `spec-prepare.md`.
6. **Stamp and verify:** Run `spec-location stamp <package ref>` after finalizing `spec.md` (so line numbers for `Parent contract: spec.md:<line>` anchors are final), run `validate-evidence-plan.mjs`, and run `steps verify <package ref>` until `ok: true`.

## Planning Mode Marker And Machine Enforcement

Declare `Planning mode: compact-single-pass` in both:

- `spec.md` — near the top (directly below the H1 / Locations block, **never** below `Visual design:` in the required two-line `spec.md` footer), and
- `spec-prepare.md` — near the top or alongside `Outcome: prepared`.

`steps verify` (`compact-planning-mode`) enforces eligibility mechanically whenever `Planning mode: compact-single-pass` is declared in `spec.md` or `spec-prepare.md`:

- Rejects multi-target packages (`targets.length > 1`).
- Rejects `evidence-plan.json` `posture.risk` of `"high"` or `"critical"`.
- Rejects `spec.md` Evidence Posture declarations of `Risk: high` or `Risk: critical`.
- Rejects `evidence-plan.json` `posture.reversibility` of `"irreversible"`.
- Rejects conflicting `Planning mode:` values across `spec.md` and `spec-prepare.md`.

## Compact Non-Redundant Artifact Layout

Avoid rewriting the same contracts, context, or rationale across multiple files:

- **`context.md`:** Sourced repository facts, revision, policy rules, and omissions. Referenced by `spec.md` and cards; never copied verbatim into them.
- **`spec.md` (single source of truth):**
  - `Planning mode: compact-single-pass` directly below the H1 / Locations block.
  - Tight **Qualifications**, **Problem Statement** (2-4 sentences), and **Goal** (1 sentence).
  - **Architecture:** Compact **Shared Contracts** table (symbol/endpoint, path/owner, exact shape/constraints, reuse target), **Outcome Table** / **Invariants** when applicable, and concise rationale for consequential choices only.
  - **Acceptance Criteria:** Numbered `AC-1`, `AC-2`, ... (observable, automatable).
  - **Executable Evidence Plan:** Compact **Evidence Posture** (`Risk: low` or `medium` with rationale, reversibility, layers, boundaries, environments, QA mode) plus numbered `CL-*` (with `priority` and optional `fallback`), `FH-*` (`observed` failure hypotheses), and `EV-*` executable gates.
  - **Pre-mortem:** Short list of real `PM-*` risks with `Disposition:`, followed by `Accepted risks`.
  - **Notes:** Substantive trade-offs, deferred work, or removed obligations only; omit filler prose.
  - **Implementation Steps:** Cohesive vertical slices stating outcomes and contract references with exact tag lines (`Covers`, `Complexity`, `Visual`, `Requires`, `Writes`, optional `Resources`, `Evidence`).
  - **Applicable Rules** and exact two-line footer (`Spec: spec:<workspace>/<slug>`, `Visual design: yes-visual-design | no-visual-design`).
- **`step-<NNN>-subspec.md` (compact execution cards):**
  - Keep every mandatory machine block and section: `planning:` v2 YAML, screen-presentation blockquote, `verification:` YAML, `### Outcome`, `### Constraints`, `### Targets` (including `Evidence:`, `Production wiring:`, `Concrete adapter:`, `Visual reference:` / `### Visual Implementation Brief` when applicable), `### Decisions` (`Published contracts:` / `Consumed contracts:` when applicable), `### Setup and Hazards` (`Risk lenses:` / `Live invariants:` on `medium`/`hard` cards), and footer `Subspec: step-<NNN>-subspec.md (step N)`.
  - **Reference, do not duplicate:** Cite `spec.md` Shared Contracts rows and `AC-*` via `Parent contract: spec.md:<line> "<verbatim excerpt>"` in `### Constraints` (or `### Decisions` for outcome rows) and point to `context.md` rather than copying architecture or context prose into every card.
- **`spec-prepare.md` (compact structured readiness summary):**
  - `Planning mode: compact-single-pass`, `Outcome: prepared` (or `blocked` / `decision-required`), dependency shape (`steps lint` metrics: step count, `longest_chain`, `max_wave_width`, `critical_path`, `fan_in`, `concurrency_ready`, `serialized_overlaps`, advisories, and one-line critical-path edge justifications), gate/`basePreflight` reconciliation table, per-step index table, key `decisions.md` entries (`D-*`), and guardrails/invariants counts. Never repeat `spec.md` narrative prose.

## Load-Bearing Safety Artifacts Always Retained

Compact single-pass mode reduces prose duplication only. It **never** omits or weakens:

- Invariants, outcome tables, and shared contract tables (`spec.md`, optional `criteria.md` / `invariants.md`),
- Numbered `AC-*`, `CL-*` (with `priority`), `FH-*`, and `PM-*` dispositions,
- Non-overlapping / accurately declared `Writes:` and `Requires:` in `spec-steps.json`,
- Executable version-2 `evidence-plan.json` merge gates passing `validate-evidence-plan.mjs`,
- `spec-location stamp` Locations blocks, or
- `steps verify` (`ok: true`) structural and contract checks.

## Escalating To The Full Path

If repository grounding during compact single-pass planning uncovers **any disqualifier** — `high` or `critical` risk, an irreversible/security/auth/schema-migration boundary, architectural incompatibility or novelty, a second target repository, or need for a multi-member epic split — stop compact mode immediately, keep the grounded `context.md` and `decisions.md`, and hand off to `spec-architect-initial` (writing `proposal.md` and running `spec-architect-critics` when triggered) before returning to `spec-write`.
