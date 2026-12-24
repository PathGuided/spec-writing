# Engineering Decisions Through The Standalone Workflow

Apply this contract to standalone `spec-*` work, including direct stage invocations. It does not
change Design or SpecOps workflows. Use the existing artifacts and AC → CL → FH → EV graph;
do not introduce a second checklist, verdict, identifier system, or mandatory review stage.
Read the sections for the current stage and its handoff. A small change may need only a few
sentences and one existing gate. These are reasoning obligations, not document-size quotas.

## Reuse: One Owner Per Behavior

Every stage reads this section. Helpers written separately by isolated workers drift apart:
one copy gets a fix and the others keep the old behavior. Give each behavior one owner.

**Search by behavior, then confirm.** Before planning or writing a reusable function, type,
shared constant, UI component, parser, formatter, path builder, or similar helper, locate its existing owner. When the
turn exposes a semantic `code_search` tool, query the responsibility ("format a duration for
display", "build the feature worktree path"), not only a likely symbol name. Otherwise use exact
search (`rg`) for several plausible names, distinctive literals, and the API calls the helper
would make. Read each plausible hit before deciding. This is a bounded lookup, not a survey.

**Optional semantic search.** When `code_search` or the owner compatibility
`spec_search` tool is available, use one bounded semantic query for a genuine
behavioral discovery gap — query the responsibility, not a guessed symbol. Read
the returned candidate files before deciding. Fall back to exact `rg`/direct
reads for literals, symbols, and known files, and whenever the index is missing or search is unavailable, busy or timed out. Empty or partial candidate results
are never absence. This uses no extra model conversation, and `spec_scout`
remains independent. Retrieval never authorizes index creation or refresh; indexing
requires an explicit operator request.

**A duplicate is the same responsibility under the same contract.** Textual similarity alone is
not duplication; two helpers that serve deliberately different contracts may coexist. Copying or
re-deriving another module's private helper is duplication, even when it matches a sibling
module's style. When an equivalent exists, reuse it, or extend it when the new need is a small
compatible generalization. Do not fork a second copy to avoid touching the original.

**Put shared helpers where the next search finds them.** A general-purpose helper — one with no
dependence on this feature's domain — belongs in the repository's existing shared location
(for example `src/lib/` or the package's `utils` module), exported under a name that states its
behavior. Keep a helper private to a feature module only when it is genuinely feature-specific.
Do not create a new shared location when one exists.

**Give shared values a domain owner.** Domain values, limits, configuration, and design
tokens used across surfaces belong in the existing owning module or token/config source.
Import or derive them there instead of copying them into pages, sections, or components.
Keep values local when their meaning is local; equal literals alone do not imply shared
ownership. Avoid a global constants file that couples unrelated domains.

**Contribute to shared UI.** Locate the existing component or primitive with the same
behavior before building a page-specific version. Compose it or add a compatible variant
in its owning component module, preserving existing callers and accessibility behavior.
When current consumers need a new shared component, place it in the established component
library; keep feature-specific composition local. Visual similarity alone does not justify
merging different behavior contracts or creating speculative component APIs.

**Preserve shared callers and safety contracts.** When changing a common helper,
test fixture, or process owner, inspect its nearest real callers and the relevant
ordinary/alternate modes at the affected revision. Identify what existing callers
must retain, including lifecycle and cleanup protection. Before adding a parallel
helper or lower-level path, locate the existing owner and its safety contract. For
example, process termination that validates both PID and start identity must not be
replaced by signalling a numeric PID after closing a handle; the PID may be reused.
Carry the owning symbol/path and these constraints into the editor's existing
`Edits`/`Preserve` packet, not a separate inventory.

A passing new-path test may exit before changed shared behavior is reached. Reuse
existing focused coverage of a representative unaffected caller/mode; if that path
has a concrete coverage gap, exercise the smallest existing test or add a focused
case that reaches it. For example, a discovery-only fake may pass while its ordinary
message emitter still calls a deleted helper. Schedule checks after coherent edits
under the shared verification policy, not per edit or through a broad suite.

Stage obligations:

- **Architecture and specification:** identify the relevant helper, shared-value, and component
  owners. State each reuse decision in Architecture prose ("format amounts with
  `formatMoney` in `src/lib/currency.ts`") so preparation can derive it as a guardrail.
- **Preparation:** for new helpers, shared values, or components, reuse grounded search
  results or make the bounded lookup above, whatever the step's difficulty. Name the symbol,
  path, and reuse/extend action in `Targets`; for a new owner, name its destination and why
  the nearest existing owner does not fit. No separate inventory or report is required.
- **Implementation:** carry these ownership decisions into the editor's existing `Edits`
  and `Preserve` fields. Search only for additions or uncertainties the card did not settle,
  using relevant prior `introduced` entries. Record new reusable symbols, including shared
  components, in the step's existing learning so later steps find them.
- **Step review:** check new or changed responsibilities against their named owners and a
  bounded precedent search at the reviewed revision. Confirm the same contract and concrete
  drift or maintenance harm before flagging a duplicate. Do not survey the whole repository
  or defer this check to a final branch audit. For shared helpers/fixtures, trace a
  representative existing caller and mode the new evidence does not reach. Check for
  deleted-but-still-called behavior and lower-level bypasses of lifecycle/identity
  protection. Report a concrete defect or material evidence gap through the existing
  finding schema; a passing new-path test does not discharge an unaffected contract.
- **Explicit branch audit and fix:** check both directions. A new helper may duplicate an existing one,
  and a changed helper may have copies that still carry the old behavior. When a fix corrects a
  helper's logic, search for copies with the same defect and correct or consolidate them, or
  record why they serve a different contract.

## Architecture: Establish The Behavior Before The Mechanism

In `proposal.md`, state consequential domain rules in Constraints & Assumptions before choosing
components. Each rule needs its source, a concrete example or counterexample, and the boundary
that owns enforcement. Distinguish observed behavior from intended behavior; existing code can
demonstrate a bug rather than authorize it. Cite user/project decisions for consequential choices.

Ask these questions only where the changed behavior makes them relevant:

- **Identity and ownership:** In which scope is an identifier unique? Which layer owns the rule?
  Does a presentation-specific transformation have any consumer outside the presentation layer?
- **Absence and lifecycle:** Are missing, empty, deleted, stale, and failed distinguishable?
  What observation records removal when the system otherwise writes only changed values?
- **Boundaries and composition:** What happens exactly at the endpoint, on a duplicate, or when
  two valid operations are adjacent? Which ordering or units matter?
- **Visibility and failure:** What can an unauthorized caller infer from different responses?
  Is a fallback required by the contract, or would it hide a broken assumption?
- **Completion:** Which useful behavior is complete in this slice, and what can safely wait?

Resolve answers from the request, repository, and sourced context first. When plausible answers
materially change behavior, preservation, compatibility, or accepted risk and the sources do not
settle the choice, it is a decision: resolve it under
[Resolve decisions in the run](#resolve-decisions-in-the-run) before dependent work. Do not turn
the questions into a universal questionnaire.

For example, adjacent report windows may need `[start, end)` so an event at 10:00 belongs to
exactly one window. That rule belongs in acceptance and query evidence even if the fix changes
one character. Do not generalize that convention to a product whose specified endpoints differ.

## Specification: Carry Decisions Into Acceptance And Scope

In `spec.md` Architecture, preserve the material rules with source, example/counterexample,
enforcement owner, and AC/CL references. Reuse an existing acceptance statement instead of
restating it or assigning a new kind of ID. Every changed material rule needs an observable AC,
a credible FH, and an EV capable of rejecting the counterexample. Use ordinary prose for
ownership constraints; preparation can derive `criteria.md` and live cross-step invariants.

Choose cohesive vertical slices (targeting 3–6 steps for ordinary features, or fewer when
the change is naturally complete) with one coherent, end-to-end verifiable capability and
resolved consequential decisions. Keep a module, its immediate production wiring, and its
focused tests together in one slice rather than splitting into mechanical micro-steps or
imposing arbitrary file-count caps. Exceed 6 steps only for genuine parallel critical-path
gains, separate repositories, or hard architectural, security, or shared test-harness seams.
Give each worker explicit prior-step contracts and observable completion conditions.
Card-writing must revise boundaries when it reveals hidden coordination work; ordinary
local coding choices remain with the worker.

### Deferred Work

Use a compact **Deferred work** subsection in spec Notes only when work is actually deferred.
For each item state:

- what remains unsupported and its observable behavior now;
- why that limit is acceptable under sourced scope or an authorized risk decision;
- a concrete destination: a named later step/package, an existing issue, or a local follow-up
  brief in this subsection with an outcome and completion criteria;
- when to revisit it, and its responsible role if known. Do not invent a person or a commitment.

A deliberate permanent omission needs a rationale, not a fictitious follow-up. Temporary duplicate
code or transitional behavior needs a removal condition. An unmet current AC, security/data
obligation, or required merge claim remains a blocker; attaching an issue does not discharge it.
Narrowing accepted scope requires a sourced decision and re-preparation, not an implementer note.
The one route inside a run is a signed Run Governor downscope of a criterion that is neither
`must-ship` nor security-sensitive. It records its own follow-up, and every such follow-up
appears in the tour's `followUps` and in the PR. A claim's `priority` alone narrows nothing.

Local follow-ups are sufficient when external issue creation is not authorized. Do not create
or comment on issues as a side effect of this contract. Preserve full briefs in internal records.
In the tour, explain the consequential limitation and next action directly. Include them in the
PR only when needed to assess the change; do not copy the entire brief or cite workspace storage paths.
Never claim a local brief is already tracked in an external system.

## Preparation: Put Proof At The Owning Boundary

Check the rules and deferrals against current code and acceptance. Correct substantive omissions
through the normal preparation process before declaring the package prepared. A required counterexample
belongs in an existing or new EV and in the owning card's strict `verification.cases`; no new
machine fields are required. Make expected results independent of the implementation under test.

- For database-generated values or query semantics, exercise actual persistence/query behavior
  in an isolated database. A hand-built struct or mocked repository cannot prove that calculation.
  Document non-obvious precedence/fallback behavior in the nearest test and point to its owner.
- For a boundary fix, observe the exact boundary as well as relevant neighboring cases. Prefer a
  focused regression that fails under the old behavior; a successful command alone is not proof.
- For changed consumers, provide representative dependency inputs and assert the externally
  visible output. Keep the promised production composition concrete.
- For runtime-facing work, compare test setup with normal startup/invocation. If tests inject a
  private assign, override, preloaded association, registration, or initializer absent in ordinary
  use, plan a case with that convenience absent. Fixtures may supply domain data and safe external
  substitutes; they must not manually supply missing internal wiring. Cover the default path for
  any new test hook or override. Record the entrypoint, ordinary setup, permitted substitutions,
  and observation in the existing Targets, Setup and Hazards, and verification blocks.

One existing focused test may satisfy both composition and ordinary-entry proof. This is not a
requirement to deploy, run a live service, invent a browser for a library, or add a second harness.
When no relevant setup discrepancy or override exists, name why the existing path suffices.

Select existing static checks for recurring mechanical rules. A new maintained check needs a
demonstrated recurring failure and a bounded maintenance cost; do not install a linter per spec.
Any safety-check suppression needs its exact scope and a reason grounded in the actual operation.

## Implementation: Inspect Generated Choices And Ordinary Execution

When generators or bulk transformations are used, record the command and inspect their choices:
required fields, defaults, query/tenant scope, identifiers, relationships, error behavior, and
unneeded public operations. Correct only relevant mismatches with the domain rules. Keep generated
and deliberate changes distinguishable; use separate commits when repository policy requires it.
Otherwise a short learning entry and a coherent diff suffice. Do not add a scaffold-only step.

Review defensive branches against actual reachable states. Remove protection against impossible
internal states when the invariant establishes impossibility; retain validation at real trust
boundaries and required fallbacks. Do not weaken behavior simply to shorten a diff.

Execute the owning-boundary and ordinary-entry cases. If a test helper supplies something normal
execution lacks, fix production setup or make the helper genuinely optional, and prove the path
without it. Record this observation, permitted fakes, and proof limits in the step learning under
the existing EV. Reuse adequate observed evidence; do not duplicate runs for ceremony.

Workers keep prepared artifacts immutable. Report newly discovered scope/deferral decisions in
learnings and return required intent changes for correction and re-preparation. Coordinators
carry accepted follow-ups into merge evidence; they never treat a learning as risk acceptance.

## Critique And Branch Audit: Challenge With Counterexamples

Use the domain questions above to challenge consequential assumptions with a specific input,
state transition, caller, or interleaving. Explain which promise it breaks and whether current
evidence rejects it. Question the specification too: an implementation and its tests can agree
on the same mistaken rule. Route consequential intent corrections to the owning planner.

Retain material challenges and their resolution in existing critique/review prose: assumption,
counterexample, code or requirement evidence, and disposition. No quota or invented objections.
Accept a sourced explanation when the counterexample is inapplicable. Cite that explanation so a
later pass does not reverse it without new evidence. Concrete defects use the existing finding
schema and verdict rules; unanswered questions must not become an unparsed parallel blocker.

Check ordinary-entry evidence for test-only prerequisites, database evidence for actual database
execution, and deferrals for real destinations and consistent current behavior. A missing test
that leaves a material merge claim unsupported is an evidence finding, not merely an advisory
test-style suggestion. A proposed cleanup that changes justified behavior is not a correction.

## Assembly, Tour, And Publication

In merge-evidence prose, carry the important rule/example → gate/result links, material review
decisions, ordinary-entry observation and limits, and accepted deferred-work briefs. Reuse
existing JSON fields: claims/gates for proof, QA scenarios for entrypoints, architecture decisions
for rationale, and context omissions for accepted scope limits. Do not add schema keys; keep
the assembled `followUps` array and claim/gate `dispensation` fields exactly as assembled.

The tour exposes these through `architecture.decisions`, `qa`, gate `proof`/`boundary`, and
`context.omissions`. Put deferred outcome, current limitation, destination, revisit condition,
and acceptance source in the omission text. Keep unmet merge obligations in `gaps`; a
criterion under a signed Governor downscope is reported through `followUps` instead.
The PR explains the problem and resulting behavior, including a consequential rule, observation,
or follow-up only when it affects review. Use accessible shared references and explain needed
facts inline; do not narrate the workflow or cite uncommitted/local files. Neither artifact may
promote an internal-only slice or placeholder into a broader
completion claim. Publication remains subject to the existing authority and evidence gates.

## Risk Tags And The `decision-required.md` Record

Architecture, critique, and specification stages share these two contracts. Cite this section
instead of restating it.

### Risk tags

Every risk, invariant, or guard (lock, lease, recovery mode, incident record, evidence gate, extra
test) in a proposal, critique, or spec carries exactly one tag. A generated proposal or critique
cannot authorize itself, so an untagged item, or an `observed` item without a citation, is
`hypothetical`.

- `observed` — cites an incident, bug report, failing run, record/log path, commit, a repository
  defect with a concrete reachable counterexample, or a sourced requirement or contract. State
  whether it is an observed failure or a preventive correction required by that contract; do not
  imply an incident occurred. A proposal or earlier critique is not a source for its own tag. Only
  `observed` items justify a new invariant, criterion, gate, test, lock, or recovery path.
- `design-enforced` — names the mechanism that already prevents it: a spec step, proposal section,
  or existing file/symbol. It gets no invariant, gate, or second guard of its own. When the
  mechanism is new code the work builds, retain one gate that tests that mechanism; the label does
  not prove unfinished code works.
- `hypothetical` — neither of the above: applicability or harm is unsupported by project facts. It becomes one line in Accepted Risks stating the risk and
  why no guard is built, never an invariant, criterion, gate, test, lock, or recovery path unless the
  operator explicitly promotes it. Remove content that builds a guard only for a hypothetical risk.

Frequency alone neither proves nor dismisses a risk: a rare but reachable high-consequence failure
can be `observed` when sourced. An unresolved security, retained-data, or acceptance obligation is
never an accepted hypothetical: resolve it under
[Resolve decisions in the run](#resolve-decisions-in-the-run), where the option that meets the
obligation wins.

### Resolve decisions in the run

The operator does not answer questions during a run. In the spec conversations studied, the
operator's reply to a surfaced decision was almost always "what do you recommend?" followed by
"go with that". A decision returned with no recommendation was sent back for more investigation
of the outcome wanted and the established practice, and that investigation then produced a
recommendation the operator accepted. So the work the operator would ask for is the stage's own
work. Find the decision as carefully as before, investigate it, choose, record the reasoning,
and continue. A choice that later proves wrong is corrected in a small follow-up PR, which costs
the operator less than a run that waits for an answer.

This applies to every standalone stage, including direct invocations, wherever a stage would
otherwise ask the operator, report `decision-required`, list an open question or unresolved
item, or return a finding with no proposed correction. It is the default; a brief's
`DECISIONS: autonomous` line names the same rule.

A **routine choice**, where the sources or common practice already point one way, keeps the
one-line ledger record in
[Decide, Record, Continue](../../spec-end-to-end/references/project-context.md#decide-record-continue).

A **decision** is a choice where plausible answers materially change behavior, data
preservation, compatibility, scope, cost or risk, and no source settles it. Work each one
through these steps and write its record as you go. Nobody reads the record to approve it; it
exists so the investigation is actually done and a later stage can see why the choice was made.

1. **State it.** The question, what each plausible answer would change, and the work that
   depends on it.
2. **Check authority.** If every way forward needs authority on the [stop list](#stop-list), it
   is a stop: follow [`decision-required.md`](#decision-requiredmd). If any option needs none,
   the decision is yours.
3. **Investigate until you can recommend.** Gather what a careful engineer would before
   answering, by reading the sources at their current revision rather than recalling them:
   - *The outcome.* Who uses the result and what they need from it: the request,
     `requirements.md`, `context.md`, the design, and how the product already behaves in
     adjacent cases.
   - *The project's own answer.* Precedent in the code, project context and `AGENTS.md` policy,
     earlier entries in this package's `decisions.md` and its epic's packages, step learnings,
     and workspace research.
   - *Established practice.* What the framework, platform, standard or its documentation
     prescribes. Use web search when the turn has it and the question is about practice
     outside the repository; cite what you read.
   - *The cost of being wrong.* Who is affected, how it would be noticed, and what the
     correcting change would be.

   Use the scout (`SCOUT_AGENT`, `spec_scout`) for bounded source discovery when one is
   available.
4. **Compare options.** The leading option and the strongest materially different alternative,
   each with its consequence for the outcome, its cost, and how it is reversed. When the
   constraints leave one viable route, say what rules the alternative out instead of inventing
   a second option.
5. **Choose.** Prefer, in order, the option that: meets an explicit requirement and protects
   data, security and accepted behavior; best serves the outcome from step 3; matches project
   precedent; follows established practice; is cheapest to correct later; is smallest. "No
   recommendation" is not a result. If you cannot choose, the investigation is incomplete:
   name the fact that would decide it and get it with another read, probe or scout pass. If
   that fact cannot be had inside the run (it needs production measurements, or intent no
   source records), take the option that is cheapest to correct and state the observation that
   would settle it.
6. **Record it** in `decisions.md`, then carry the choice to where the work reads it.
7. **Check it** with the Jev decision check, and do the one extra round it names
   ([Check the entry](#check-the-entry)).
8. **Act on it** and continue the dependent work in the same turn.

Scale the investigation to the stakes: a choice that one read settles needs one line per
field, and a choice that shapes ownership, data or a public contract needs every source in
step 3 read. Do not shorten it by skipping the record.

#### The `decisions.md` record

`decisions.md` in `package_dir` is the run's decision log: an H1 on line 1, then one section
per decision, appended in order. It has one writer at a time: the planning stage owner while
planning, the coordinator during implementation, and the final reviewer during its stage. A
step owner or reviewer that runs beside other workers returns its decision with the same
fields in its handoff (`spec_complete.decisions`, the review record), and the coordinator
appends it. An entry is finished when its `Check:` line is written and is not rewritten after
that; a decision that replaces an earlier one adds `Supersedes: D-<n>`.

```markdown
## D-<n>: <the question>

- Stage: <architecture | critique | specification | step N | review | final review | coordinator>
- Depends on it: <the work that waits on this answer>
- Outcome served: <who needs what, with its source>
- Evidence: <each source read, as path:line@revision, document or URL, and what it established>
- Options: <each option with its consequence, cost and how it is reversed>
- Choice: <the option taken>
- Reason: <the decisive fact and why this option wins on it>
- Revisit when: <the observation that would make this wrong, and the correcting change>
- Check: <clean | round 2: what was added> ; supported <p> ; correctable <p> ; attention <normal | high>
```

In Evidence, cite code as `path:line` for the line you read. The check opens each cited file
and compares it with what the entry says about it.

Carry the choice forward as an ordinary settled fact: one line in `context.md` with the source
category `run-decided` and its `D-<n>`, and, when planning, the resulting rule in the proposal's
Constraints & Assumptions or the spec's Architecture. Workers read the choice there and do not
need the log. A stage that cannot write files (a return-artifact critic) puts the same fields
in the artifact it returns, and the next stage that writes the package copies them into
`decisions.md`. The work tour lists every entry with its question, choice, reason and revisit
condition so the operator can correct one after the fact.

#### Check the entry

An entry written from memory reads the same as one that was investigated. The Jev decision
check tells them apart, cheaply and without a person. After writing an entry, run:

```bash
node ~/.agents/scripts/jev/cli.mjs decision --repo <target checkout> --decisions <package_dir>/decisions.md
```

It reads the newest entries that have no `Check:` line (four at most; `--entry D-<n>` names
one), opens the files each Evidence line cites, and answers three things per entry:

- **Was it investigated?** `recommendation.another_round` lists the entries that need one more
  round, and each entry's `missing` says what for:
  `outcome_unsourced` (who needs what, and where that comes from, is not stated),
  `no_project_evidence` (no repository file, policy or earlier decision is cited),
  `alternative_not_compared` (one option, with nothing ruling out another),
  `no_revisit_condition`, `fields_missing`,
  `citation_unresolved` (Evidence cites nothing that can be opened: cite the `path:line` you read),
  `citation_contradicted` (the cited code does not say what the entry claims: re-read it and
  correct the claim, and the choice if it rested on the claim).
- **Is it a real decision?** `routine: true` means the options would not change the outcome;
  keep the entry short and move on.
- **How far to trust the choice?** `assessment` gives `supported` (does the entry's own evidence
  favor the choice) and `correctable` (could a follow-up change fix it), and each entry gets
  `attention: high` when the choice is poorly supported and not clearly cheap to correct.

Do the round the check names, once, on exactly what is missing; complete the entry; then write
its `Check:` line and continue. Do not call the check again to chase a clean result, and do
not reword an entry to satisfy it: when the extra round confirms the original entry, say so in
the `Check:` line. If the check is unavailable or decides nothing, write `Check: unavailable`
and continue. The check never stops a run and does not replace the stage's judgment; it says
where the investigation was thin. A stage that cannot run commands leaves `Check:` out, and
the next stage that writes the package runs it. The work tour lists `attention: high` entries
first.

#### The checks report what was left open

A stage finds out mechanically whether it left a question for someone else. `proposal check`,
`steps verify` and `asks check` (all `node ~/.agents/scripts/spec-observe/cli.mjs <command>
<package_ref>`) report: a `decision-required.md` that names no outside `authority`; a section
of open or unresolved questions in `proposal.md`, `spec.md` or `spec-prepare.md`; a critique
decision with no entry in `decisions.md`; and a `decisions.md` entry with no Choice or no
`Check:` line. Each finding says what clears it. Clear every one before reporting the stage's
outcome; a stage that still has findings has not finished.

#### Stop list

Only these stop dependent work. The list is closed:

- an action that needs authority outside the run: deployment, publication or merge beyond what
  the request granted, acting on live or shared services, creating credentials or permission
  grants, paid services, or destroying retained data outside the run's targets. A merge the
  request includes is not a deployment, whatever the repository's pipeline does after it;
- an explicit operator instruction, hold, pause or cancellation;
- exhausted budgets;
- repository merge protections.

Three choices that look like stops are not, because an option that needs no authority always
exists. Take that option:

- A required acceptance criterion or gate is met, not waived or weakened. The one exception is
  a signed Run Governor downscope listed in the tour's `followUps`; no stage, owner or
  reviewer grants one.
- An open security, tenant-isolation or retained-data risk is closed by the protecting option,
  not accepted.
- Data whose disposability no source establishes is preserved. An epic-started member treats
  data in the run's development targets as reversible.

When the protecting option costs materially more than the alternative, name the cheaper
alternative under `Revisit when` so the operator can choose it later.

For a stop, record the option the run would take with that authority, hold only the work that
depends on it, and finish everything else.

### `decision-required.md`

When a decision is a stop under the [stop list](#stop-list), report `decision-required` and also
write the sibling `decision-required.md` in `package_dir`. No other decision writes it. Write it
atomically: write the full content to a temporary
file in the destination directory, ensure it is world-readable (`chmod 0644` / `chmod a+r` so
`mktemp`/`tempfile` does not leave `0600` on shared network mounts), then rename it over the final path. It is a runtime optional
package artifact, not a canonical planning Markdown output. Lead with front matter followed by an
H1 heading. The four scalar front-matter fields are `stage` (`architecture` or `specification`),
`question` (JSON double-quoted), `recommendation` (JSON double-quoted; the format allows empty,
but always state the option the run would take), and
`recorded_at` (ISO timestamp). Add a fifth, `authority`, naming what the decision waits for:
`deployment`, `publication`, `shared-service`, `credentials`, `paid-service`, `retained-data`,
`operator-instruction`, `budget`, `merge-protection`, `intake-scope` or `epic-membership` (an
epic's members and their `requires` are the operator's to edit). A question that fits
none of these is not a stop, and the package checks report a record without one. On a new run or resume, a record whose question an entry in `decisions.md` answers is
resolved: remove it and continue from the stage that wrote it. Keep an unresolved record; remove it only
after that question is resolved or explicitly superseded. Never delete other package data. When the
package already has a `spec-prepare.md`, its `decision-required` outcome stays authoritative until
a subsequent report is produced.

## Resume And Upgrade

Equivalent existing prose and evidence satisfy this contract; headings and extra files are not
readiness requirements. On resume, check material coverage at the next owning stage. Return to
spec writing/preparation only for missing or contradicted behavior/proof, and rebind affected
artifacts normally. Preserve valid observations, commits, and settled decisions. No blanket
schema migration or replay of completed stages is needed.
