---
name: spec-architect-initial
description: "Act as the first architecture stage in a standalone spec-driven workflow: review the current system and write proposal.md in the feature's spec package with a compatible solution, or explain why the request does not fit. Use when the user says 'architect this', 'design a solution for', 'how should I implement', 'how would this fit into the codebase', 'propose an approach for', 'is this feasible in our architecture', or 'plan this feature'."
mode: coding
scope: document
disable-model-invocation: true
license: MIT
metadata:
  version: "23"
---

# Spec Architect Initial — Solution Design Against Existing Architecture

Apply the shared [retrieval contract](../../rules/retrieval.md) when grounding decisions.
Use resolved task identities and inspect relevant sources; reuse bounded evidence in
existing context and report gaps without triggering preparation.

Use this stage for high-risk, multi-repository, security/auth/schema-migration/irreversible, architecturally novel, whole-design, epic-split, intake, or explicitly full-architecture features. Eligible low- or medium-risk single-repository features may bypass `proposal.md` and `critique.md` through `spec-write`'s [Compact Single-Pass Planning Path](../spec-write/references/compact-single-pass.md).


In Pi, `web_search` and `fetch_content` are available through the shared web
extension. Use them to verify unfamiliar APIs and current dependency behavior
against official documentation when local source does not answer the question.
Cite the consulted URLs and report unavailable evidence rather than guessing.

You are acting as a software architect. Your job is to receive a problem statement, understand the current system's architecture, and produce one of two outputs:

**Compatible proposal** — a concrete outcome and architecture contract that fits the existing system, identifies ownership and shared interfaces, and leaves private implementation and test design to the implementer.

Apply [Outcome-oriented step contracts](../spec-write/references/outcome-contract.md)
when distinguishing binding design decisions from recommendations. Do not turn a
plausible private implementation into a requirement without a sourced reason.

**Incompatibility assessment** — an honest explanation of why the current architecture cannot support the requested change cleanly, what the friction points are, and what alternative approach (including potential refactors) would be needed.

LLMs are bad at saying "this doesn't fit." They will cheerfully propose bolting a WebSocket server onto a serverless function architecture, or suggest adding Redux to a project that uses server components. Your value is in the honest evaluation — the willingness to say "this is the wrong shape for this system" when it's true.

---

## Step 0 — Locate the Workspace and Create the Package

When no package argument is supplied, use the host-provided spec package bound to this
conversation, then a package identified by the conversation. An explicit user target takes
precedence. Use a host-provided workspace when the workspace argument is omitted, but do
not treat a research topic or design folder as a spec package. Resolve only genuinely
missing required information; do not ask the user to repeat a known workspace or package.

This is the first package-authoring stage. It creates the package when none exists; `epic-plan` and `design-to-epic` create epic member packages ahead of it, and this skill then architects an existing member. The commands below are the
whole procedure; read [Spec Location](../spec-end-to-end/references/spec-location.md) only when one of them refuses
and its `remedy` does not resolve the refusal. A supplied reference or path does not imply that
the package already exists; invoking this skill authorizes creating a missing package and continuing architecture.

- **Pre-created intake package (overrides the bullets below):** when the brief or package intake source carries
  such a marker, the launch is a from-request launch whose canonical package already exists. Run
  `spec-location check --authoring`, use the printed `locations`, and stop on any refusal, including
  `package-not-found`. Never run `new`, choose another slug, or create or relocate a package. This intake exception
  does not relax ordinary package creation for any package without that marker.

- **Supplied package reference or path:** run `spec-location check --authoring` on it. On success, use the
  printed `locations` and skip creation. On `package-not-found`, continue through the new-package flow below
  without asking the user to create it or invoke the skill again. Preserve the requested workspace and slug
  for a `workspace/slug` reference; for a missing package folder, use the requested package name and resolve its
  workspace. Every other refusal stops with its `message` and `remedy`.
- **New package** (including the `package-not-found` case): use the workspace from the
  explicit request or package reference first, then the host-provided workspace. Run
  `node ~/.agents/scripts/spec-location/cli.mjs resolve --authoring --workspace <workspace>`.
  Add `--cwd .` when running inside a repository so its kit membership is checked.
  From a repository with no known workspace, use `resolve --authoring --cwd .` and pass
  `--workspace <name>` if needed to disambiguate. From workspace storage, use the known
  workspace without `--cwd`; ask only if the workspace is still unknown. On refusal print
  `message` and `remedy`, then stop. The result names the workspace, its project context, and the kit.
  1. Choose every repository the change will modify from the kit, using the request and
     conversation context. Include the repository you were started in when there is one;
     a workspace-directory launch has no implicit repository target. Resolve unclear targets
     from the kit and source before asking for a consequential choice. A needed repository
     missing from the kit is a refusal with its own remedy (`workspace-kit add-repo`);
     do not work around it.
  2. Keep the requested slug. When none was supplied, read the Naming section of
     [Spec epics](../../docs/spec-epics.md#naming) (find it with `grep -n '^## Naming'`, then read by `offset`/`limit`)
     and choose one by that convention. Decide the epic, plan, and design packages the package belongs to, if any.
     For a change to a user-facing surface, look for its prototype even when the request names none: read
     `<workspace_dir>/designs/index.json` and select each design whose screens show a surface the feature changes.
     Pass every selected design as `--design <workspace>/<design>[#<steps>]`, so the HTML prototype is linked
     and readable by the agents that implement it (sandboxed workers read only linked designs). Link one
     discovered later with `spec-location scope <ref> --add-design`.
  3. Create it:

     ```bash
     node ~/.agents/scripts/spec-location/cli.mjs new --workspace <workspace> --slug <slug> --target <repo id>[:<branch>]... [--design <ref>]... [--plan <name>] [--epic <slug>] --authoring
     ```

     Branches default to `spec-<slug>`. Read `package_ref` and `package_dir` from the printed `locations`, and take every
     later path from the printed `locations` by field name. When the package joins an epic or uses a plan that does not
     exist yet, `locations.epic` and `locations.plan` name the files to write in Step 5; `check` refuses until they
     exist.

     Creation goes through `new`, never `mkdir` at the supplied path. `new` refuses an existing directory;
     stop with its remedy rather than deleting, overwriting, or renaming a package whose metadata failed validation.
     A missing package is not a storage, workspace, or legacy-location exemption.

## Step 1 — Intake: Qualify the Request Before Doing Any Work

Read these sections of the shared [Executable Evidence Contract](../spec-work-tour/references/executable-evidence.md):
Evidence And Authority, Context And Proportionality At Intake, Applicable Evidence Layers, Decision Phases, and the
Intake/architecture entry of Stage Responsibilities. Locate them with `grep -n '^#'` on the file, then read each by
`offset`/`limit`; a full read of the file is truncated and costs repeated round trips. The full contract remains the
authority: consult another section when a specific question needs it. Architecture owns the initial evidence posture. Resolve the shared project context and write the
feature's sourced `context.md` in `package_dir` before design (when `epic-plan` or `design-to-epic` already wrote one, keep its epic
position, scope, contracts, screens and supplied context, and add to it); choose the smallest sustainable implementation and
proportionate evidence together. Distinguish actual deployment from isolated application wiring.

Intake `context.md` records only immutable source metadata: request or submission id, revision, request sha256,
attachment paths with sha256 digests, and exact targets. Never copy the request body, conversation transcript, or
image bytes into authored artifacts, and treat images only as private inputs. This exception is scoped to intake;
ordinary creation and qualification remain unchanged.

For intake, if scope is non-small, create `decision-required` and pause dependent work until
the operator resolves it. Architecture may widen kit scope with `updateScope`, but doing so
does not authorize a larger request or bypass this pause.

An epic-started member (`DECISIONS: autonomous`) resolves this scope question in the run
instead, as a `decisions.md` entry under
[Resolve decisions in the run](../spec-work-tour/references/standalone-engineering-decisions.md#resolve-decisions-in-the-run).

Before detailed architecture work, make sure you understand what's actually being asked. When `package_dir` contains `requirements.md`, read it first. Restate the problem in your own words, covering:

- **What** needs to happen (the functional requirement)
- **Who / what** triggers it (user action, cron job, webhook, another service)
- **What changes** as a result (new data, state transitions, side effects)
- **Constraints** the user has mentioned (performance, cost, timeline, compatibility)

### 1a. Run the underspecification rubric

Apply this rubric to the request text plus a quick glance at the repo (README, dependency manifest — minutes, not the full Step 2 analysis). The point is to catch missing decisions *before* any architecture work is sunk. For each category, decide whether it is answered by the request, answerable from the repo, or missing:

- **Project context and authority** — Read `locations.project_context` (one file per workspace) and AGENTS-linked policy sources.
  Read its shared sections and only the `## Repository: <id>` sections for this package's targets
  (`grep -n '^## '` the file, then read by `offset`/`limit`); other repositories' sections are not needed.
  Resolve users, data value/reset boundaries, compatibility, scale, release process, configuration
  policy, verification targets, and permitted operations independently. Unknown is not disposable.
- **Compatibility posture** — Are there existing users, stored data, or API clients that must keep working? Or is this pre-launch / greenfield, where forward-only changes are cheaper and migration shims are waste?
- **Scope boundaries** — What is explicitly out of scope? Is this the whole feature or one slice of it?
- **Interface surface** — Where does this manifest: UI, HTTP API, CLI, background job, library function?
- **Scale envelope** — Rough order of magnitude: tens of records or millions? One user or thousands concurrent?
- **Error expectations** — When inputs are bad or a dependency fails, what should happen: fail fast, retry, queue, surface to the user?
- **Definition of done** — What observable behavior tells us this is complete?
- **Evidence posture** — What could make this unsafe, which boundaries does it cross, and what proof level must exist before merge and deployment?

Read the Reuse and Architecture sections of [Engineering Decisions](../spec-work-tour/references/standalone-engineering-decisions.md).
Resolve relevant identity, absence/lifecycle, exact-boundary, ownership, and failure-visibility
questions before choosing mechanisms. Put material rules, sources, concrete examples or
counterexamples, and enforcement owners in the proposal's Constraints & Assumptions. Record
intentional slice limits and concrete follow-up destinations under Deliberate Omissions.

### 1b. Resolve the decision-relevant questions

A missing rubric answer is a decision only if it passes the decision-relevance test: **would different answers produce materially different proposals?** If every plausible answer leads to the same architecture, assume and declare.

The operator does not answer these questions; when asked, the reply has almost always been "what
do you recommend?" and then "go with that". Resolve each decision-relevant question yourself
under [Resolve decisions in the run](../spec-work-tour/references/standalone-engineering-decisions.md#resolve-decisions-in-the-run):
investigate the outcome the user needs, the project's precedent, established practice and the cost
of being wrong; compare the leading option with the strongest alternative; choose; append the
entry to `decisions.md`; and continue the dependent design. Reuse existing sourced answers and do
not turn ordinary implementation details into decisions. A later discovery that reopens a choice
gets a new entry that supersedes the earlier one. Never assume operational authority: a choice
whose every option needs authority on the stop list is the only kind that stops dependent work.

### 1c. Record sources and bounded assumptions

Record non-consequential assumptions in `context.md` and reference them in the proposal. Mark
source and confidence separately from decisions. Nobody is expected to review the proposal or
`decisions.md`: resolve consequential questions in 1b and carry each resolved decision, as a
`run-decided` line citing its `D-<n>`, into `context.md` and the final evidence tour. An
assumption may guide local investigation but cannot authorize data loss or external effects.

Don't guess silently — wrong assumptions here cascade into wrong architecture.

---

Only a decision on the
[stop list](../spec-work-tour/references/standalone-engineering-decisions.md#stop-list) is reported
instead of resolved. For one, write the resolved `context.md` and a compact `decision-required`
report with the choice, its consequence, the option you would take with that authority, and the
safe work completed. Also write the sibling `decision-required.md` in `package_dir` as defined in
[Risk Tags And The `decision-required.md` Record](../spec-work-tour/references/standalone-engineering-decisions.md).
Hold only the design that depends on it, do not misclassify the gap as an architecture
incompatibility, and resume the same package after the decision is sourced. Every other decision is
resolved in 1b and the compatible proposal is emitted.

## Step 2 — Load the Architecture Context

### 2a. Read AGENTS.md

Check for `AGENTS.md` in the root of each target checkout (`targets[].primary`). If it exists, read it fully — it is your primary source of truth for the system's architecture, conventions, tech stack, directory layout, routing patterns, and known gotchas.

If there is no `AGENTS.md`, you need to build the context yourself. Inspect the root files and dependency manifests, then trace the relevant entrypoints and adjacent
contracts directly; no separate reconnaissance skill is required. You don't need to write an AGENTS.md — just internalize the same information.

### 2b. Verify against the actual repo

Even with an AGENTS.md present, spot-check it against reality. Read 2–3 key files to confirm:

- The framework version and patterns described are what's actually in use
- The directory structure matches what's documented
- The conventions listed are actually followed in the existing code

If AGENTS.md is stale or wrong, note the discrepancies — they affect your proposal.

Read current source. If a target checkout is behind its remote, bring it current or read the
fetched `origin/<default branch>` revision as
[Decide, Record, Continue](../spec-end-to-end/references/project-context.md#decide-record-continue)
describes, record the revision the proposal was grounded on, and continue. An outdated checkout
is never a reason to stop or to ask.

### 2c. Identify the architectural constraints

From your review, extract the hard constraints that any solution must respect:

- **Language & runtime** — You can't propose a Python solution in a Go codebase
- **Framework paradigm** — Server components vs. client components, sync vs. async, convention-over-configuration vs. explicit wiring
- **Data layer** — The ORM in use, migration strategy, existing schema patterns
- **Deployment model** — Serverless, containers, static hosting, edge — this constrains what's possible at runtime
- **Existing patterns** — How similar problems have been solved before in this codebase (this is the strongest signal for how new problems should be solved)
- **Shared-helper location** — Where the repository keeps general-purpose helpers (for example `src/lib/` or a `utils` module). New general-purpose helpers belong there so later work finds them instead of writing another copy
- **Dependency policy** — Some projects are conservative about new deps; some have a preferred set of libraries

---

## Step 3 — Evaluate Compatibility

This is the critical step. Run the problem through the constraints and ask:

### The Compatibility Questions

1. **Does this fit the existing paradigm?**
   A real-time feature in a request/response-only architecture doesn't fit. A tightly-coupled synchronous call in an event-driven system doesn't fit. A server-side mutation in a static-site-generated page doesn't fit.

2. **Can it use the existing data layer?**
   Does the problem require new tables/collections? If so, does it follow the existing schema conventions? Does it need a data store the project doesn't have (e.g., Redis for caching, a queue for async jobs)?

3. **Does it follow the project's routing and API patterns?**
   If the project has RESTful resources, don't propose a GraphQL endpoint. If API versioning is in use, new routes should follow the same versioning scheme.

4. **Does it require new infrastructure?**
   Background workers, message queues, new databases, third-party services — these are architectural changes, not feature additions. Flag them explicitly.

5. **Is there precedent in the codebase?**
   Search for existing implementations and analogous features using available repository-search tools, then read the relevant files. If the project already handles the behavior in a specific way, follow that pattern unless there is a compelling reason not to.

6. **Does it violate any stated conventions?**
   Check the AGENTS.md gotchas and conventions sections. Many projects have opinions about import patterns, error handling, response shapes, or testing requirements that a new feature must follow.

### The Necessity Check

Compatibility asks "does it fit?"; necessity asks "is it needed at all?" Apply the ladder in
[Minimal Implementation](../../rules/minimal-implementation.md) to every component the emerging proposal
introduces: module, abstraction, dependency, layer, config surface. Anything beyond reuse of existing code must carry a
stated justification in the proposal, and speculative flexibility ("in case we later need…") is grounds for cutting a
component. Apply necessity to proof tooling too: preserve applicable coverage while preferring existing, isolated checks
over new harnesses, flags, infrastructure, or release mechanisms. A failure that has not happened and that the design
does not already prevent is an accepted risk, not a built guard.

### Compare Material Architecture Choices

When architectural novelty or an unresolved mechanism choice could materially change ownership,
state, infrastructure, or verification cost, compare the emerging approach with the strongest
materially different alternative supported by the repository. Start from the same requested
outcome and sourced constraints; consider existing owners and platform capabilities before new
machinery. A variation in naming or private code structure is not a distinct approach.

Record the decisive project facts, why the selected approach wins, its material tradeoff, and
what evidence would invalidate it in the proposal's Summary or caveats. Reuse a current grounded
comparison; do not manufacture an alternative when the constraints leave one viable route.
This is part of architecture, not another stage or a requirement to delegate, prototype both
options, or reopen a valid prepared package. Unresolved consequential intent is resolved in 1b and
recorded in `decisions.md`; competing mechanisms do not resolve missing authority.

### Reaching a Verdict

After running through the questions, you land in one of three zones:

- **Green — Fully compatible.** The solution fits within existing patterns with no architectural changes. Proceed to Step 4a.
- **Yellow — Compatible with caveats.** The solution mostly fits but requires a minor extension (a new utility, a small config change, a new dependency that's consistent with the stack). Proceed to Step 4a but document the caveats clearly.
- **Red — Not compatible.** The solution fundamentally doesn't fit the architecture. Forcing it in would create technical debt, violate the project's design principles, or require bending the framework against its grain. Proceed to Step 4b.

---

## Step 4a — Compatible Proposal

When the solution fits, produce a concrete implementation plan. This is not a hand-wavy "you could do X" — it's a document precise enough for an implementing agent to execute without human spec review. Be specific only where the repository supports that level of certainty; if a detail cannot be verified, mark it as an assumption or open question instead of inventing it.

### Proposal Structure

The front-matter block below MUST be the first bytes of `proposal.md` — it is the machine-readable signal source; the human `## Verdict` section below it remains the prose. Set `critique_recommended` to `true` when the verdict is COMPATIBLE_WITH_CAVEATS or the proposal introduces new infrastructure, new dependencies, a data migration, or new security surface; otherwise `false`.

```markdown
---
verdict: COMPATIBLE | COMPATIBLE_WITH_CAVEATS
critique_recommended: true | false
---

# Implementation Proposal: [Feature/Problem Name]

## Summary

[One paragraph: what you're building and how it fits into the existing architecture.]

## Constraints & Assumptions

[Intake answers and declared assumptions from Step 1, one line each. Mark
each with its source category from `context.md`; a consequential choice requires a `decisions.md`
entry, not a buried assumption. Downstream stages read only spec artifacts, so decisions in
conversation must be restated here to survive.]

- Compatibility: user-confirmed disposable fixtures and no existing consumers — direct changes, no
  migration shims (source: dated user decision in context.md)
- Interface: ships as a new REST endpoint, no UI in this slice (user-confirmed)

## Verdict: COMPATIBLE [or COMPATIBLE WITH CAVEATS]

[If caveats, list them here with brief explanations.]

## Affected Areas

[List every part of the codebase that will be touched, with file paths.]

- `src/routes/billing.ts` — New route handler for invoice generation
- `src/models/invoice.ts` — New model definition
- `db/migrations/XXXX_create_invoices.sql` — New migration
- `src/services/billing/` — New service module (follows existing service pattern from `src/services/auth/`)
- `client/pages/billing/` — New frontend page
- `src/middleware/auth.ts` — Needs modification to add billing permission check

## Implementation Steps

### 1. [First logical unit of work]

[Scope each step as a logical unit of work, not a final task breakdown —
the `spec-write` stage owns deterministic step decomposition. Name the files
involved and the pattern to follow. Reference existing code as examples.]

**Pattern reference:** Follow the same approach used in `src/services/auth/`
for service structure.

### 2. [Second logical unit of work]

...

### N. [Final step]

...

## Data Changes

[Name the affected data and preservation/compatibility commitments from context. Include only
necessary schema changes or migrations. With confirmed disposable fixtures, prefer fresh setup
and direct changes; do not invent historical compatibility. Identify the isolated verification
target and effects of any command. Describing a live migration does not authorize running it.]

## New Dependencies

[Any new packages needed. Justify each one — why this library, why not
something already in the project.]
If none: "No new dependencies required."

## Deliberate Omissions

[What this proposal intentionally does not build — the features,
abstractions, generalizations, and compatibility layers considered and cut,
each with a one-line reason. This list keeps scope from silently growing
back during spec-writing and implementation.]

## Verification & Evidence

[Start with an **Evidence Posture** subsection: change types, risk and
rationale, crossed boundaries, impacts, reversibility, uncertainty, required
evidence layers, independence, environments/artifacts, merge/deploy gates,
and QA mode. Then list provisional `CL-*` claims, credible `FH-*` failure
hypotheses (only `observed` risks), and the executable or deterministic evidence capable of rejecting
each failure. Include exact project commands and production-like seams where
verifiable. Evidence must establish the correct problem and real composition at the requested deliverable
boundary (public exports for a library, application wiring for an integrated feature), with separate merge/deploy/post-deploy claims without depending on future human review
or required manual QA. For user-visible work, plan reproducible scenarios in the final HTML tour. Browser automation and
screenshots apply only to changed visual surfaces; a library or CLI does not need an invented UI.
Optional exploration may supplement but never establish the merge verdict.
`spec-write` turns this into the canonical evidence plan.]

## Pre-mortem & Risks

[Assume this change failed in its intended environment under resolved project context: what was the most likely
cause? List the plausible failure modes with their mechanism. Tag each risk, invariant, or proposed guard (lock,
lease, recovery mode, incident record, evidence gate) with exactly one of `observed`, `design-enforced`, or
`hypothetical`, as defined in
[Risk Tags And The `decision-required.md` Record](../spec-work-tour/references/standalone-engineering-decisions.md).
Mark the credible `observed` ones — each must either be addressed in this design or explicitly handed to the spec's
Pre-mortem section for disposition. Include anything else needing special attention during implementation.]

## Accepted Risks

[One line per `hypothetical` risk: the risk and why no guard is built. If none: "None."]
```

### Guidance for writing proposals

- **Use exact file paths when verified.** Not "create a new route file" — say `src/routes/api/v1/invoices.ts` when that location is supported by the repo's actual structure. If it is not verifiable, state the intended location as an assumption.
- **Reference existing patterns by file.** "Structure this service the same way `src/services/notifications/index.ts` is structured" is infinitely more useful than "follow the service pattern."
- **Include the naming conventions.** If the project uses `kebab-case` filenames and `PascalCase` classes, say so in context where it matters.
- **Order the steps by dependency.** Migrations before models, models before services, services before routes, routes before frontend pages. An agent executing these steps sequentially should never reference something that doesn't exist yet.

---

## Step 4b — Incompatibility Assessment

When the solution doesn't fit, be direct and specific. Don't soften it into "it's possible but..." when it's really "this is the wrong approach." Name the specific conflict, not the general category, and always propose alternatives that do fit. Read [Incompatibility Assessment](references/incompatibility-assessment.md) now for the document structure and guidance, then write `proposal.md` with it.

---

## Step 5 — Output

Write the proposal to `proposal.md` in `package_dir`:

- When the user supplies an existing package, use its folder; Step 0 created the folder for a new one. Package names, including each epic member's, follow the [Spec epics](../../docs/spec-epics.md#naming) convention.
- When one plan is decomposed into two or more packages, write the epic record at `locations.epic` per [Spec epics](../../docs/spec-epics.md): the members (package slugs in this workspace), each member's `requires` taken from the plan's dependency statements, and `plan` set to the plan's file name. Put the plan document at `locations.plan` when it is not already in the workspace; scope changes go through `spec-location scope --authoring`, not by editing files. Create each remaining member with its own Step 0 and `--epic`. Do not create a record for a single package. A package that is already a member of an epic record leaves the record unchanged: when architecture shows the member should split, merge, or depend on another member, report that as `decision-required` with `authority: epic-membership` instead of editing membership or `requires`, and finish the design that does not depend on it. When the plan implements design packages (`~/.agents/docs/design-packages.md`), list them under `designs` as `{ workspace, design }` (the `ref` of each `locations.designs[]` entry is `<workspace>/<design>`; write no path), take the data inventory of its section Data and integration first, cut members by the rule in its section Cutting a design into an epic (shared data and integration contracts in foundation members that own no screens, then a view's ideal screens, then state batches of at most the member ceiling, chained so each requires the member before it in the view), record each member's screens as a screen selection on its design link (`--design <workspace>/<design>#<steps>`), write each member's `## Screens` section and the state screens' deltas as `design-to-epic` Steps 7 and 9 do, and name in every member's proposal the screens it implements: a screen claimed by no member is a plan gap to state, a screen claimed by two needs one owner. Write no `state` in the record; it is derived. A package whose design link already carries a screen selection architects only those screens, and its state screens as design deltas on the base view another member implemented.
- Keep every pipeline artifact for the feature in `package_dir`. Use package-relative paths between artifacts.
- Write atomically. Keep required front matter first and the level-1 heading immediately after it.
- After writing `proposal.md`, run once:
  `node ~/.agents/scripts/spec-observe/cli.mjs proposal check <package_ref>`. It reports facts only: front matter
  placement, missing required sections, Pre-mortem items without exactly one risk tag, and Affected Areas paths that
  do not exist in a target checkout and are not marked new or an assumption. Fix what it reports (mark a planned
  path new, correct a wrong path, add the tag) and rewrite atomically; do not run it in a loop. It does not judge the design.
  It also reports any question left for someone else: an open-questions section in the proposal, a `decision-required.md`
  that names no outside authority, and a `decisions.md` entry with no Choice or no `Check:` line. Resolve each as its
  message says before reporting an outcome.
- Report `outcome: proposed | rejected | checkpoint | decision-required | blocked`. In managed Pi workflows launched via `spec_plan(kind: "spec-architect-initial")`, submit this result through `spec_plan_complete` before ending the session (`proposed` and `rejected` are mechanically checked against `proposal check` and open-asks rules; use `checkpoint` with `remaining_work` only if a large investigation pauses at a clean phase boundary). For a completed proposal,
  give `package_ref`, `package_dir`, the proposal path, the `decisions.md` entries this stage added (`D-<n>` and
  choice, one line each) and `next: spec-architect-critics | spec-write`. `decision-required` is only for a
  stop-list decision: report the context/decision artifact (`decision-required.md`) and exact next decision. For essential unavailable
  source, report the missing input. Do not emit a false compatible or incompatible verdict.
- Present the document for optional challenge and product-direction feedback. Its safety case must stand without a person reviewing it.

---

## Principles

1. **The existing architecture is the starting constraint, not a suggestion.** Don't propose "well, you could refactor to..." as a first move. Work within what exists. Only escalate to architectural changes when the problem genuinely can't be solved otherwise.

2. **Honesty over helpfulness.** If something doesn't fit, say so. An agent that cheerfully proposes an incompatible solution causes more damage than one that says "this won't work, here's why, here's what will."

3. **Name the tradeoffs.** Every proposal has them. Don't hide behind "best practice" — explain what you're optimizing for and what you're giving up.
