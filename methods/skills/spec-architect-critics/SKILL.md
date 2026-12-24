---
name: spec-architect-critics
description: "Independently review an architecture proposal after spec-architect-initial. Catch evidence-backed omissions, correct mistaken assumptions, and simplify design and verification while preserving the requested outcome."
mode: coding
scope: document
disable-model-invocation: true
license: MIT
metadata:
  version: "15"
---

# Spec Architect Critics — Independent Architecture Review

Apply the shared [retrieval contract](../../rules/retrieval.md) when grounding decisions.
Use resolved task identities and inspect relevant sources; reuse bounded evidence in
existing context and report gaps without triggering preparation.


Improve the proposal's chance of delivering the requested outcome with a small, predictable design and sufficient, affordable verification. Catch consequential omissions and mistaken assumptions before implementation. Removing unnecessary machinery and confirming a sound proposal are useful outcomes; there is no finding quota.

Check material claims against project sources rather than accepting the proposal's assertions as evidence.

## 1. Establish the outcome and context

- Resolve an explicit package ref or folder first, otherwise the package named in the conversation. Run the shared [spec-location step](../spec-end-to-end/references/spec-location.md): `node ~/.agents/scripts/spec-location/cli.mjs check --authoring <ref or folder>`. On refusal, report its `message` and `remedy` and stop. Read `proposal.md` from `package_dir` in the returned `locations`. Stop on ambiguity; do not guess by modification time.
- For a directly supplied architecture document or conversation plan, review that material without inventing a spec package.
- Read the proposal fully, applicable `AGENTS.md`, sourced `context.md`, and relevant project context. Identify the requested outcome, acceptance obligations, explicit exclusions, existing owners, actual exposure, and consequential unknowns. Distinguish user/project requirements from assumptions introduced by the proposal.
- Apply [Minimal Implementation](../../rules/minimal-implementation.md) and the Critique And Branch Audit section of [Engineering Decisions](../spec-work-tour/references/standalone-engineering-decisions.md). Open the rest only when a finding needs it:
  - Recommending a change to evidence or proof: the Risk-matched evidence, Select enough proof then stop, and Decision Phases sections of the [Executable Evidence Contract](../spec-work-tour/references/executable-evidence.md).
  - Recommending a test: the value rubric in [Unit Testing](../../rules/unit-testing.md).
  - A finding about verification scheduling: [Verification and Review](../../rules/verification-and-review.md).

Preserve the promised behavior, security, accessibility, and protection of valuable data. A smaller diff that misses the root cause or transfers complexity to callers is not a better design. De-risking can require adding missing behavior; do not silently narrow the outcome to save code.

## 2. Investigate before recommending

Trace the affected flow and check the few project facts that could change the design: callers, enforcement boundaries, existing helpers, platform guarantees, and relevant tests. Reuse sourced discoveries from the proposal, independently checking consequential or doubtful claims. Keep searches bounded to the changed behavior and its real dependencies.

For a suspected defect, establish:

1. The supported input, state transition, caller, or interleaving that triggers it.
2. The requirement or contract it violates and the concrete consequence.
3. Why that condition is reachable in this project, including any mechanism that already prevents it.

An external input rejected at its trust boundary does not justify checks at every internal layer. A future deployment topology or unsupported operating mode does not establish present exposure. Conversely, no previous incident is needed to identify a conflict with an explicit requirement or a demonstrated defect in a reachable code path.

Resolve factual unknowns with a targeted read or small isolated probe when authorized and useful. Inspect before building a harness. If the checkout you read is behind its remote, read the current revision as [Decide, Record, Continue](../spec-end-to-end/references/project-context.md#decide-record-continue) describes; a read-only critic records the revision it read and continues. Do not stop for it. Nonconsequential unknowns do not block planning; uncertainty does not authorize a fallback subsystem.

A critique that hands its open questions to the operator has stopped before the useful part. The operator's answer to such a list has almost always been "what do you recommend?" and then "go with that", and a question returned with no recommendation was sent back for more investigation. Do that investigation here. When a consequential fact or intent stays open after the first pass, work it through [Resolve decisions in the run](../spec-work-tour/references/standalone-engineering-decisions.md#resolve-decisions-in-the-run): what outcome the user needs, what the project already does in adjacent cases, what established practice says, and what a wrong choice would cost. Compare the leading option with the strongest alternative, choose, and record the decision in the critique's Decisions section with the chosen correction. If you still cannot choose, name the deciding fact and make another read or scout pass for it before writing; then take the option that is cheapest to correct. Only a decision on the [stop list](../spec-work-tour/references/standalone-engineering-decisions.md#stop-list) is returned as `decision-required`, with the option you would take.

## 3. Apply two complementary lenses

Use **simplicity and change economy** plus the **most relevant domain-correctness lens** (for example, ownership and data integrity, API contracts, or UI state and accessibility). Apply both to the same project evidence, then produce one deduplicated set of findings.

For a material architecture choice, apply [Compare Material Architecture Choices](../spec-architect-initial/SKILL.md#compare-material-architecture-choices)
to challenge the initial framing as well as its details. Reuse a still-applicable comparison
already in the proposal and independently check its decisive facts. Recommend an alternative
only when project evidence establishes a concrete benefit or defect; an additional plausible
design alone is not a finding. Keep the existing critique routing and zero-finding outcome.

Named practitioners are optional when their documented work adds a useful insight or the user requests expert perspectives. Verify a relevant primary source before attributing a position, distinguish your application from their published claim, and cite it briefly. Otherwise use the lenses directly. Do not spend the review researching biographies, simulating personas, inventing quotations, or manufacturing disagreement.

Look for material improvements:

- **Outcome and correctness:** Does the ordinary entrypoint deliver the promised behavior? Are domain rules and changed boundaries coherent? Does a proposed deferral leave a usable slice? Challenge consequential assumptions with applicable counterexamples.
- **Necessity and ownership:** Can an existing owner, helper, standard library, platform guarantee, or installed dependency satisfy the requirement? Prefer the smallest coherent correction at the owning boundary. Remove duplicate enforcement, speculative extension points, unnecessary configuration, and abstractions without a present responsibility.
- **Predictability and cost:** Does the proposal add modes, state transitions, dependencies, coordination, or recovery behavior whose cost exceeds the risk it addresses? Compare build, verification, operation, and maintenance burden. Suggest one simpler sufficient alternative, not a catalog of redesigns.
- **Proof value:** Which plausible wrong implementation would each proposed check reject? Does existing evidence already cover it? Prefer focused checks at real boundaries, independent expected results, and reuse of fixtures. One check can cover several claims. Recommend another test or layer only for a named material gap; preserve unique protection when simplifying evidence.

Do not impose a checklist of scale, compatibility, rollout, recovery, or deployment concerns where the project has no such commitment. Check applicable evidence now; leave detailed CL/FH/EV construction to spec writing. Preserve merge/deploy/post-deploy distinctions and authorization limits. Broad suites remain with CI or the operator under the shared policy.

## 4. Ground and triage findings

Retain the risk tags consumed by `spec-write`. Tag each material risk or proposed guard once in its finding, with its basis, using the definitions in [Risk Tags And The `decision-required.md` Record](../spec-work-tour/references/standalone-engineering-decisions.md). Omit irrelevant hypotheticals. If a previously raised concern needs disposition, record briefly why it warrants no implementation and what concrete change would make it relevant.

Missing or uncited grounding cannot justify added defensive machinery. A real residual risk to security, tenant isolation or retained data is closed by the protecting correction, not left for acceptance; other consequential intent is resolved as a decision under section 2.

For each actionable finding, record the trigger and consequence, project evidence, smallest sufficient correction, and focused verification impact. For additions, explain why existing mechanisms are insufficient and why the protection is worth its implementation and maintenance cost. For removals, show that the obligation is inapplicable or remains covered. Requirements justify outcomes, not every proposed mechanism.

Rank only findings that survive this check:

- **Must Address:** a demonstrated conflict with an applicable requirement, concrete correctness/safety defect, or material proof gap that must be resolved before the affected implementation proceeds. Confidence of tone and expert agreement cannot establish this priority.
- **Should Address:** a grounded improvement within scope with a clear net benefit. Nonblocking; state the tradeoff so spec writing can decide.
- **Consider:** a relevant optional refinement worth retaining. Do not fill this category with generic advice or turn it into a required backlog.

Zero findings is valid in every category. Record genuine decisions separately; do not promote unanswered questions to Must Address fixes. Stop when material claims have been checked, actionable findings are grounded, and every consequential unknown has a recorded decision. A finding or decision with no proposed correction is unfinished. Do not expand the search merely to fill sections.

## 5. Write the handoff once

**Return-artifact mode.** When the launching wrapper states return-artifact mode (a fresh owned critic leaf such as the `spec-architecture-critic` profile), return the same complete critique Markdown as your final message instead of writing `critique.md`. The launching adapter validates the model, the unchanged proposal digest and the Markdown shape, then publishes atomically. Do not write files, claim publication, or add prose outside the Markdown. This mode changes only where the critique is delivered; ordinary direct writing keeps the behavior below.

Write a concise, standalone `critique.md` in the resolved `package_dir`. For a supplied document outside the pipeline, write `CRITIQUE-[name].md` beside that source; for conversation-only material without a supplied output location, return the critique in the response. Do not modify the proposal, create another approval stage, or generate extra review artifacts.

Use these sections, omitting empty optional sections. Each finding and decision is a `#### CR-<kind><n>: title` heading and each `CR-D` has a `Choice:` line; the receipt counts these headings, and in return-artifact mode the adapter refuses a critique that lists items under Must Address, Should Address, Consider or Decisions without them.

```markdown
# Architecture Critique: [Feature]

> Reviewing: [source; for a direct run, the full commit SHA and `clean`/`dirty`]
> Model: [the model you run as, when known]
> Date: YYYY-MM-DD

## Assessment
[Requested outcome, whether the proposal supports it, and the material corrections
needed. State when no changes are needed. Briefly name the two lenses.]

## Recommendations
### Must Address
#### CR-M1: [title]
[Trigger and consequence; grounding tag and project source; smallest sufficient
correction; verification impact and material cost. Reference existing requirement/claim
IDs where available. Further findings take CR-M2, …. With no findings, drop the heading
and write None.]
### Should Address
#### CR-S1: [title]
[Same fields, or None. without the heading.]
### Consider
#### CR-C1: [title]
[Include only when useful.]

## Decisions
#### CR-D1: [title]
- Choice: [the option taken, never a question]
[Only consequential facts or intent the sources did not settle, each resolved here. Add
the other `decisions.md` fields: Depends on it, Outcome served, Evidence (sources read and
what each established), Options, Reason, Revisit when. State the resulting correction to
the proposal. `spec-write` applies the choice and copies the entry into `decisions.md`.
Do not prescribe speculative code. Mark a stop-list item `decision-required` and give the
option you would take. With no decisions, drop the heading and write None.]

## Retained Design and Dismissed Concerns
[Only choices worth preserving or previously raised concerns whose sourced resolution
will prevent rework. Include real accepted risks with their acceptance source;
unfounded hypotheticals create no implementation or acceptance obligation.]
```

For a direct run, record the reviewed revision from `node ~/.agents/scripts/spec-facts/cli.mjs git --repo <checkout under review>`: its `head` and `clean` values. In return-artifact mode you have no shell; give the source only, and the adapter records the proposal digest and model in its receipt.

Use sibling filenames or package-relative references for package artifacts. Write files atomically (temporary file in `package_dir`, `chmod 0644` / `chmod a+r` so `mktemp`/`tempfile` does not leave `0600` on shared network mounts, then rename) with a level-1 heading on line 1. After writing `critique.md` in a package, run `node ~/.agents/scripts/spec-observe/cli.mjs asks check <package_ref>` and clear every `critique-decision-open` finding: each names a decision you listed without choosing. Its other findings belong to the stage that writes the spec. Report `outcome: critiqued`, output path (or inline), Must/Should/Consider counts, the decisions resolved (`CR-D<n>` and choice, one line each), any stop-list `decision-required` item, and `next: spec-write`. Spec writing applies each resolved decision before committing to affected work.
