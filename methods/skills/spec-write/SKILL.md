---
name: spec-write
description: "This skill should be used when the user asks to \"write a spec\", \"create a spec\", \"spec this out\", \"plan this feature\", or \"write an implementation plan\" for a feature or change. Creates or re-plans a complete implementation-ready package with granular ready execution cards, without implementing code or interacting with GitHub issues."
mode: coding
scope: document
disable-model-invocation: true
argument-hint: "[feature-slug (optional)]"
license: MIT
metadata:
  version: "39"
---

# Spec Write

Apply the shared [retrieval contract](../../rules/retrieval.md) when grounding decisions.
Use resolved task identities and inspect relevant sources; reuse bounded evidence in
existing context and report gaps without triggering preparation.


Create a complete implementation-ready package in one planning invocation when practical:
establish behavior and contracts, then ground granular execution cards and publish
preparation. In managed Pi workflows, coordinators launch this stage via `spec_plan(kind: "spec-write")`
and the planning owner finishes by calling `spec_plan_complete`; on large packages where
single-burst authoring risks running long, you may stop at a clean phase boundary and submit
`outcome: "checkpoint"` with `remaining_work` so the coordinator resumes only the remaining
artifacts.
Use the current proposal, an existing spec, or — for eligible low- or medium-risk single-repository features under [Compact Single-Pass Planning Path](references/compact-single-pass.md) — sourced `context.md` plus `requirements.md` or the goal/conversation analysis directly as the intent source. Before planning, read these sections of the shared [Executable Evidence Contract](../spec-work-tour/references/executable-evidence.md): Evidence And Authority, Context And Proportionality At Intake, Maintained Test Value, Verification Scheduling And Deadlines, Applicable Evidence Layers, Decision Phases, the Spec/preparation entry of Stage Responsibilities, `evidence-plan.json` Version 2, and QA And Human Review. Find them with `grep -n '^#'` on the file, then read each by `offset`/`limit`; a full read is truncated and refetched. The local package is canonical; this skill never creates, edits, or renames around GitHub issues.

## Autonomous Work And Consequential Decisions

Resolve ordinary engineering choices from sourced context and repository facts. Read `context.md`,
`decisions.md` when present, and current project policy before writing. If missing, resolve them
through the shared context contract.

Resolve consequential decisions here too. The operator does not answer planning questions; asked,
the reply has almost always been "go with your recommendation". When writing the spec or grounding
a card exposes an open data preservation, compatibility, release, cost, scope or risk choice that
no source settles, follow
[Resolve decisions in the run](../spec-work-tour/references/standalone-engineering-decisions.md#resolve-decisions-in-the-run):
investigate the outcome the user needs, the project's precedent, established practice and the cost
of being wrong; compare the leading option with the strongest alternative; choose; append the entry
to `decisions.md`; state the resulting rule in `spec.md` and `context.md`; and keep writing. Do not
turn unknown consequences into assumed requirements, and do not leave an open-questions list in the
spec, the preparation report or the handoff: each item on it is a decision to resolve or a fact to
go and read.

If the target checkout is behind its remote, bring it current or read the fetched revision as
[Decide, Record, Continue](../spec-end-to-end/references/project-context.md#decide-record-continue)
describes, and ground the cards on that revision.

Only a decision on the
[stop list](../spec-work-tour/references/standalone-engineering-decisions.md#stop-list) is
escalated to the coordinator as `decision-required`, recorded durably as the sibling
`decision-required.md` defined in [Risk Tags And The `decision-required.md` Record](../spec-work-tour/references/standalone-engineering-decisions.md), with the option you would take; a direct invocation
handles that check-in itself. Complete independent work meanwhile. If no proposal, existing spec,
or conversation analysis is available, report a named input blocker.

## Output Contract

Write these files in the resolved `package_dir` from [Spec Location](../spec-end-to-end/references/spec-location.md):

```txt
spec.md
spec-steps.json
evidence-plan.json
spec-prepare.md
step-<NNN>-subspec.md
```

Use `package_dir` to open and save files. Inside the artifacts, use package-relative links and gate artifact paths (for example, `evidence/EV-1.txt`; a bare gate artifact path is a package file and is never committed, and a gate artifact that belongs in a checkout is written `<repo id>:<path>`), checkout-relative source paths, and `spec:<workspace>/<slug>` for the package identity. End each card with its filename, for example `Subspec: step-001-subspec.md (step 1)`. Apply the same rule to headers, prose, links and the preparation report.

Run package checks and helper scripts from the tooling checkout that supplied this skill. In the commands below, resolve `tooling_root="${SPEC_TOOLING_ROOT:-$HOME/.agents}"` (the checkout containing `skills/` and `scripts/`, resolving the installed skill symlink first when `SPEC_TOOLING_ROOT` is unset). After the final card and `spec-prepare.md` are written, run `node "$tooling_root/scripts/spec-location/cli.mjs" stamp <package ref>` and `node "$tooling_root/scripts/spec-observe/cli.mjs" steps verify <package ref>`. Fix each reported file and line, then repeat the checks before reporting readiness. Do not run these checks, or `validate-evidence-plan.mjs`, before the files exist: they report a file this stage has not written yet as missing, which is unfinished work and never a reason to report `blocked`.

Write every artifact atomically: write the full content to a temporary file in the destination directory, ensure it is world-readable (`chmod 0644` / `chmod a+r` — `mktemp` and Python `tempfile` default to `0600`, which breaks cross-host reads on shared network mounts), then rename it over the final path. Every markdown artifact begins with a level-1 `#` heading on line 1. The package lives in workspace storage, outside every checkout: never copy it into a repository or stage it.

Also write optional `criteria.md`, `invariants.md`, and `design-models.json` when applicable, plus, for each step whose card states worked examples, the executable examples file `verification-cases/step-<NNN>.test.<ext>` defined in [Executable worked examples](references/outcome-contract.md#executable-worked-examples). Preserve existing
formats: evidence-plan version 2, preparation version 3, step/card schemas, and the
legacy report filename `spec-prepare.md`. That filename does not imply a separate skill.

This skill writes the local planning package only. It does **not** create, edit, comment on, label, or close GitHub issues, and it does **not** rename the spec folder to add an issue-number prefix.

## Pre-Step - Load Pipeline Inputs

Before writing the spec, run the first step of [Spec Location](../spec-end-to-end/references/spec-location.md)
(`spec-location check --authoring` on the package) and use the `locations` it prints. The package is the folder of this feature.

Read the open process-gap warnings for this stage once:

```bash
node "$tooling_root/scripts/spec-retrospective/cli.mjs" warnings --stage spec-write
```

Treat them as historical observations, not obligations. They do not gate planning;
continue when the call fails or the register is unavailable.

When upgrading a legacy package, the existing `spec.md` is a valid intent source even without a
proposal. Preserve its accepted behavior while resolving context, necessity, phases and proof.
Correct unsupported obligations with sourced rationale; do not treat prior generated assumptions
as user decisions or relabel old statuses as new evidence.

Resolve the folder in this order:

1. If `$ARGUMENTS` names a `workspace/slug` reference, a package folder, or a file inside one, use that package.
2. If the host provides the spec package bound to this conversation, use it.
3. If the conversation names the package created by `spec-architect-initial` (its `package_ref` or `package_dir`), use it.
4. If a `workspace/slug` in the workspace of the current repository matches the feature title, use it.
5. If no package exists yet:
   - For an eligible low- or medium-risk single-repository feature using [Compact Single-Pass Planning Path](references/compact-single-pass.md), resolve the workspace (`spec-location resolve --authoring`) and create the single-target package with `spec-location new --workspace <workspace> --slug <slug> --target <repo id> --authoring` (never `mkdir`), then write sourced `context.md`.
   - Otherwise (full proposal/critique path, multi-repo, high-risk, or epic split), stop with `blocked`: packages on the full path are created ahead of this stage by `spec-architect-initial` (its Step 0 names the workspace, targets and slug) or, for epic members, by `epic-plan` or `design-to-epic`. Never create a full-path package folder here.

A design or research binding supplies its workspace only; its folder name is not a spec
package. Use the contextual defaults in Spec Location and retain its resolver checks.
Stop on ambiguous matches rather than selecting the most recently modified package.

Changing the package's targets, designs, plan, or epic goes only through `spec-location scope` (see the Spec Location
reference); never edit `scope.json` or `locations.json`. When the spec needs another repository, add it with
`scope --authoring --add-target` and use the `locations` it prints (a second target disqualifies `compact-single-pass` and requires escalating to `spec-architect-initial`).

The folder contains fixed-name artifacts:

- **`context.md`** — required sourced snapshot of project facts, decisions, authority and omissions.
- **`requirements.md`** - optional. What was asked for; read it when present.
- **`proposal.md`** - required on the full architecture path; optional and omitted in `Planning mode: compact-single-pass` (see [Compact Single-Pass Planning Path](references/compact-single-pass.md)), where sourced `context.md` + `requirements.md` (or goal/conversation analysis) serves as the intent source. If there is no existing spec, proposal, `requirements.md`, or goal/analysis in the current conversation, stop and tell the user there is nothing to spec from.
- **`decisions.md`** - optional. The run's decision log. Read it; its entries are settled for this run. Append the decisions this stage resolves and copy in each resolved `CR-D<n>` from the critique, then run the decision check on any entry with no `Check:` line.
- **`critique.md`** - optional. If present, reconcile it using the rules below. If absent, skip reconciliation; the critique stage is optional and its absence is not an error.
- **Visual reference** - required for a step that changes a surface with a prototype. When the proposal, the conversation, a design linked to the package, or the workspace design catalog (`<workspace_dir>/designs/index.json`) identifies existing visual work such as an HTML prototype, image, or mockup, resolve its exact entry-file path before writing, and link a design that is not yet linked (`spec-location scope <ref> --add-design`) so implementing agents can read it. Treat that artifact as existing design input, not work to recreate. When architecture produced a [ui-components](../ui-components/SKILL.md) `plan.json`, carry its `reuse` (`catalog_path`) and `create` entries into the step sequence so shared components land ahead of consuming screens; for non-Tailwind HTML prototypes, [ui-to-tailwind](../ui-to-tailwind/SKILL.md) (`ui-refine.sh pipeline tailwind --fast`) can supply a Tailwind v4 reference pass.
- **`spec.md`** - the output of this skill. Overwrite it only after producing the complete updated spec body.

When the visual reference is a screen of a design package (a screen file in a directory listed in `locations.designs[].dir`, see `$tooling_root/docs/design-packages.md`), do not copy it. Record it by identity and digest with `node "$tooling_root/scripts/design/cli.mjs" ref <design-dir> <step>` (the line names no local path; readers resolve the file through `locations.designs[].dir`); the screen's `notes` and the `deviations` that name it in `design.json` are design decisions the spec must honor. When the design link carries a screen selection (`locations.designs[].screens`), the spec covers only those screens: a screen outside the selection belongs to another member, and a card that cites it fails `steps coverage` (`references_outside_selection`). The base view of a state screen is the one the member's `context.md` names (`Base: step M, built by <member>`); that member implements it, this spec builds on it rather than rebuilding it, and cites it only through the step's `Design delta:` line and the card's `Base view:` field, never as a `Design reference:` line of its own. Otherwise, when a visual reference is outside the package, copy the smallest self-contained reference artifact into `visual-references/` in `package_dir` without modifying it. For an HTML prototype, preserve the entry file and any local assets it loads with their relative layout. Reuse a byte-identical destination; stop on a same-name content conflict rather than overwriting. References already inside the feature folder, including `prototype/`, stay in place.

### Phase specs

A large proposal may be split into multiple specs, one per phase. All phase specs share the same package unless the proposal explicitly creates separate packages.

When writing a phase spec:

- State which phase of the proposal this spec covers in the Problem Statement.
- Reconcile only the critique recommendations that fall within this phase's scope. Recommendations belonging to other phases are not deferrals; note them as "covered by phase N" only if helpful.
- End the spec with the footer block, keeping the phase marker on the spec line: `Spec: spec:<workspace>/<slug> (phase N)` followed by the `Visual design:` line (see Spec Footer).

## One Planning Owner And Safe Re-planning

One capable planning agent owns both phases in this invocation and writes every card. Reuse its repository
investigation; do not dispatch a second full planning pass. A `spec-subspec-write` leaf for one
step runs only under the escalation rule in the preparation reference. First establish intended
behavior and concrete contracts, then follow
[Ground Execution Cards And Publish The Package](references/prepare-package.md) in full.
That mandatory second phase may revise the draft's step boundaries. A spec without
ready cards and valid required inputs is not a completed output.

Discard legacy `preparation.json` when re-preparing; it is no longer produced or used as readiness authority.
For an existing unimplemented package, preserve overwritten planning files in a unique
snapshot under `planning-backups/` in `package_dir` before editing,
unless this run already has an intact backup. Exclude credentials and runtime artifacts.
Use the existing spec as intent even without a proposal; retain accepted behavior while
re-grounding and splitting compound steps. No data-format migration is required.

Check recorded learnings in `learnings/` and historical root-level learning files,
plus their commits, before renumbering. Do not reset implemented work or
erase its evidence. For a partially implemented package, preserve completed step IDs
and history, and limit corrections to pending work with explicit dependency mappings;
return a consequential scope conflict rather than silently rewriting execution history.
Reuse a valid package when no re-plan is requested or needed. Explicit re-planning may
change decomposition even when existing cards are ready. Do not search or re-plan unrelated
feature packages without selection by the user or active workflow.

## Reconcile Critique Feedback

Triage each recommendation by scope and relevance:

| Priority | Action |
|---|---|
| **Must Address** - flaws that will cause real problems if shipped | Incorporate into the spec's architecture. If a recommendation changes a core decision, update the design and document the rationale. |
| **Should Address** - meaningful improvements, not showstoppers | Address in the spec if the scope of the feature makes it natural to include. Otherwise, record in the Notes section as a known follow-up with a brief rationale for deferring. |
| **Consider** - polish/refinement | Note in the Notes section only if relevant. Skip if out of scope. No need to address every consideration. |
| **Decisions** (`CR-D<n>`) - choices the critic resolved | Apply the choice and copy the entry into `decisions.md`. If the critique left one open (an older critique's Decisions Required, or an entry with no choice), resolve it now under Autonomous Work And Consequential Decisions; do not pass it on. |

Reconciliation principles:

- Be pragmatic, not exhaustive. A critique explores possibilities; the spec commits to decisions.
- Cite each critique finding by its ID (`CR-M1`, `CR-S2`, …) with one disposition word: adopted, deferred, superseded, or declined. State your reasoning for anything other than adopted. A critique with no findings needs no citations; an older critique without IDs is cited by its own labels.
- Do not over-engineer to satisfy hypotheticals. Carry the critique's `observed` / `design-enforced` / `hypothetical` tags into the spec; an untagged or uncited recommendation that adds a guard is `hypothetical`. See Risk Grounding below.
- Resolve tensions using actual project context: team size, maturity, timeline, and current architecture.
- Make the final spec read as one coherent plan, not an accumulated list of compromises.

Apply reconciled decisions when writing the Architecture, Notes, and Implementation Steps sections below.

## Select Applicable Rules

Rule files are short, reusable convention guides (UX, forms, tables, copy, testing) that step implementers must follow when their subject matter is in play. Enumerate candidates from:

1. A repo-local rules folder (`rules/` or `.agents/rules/`) when one exists.
2. The global rules folder `$tooling_root/rules/` (default `~/.agents/rules/`).

Always select the minimal-implementation rule (`~/.agents/rules/minimal-implementation.md`, or its repo-local equivalent) — it governs every implementation step. Select the rest by relevance, not completeness: form rules only when the spec builds or changes a form, table rules for tabular UI, CTA/copy rules for user-facing text, testing rules when steps plan, add, change, or remove tests, broad design rules only for user-facing UI work. A backend-only spec typically selects only the minimal-implementation and testing rules. Repo-local rules win over global rules on conflict.

Record the selection in the Applicable Rules section below. `spec-run` injects these paths into every step prompt, so an unselected rule is invisible at implementation time — but do not pad the list; irrelevant rules dilute the ones that matter.

## Required Sections

Keep agent instructions compact. Include the substantive behavior, constraints, acceptance,
evidence and step contracts; omit inapplicable narrative sections instead of filling templates.
Reference `context.md` for shared facts rather than duplicating them. In [Compact Single-Pass Planning Path](references/compact-single-pass.md) mode, place `Planning mode: compact-single-pass` near the top of `spec.md` (below the H1/Locations block, never below the 2-line Spec Footer), hold shared contracts and invariants in compact tables inside `spec.md` as the single source of truth, and escalate to `spec-architect-initial` if grounding uncovers high/critical risk, an irreversible/security/schema-migration boundary, multi-repo scope, or architectural novelty.

### 1. Qualifications

List concrete technical domains required for this implementation. Include only skills actually needed.

### 2. Problem Statement

In 2-4 sentences: what capability is missing or broken, what the current behavior is, and what this spec addresses.

### 3. Goal

One sentence describing the concrete outcome when implementation is complete.

### 4. Architecture

Apply [Outcome-oriented step contracts](references/outcome-contract.md) (**Hard Shell, Soft
Center**) to both this section and Implementation Steps. Pin external and cross-step
boundaries ruthlessly; leave internal decomposition, coding choreography, and test
factoring to the step owner.

Include:

- Existing ownership and likely starting files, with responsibilities; binding placement only when required.
- Shared/public contracts (the **Hard Shell**, per [Outcome-oriented step contracts](references/outcome-contract.md)) in concrete syntax or compact tables: exact exported symbol names, parameter shapes (positional vs. options object) and defaults; per-state return/projection shapes distinguishing `null` vs. `undefined`/omitted vs. `0` vs. `[]` plus row-list vs. summary-count inclusion/exclusion; a 2-column **Error / Refusal Code Matrix** (`condition → exact code string, CLI exit code if applicable, required fields, failure atomicity/no-op`); exact boundary inequalities (`>` vs. `>=`, `<` vs. `<=`), tie-breaking, and sort order; and observable security/trust-boundary invariants (path containment, symlink refusal, `0600`/`0700` modes, redaction, CAS/lock fences). **Anti-hallucination guardrail:** pin exact paths, subpaths, keys, or closed enums only when sourced from existing repo code, the proposal/requirements, or this package's own Step-1 contract tests — never invent ungrounded subpaths or closed allowlists. Do not predesign private helpers.
- Design decisions and rationale. When the stated need does not fix the target stack or language, prefer a stack with strict static typing and exhaustive checking (for example TypeScript, or JSDoc checked by `tsc --noEmit`, over untyped JavaScript) so the compiler verifies contract skeletons and catches shape errors cheaply.
- Dependency map covering internal modules and external packages/services.

When a visual reference exists, include a standalone line naming it. For a design package, name the design and the step range the spec implements, by canonical design reference:

```txt
Design reference: design:<workspace>/<design> steps 1–3
```

For any other reference, give its direct package-relative entry-file path:

```txt
Visual reference: <prototype-or-visual-references>/<entry-file>
```

The spec-level line names no screen. A design screen with a design delta file (`diffs/NN-<id>.md` in the design folder, see "Design deltas" in `$tooling_root/docs/design-packages.md`) carries its `Design delta: design:<workspace>/<design>/diffs/NN-<id>.md against step M` line beside its screen reference line in the step that implements it (step item 8).

Name the file (for example, `prototype/index.html`), not only its containing directory. State that implementation must inspect and reuse this artifact as the visual source of truth rather than recreate or redesign it. Omit the line only when no visual reference exists.

Apply `$tooling_root/rules/minimal-implementation.md` (the necessity ladder and its guardrails) to the architecture. This skill adds: for every module, abstraction, dependency, or layer the architecture introduces, name the existing code it extends or reuses and why nothing on a higher rung qualifies; keep data flow explainable in under 5 minutes; fail fast on invalid inputs and add no defensive fallback unless a sourced contract requires it; every new flag, environment variable, compatibility path, or release mechanism needs a concrete context fact and requirement, otherwise omit it; remove redundant or inapplicable proof obligations with sourced rationale while preserving applicable coverage.

Ground the architecture in existing code: before adding a module, helper, shared constant, or UI component, locate its owner under the Reuse section of [Engineering Decisions](../spec-work-tour/references/standalone-engineering-decisions.md). Name the symbol, path, and reuse/extend action so preparation derives the ownership constraint. For a new owner, name its destination and why the nearest existing implementation does not fit. Keep domain constants with their domain and contribute shared UI behavior to the existing component library; preserve genuinely local values and composition.

Read the Reuse, Specification (with Deferred Work), Preparation, and Risk Tags And The `decision-required.md` Record sections of [Engineering Decisions](../spec-work-tour/references/standalone-engineering-decisions.md), located the same way.
In Architecture, carry each material domain rule with its source, concrete example/counterexample,
enforcement owner, and AC/CL references. Preserve justified error/fallback behavior; do not apply
fail-fast as a blanket replacement for a sourced contract. Use existing acceptance and evidence
identifiers, not a parallel invariant schema.

When a component classifies outcomes into different actions (fall back, refuse or block,
retry, proceed), as with capability probes, recovery, eligibility and permission checks,
give Architecture an outcome table. Each row is an outcome class, the observable signal
that identifies it, and the required action. Classify unknown, corrupt, contradictory and
resource-exhaustion results explicitly; never leave them to the implementer: independent implementers
let unnamed classes through.

A view with several designed states (loading, empty, error, partial, stale, offline,
unavailable) is such a component. Its rows are the state conditions plus the precedence
that applies when several hold at once. Give that table one pure derivation owner, built
in an early non-visual step with vectors for combined conditions. Visual steps render its
outputs and never add their own exclusions, because precedence rebuilt across visual
steps hides required states.

#### Optional Ephemeral Design Models (`design-models.json`)

Whenever the package introduces or modifies **stateful lifecycles** (e.g. `stateful: true` contracts), **multi-entity data/schema invariants**, or **cross-module/cross-service flows**, emit a disposable `<package_dir>/design-models.json` (`schema_version: 1`, `ephemeral: true`) with **only the 1–2 views that expose real risk** (never pad all four view types for routine, single-file, or pure-UI work):

- `views.state_machines`: `[{ id, name, owner_steps, target_files, initial, states, transitions: [{ from, event, guard?, to, error_code?, owner_step? }], invalid_transitions: [{ from, event, refusal_code, owner_step? }] }]`
- `views.data_models`: `[{ id, name, owner_steps, source_file?, entities: [{ name, fields: [{ name, type, nullable?, null_semantics? }], invariants }], relationships: [{ from, to, cardinality, ownership }] }]`
- `views.interaction_flows`: `[{ id, name, owner_steps, participants: [{ id, file?, symbol?, existing? }], steps: [{ seq, from, to, message, success_shape?, error_code?, retry_or_timeout?, owner_step? }] }]`
- `views.data_flows`: `[{ id, name, owner_steps, nodes: [{ id, file?, symbol?, existing?, side_effects?, owner_step? }], edges: [{ from, to, contract, payload_shape? }] }]`

Validate `design-models.json` against the live checkout via `node "$tooling_root/scripts/spec-observe/cli.mjs" steps lint <package ref>` before finalizing cards (`0` `design-model-*` advisories for repo-grounding, state-machine completeness, and step references). **Never paste full design models into prose step cards** — at Turn 1, `context-pack.mjs` automatically projects only each step's bounded slice (`<= 4,000` chars) as `## Design Model Slice`. Omit `design-models.json` completely when no structured view adds leverage.

### Frozen dataset inputs

When a spec uses frozen data, name the exact `frozen:<workspace>/<id>@<revision>`
and link to that revision's `usage.md` with a package-relative Markdown path. Read
the guide before choosing scenarios. Carry the relevant setup, capabilities and
limitations into the consuming steps' Setup and Hazards; link the guide there too.
Use [frozen-data-create's guide convention](../frozen-data-create/SKILL.md#write-the-dataset-usage-guide).
For a dataset a prior step will produce, name that producer and require its handoff
to record the actual immutable ref and guide link before dependent consumers run.
Do not invent a future revision or equate a restored database with application readiness.
For older unguided bundles, cite their existing recipe/evidence and record the gap;
preparing an explanation alone does not require regenerating usable data.

### Risk Grounding

Tag every risk, invariant, or guard in the proposal, critique, or this spec as `observed`, `design-enforced`, or `hypothetical` per [Risk Tags And The `decision-required.md` Record](../spec-work-tour/references/standalone-engineering-decisions.md). In this spec:

- `observed` items alone become `invariants.md` entries, `criteria.md` guardrails, `FH-*` hypotheses, and `EV-*` gates.
- `design-enforced` items get no invariant and no gate of their own, except the gate that tests a new mechanism this spec builds.
- `hypothetical` items go in the spec's **Accepted risks** list (see §7). Note in Notes any proposal or critique content removed because it built a guard only for a hypothetical risk.

### 5. Acceptance Criteria

Create a numbered list (`AC-1`, `AC-2`, etc.) of observable, automatable assertions:

- Group by concern: core behavior, error handling, edge cases, integration.
- Include non-happy-path behaviors.
- Make every criterion testable without subjective judgment.
- State behavioral outcomes, never `"existing test X passes unchanged"`: regression coverage belongs in gate commands, not acceptance criteria or subspec claims that freeze test source.

### 6. Executable Evidence Plan

Begin with **Evidence Posture**, using the exact fields in the shared contract: change types, risk with rationale, crossed boundaries, impacts, reversibility, uncertainty, required layers, independence, environments, QA mode, and merge/deploy gates. Infer this from the request, proposal, code, and pre-mortem. Recalibrate upward or downward when sourced facts change applicability or risk. Record the
reason and preserved coverage; unresolved real failures cannot be relabeled as unnecessary.

Then define stable, numbered:

- `CL-*` falsifiable claims mapping every applicable acceptance criterion and sourced material
  architecture/deployment obligation, each with `phase: merge | deploy | post-deploy`.
- `FH-*` credible ways each claim could be false while superficial checks pass. Per Risk Grounding, a hypothesis is `observed` or names how a `design-enforced` mechanism built by this spec could fail; never `hypothetical`.
- `EV-*` executable commands or deterministic inspections capable of rejecting those failures.

Give each claim a customer-value `priority`, stated with the claim here and carried into
`evidence-plan.json` (the contract's Claim priority section defines the tiers and what the
runtime derives from them):

- `must-ship`: the core customer outcome that is the point of the spec, and every security,
  authentication, authorization, tenant-isolation, secret-handling, or data-integrity/data-loss
  requirement. Never downscoped or deferred.
- `important` (the default when absent): valuable behavior the Run Governor may simplify or
  move to a recorded follow-up after observed burn.
- `nice-to-have`: polish, secondary ergonomics, optional convenience. It may move to a
  follow-up as soon as it blocks delivery.

Tag deliberately. Mark at least the core outcome claims `must-ship`. Do not mark secondary
behavior or polish `must-ship`: when every claim is equally merge-blocking, a run has no
sanctioned way to stop polishing a low-value detail. Never tag a security or data requirement below `must-ship`; the
runtime protects security-sensitive claims whatever the tag says. A claim below `must-ship`
may carry `fallback`: one sentence naming the simpler behavior that is acceptable if the
full behavior proves expensive. Write it now, while product intent is clear. The tier
belongs on the claim only. An acceptance criterion takes the strictest tier of the claims
that cite it, and a step is protected when any claim its gates prove is `must-ship` or
security-sensitive, so `spec-steps.json` and step cards carry no priority field.

For every EV item name:

- The gate form: focused test, production-composition integration test, browser journey, accessibility scan, screenshot set, schema validation, migration dry-run, security check, benchmark, deploy rehearsal, rollback demonstration, or another risk-matched form. For a changed visual surface, the inspected screenshot set is the default gate. Follow the Screen presentation section of `$tooling_root/rules/unit-testing.md` for the rest (logic behind the screen gets a focused test; a browser journey only for a behavioral contract that needs the rendered app); no gate's independence rests on expected copy. For a design package, capture the ideal screen at every declared width and each alternative state at one declared width. Add another width for a state only under a responsive posture or when that state's layout changes with width; capture mechanics dominate correction cycles.
- The claims and failure hypotheses it covers, plus which unsafe implementation it can reject.
- Where the artifact lands: committed test code in the repository, or a non-committed artifact under `evidence/` in the package (written as the package-relative `evidence/<file>`). Name a file in a target repository as `<repo id>:<path>`. Never put caches, virtualenvs, dependency installs, bytecode or app-data copies in `evidence/`; use a unique child of `$ADJACENT_RUN_CACHE`.
- The exact command/procedure, actual target/environment, effects including setup/teardown,
  authority source, independence, phase, and whether it is required in that phase.
- In existing plan prose, the test layer, distinct failure it detects, execution stage
  (implementation feedback, boundary completion, or CI after publication), and setup cost when known.
  Use the shared scheduling policy; do not add schema fields for it or invent duration estimates.
  Steps measure actual elapsed time when they add a test.
  Keep logic permutations in unit tests and integration cases focused on actual boundary
  contracts. Apply the Screen presentation rule in the shared Unit Testing guide: no gate
  asserts presentation at any layer.

Each EV item is owned by exactly one implementation step (see §9's `Evidence:` tag): the step whose
work makes it pass. A gate whose test the test-authoring step writes also names that step as its `authorStep`. Every AC maps to a claim; every claim maps to a failure hypothesis and gate; every failure hypothesis is rejected by a gate. A failure hypothesis must be credible: name how the claim fails while superficial checks pass. Do not invent a hypothesis so a UI criterion gets an executable assertion; when the only credible failure is visual, the inspected capture is the gate. User-visible work includes QA-tour scenarios; visual artifacts apply only to changed visual
surfaces. Library/CLI work does not require an invented UI or screenshot harness. Manual exploration may be offered as optional product discovery, but manual QA cannot be a merge-blocking gate. Scale evidence to actual exposure and credible failures. Reuse gates across claims; existing
tests, disposable verifiers, or deterministic inspections can suffice. State a stopping condition
and why any new maintained harness is necessary. Never make production operations a pre-merge
ritual or treat future human code review as proof.

Apply the shared **Maintained Test Value** policy in the existing evidence rationale. Name
reused cases and the distinct failure or diagnostic/cost improvement behind proposed additions.
For removals, name retained protection or the sourced retirement. Existing evidence can satisfy
a step without a new maintained test. Reuse rule sources and IDs without treating inferred
implementation behavior as approved business intent. Do not add per-test schema fields.

Before finalizing a required `evidence-plan.json` gate `command`, resolve the static relative
imports of every named test file at `base_commit`; if any named or transitively imported existing
test suite is unmodified by all steps, either run the exact full `gate.command` at `base_commit`
(after declared `setup`) in the target execution environment — listing any kept unmodified
transitive suites in the owning card's `verification.test_files` and recording the baseline pass —
or narrow `gate.command` to a passing selection with excluded base-failing cases reported
separately (or replace umbrella barrel files with focused seam suites); if the execution host
differs from the planning host and cannot run during preparation, record the target environment
explicitly in `EV-*.environment` as `unverified at preparation` so the step owner checks
`base_commit` on failure and reports an unverified-environment failure via a `gate-fails-at-base`
blocker checkpoint rather than treating it as a step regression. When a verified required gate
honestly exceeds the default 600-second runner timeout, declare an optional integer `timeout`
(`1..3600` seconds) on that gate in `evidence-plan.json` so a gate run with `bash`
on the committed HEAD with a clean tree still counts. When a gate invokes `node` with
`--import`, `--require`, or `-r` on a package installed in a nested manifest (`<nestedDir>/package.json`)
rather than root `package.json`, run `node` from that package directory (`(cd <nestedDir> && node ...)`)
or pass an explicit checkout-relative loader path (`--import ./<nestedDir>/node_modules/...`) so a fresh
integration worktree resolves it from the checkout root without manual root symlinks (`gate-nested-resolution`).
In `EV-*.environment` and card `Evidence:` lines for bare `node` commands, describe the execution boundary
or minimum requirement (`"Local Node test runner..."` or `"Node >= 22..."`) rather than an unpinned
planning-host `node -v` major version unless that major is pinned in the target checkout (`.nvmrc`,
`.node-version`, `.tool-versions`, `mise.toml`, `.mise.toml`, or root `package.json` `engines.node`), so
owners do not wrap `PATH` and fail exact-command receipt checks (`unpinned-runtime-version`). Never bundle an unverified neighbor
suite into a step's required merge gate when a focused test of the changed seam proves the claim. When two or more steps share one test file (especially large or `async: false` suites), scope each intermediate step's gate command with a stable runner tag or name pattern (`@tag :<step_tag>` + `mix test --only <step_tag> <file>`, `--test-name-pattern`, `-k`) paired with `basePreflight` (`skip` or `smoke`), avoiding brittle `path:line` selectors that shift across steps and repairs; let a single final integration step or CI run the full shared file once (`gate-shared-unfiltered-test-file`).

When the Locations block names an epic, query `node "$tooling_root/scripts/brain/cli.mjs" epic-context --epic <ws>/<slug> --cwd <target-checkout> --repo <repo>` and name relevant registry declarations as reuse targets in Architecture. For a repository with a Brain playbook, add `--epic <ws>/<slug>` to the `plan-context` command below to include carried strategies. Missing context is not evidence that nothing can be reused and does not change required gates.

When the target repository has a Brain playbook, query `node "$tooling_root/scripts/brain/cli.mjs" plan-context --workspace <ws> --repo <repo> --base-sha <base_sha> --signals-file <spec-or-proposal> --path <target-path>...`
during evidence planning so covered merge gates bind to verified `playbookCapability` / `playbookRecipe`
IDs instead of ad-hoc shell one-liners while still recording the literal executable `command` string for
the step owner's `bash` run. Apply returned `matched_topics` deterministically by policy: for `recipe`, bind
`playbookRecipe` and `automationHostilePolicy` (`{ topic, policy: "recipe", recipeRef }`) only when
`verified: true` (never bind an unresolved or unverified recipe); for `skip-automate`, never emit a raw
browser gate — route verification to a focused logic test plus inspected capture (`logic_plus_capture`)
or `work_tour_qa` and record `automationHostilePolicy` (`{ topic, policy: "skip-automate", substituteEvidence }`);
for `cap-and-downgrade`, record `automationHostilePolicy` (`{ topic, policy: "cap-and-downgrade", maxAttempts, substituteEvidence }`) to enforce the attempt cap and downgrade target.
Set `automationHostilePolicy.substituteCommand` when a dedicated check verifies the affected logic. When `matched_topics` is empty,
emit zero automation-hostile policy text or `automationHostilePolicy` fields while retaining applicable
verified `playbookCapability` bindings. `registry_context` can still contain strategy guidance.

When a required package TypeScript check is already in the evidence plan, include that
check in the required merge evidence for each step that writes TypeScript covered by it.
Name the concrete TypeScript files in the step's writes. A bundle-only command may
compile for the browser without rejecting type errors. Keep the browser gate and the
final package check where they prove their existing claims. Verify baseline failures at
the pinned base and use the existing `gate-fails-at-base` checkpoint when needed.
`steps verify` recognizes unconditional `tsc --noEmit` or a `tsc` command with `noEmit`
in its local JSON configuration, directly or through an npm script. It checks concrete
files in that configuration's `files` and `include` scope. Resolve inherited or JSONC
configurations and other wrappers when planning their covered writes.

Every `phase === "merge"` gate `command` in `evidence-plan.json` and merge-step card
`verification.commands` must be pure executable shell parsed cleanly by `bash -n`: no
trailing prose or narrative sentences, no `zsh`-unsafe `status=...` assignment (use `rc=$?`),
and no bare `! rg`/`! grep` absence trap (use `rg ...; test $? -eq 1`). Optional
`gate.basePreflight` (`{ mode: "run" | "smoke" | "skip", command?, timeout?, reason? }`;
`command` required iff `smoke`, `reason` required iff `skip`, `timeout` integer `1..600`)
overrides automatic base-commit preflight classification. Never author `evidence-plan.json` gates that
run `git diff --name-only` (or equivalent diff allowlists) to re-enforce step `Writes:` —
runtime write attribution already tracks scope, whereas a diff gate blocks lawful reviewed
test-hygiene repairs and forces `evidence-plan.json` edits. Because a planned gate counts only when the owner runs it with `bash` **after**
the step commit on a clean `HEAD` worktree and it leaves no tracked diff, any step that modifies inputs to a tracked generated artifact
(committed frontend bundles such as `app.bundle.js`, generated schemas, lockfiles, or compiled
assets) and runs a build/test/browser gate that regenerates or serves that artifact **must**
declare those tracked generated paths in its `Writes:` / `spec-steps.json` `writes` and commit
the regenerated output before running the gate. A downstream step that does not modify the
artifact's inputs produces a byte-identical rebuild on clean `HEAD` without needing `writes` or
`git checkout --`. Never write a step card or `evidence-plan.json` gate (`command` or `effects`)
that instructs building a tracked generated file for verification and then reverting/restoring it
(`git checkout -- <generated>`, `git restore <generated>`, `"restored before the step ends"`, or
`"only step N commits <generated>"` when earlier steps change its inputs and rebuild it); if
verification genuinely uses a scratch build without touching tracked files, pass an explicit
scratch output flag/directory (such as `$ADJACENT_RUN_CACHE/...`) to the build tool instead of
overwriting and restoring tracked paths.

### 7. Pre-mortem

Assume this change failed in its intended environment under the resolved project context. Create a numbered list (`PM-1`, `PM-2`, …) of the most plausible causes, each with its concrete failure mechanism. Disposition every item on a `Disposition:` line: covered by an acceptance criterion (`AC-n`), handled by a named implementation step, proven absent by an evidence item (`EV-n`), or explicitly accepted as a risk with rationale. A `hypothetical` concern is not a `PM-*` item; list it under **Accepted risks** below with no AC, step, or EV item. A credible concern with no disposition is a spec defect. Do not pad the list with far-fetched scenarios to look thorough — a short list of real risks, each dispositioned, beats a long performative one.

**Accepted risks.** After the pre-mortem list, add an `Accepted risks` list in `spec.md`: one line per `hypothetical` risk (the risk and why no guard is built; use `None.` when empty). They are not claims, hypotheses, or gates and do not appear in `evidence-plan.json`.

### 8. Notes

Cover trade-offs, risks, ambiguities, migration concerns, and sequencing dependencies.

For each significant trade-off, state why this approach was chosen, what it gives up, what it gains, and which alternatives were considered.

When work is deferred, add a compact **Deferred work** subsection to Notes using the shared
contract: current limitation, scope/risk source, destination or actionable local brief, and revisit
condition. A current unmet AC or merge claim cannot be discharged by creating a follow-up.
A claim's `priority` does not change that: a lower tier only tells the Run Governor what it
may downscope during a run, through a signed dispensation that records its own follow-up.

When retiring a test case or moving its coverage, record the disposition in a
**Removed obligations.** note. Identify the old case, the replacement for each
still-required behavior and branch, and the capture for any appearance the work must
inspect. Carry that disposition into the implementation steps and evidence plan so
the cards can use it directly.

### 9. Implementation Steps

Create a flat, numbered, sequential list of deterministic engineering tasks.

Number the steps with sequential integers starting at 1 (1, 2, 3, …) as one continuous list. Do not group steps under "Phase" headings and do not use tiered or decimal numbers (`1.1`, `2.3`, `3.2.1`). Even when the proposal is organized in phases, the Implementation Steps stay one flat integer sequence — preparation, `spec-run`, `spec-step-run`, and the external task-runner address steps by this number. A phase *spec* (one of several `spec.md` files for a multi-phase proposal, per Phase specs above) still keeps its own flat 1..N list.

### Step granularity

Choose the decomposition strategy from the feature's module structure:

- **Skeleton-First Wave Planning (default for non-visual multi-module features):** Use the 3-layer skeleton/build/wire pattern below whenever **≥ 2 independent implementation units share cross-step contracts** or a naive vertical-slice plan would produce `longest_chain >= 3`.
- **Cohesive vertical slices (for small or single-unit features):** When an escape hatch below applies (naturally 1–2 step small changes, single-file edits, commit hooks forbidding failing tests, or pure visual-design work), decompose into **cohesive vertical slices**, targeting **3–6 steps** for an ordinary feature (1–2 steps when naturally complete). Each slice delivers one coherent, end-to-end verifiable capability — module changes, production wiring, and focused tests — leaving the build and its own gates passing.

Every step pays a fixed dispatch, orientation, verification, and review cost, so mechanical micro-steps (splitting every ~5 files, or splitting one tightly coupled module across serial steps without parallel fan-out) multiply latency without reducing risk. After cutting steps, declare `Requires:` and `Writes:`, then shape the graph per [Shape the dependency graph](#shape-the-dependency-graph). Independent steps may declare overlapping writes; file overlap is integration information, not a producer dependency. A fixed-wave plan runs same-layer overlaps concurrently in isolated OverlayFS workspaces with syntax-aware merge, while a plan with layer slack runs as an execution group where `heldByOpenWrites` serializes unordered overlaps.

Resolve consequential architecture, behavior, ownership, error, and integration decisions during planning; retain ordinary local coding judgment with the step owner. Keep tightly coupled changes together so one owner delivers a complete, tested unit without temporary scaffolding or cross-step churn.

Exceed 6 steps only when a concrete structural reason justifies the extra fixed cost:

- **Genuine parallel critical-path gains:** independent slices or Wave-2 skeleton-first modules that run concurrently in waves (for example a 3-layer Skeleton-First plan with 5+ parallel Wave-2 modules keeping `longest_chain === 3`) and remove more work from `longest_chain` than the extra dispatch/review overhead adds.
- **Separate repositories:** cross-repository boundaries where each target repository owns its own worktree, branch, and verification cadence.
- **Hard architectural, security, or harness seams:** distinct trust/security boundaries, irreversible schema/migration boundaries, or a shared verification harness (such as a browser checker, fixture writer, or capture setup) that multiple later steps extend.

`steps lint` surfaces a non-blocking `step-granularity-advisory` when a plan has more than 6 steps and `longest_chain >= steps.length - 1`, or when ≥ 4 steps form a strict serial chain (`longest_chain === steps.length`). A clean 3-layer Skeleton-First plan (`[[1], [2..N-1], [N]]`) keeps `longest_chain === 3` and triggers zero `step-granularity-advisory` warnings at any Wave-2 width. When that advisory fires, flatten the graph with Skeleton-First Wave Planning or consolidate serial micro-steps; record why an exception above requires the serial chain in `spec-prepare.md`.

Do not force one file per step, arbitrary file-count caps, or artificial serial horizontal layers. Many mechanical edits preserving one contract belong in one step. Outside Skeleton-First Wave Planning, a test-first requirement normally belongs to the implementation owner; use a separate author only under [Author gate tests first](#author-gate-tests-first). Existing authored gates remain required; independent review checks outcomes and evidence.

### Skeleton-First Wave Planning

For any non-visual multi-module feature where **≥ 2 independent units share cross-step contracts** or a naive plan would have `longest_chain >= 3`, compress the DAG into **three layers** using existing step, `authorStep`, and OverlayFS wave semantics:

1. **Layer 1 — Contract Skeleton & Contract-Test Step (Step 1, `Complexity: hard`):**
   - Publishes idiomatic types/JSDoc, exported signatures, and minimal stubs (e.g. `throw new Error('not-implemented')`) for **genuinely new** entry points — **never replace existing working code with a stub**.
   - Publishes **isolated failing contract tests** (`authorStep: 1` in `evidence-plan.json`, `ownerStep` on the Wave-2 owner) in per-owner test files or isolated selectors so parallel Wave-2 owners never fail on another step's stubs.
   - Owns its own lightweight passing **import/syntax/typecheck smoke gate** (`ownerStep: 1`, no `authorStep`, in Step 1's `Evidence:` tag) proving the skeleton loads cleanly and authored tests fail strictly at assertions or unimplemented boundaries — never on syntax, import, typecheck, or fixture errors.
   - Lists every exported contract symbol under `Published contracts:` on `step-001-subspec.md`.
2. **Layer 2 — Parallel Implementation Wave (Wave 2):**
   - Producers and shape-consumers declare `Requires: 1` **only** and **disjoint `Writes:`**, running concurrently in parallel OverlayFS workspaces (Step 1 is an ordered ancestor, so its stub writes never trigger `wave-overlap-serialization-advisory`).
   - Each Wave-2 owner replaces its stubs so its authored contract tests (`authorStep: 1`, `strategy: test-first`) pass, citing Step 1 under `Consumed contracts:`. Only steps requiring another step's live runtime behavior wait for Wave 3.
3. **Layer 3 — Integration & Wiring Wave (Wave 3):**
   - Thin fan-in step(s) declaring `Requires: 2, 3, ...` that wire finished Wave-2 modules into production entrypoints (HTTP routes, CLI dispatch, UI composition) and run composed integration/browser gates.

**Escape hatches (when NOT to use Skeleton-First):**
- **Small or single-file changes:** naturally 1–2 step features or single-file edits stay as 1–2 cohesive steps.
- **Commit hooks forbidding failing tests:** if a repo commit hook or required local check rejects committing failing tests, skip failing tests in Step 1 and record the hook constraint in `spec-prepare.md` (Step 1 may still publish passing types/stubs with Wave-2 owners authoring their own `test-first` gates, or use cohesive vertical slices).
- **Pure `Visual: yes` screens:** screen presentation stays on inspected `uishot`/Playwright captures and the up-to-3-screen grouping rule below (non-visual domain/state modules in the same feature can still use Layer 1 / Wave 2).

For each proposed step, ask whether its worker must choose among materially different
product behaviors or architectures, or coordinate unrelated objectives. If so, settle the
choice or split along the real boundary before publishing its card; "Hard" is not a
substitute for settling consequential decisions.

Group screen-presentation steps. Every step pays a fixed cost (dispatch, owner
orientation, an implementation session, a review session, coordinator turns) of about
8-10 minutes however small the change, so single-screen steps that write the same files multiply it.
Plan one step for up to 3 adjacent `Visual: yes` screens when all of these hold:

- they write the same component and CSS owner files (a shared LiveView or layout file may differ);
- they need no new domain logic, parameter handling, presentation rule or fixture beyond what an earlier step provides, and write no test of their own;
- they render from the same frozen inputs.

Coverage is checked per screen and per acceptance criterion (`steps coverage`), so grouping never hides a screen.

Order screens that meet this rule next to each other so the group is adjacent. Keep a
screen separate when it adds logic, params, a fixture, a new component file or a
behavioral test, and keep logic, domain and fixture steps separate from any group. The
group does not weaken evidence or review: each screen keeps its own `EV-*` item and
independently runnable gate (listed together in the step's `Evidence:` tag), its own
`Design reference:` line, and its own acceptance criteria in the step. Grouped state
screens of one view that share a base view are the normal case for a delta member; each
keeps its own `Design reference:` and `Design delta:` lines. The group still
receives one independent review, which covers every screen in it.

### Author gate tests first

Under [Skeleton-First Wave Planning](#skeleton-first-wave-planning), Layer 1 (Step 1) is the contract-skeleton and contract-test authoring step (`authorStep: 1` on Wave-2 gates plus its own passing smoke gate `ownerStep: 1`). Outside Skeleton-First plans, keep gate-test design with the implementation owner by default (including `test-first`), creating a separate author step only for an explicit independent-authorship requirement, a shared consumer contract needing early publication, or a concrete oracle risk. Record the reason (Skeleton-First Wave Planning, justification, or escape hatch) in `spec-prepare.md`; outside Skeleton-First, a new maintained test alone is not a reason to split.

When a Layer-1 skeleton author or separate test author runs, group by repository and independent behavior so owners do not wait for unrelated tests. The author:

- Writes the contract/gate tests and the skeleton they call (types, exported signatures, and minimal stubs for genuinely new entry points). Preserve existing implementations and passing regressions; never replace working behavior with a stub. Authored tests must fail strictly at assertions or unimplemented boundaries, never on syntax, import, typecheck, or fixture errors. The author implements no feature behavior.
- Owns its own lightweight passing smoke/typecheck/import gate (`ownerStep: 1`, no `authorStep`) when publishing a Layer-1 skeleton, and tests each authored gate through public contracts (internal unit tests stay with the implementation owner).
- Is `Complexity: hard` (deep preparation and Tier-2 review coverage; first-pass implementation still defaults to `DEFAULT_OWNER` unless explicitly pinned via `owner_model` or `risk: critical`).
- Records itself as each authored gate's `authorStep` in `evidence-plan.json` while keeping `ownerStep` on the implementation step (which requires the author). Give each authored gate a dedicated test file or isolated command selector so parallel Wave-2 owners never run another step's failing cases.

Leave inspected captures (`Visual: yes`), reused existing tests, disposable verifiers, deterministic inspections, and later-phase procedures with their owner step. Settle public contracts before the author starts; if tests require executable infrastructure (e.g. browser behavior) or cannot reach the boundary without the implementation, place them in Layer 3 or leave them with the owner and record why in `spec-prepare.md`. Skip committing failing authored tests when a repository commit hook or required local check rejects them, and record that fact in `spec-prepare.md`.

### Shape the dependency graph

A step starts as soon as every step it requires is accepted, and each step runs in its own isolated workspace. The longest `requires` chain sets elapsed time, not step count. After declaring `Requires:`, run `node "$tooling_root/scripts/spec-observe/cli.mjs" steps lint <package ref>` and read `longest_chain`, `max_wave_width`, `critical_path`, and `fan_in`. Then compress the critical path:

- **Skeleton-first waves (default for multi-module features).** Apply [Skeleton-First Wave Planning](#skeleton-first-wave-planning) whenever ≥ 2 independent units share cross-step contracts or a naive plan has `longest_chain >= 3` so producers and shape-consumers run concurrently in Wave 2 (`Requires: 1`, disjoint `Writes:`).
- **Small fan-in (Layer 3).** Move work needing only shapes into Wave 2 (`Requires: 1`) so Layer 3 mainly wires finished modules together and runs composed integration/browser gates.
- **Independent leaves.** A harness, fixture, or test step that later steps extend requires nothing (or only Step 1) when written against the contract alone.
- **Contracts and leaves first in the numbering** (Layer 1 → Wave 2 → Layer 3).

Two limits apply. First, declare every real dependency: a consumer needing live runtime behavior (not only shape) waits for that producer (typically in Layer 3); false independence causes integration conflicts and repair. Second, each step pays fixed dispatch/review overhead (~8–10 minutes), so split only when it removes more work from `longest_chain` than it adds (naturally 1–2 step changes rarely qualify).

When sibling steps write the same file, settle ownership of shared decisions (dispatchers, state transitions, output schemas) before dispatch and give each later case its own file or block so siblings do not collide on a shared list/table. Read `steps lint` before changing plan shape: a **fixed-wave** plan (like `[[1], [2..N-1], [N]]`) runs same-layer overlaps concurrently with syntax-aware merge (`mergiraf`), whereas a plan with **layer slack** can serialize unordered overlapping writes (`serialized_overlaps` and `wave-overlap-serialization-advisory`). When that advisory fires, prefer a genuine fixed-wave layer or disjoint file boundaries (never a false `Requires:`); record genuinely unavoidable contention in `spec-prepare.md`.

Record the **Wave Compression Summary** in `spec-prepare.md`: `steps`, `longest_chain`, `max_wave_width`, `parallel_speedup_bound = steps / longest_chain`, `critical_path`, whether Skeleton-First Wave Planning was applied (or which explicit escape hatch applied), and one line per critical-path dependency explaining why it cannot be cut (specifically justifying any `longest_chain > 3` edge).

For each step include:

1. Outcome: the observable result owned by this step, with grounded starting files and preserved boundaries; do not prescribe routine private edits.
2. Why: tie to architecture or acceptance criteria.
3. Signatures/contracts (Hard Shell): exact exported symbol names, parameter shapes (positional vs. options object) and defaults; per-state return/projection shapes (`null` vs. `undefined`/omitted vs. `0` vs. `[]`, plus row-list vs. summary-count inclusion/exclusion); 2-column Error / Refusal Code Matrix (exact `code`, CLI exit code, required fields, failure atomicity/no-op); exact inequalities (`>` vs. `>=`, `<` vs. `<=`), tie-breaking, and sort order; and observable security/trust-boundary invariants — pinning only paths, keys, or closed enums grounded in existing code, requirements, or this package's own Step-1 contract tests. State every detail a test will check; for each, give a grounded worked example (input → exact output, the refusal case where one exists, and the tempting wrong reading where a credible near-miss exists), as the Worked examples bullet of [Outcome-oriented step contracts](references/outcome-contract.md) defines: verify pre-step repo exports, enum/constant values (object vs. scalar), and real upstream producer shapes before authoring examples; scope examples to this step's owned exports while covering every row of card-referenced spec tables; include a stateful re-entry example (`call → mutate/delete/rebind → call again`) when discovery, persistence, caching, replacement, deletion, or rebinding applies; and verify each example holds under any valid implementation (neutral mock boundaries, disjunctive clauses honored, no unstated normalization).
4. Verification: concrete conditions and expected observable results, including every worked example from item 3 as a case the step must execute (and written to the step's executable examples file, per [Executable worked examples](references/outcome-contract.md#executable-worked-examples)),
   plus existing tests, focused scripts, or deterministic inspections with exact artifacts; new test files only when warranted. Test behavior, not implementation. Focus on edge cases and failure modes.
5. Coverage: which acceptance criteria this step satisfies, as a tag line (`Covers: AC-3, AC-7`). Every criterion must be covered by at least one step; a step covering no criterion must trace to a stated architectural need instead.
6. Complexity: how hard *this step* is, as a tag line (`Complexity: easy`). One of `easy`, `medium`, `hard` — see the rubric below. The system uses per-step tags to set preparation grounding depth and Tier-1 vs Tier-2 review routing, so score every step, not just the spec.
7. Visual design: whether *this step* implements user-facing visual design, as a tag line (`Visual: yes` or `Visual: no`). See the Visual design rubric in Implementation Profile. The system routes `Visual: yes` steps to design-capable handling and visual verification, so flag every step, not just the spec.
8. Visual reference: when a visual reference exists and the step is `Visual: yes`, repeat the exact reference line in that step and require parity with it. For a design package the line is the one screen this step implements (a grouped step repeats one line per screen), as printed by `node "$tooling_root/scripts/design/cli.mjs" ref <design-dir> <step>`: `Design reference: design:<workspace>/<design>/<screen file>@sha256:<digest> step N`. The digest binds the step to the screen as prepared; an implementer that finds a different digest reports a departure for re-preparation and never builds to the newer file silently. When the screen has a delta file (`diffs/NN-<id>.md` in the design folder), repeat its line beside the screen's reference line, exactly `Design delta: design:<workspace>/<design>/diffs/NN-<id>.md against step M`, and state in the description that the state is implemented as that delta on the base view, which the step builds on rather than rebuilds. The delta line is Markdown only; `spec-steps.json` gains no field for it. For any other reference repeat `Visual reference: <package-relative file path>`. Do not tell the implementer to create a replacement prototype or derive a new visual direction.
9. Evidence: when this step owns one or more Executable Evidence Plan gates, an `Evidence:` tag line (`Evidence: EV-2` or `Evidence: EV-2, EV-5`). Producing merge evidence is part of the step's work; for an authored gate, that means making the existing contract/gate test pass. A Layer-1 contract-skeleton / test-authoring step carries an `Evidence:` tag only for its own passing gate (such as its lightweight smoke/typecheck/import gate, `ownerStep: 1`) and never for the downstream gates it authors (`authorStep: 1`), which it names in its outcome and lists as `Authors:` lines on its card. For later gates it owns the procedure and
handoff, not premature execution; record the runtime result as pending until authorized and run. Steps owning no evidence omit the line.
10. Dependencies and ownership: `Requires:` (`none` or earlier step numbers whose output this step's implementation, imports, type resolution or proof needs), a `Writes:` tag line (checkout-relative files or directories the step changes — including any tracked generated artifact such as `app.bundle.js`, generated schemas, lockfiles, or compiled assets whose inputs this step modifies and whose build/test/browser gate regenerates or serves it, committed before the post-commit gate run; a trailing `/` covers descendants; prefix `<repo id>:` in a multi-target package), optional `Provides:` and `Consumes:` tag lines (`none` or comma-separated contract IDs from `spec-steps.json`'s top-level `contracts` table for cross-step seams), optional `Resources:` (only for a named exclusive non-filesystem resource such as a fixed port or fixture database), and `Strategies:` (`none` or `1–2` comma-separated canonical Brain Strategy Play IDs stamped on every modern step by the parallel strategy-selection pass below).

Each step's `Covers:`, `Complexity:`, `Visual:`, `Requires:`, `Writes:`, `Strategies:` and (when the step owns evidence) `Evidence:` tag lines, with optional `Provides:`, `Consumes:`, and `Resources:`, sit together at the end of the step. Judge the implementation judgment that remains in *this step*, using its known precedent, settled contracts and ownership, failure consequences, and what focused evidence can expose:

| Tier | When |
|---|---|
| `easy` | Explicit settled route, direct precedent, mechanical choices, and focused evidence that exposes credible mistakes. |
| `medium` | Established route with bounded adaptation, settled contracts and ownership, and observable error paths. |
| `hard` | Consequential remaining design, contract, concurrency or recovery judgment; or poor choices with substantial consequences likely missed by focused tests. |

Judge concurrency and recovery from the operations and consequences already grounded for the step: whether ownership acquisition and publication must be atomic; whether another process can race the same read/check/write boundary; whether identity survives restart, cancellation, or retained-session reuse; and who owns locks, pending work, and recovery after partial failure. Remaining choices at these boundaries favor `hard` when a wrong choice can permit overlapping writers, release a live owner's lock, lose durable work, or silently accept stale evidence, especially when focused tests exercise only one process or a successful lifetime. Hidden coupling between these operations is remaining judgment even when each individual edit looks small. A settled mechanical application of a verified ownership/lifetime contract can remain `easy` or `medium`; the presence of concurrency alone does not make it hard.

Size, file count, novelty and a risk label alone do not determine the tier. A large explicit propagation can be easy; a small consequential design decision can be hard. When genuinely uncertain between medium and hard, favor hard: deeper preparation and Tier-2 review catch subtle poor choices even when tests pass. Product intent or authority ambiguity remains a planning blocker, never a difficulty guess.

These initial estimates set the normal grounding budget. Preparation may refine the same canonical `Complexity:` field from the facts it already gathered (see [Ground Execution Cards And Publish The Package](references/prepare-package.md)). Preserve completed grounding; do not restart preparation after a tier correction.

Each step's terse name, one-line description, `Complexity:` value, and `Visual:` flag are also emitted to a machine-readable `spec-steps.json` index (see Machine-Readable Step Index). The JSON `difficulty` field must equal the step's `Complexity:` tag and `visualDesign` must equal its `Visual:` flag (`Visual: yes` → `true`) — the tags in `spec.md` are canonical; the JSON mirrors them.

Step constraints:

- **Deterministic:** No subjective instructions such as "improve", "clean up", or "refactor as needed".
- **Plain procedural language:** Imperative mood, one instruction per sentence, condition before its command. Never write "should" in a step — an implementing model reads it as optional; write the bare imperative or "must".
- **Minimal:** Smallest verifiable unit of progress.
- **Self-contained:** Executable by a separate worker given the named prior-step outputs;
  no need to infer missing contracts or independently redesign the feature.
- **Hard Shell, Soft Center:** Inline each step's own grounded Hard Shell directly in its card (never replace it with `"see spec.md#..."`); before finalizing `spec.md` or any card, delete Soft Center prose (private helper names/decomposition, line-by-line coding choreography, test-factoring/fixture recipes, inner-loop test-filtering/pacing micromanagement, and generic language idioms).
- **Forward-only:** Target architecture only. No unnecessary compatibility layers.

Step ordering:

- Order granular objectives by actual dependencies, naming each stable handoff.
- Name external/package prerequisites in the affected step and evidence gate: the exact contract or capability, its authoritative producer, the evidence needed to establish availability, and which implementation or proof is blocked without it. An installed dependency or producer's stated intent is not proof that its required runtime contract exists. If the producer is outside this scope, do not assign its implementation to this package.
- Separate already independent work from dependency-bound proof where the existing objective permits it. Retain stable step and gate IDs; state the boundary so later scheduling can proceed on prepared independent work without claiming the blocked gate passed. A required merge prerequisite with no available contract/evidence is a preparation blocker; do not mark its card ready using fabricated mocks or an unowned future producer. Authorized later-phase procedures retain explicit pending handoffs rather than pretending availability.
- A dependency exists when this step's implementation, imports, type resolution or proof needs a producer's output; a spec-fixed signature does not make missing code available. Declare only real dependencies: do not add `Requires:` edges or module boundaries to shape waves, and do not merge steps to avoid a shared write. Sharing a source file, registry, lockfile or generated asset does not by itself create a dependency. For generated artifacts that cannot merge cleanly, specify how candidate integration regenerates or reconciles them from the combined sources. Add a producer dependency only when the step actually needs the earlier output to implement or prove its objective.
- Keep integration explicit in its owning step; do not enlarge every prerequisite into
  an end-to-end feature merely to make it self-contained.
- **No fail-open producer/consumer splits:** Never split a step that removes or weakens an existing security or refusal check from its replacement consumer wiring — keep the check intact until the consumer wires the replacement, or pair both in one step. When a non-security producer/consumer split is unavoidable and leaves a retained shared suite red until the consumer lands, declare the seam in `Provides:`/`Consumes:` and keep that shared suite in the consumer step's required merge gate (grounded strictly from `spec.md`, `Writes:`, `Provides:`/`Consumes:`, and direct caller/callee inspection — never broad `test/**` scans).

Exclude:

- Manual testing as a correctness or merge gate. A QA-tour artifact is legitimate only when it names deterministic setup, expected outcomes, automated coverage, and any explicitly exploration-only questions.
- Documentation-only tasks — except evidence and QA artifacts required by the Executable Evidence Plan.
- Running the entire test suite.
- Formatting or lint-only chores.
- Git workflow or PR process steps.

### 10. Applicable Rules

List the rule files selected above as resolvable paths, each with a one-line reason:

```markdown
- `~/.agents/rules/form-design.md` — spec adds a settings form
- `~/.agents/rules/unit-testing.md` — steps plan, add, change, or remove tests
```

If none apply, "N/A".

## Implementation Profile

Both routing axes — Complexity and Visual design — are scored **per step**, not for the spec as a whole. Each step in Implementation Steps carries its own `Complexity:` and `Visual:` tag (see §9) so the system can route each step to an appropriately strong, appropriately-skilled implementation model. Do not emit a spec-level complexity.

The footer carries one spec-wide roll-up, derived after writing the spec body: a Visual design flag that summarizes the per-step `Visual:` tags. The per-step tags are canonical; the footer is a convenience summary. Apply the rubric the same way every time so the labels are reproducible across runs.

### Visual design

Flag each step by whether *that step* implements user-facing visual design:

- `Visual: yes` — the step produces or changes visual UI: component markup, layout, styling/theming, design-system implementation, or prototypes — anywhere visual fidelity and aesthetic judgment matter. Such a step usually relies on a design rule (`functionalist-design`, `expressive-design`, `form-design`, `table-row-design`, `cta-design`) from Applicable Rules.
- `Visual: no` — backend, infrastructure, tooling, data, API, pure logic, tests, or copy-only work with no visual layout or styling output. UI *logic* with no styling, and CLI or other text-only output, are `Visual: no`.

When torn between the two, choose `Visual: yes`. This flag is the switch that arms visual verification downstream: a step wrongly marked `no` is never rendered, never inspected, and never corrected, and nothing later in the pipeline reports the omission. A needless capture costs a minute; a missed one ships unseen UI.

The per-step flag is binary — emit exactly one per step. The footer's spec-wide `Visual design:` line is the roll-up: `yes-visual-design` when any step is `Visual: yes`, else `no-visual-design`.

## Spec Footer

End `spec.md` with a metadata footer block so downstream skills can locate the folder and route the work. The first line is the package's canonical reference, `spec:` plus the `package_ref` from the printed `locations` (no folder path); the second is the spec-wide Visual design roll-up (`yes-visual-design` if any step is `Visual: yes`, else `no-visual-design`). Per-step complexity and per-step visual flags are not in the footer — they live on each step (see §9):

```txt
Spec: spec:<workspace>/<slug>
Visual design: no-visual-design
```

`Visual design` is exactly one of `yes-visual-design`, `no-visual-design`.

For phase specs, keep the phase marker on the spec line. The phase is an annotation; the slug stays the package's own:

```txt
Spec: spec:<workspace>/<slug> (phase 2)
Visual design: yes-visual-design
```

## Machine-Readable Step Index

Alongside `spec.md`, write a machine-readable index of the implementation steps to:

```txt
<package_dir>/spec-steps.json
```

Keep the step index beside `spec.md`. This flat, filename-based layout is the complete standalone handoff contract.

This file is a derived index, not a second source of truth. `spec.md` stays canonical. `spec-steps.json` lets a runner enumerate and route steps without parsing Markdown, including their evidence ownership.

The index is a JSON object with a `steps` array — one entry per Implementation Step, in spec order:

```json
{
  "spec": "spec.md",
  "contracts": {
    "FooConfigAPI": {
      "path": "src/config.ts",
      "symbols": ["FooConfig", "defaultFooConfig"],
      "shape": "defaultFooConfig() -> FooConfig",
      "test": "src/config.test.ts",
      "external": false,
      "stateful": false
    }
  },
  "steps": [
    {
      "step": 1,
      "name": "Define the FooConfig type",
      "description": "Add the FooConfig interface and its defaults to src/config.ts.",
      "difficulty": "easy",
      "visualDesign": false,
      "requires": [],
      "writes": ["src/config.ts"],
      "provides": ["FooConfigAPI"],
      "consumes": [],
      "resources": ["port:4101"],
      "evidence": ["EV-1"],
      "strategies": ["play-contract-envelopes-and-nulls"]
    }
  ]
}
```

Field contract:

- `spec` — the package-relative path to `spec.md` (`spec.md`).
- `contracts` — optional top-level map of named cross-step contracts keyed by contract ID (`path`, `symbols`, `shape`, optional `test`, `external` default `false`, `stateful` default `false` — `steps lint` counts `stateful_contracts` automatically and `stateful: true` signals a candidate for `design-models.json`).
- `repository` — the `locations.targets[].id` whose worktree the step changes. Required on every step when the package has more than one target; omit it for a single-target package.
- `step` — the step's number in `spec.md` (integer, 1-based, matching the Implementation Steps list). Downstream skills and the external task-runner address steps by this number.
- `name` — a terse imperative title for the step (verb + object), roughly eight words or fewer. Not the full "What to do" prose.
- `description` — one front-loaded, plain-language sentence summarizing what the step does.
- `difficulty` — exactly one of `easy`, `medium`, `hard`, identical to the step's `Complexity:` tag.
- `risk` — optional step risk override (`low`, `medium`, `high`, or `critical`); omit when not needed. Only `risk: "critical"` opts a step into upfront `STRONG_OWNER` routing when `STRONG_OWNER` is configured.
- `owner_model` — optional explicit per-step `provider/model[:thinking]` pin; omit unless the operator explicitly pins a step's implementation owner. Takes precedence over `risk: "critical"` and `DEFAULT_OWNER`.
- `visualDesign` — boolean; `true` when the step implements user-facing visual design, identical to the step's `Visual:` flag (`Visual: yes` → `true`, `Visual: no` → `false`).
- `requires` — ordered array of earlier step numbers whose output this step's implementation, imports, type resolution or proof needs; `[]` when none, identical to the step's `Requires:` tag (`none` → `[]`).
- `writes` — ordered array of checkout-relative files or directories the step changes; a trailing `/` covers descendants, and each entry is prefixed `<repo id>:` in a multi-target package; identical to the step's `Writes:` tag. Independent steps may declare overlapping files or directories: `steps lint` reports them in `declared_overlaps` and never adds `requires` edges for them. A fixed-wave plan (no layer slack) keeps those overlaps concurrent in isolated OverlayFS workspaces and integrates the commits with a syntax-aware merge (`mergiraf`); a plan with layer slack runs as an execution group where `heldByOpenWrites` can serialize unordered overlapping writes, which `steps lint` reflects in `waves`, `serialized_overlaps` and `max_wave_width` plus a non-blocking `wave-overlap-serialization-advisory` listing all unordered overlapping pairs and naming the contended paths. Declare actual expected paths; do not hide overlaps, add artificial `Requires:` or `Resources:` entries, or split files solely to obtain concurrency. When that advisory fires, prefer a genuine fixed-wave layer or disjoint file boundaries as [Shape the dependency graph](#shape-the-dependency-graph) describes, so the plan reports no `wave-overlap-serialization-advisory`. Modularize only for coherent ownership and maintainability.
- `provides` — optional array of contract IDs this step implements/exposes, mirroring `Provides:` (`none` → `[]`).
- `consumes` — optional array of contract IDs this step imports or depends on, mirroring `Consumes:` (`none` → `[]`). Resolve all `contract-*` advisories from `steps lint` before finishing preparation; at Turn 1, `context-pack.mjs` automatically projects `## Contract Bundle` (with live `exportsOfFile` signatures for existing consumed files).
- `resources` — optional ordered array of named exclusive non-filesystem resources such as a fixed port or fixture database; omit the field when the step has no `Resources:` tag. The example's `"resources": ["port:4101"]` is a demonstration, not an arbitrary optional field: it declares that the step exclusively occupies the `port:4101` resource, so it must match the step's `Resources:` tag exactly.
- `setup` — optional top-level object keyed by target id, each value either `"none"` or `{command, lockfiles, manifests?, base?, environment, toolchain?}`. Prefer defining repository setup once in the repository's `.agents/environment.yaml` (or shared storage `agent-environment.yaml`) and omitting `setup` in `spec-steps.json` so every package of the repository shares one prebuilt environment identity. When declared per package, `environment` lists variable names, never values, and `manifests` lists every file the install reads besides `lockfiles` (including `mix.exs` and `config/*.exs` for `mix.lock`, `package.json` for `package-lock.json`, `.tool-versions`, `.npmrc`). The package environment is built once at preparation (`spec-environment prepare <package>`) or startup (`spec_dispatch startup`), before any Wave exists; Waves and steps never run setup or fall back to per-member setup.
- `dependency_changes` — optional top-level object keyed by target id (`{ patch, packages: { add?, update?, remove? }, reason }`) declaring planned dependency manifest changes. `patch` is a package-relative unified diff touching only declared lockfiles/manifests; `preparePackageEnvironment` applies it in a staged checkout on the assigned preparation route, runs lock regeneration, verifies Mix locks with `mix deps.get --check-locked`, and commits the result to the spec branch as the package's pinned base before building layers. No implementation step may list declared lockfiles or manifests in `writes` when `dependency_changes` is used.
- `evidence` — ordered array of owned EV identifiers, exactly matching the step's `Evidence:` tag; use `[]` when the step owns none.
- `strategies` — ordered array of `0–2` curated Brain Strategy Play IDs (`[]` for `Strategies: none`), stamped on every step in modern step indexes; omitting `strategies` emits a non-blocking `step-strategies-missing` advisory in `steps lint` and falls back to default Turn-1 Brain selector matching.
- `uxStrategies` — optional ordered array of `3–5` `ux-*` UX Brain card IDs (`[]` for `UX Strategies: none`) on `visualDesign: true` steps; Turn-1 `context-pack.mjs` automatically expands bound IDs into `## UX Strategy Bundle` (`<= 2,800` chars) and `review-packet.mjs` injects their 1-line `## UX Verification Checks` for the reviewer. Omit on `visualDesign: false` steps.
- `design` — only on `visualDesign: true` steps that carry a `Design reference:` line: `{ "ref", "sha256" }` copied from that line (`ref` is the screen reference without its `@sha256:` suffix), so runners and Pathguided can find the screen without parsing Markdown. A grouped step carries an array of these objects, one per screen. Omit the field on every other step.

### Parallel Strategy-Selection Pass

Once step drafts exist (goal, `Writes:`, and contracts), run a dedicated parallel strategy-selection pass without serializing the main planning path:

1. Idempotently seed the shared Brain store: `node "$tooling_root/scripts/brain/cli.mjs" seed-strategy-plays --shared` (seeds only the 3 proven generalized plays once in shared storage without cross-repo ID collisions and never overwrites existing or learned cards).
2. Run `node "$tooling_root/scripts/brain/cli.mjs" strategy-plays` and match **every** step against each play's 1-line trigger condition:
   - Stamp `Strategies: none` (`"strategies": []`) on pure UI, layout, copy, dashboard, template, or routing steps where backend/state plays add noise — Turn-1 Push then injects `0` Strategy Play bytes for that step.
   - Stamp `1–2` matching canonical play IDs on contract, state/atomic-IO, or allowlist/projection steps where the trigger genuinely applies.
3. For every `Visual: yes` step, read the compact UX Brain catalogue once: `node "$tooling_root/scripts/ux-brain/cli.mjs" catalog --posture <functionalist|expressive>` and select `3–5` matching `ux-*` card IDs (honoring every `NOT when` exclusion and `Conflicts:` note). Stamp `UX Strategies: <id1, id2, ...>` on the step in `spec.md` / `step-NNN-subspec.md` and `"uxStrategies": [...]` in `spec-steps.json` (or `UX Strategies: none` / `[]` if none apply). Leave `Visual: no` steps without `UX Strategies:`.
4. Merge the chosen `Strategies:` (and `UX Strategies:` on visual steps) lines into `spec.md`, `spec-steps.json`, and `step-<NNN>-subspec.md` so Turn-1 Push delivers only the step's matched guidance within its char cap.
5. Verify zero `step-strategies-missing` advisories via `node "$tooling_root/scripts/spec-observe/cli.mjs" steps lint <package_ref>` (missing or unknown IDs stay non-blocking advisories).

Write `spec-steps.json` only after the spec body is final, so the index matches the committed step list, numbering, complexity, visual, and evidence tags exactly. There must be exactly one entry per step, in the same order.

Validate with `node "$tooling_root/scripts/spec-observe/cli.mjs" steps lint <package_ref>`; never store derived waves. `steps verify` (run once the cards exist) also compares these tags with this index.

## Machine-Readable Evidence Plan

Write `evidence-plan.json` in `package_dir` as version 2 JSON using the schema and invariants in the contract's `evidence-plan.json` Version 2 section. `spec.md` remains canonical prose; this file is its claim/gate index. Use the same identifiers, claim priorities, owner steps, commands, artifacts, and posture values in both. Write it after the other outputs, then run `node "$tooling_root/skills/spec-work-tour/scripts/validate-evidence-plan.mjs" <path>`; a validation failure blocks handoff.

## Stamp Locations

After writing or rewriting `context.md` or `spec.md`, run `node "$tooling_root/scripts/spec-location/cli.mjs" stamp <package ref>` so each file carries the generated Locations block. Never hand-edit the block between the `spec-location:begin` and `spec-location:end` markers; edit the rest of the document. Step subspecs are stamped in the preparation step.

## Complete Both Planning Phases

After drafting `spec.md`, `spec-steps.json`, and version 2 `evidence-plan.json`, read and
execute [Ground Execution Cards And Publish The Package](references/prepare-package.md)
in full in this same invocation when practical. Reuse known facts and refine step boundaries as the
cards expose complexity. Declare readiness (`outcome: prepared`) only after every card is ready
and `steps verify` plus `validate-evidence-plan.mjs` pass. Return the outcome defined in the Output
section of that reference, with `next: spec-run`.

In managed `spec_plan(kind: "spec-write")` runs, submit your final result through
`spec_plan_complete` before ending the session:
- `outcome: "prepared"` is mechanically gated on `verifyPackage` (`steps verify`) and `validate-evidence-plan.mjs` (plus `Outcome: prepared` in `spec-prepare.md`). Fix any reported findings and resubmit.
- On a large package where authoring every artifact in one session burst is impractical, stop at a clean phase boundary (`decisions.md` + `spec.md`, `spec-steps.json` + `evidence-plan.json`, or a completed batch of ready step cards) and call `spec_plan_complete(outcome: "checkpoint", phase_completed: "...", remaining_work: [...])`. The runtime computes `missing_artifacts` from disk so the coordinator automatically resumes only the remaining deliverables in the next `spec_plan` round without redoing finished files.
- Never silently stop mid-artifact or return `outcome: written` or hand off to a separate preparation skill. If a consequential choice remains, resolve it under Autonomous Work And Consequential Decisions and finish the package; report `decision-required` only for a stop-list decision (with sibling `decision-required.md`). Otherwise report a concrete `blocked` outcome only for an external prerequisite outside this stage, without claiming readiness. Do not implement the plan or add attribution.
