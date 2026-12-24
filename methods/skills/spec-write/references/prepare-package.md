# Ground Execution Cards And Publish The Package

Perform these transformations in exactly this order. They are deliberately sequential because later outputs bind earlier decisions.

### 1. Continue the same planning invocation

The `spec-write` entrypoint has run `spec-location check`, read `locations.json`, and resolved required preparation inputs
before editing. Continue with that context and the repository evidence already read;
do not restart discovery or delegate the whole preparation phase. Resolve remaining
unknowns at their owning boundary. Keep the current draft spec and indexes consistent.
In all script commands below, resolve `tooling_root="${SPEC_TOOLING_ROOT:-$HOME/.agents}"` (the tooling checkout supplying this skill).

### 2. Review and correct the spec

Ground the review in repository code. Read every existing file, type, function, API, pattern reference, and test named by the spec; new paths must be plausible beside verified precedent. Verify that critique Must Address recommendations landed or have explicit rationale.

For every `Visual: yes` step, resolve its visual source before judging the step ready:

1. Prefer an exact step-level `Visual reference: <file path>`, then a spec-wide
   reference, then the approved or selected reference named by `proposal.md` or
   `critique.md`, then a screen of a design linked to the package (`locations.designs`).
   When none of these names one, look for a prototype before concluding there is none:
   read the workspace design catalog `<workspace_dir>/designs/index.json` and select the
   designs whose screens show the surface this step changes (its route, page or component).
   Read a candidate's screen guides to confirm it.
2. When none is named and exactly one plausible entry file exists under the resolved
   feature's `prototype/` or `visual-references/` folder, use it and correct `spec.md`
   to name its package-relative path. Never choose among multiple variants without
   repository or proposal evidence selecting one.
3. Confirm the entry file and its local assets exist. Inspect the source and, for HTML
   or application prototypes, render it with Playwright to identify the relevant page,
   component, visible heading or stable selector, states, interactions, and viewports.
   Playwright is the only browser automation and screenshot tool for this workflow.
4. When no prototype or reference design exists, identify an exact existing production
   component, route, Storybook story, or page as the visual precedent when possible.
   State honestly that no prototype exists; do not invent or silently substitute one.

A prototype must be readable by the agents that build from it. Sandboxed workers read only
the package and the designs linked to it, so a prototype in a design that is not linked is
invisible to them. Link every design a card cites before the cards are written:
`node "$tooling_root/scripts/spec-location/cli.mjs" scope <package ref> --add-design
<workspace>/<design>#<steps>`, then cite each owned screen with its `Design reference:` line
(`node "$tooling_root/scripts/design/cli.mjs" ref <design dir> <step>`). `spec-observe steps verify`
reports a visual reference into an unlinked design. Never write `Visual reference: none` for a
surface that has a prototype.

Keep a resolved prototype or reference as the visual source of truth. Use it for visual
intent—composition, hierarchy, spacing, copy, states, and interactions—while using the
repository as authority for production components, tokens, architecture, semantics, and
accessibility, and the spec as authority for behavior and acceptance coverage. Identify
prototype-only fixtures, dependencies, shell UI, and fake interactions that production
must not copy.

Correct only substantive defects:

- Missing or non-substantive required sections.
- Missing/ungrounded Hard Shell rows or Soft Center leakage (see [Outcome-oriented step contracts](outcome-contract.md)): ambiguous exported names, parameter shapes, defaults, per-state shapes (`null` vs. `undefined`/omitted vs. `0` vs. `[]`, row-list vs. summary-count inclusion/exclusion), unstated error/refusal `code` strings or failure atomicity, strict `>`/`<` vs. inclusive `>=`/`<=` inequalities, tie-breaking/sort order, missing security invariants, a detail that a covered AC or this step's gates check left implicit or given only in prose with no worked example, ungrounded paths/closed allowlists or invented example values (unverified pre-step symbols, enum/constant shapes, or upstream producer shapes), worked examples reaching outside this step's owned scope or skipping rows of a card-referenced spec table, a missing stateful re-entry example for discovery/persistence/caching/rebinding steps, examples that fail a dual-reading check (incomplete mocks, un-normalized mock callbacks, ignored disjunctive clauses), or prescriptive private helper/choreography/fixture/pacing recipes.
- Architecture that conflicts with real repository patterns or sourced project constraints.
- Unjustified flags, environment variables, compatibility layers, release mechanisms, or proof
  tooling. Remove obligations unsupported by actual users, retained data, scale, or release policy.
  Record the source and affected claim/gate mapping for each correction; do not accept real risks
  without a user or project-policy decision.
- Missing acceptance coverage, non-automatable criteria, or criteria/claims asserting `"existing test X passes unchanged"` instead of behavior (regression coverage belongs in gate commands, not prose freezing test source).
- Executable Evidence Plan defects: missing or invalid posture; incomplete AC → CL → FH → EV traceability; an EV item owned by no step or by more than one step; missing plain-language receipt `title` (product words, no bare IDs) or invalid receipt `type` (choose from the 9 fixed values: `ran-it`, `used-it`, `looked-at-it`, `tried-to-break-it`, `compared-it`, `rehearsed-it`, `read-it`, `measured-it`, `watched-it`; `kind` stays the test layer); a gate that cannot reject its failure hypothesis; a hypothesis with no credible failure mechanism, invented to attach an assertion to a criterion; a gate or card case that asserts screen presentation (see the Screen presentation section of `$tooling_root/rules/unit-testing.md`); a gate running `git diff --name-only` (or equivalent diff allowlists) to re-enforce step `Writes`; an unverified unmodified neighbor suite — whether named directly or transitively imported by a step-modified umbrella test file — bundled into a step's required merge gate when a focused seam test proves the claim; a Layer-1 skeleton step missing its own lightweight passing smoke/typecheck/import gate (`ownerStep: 1`), replacing existing working code with stubs, or omitting `authorStep: 1` on authored Wave-2 contract gates; a separately required independent test author omitted without resolving that requirement, an `authorStep` its owner does not require, or an authored gate whose command also runs another step's failing cases (see Skeleton-First Wave Planning and Author gate tests first in `spec-write`); human review/manual QA used as a safety gate; or evidence forms, independence, environments, and deployment proof that do not fit actual risk.
- Claim priority defects: no core outcome claim tagged `must-ship`; secondary behavior or polish tagged `must-ship`, which leaves a run nothing it may simplify; a security, authentication, authorization, tenant-isolation, secret-handling, or data-integrity/data-loss claim tagged below `must-ship`; a `fallback` on a `must-ship` claim, or one that restates the full behavior instead of naming a simpler acceptable one. Correct the tag from the spec's stated outcome and sources. Tiers and their derivation are in the contract's Claim priority section; `spec-steps.json` and cards carry no priority.
- Pre-mortem defects: a missing pre-mortem, or a credible concern with no disposition (AC, step, EV item, or explicitly accepted risk).
- Unearned guards: an invariant, criterion, `FH-*`, or `EV-*` gate whose only basis is a `hypothetical` risk (no citation to an incident, bug report, failing run, record/log path, commit, or sourced requirement), or a gate for a `design-enforced` risk whose mechanism is not new code this spec builds. Remove it, move the risk to the spec's `Accepted risks` list, and keep the claim/gate mapping valid.
- Steps that are not deterministic, minimal, self-contained, forward-only, or dependency ordered.
- Build-output hygiene deferred past its first consumer, or tracked generated files planned as restore-only. For each setup or verification command that creates repository-local outputs, inspect the target repository's existing ignore rules against those concrete output paths with `git -C <target checkout> check-ignore --no-index -- <output path>` for each path (exit 1 means that path has no matching ignore rule). If they are not ignored, place the required ignore rules in the first producing step's targets and `writes` (for example `.gitignore` for .NET `bin/` and `obj/`), or name an isolated output directory outside the checkout. Do not postpone this to packaging or release steps. Preserve tracked generated artifacts and acceptance evidence; never plan blanket deletion to make a seal pass. Because a planned gate counts only when the owner runs it with `bash` **after** the step commit on a clean `HEAD` worktree and it leaves no tracked diff, any step that modifies inputs to a tracked generated artifact (such as committed frontend bundles like `app.bundle.js`, generated schemas, lockfiles, or compiled assets) and runs a build/test/browser gate that regenerates or serves that artifact **must** declare those tracked generated paths in its `Writes:` / `writes` and commit the regenerated output before running the gate. A downstream step that does not modify the artifact's inputs produces a byte-identical rebuild on clean `HEAD` without needing `writes` or `git checkout --`. Never write a step card or `evidence-plan.json` gate (`command` or `effects`) that instructs building a tracked generated file for verification and then reverting/restoring it (`git checkout -- <generated>`, `git restore <generated>`, `"restored before the step ends"`, or `"only step N commits <generated>"` when earlier steps change its inputs and rebuild it); if verification genuinely uses a scratch build without touching tracked files, pass an explicit scratch output flag/directory to the build tool instead of overwriting and restoring tracked paths.
- Non-flat step numbering, mismatched `Covers:` tags, or incorrect complexity/visual flags.
- Unjustified serial chains (`longest_chain >= 3` on multi-module work compressible via Skeleton-First Wave Planning, or serial micro-steps without a parallel critical-path gain, separate repository boundary, or hard architectural/security/harness seam), Wave-2 steps declaring unnecessary producer-to-consumer `Requires:` when they only need a shared shape, or steps bundling unrelated objectives with unsettled consequential decisions.
- Fail-open or undisclosed producer/consumer splits: a step removing or weakening an existing security/refusal check while deferring replacement consumer wiring to a later step (keep the check until wired or pair in one step), or an unavoidable non-security producer/consumer split leaving a retained shared suite interim-red without bidirectional disclosure (`Published contracts:` + `Later/final:` on producer; `Consumed contracts:` + retained shared suite in required merge gate on consumer, grounded from `spec.md`, `Writes:`, `Provides:`/`Consumes:`, and direct caller/callee inspection — no broad `test/**` scans).

A `Visual: yes` step description is substantive only when its single front-loaded
sentence names the user-visible surface and outcome, the exact reference entry path and
relevant region or states when a reference exists, and the production seam or existing
primitives that will realize it. When no reference exists, name the exact production
precedent and relevant design posture instead. Correct vague descriptions such as
"implement the prototype" or "polish the page" before reconciling the step index.
Prefer a sentence like: `Implement the journal drawer's empty and save-pending states
shown in prototype/index.html under "Journal drawer", reusing the existing
Drawer and form primitives and wiring the real journal query and mutation.`

Preserve intent and voice. Before writing cards, apply the entrypoint's decomposition rules: default to **Skeleton-First Wave Planning** (Layer 1 contract skeleton + isolated failing contract tests → Layer 2 parallel `Requires: 1` disjoint-write implementations → Layer 3 thin wiring fan-in) whenever ≥ 2 independent units share cross-step contracts or a naive plan would have `longest_chain >= 3`, unless an escape hatch applies (naturally 1–2 step / single-file changes, commit hooks forbidding failing tests, or pure `Visual: yes` screens). Outside Skeleton-First, apply the 3–6 cohesive vertical-slice step-granularity rules (permitting smaller naturally complete changes, or additional steps for genuine parallel critical-path gains, separate repositories, or hard architectural/security/harness seams). Consolidate serial micro-steps rather than multiplying fixed dispatch/review overhead, and split only along real boundaries rather than hiding unrelated objectives in one card. Do not restyle a sound spec. Re-running preparation against unchanged inputs must converge without churn.

Apply the Reuse and Preparation sections (already read for the entrypoint) of [Engineering Decisions](../../spec-work-tour/references/standalone-engineering-decisions.md).
Carry helper, shared-value, and component ownership into each affected card's `Targets`:
symbol, path, and reuse/extend action, or the new destination and reason. Reuse grounded
planning results; search only unresolved ownership. Do not add another report or inventory.
Verify material domain rules have sourced examples/counterexamples and AC/CL/FH/EV coverage;
verify deferrals preserve current acceptance and have concrete destinations. Existing equivalent
prose suffices. Correct missing behavior or proof, not headings. Ground database-derived behavior
at the database and boundary fixes at the exact boundary. Compare fixture setup with ordinary
invocation and include a default-path case for new test hooks/overrides or relevant discrepancies.
Put cases in the existing strict verification block and setup/proof limits in the owning card.
Reuse the production-composition gate when it already covers ordinary entry.

When a decision narrows a gate, update the card command and each case that used the withdrawn runner or assertion before dispatch. Record the retired wording in scope.excludedAssertions so a command-only edit can be checked. Split mixed cases and retain every obligation still backed by another gate. Compare paraphrased cases with the actual runner and decision during card review.

#### Establish dependency readiness at the owning boundary

From the named targets and immediate integration seam already read, identify prerequisites that belong to another package, library, process, or service. In the affected card's `Setup and Hazards` and existing preparation blocker row, name the required contract/capability, authoritative producer, actual availability evidence, and the step-owned gates it blocks. Distinguish producer intent, an installed version, a mock, and a real supported transport or runtime contract. Reuse existing evidence; do not add a separate external-dependency manifest, classifier, or capability-probe pass. In-package step dependencies belong only in `requires`, `writes` and `resources` (section 3).

A required merge gate whose producer contract/evidence is unavailable remains blocked and makes the owning card non-ready. Do not repeat a known-impossible verifier to reconfirm that absence, substitute a fabricated internal adapter/mock as proof, or expand this package to implement an outside producer. If a contract appears after preparation, reconcile its actual evidence before resuming the dependent work. A prepared later-phase procedure may remain pending under its existing authority and handoff rules. Keep already independent prepared work and stable IDs available for scheduling; a partial package still cannot be declared prepared.

### 3. Reconcile the step index

`spec.md` is canonical. Rewrite `spec-steps.json` to contain exactly one entry per final implementation step, in ascending order, using the current strict step-index schema. Each entry's number, name, description, difficulty, visual-design flag, `strategies` array, and evidence array must match the Markdown step. Run the parallel strategy-selection pass if any step lacks `Strategies:` — idempotently seed shared Strategy Plays (`node "$tooling_root/scripts/brain/cli.mjs" seed-strategy-plays --shared`), match every step against `node "$tooling_root/scripts/brain/cli.mjs" strategy-plays`, and stamp `"strategies": []` (`Strategies: none`) on pure UI/layout/copy/dashboard/template/routing steps or `1–2` matching play IDs on contract/state/allowlist steps so `steps lint` reports zero `step-strategies-missing` advisories. The top-level `spec` path must be the package-relative `spec.md`. With several targets, every entry carries `repository`, the id of the target (`locations.targets[].id`) whose worktree the step changes.

#### Emit the wave contract

Copy each step's `Requires:`, `Writes:`, optional `Provides:` / `Consumes:`, and `Resources:` into the index. When steps share cross-step module, API, or data contracts, declare each seam once in `spec-steps.json`'s top-level `contracts` table (`path`, `symbols`, `shape`, optional `test`, `external`, `stateful`) and list matching IDs in `provides` / `consumes` (`Provides:` / `Consumes:` in `spec.md`). Derive the dependency graph and run the lock-and-key port checker with `steps lint`, never by hand; resolve all `contract-*` advisories (`contract-undeclared`, `contract-unmatched-consumer`, `contract-duplicate-provider`, `contract-missing-requires`, `contract-cycle`, `contract-write-mismatch`) before finishing preparation. Change graph shape only by restructuring steps per [Skeleton-First Wave Planning](../SKILL.md#skeleton-first-wave-planning) and [Shape the dependency graph](../SKILL.md#shape-the-dependency-graph); never remove a real requirement to widen it. Under Skeleton-First Wave Planning, every Wave-2 step declares `Requires: 1` only and disjoint `Writes:` (Step 1 is an ordered ancestor, so its stub writes never trigger `wave-overlap-serialization-advisory`), yielding a 3-layer fixed-wave plan with `longest_chain <= 3`. Declared write overlaps leave `requires` intact: a fixed-wave plan keeps same-layer siblings concurrent in isolated workspaces and reconciles them with syntax-aware merge, while a plan with layer slack runs as an execution group where `heldByOpenWrites` can serialize unordered overlapping writes, which `steps lint` reflects in `waves`, `serialized_overlaps`, `max_wave_width` and its `wave-overlap-serialization-advisory` listing unordered overlapping pairs and naming each contended path; do not report serialized overlap pairs as running concurrently. Do not add `Requires:` or exclusive `Resources:` solely for a shared file. Write gate commands relative to the target checkout. Prefer inheriting repository setup from the repository's `.agents/environment.yaml` (omitting `setup` in `spec-steps.json` so all packages share one environment identity); declare per-target `setup` only when the repository has no environment file, as `"none"` or `{command, lockfiles, manifests?, base?, environment, toolchain?}`. Name every file the install reads in `manifests` (`package.json` for `package-lock.json`, `mix.exs` and `config/*.exs` for `mix.lock`, `.tool-versions`, `.npmrc`, and any literal `uv run --script` entrypoint) and confirm each exists at the base. Express planned dependency additions, updates or removals as a top-level `dependency_changes` entry with a package-relative manifest patch rather than an implementation step; end preparation by running `node "$tooling_root/scripts/spec-environment/cli.mjs" prepare <package_ref> --target <id> --route <route>` for each target on its assigned route so the package environment (`PS/runtime/environment/<target>.json`) is prebuilt before implementation begins (Waves and steps never run setup). When a gate loads a dependency only once a request arrives (a file watcher, a driver), name it in the owning card's `Setup and Hazards`, because its absence surfaces as a failing request, not a startup error. Write package-local evidence commands so they resolve the package directory at run time through `spec-location check`, and never embed an author-machine absolute path.

Reconcile `evidence-plan.json` against the corrected spec. Preserve stable identifiers where their meaning survives. Correct posture, context path, claim/hypothesis/gate mappings, claim `priority` and `fallback`, phase, required flag, command,
artifact, environment, effects, authority, independence and owner-step fields. Recalibrate in either
direction from sourced facts. Replace costly gates with equivalent safe proof or remove demonstrably
inapplicable obligations, recording why coverage remains sufficient. A genuine missing verifier
requires the smallest sufficient local solution or an explicit phase-specific gap, never invented
production operations. A prepared later-phase procedure may remain pending without blocking merge.
Write each merge gate's `command` as the same executable recipe its owning card lists under
`verification.commands`, and nothing more: the runtime executes it literally at base preflight,
repair sealing, and wave stage gates. Every merge gate `command` and merge-step card
`verification.commands` must parse cleanly with `bash -n`, with no prose tails or narrative
sentences (put inspection notes in `description`, `independence`, or card cases), no
`zsh`-unsafe `status=...` variable assignment (use `rc=$?`), and no bare `! rg` / `! grep`
absence check (use `rg -n "<retired text>" <file>; test $? -eq 1`, because `! rg ...` also
passes when the file is missing or the search errors); both `validate-evidence-plan.mjs` and
`steps verify` (`card-command-contract`) enforce this contract. Optional `gate.basePreflight`
(`{ mode: "run" | "smoke" | "skip", command?, timeout?, reason? }`; `command` required iff
`smoke`, `reason` required iff `skip`, `timeout` integer `1..600`, unknown keys rejected)
overrides automatic base-commit preflight classification. Declare `basePreflight` (`smoke` <= 25 s or `skip` with a reason) whenever a required merge gate either (a) selects a named case/pattern/scenario (`--case`, `--scenario`, `--only`, `-k`, `--test-name-pattern`) absent from an existing step-modified harness/test file at `base_commit` (`gate-base-preflight-case`), or (b) declares `timeout > 25` or an explicit shell `timeout <N>s` > 25 s (`gate-base-preflight-timeout`, matching the 25 s base-preflight budget ceiling). When 2+ steps share one test file, scope intermediate step gates with stable runner tags/patterns (`@tag :<step_tag>` + `mix test --only <step_tag> <file>`, `--test-name-pattern`, `-k`) paired with `basePreflight` (`skip`/`smoke`) instead of repeating the unfiltered file (`gate-shared-unfiltered-test-file` warning) or using brittle `path:line` selectors; leave full-file runs to a single final integration step or CI.
The runtime passes a merge gate only when its command exits 0. Write the command so that status
decides the claim: match the content the claim requires, not a label the step may rename. Card prose cannot exempt part of a command: a
check with cases known to fail at the base enters a gate only as a selection that passes there,
and the excluded cases are reported separately. Before finalizing a required gate's `command`,
resolve the static relative imports of every named test file at `base_commit`; if any named or
transitively imported existing test suite is unmodified by all steps, either run the exact full
`gate.command` at `base_commit` (after declared `setup`) in the target execution environment —
listing any kept unmodified transitive suites in the owning card's `verification.test_files` and
recording the baseline pass — or narrow `gate.command` to a passing selection with excluded
base-failing cases reported separately (or replace umbrella barrel files with focused seam suites;
if the step modifies the importing umbrella file specifically to remove the unmodified suite's
import, name the removed suite import in the step card or `spec-prepare.md`);
if the execution host differs from the planning host and cannot run during preparation, record the
target environment explicitly in `EV-*.environment` as `unverified at preparation` so the step
owner checks `base_commit` on failure and reports an unverified-environment failure via a
`gate-fails-at-base` blocker checkpoint rather than treating it as a step regression. When a
verified required gate honestly exceeds the default 600-second runner timeout, declare an integer
`timeout` (`1..3600` seconds) on that gate in `evidence-plan.json` so a gate run with `bash`
on the committed HEAD with a clean tree still counts. When a merge gate spawns a contained
wave/systemd user service, mounts a `bwrap` or user namespace, or requires a host-visible checkout
path from a host service, set `"executionBoundary": "host-checkout"` on that gate in `evidence-plan.json`
(default `"member"` when omitted) so the runtime routes the step directly to serial `coordinator-owned`
delivery on the host checkout instead of an overlay member. When a gate or card verification command
runs at the checkout root (`cwd === ""`) and invokes `node` with `--import`, `--require`, or `-r` on a
bare package specifier declared only in a nested `<nestedDir>/package.json` manifest, run `node` from
that package directory (`(cd <nestedDir> && node ...)`) or pass an explicit path
(`--import ./<nestedDir>/node_modules/...`) so fresh integration worktrees resolve the loader
(`gate-nested-resolution`). When a gate or card command runs bare `node`, describe the execution
boundary or minimum constraint (`"Local Node test runner..."` or `"Node >= 22..."`) in
`EV-*.environment` and card `Evidence:` lines rather than an unpinned planning-host `node -v` major
version unless pinned in `.nvmrc`, `.node-version`, `.tool-versions`, `mise.toml`, `.mise.toml`, or
root `package.json` `engines.node` (`unpinned-runtime-version`). Ensure every harness or test file owned
by another step that a card's commands or `verification.test_files` reference (when absent at
`base_commit`) is covered by `requires` (`card-command-dependency`). Never bundle an unverified neighbor suite
into a step's required merge gate when a focused test of the changed seam proves the claim, and
never author a `git diff --name-only` gate to re-enforce step `Writes` (runtime write attribution
tracks scope without blocking lawful reviewed test-hygiene repairs or forcing `evidence-plan.json` edits).
Keep package-local verifier scripts and their fixture files together in `evidence/verifier/`. The runtime binds that tree to receipts when the gate invokes a script under the resolved package path. For other package inputs, list each file or input directory in the gate’s `packageInputs` array using package-relative paths. Write reports and caches outside input directories.

Every `gate.command` in `evidence-plan.json` must leave tracked checkout files clean
(a gate that modifies tracked files while it runs does not count for a required gate): any
step that modifies inputs to a tracked generated artifact and runs a gate that rebuilds or serves
it must declare those tracked generated paths in `writes` and commit them before the gate run, and
neither `gate.command` nor `gate.effects` may instruct restoring or reverting tracked/generated
files after building (`validate-evidence-plan.mjs` refuses restore-only gate recipes and prose; pass
an explicit untracked/`$ADJACENT_RUN_CACHE` scratch output path when a scratch build is intended).

When a prerequisite step writes a journey, capture recipe, or fixture that a later required
browser or capture gate uses, give the producing step a required merge gate for a focused
smoke check of that input. Use a test or browser check with a command that names its
executable runner input. Name the changed verification inputs in each relevant card's
`verification.test_files`, including inputs the runner loads indirectly, and list the exact
required command on the producer card. Exercise the new harness behavior the producer can
run. For a capture recipe, launch the real fixture and browser and drive each new entry through its actions to its settle selector. If the body it needs only exists later, give that step the recipe. Keep the consumer's
full journey on its original owner step. Use a focused passing selection when unrelated
existing harness tests fail at the base. A declared test author records the intended
missing-behavior failure through the existing authored-gate procedure and owns the
passing harness smoke separately.

When a final composed browser journey checks behavior owned by a prerequisite, give the
first step that delivers the behavior a focused browser-journey gate for the same claim.
Drive the actual transition, such as reloading the page with a saved draft or closing a dialog
and observing where focus returns. Keep the producer's focused tests and the full final
journey. If the transition cannot run at the producer boundary, move the minimal runnable
route into that slice or assign the transition to the first slice that can exercise it before
other steps rely on it. Check existing transitions at the pinned base during preparation
so a baseline failure has an owner before the final journey runs.
`steps verify` checks named reload and dialog-close criteria when a producer gate and
a downstream browser journey cover the same criterion, claim, and failure hypothesis.

The Home and Spec page browser fixtures load the runtime watcher from
`pi/extensions/spec-runtime`. Install that tree in the target checkout alongside the
frontend, and declare its package lockfile and manifest in setup. Package verification
requires that lockfile and a checkout-local npm install in setup for the known fixture
and browser check entrypoints.

Run `node "$tooling_root/skills/spec-work-tour/scripts/validate-evidence-plan.mjs" <path>` once after final reconciliation. Any structural or traceability failure blocks publication.

### 4. Derive prose guardrails and invariants

Walk Architecture, Notes, and Implementation Steps for normative statements that constrain ownership, placement, layering, negative boundaries, or licensed deviations from precedent. A reuse decision that names an existing symbol as the owner of a behavior is an ownership constraint. Do not restate acceptance criteria that tests already own and do not invent constraints. Only `observed` risks and sourced requirements produce entries; a `design-enforced` risk is cited by its mechanism in the existing entry or step, and a `hypothetical` one (see the spec's `Accepted risks`) never becomes a guardrail or invariant.

When at least one implementation guardrail exists, atomically write `criteria.md` with:

- The package-relative spec source path (`spec.md`).
- One stable heading per property.
- A `Statement:` field containing the implementation property in prose.
- A `Source:` field quoting or precisely locating the normative spec sentence.
- An `Applies to:` field classifying the property as `establish: step <N>`, `preserve: <steps>`, or `final completion`; combine classifications when needed.

`criteria.md` is implementer guidance, not an audit program. A final-completion property is not a demand that every intermediate step establish it; a named later step is a handoff, not a reason for the current worker to ask permission. It must contain no shell commands, grep recipes, expected search-hit sets, executable verdict instructions, audit modes, or audit result schema.

When cross-step or cross-phase ownership constraints exist, atomically update `invariants.md`. Keep established live entries, append new entries with their source and establishing step/phase, and retain a superseded entry only when a later spec explicitly licenses its replacement. Preparation and final review consume only live, non-superseded entries.

If no criteria or invariants apply, ensure the corresponding artifact is absent. Removal happens before subspec planning so the final file set is unambiguous.

When `design-models.json` applies (stateful lifecycles / `stateful: true` contracts, multi-entity invariants, or cross-module/cross-service flows), finalize its 1–2 selected views (`schema_version: 1`, `ephemeral: true`) alongside `spec-steps.json` and run `node "$tooling_root/scripts/spec-observe/cli.mjs" steps lint <package ref>` before finalizing cards so repo grounding (`design-model-missing-file`, `design-model-missing-symbol`), state-machine completeness, and step references pass with `0` `design-model-*` advisories. **Never paste full design models into prose step cards** — `context-pack.mjs` projects each step's bounded `<= 4,000`-char `## Design Model Slice` at Turn 1. Remove `design-models.json` if re-planning removes the risk that motivated it.

### 5. Write difficulty-routed execution cards

Use each `spec-steps.json` entry's existing `difficulty` as the default preparation budget. Process the steps in ascending order in the same preparation invocation and write one canonical `step-<NNN>-subspec.md` execution card per step:

| Difficulty | Grounding budget | Card depth |
|---|---|---|
| `easy` | Verify named paths, modified public shapes, and an exact focused command. Do not survey callers. Use the bounded Reuse lookup for a missing target or unresolved ownership of a new helper, shared value, or component. | Minimal |
| `medium` | Read named symbols, their immediate integration seam, and the existing target test or nearest test file. | Grounded |
| `hard` | Inspect the relevant cross-module contracts, consequential callers/callees, and test architecture. | Detailed |

Apply [Outcome-oriented step contracts](outcome-contract.md) (**Hard Shell, Soft Center**) (and [Compact Single-Pass Planning Path](compact-single-pass.md) when `Planning mode: compact-single-pass` applies). A ready card **inlines its own compact Hard Shell** directly in `### Outcome` / `### Constraints` (exploiting primacy bias) and deletes **Soft Center** implementation recipes while keeping every existing machine block (`planning: version: 2`, `verification:`, `### Targets`, `### Decisions`, `### Setup and Hazards`, footer) intact. In compact single-pass mode, still inline the step's own compact Hard-Shell rows while referencing `spec.md` Shared Contracts (`Parent contract: spec.md:<line> "<verbatim excerpt>"`) and `context.md` rather than repeating architecture or context prose across cards.

- **Inline Hard Shell front-load (`### Outcome` / `### Constraints`).** Inline every boundary fact owned by this step directly in the card (exact exported signatures & parameter shapes/defaults; 2-column Error / Refusal Code Matrix + failure atomicity; per-state return/projection shapes & `null`-vs-omitted-vs-`[]` + row-list vs. summary-count rules; strict `>` vs. `>=` inequalities & sort order; observable security/trust-boundary invariants; each tested detail stated explicitly, with its worked example in `verification.cases` — see [Outcome-oriented step contracts](outcome-contract.md)). **Never replace a card's Hard Shell with a hyperlink such as `"see spec.md#..."`**, and obey the **Anti-Hallucination Hard-Shell Guardrail** (pin exact paths, subpaths, keys, or closed enums only when sourced from existing repo code, the proposal/requirements, or this package's own Step-1 contract tests). Never paste full `design-models.json` views into prose cards (`context-pack.mjs` automatically injects `## Contract Bundle` with live `exportsOfFile` signatures and bounded `## Design Model Slice` at Turn 1). Never paraphrase binding parent contracts across `verification.cases` and `### Constraints`: when restating a binding contract from `spec.md` (`Shared Contracts` or `AC-*`), include `Parent contract: spec.md:<line> "<verbatim excerpt>"` in `### Constraints` starting on the cited line (complete criterion and line range if multiline). Preserve required vs. optional fields verbatim, and preserve error-only vs. response-wide redaction scope (`card-contract-contradiction`) — never broaden an error/log-scoped prohibition into an unscoped response-wide prohibition (update `spec.md` first — or return `needs-spec-correction` from a delegated leaf — if the contract itself needs to change).
- **Soft Center deletion pass (before finalizing each card).** Delete private helper names/decomposition, line-number edit choreography, test-factoring/fixture recipes, inner-loop test-filtering/pacing micromanagement, and generic language idioms unless a sourced constraint requires them.
When a UI case treats absence or removal differently from denial, unknown state or a normalized fallback, trace both inputs through the actual producer at the prepared revision. Record “State distinction: `path` supplies `symbol` via `producer expression` …” with the outcomes and whether the membership check precedes normalization. Trace both real inputs through every helper, including inferred or injected catalog entries. An injected identifier that always appears known cannot prove catalog membership. If the producer cannot express the distinction, record “State distinction: adapt `path` …”, include the owner in writes or assign the producer change to a prerequisite. Resolve an excluded owner before declaring readiness.

- **Published contracts.** For symbols another step, an external consumer or a pre-authored
  test imports — and **always** on a Layer-1 Skeleton-First contract step (Step 1) — list exact export identifiers (path, named/default export, shapes, constants)
  under `Published contracts:`; consumers' `Consumed contracts:` symbols must appear there
  (`card-consumed-published`). Private helpers and unconsumed steps need no block.
- **Consumed contracts.** Name prerequisite APIs and their behavior/owning step (in Skeleton-First Wave 2, cite Step 1's published types/signatures/stubs; in Layer 3, cite the finished Wave-2 modules), ensuring every
  step cited in `Consumed contracts:` is reachable through the step's `requires`
  (`card-consumed-requires`) and every consumed signature is grounded against `base_commit` or
  the producer step's card (add prerequisite `requires` or host `writes` when extending a
  producer signature rather than assuming unbuilt parameters). Compare
  with dispatch-time facts; compatible as-built shapes may adapt, but a producer violating
  accepted behavior is a prerequisite defect, not a reason to weaken the consumer.
- **Verification cases.** State concrete conditions and observable results, including
  important failure outcomes. Each worked example the Hard Shell requires is a case: input →
  exact expected output, the refusal case where one exists, and the named near-miss where a
  credible one exists. Before authoring `verification.cases`, inspect actual pre-step
  exported symbols, enum/constant values (object vs. scalar), and real upstream producer
  shapes in the repository instead of guessing literals from prose; scope examples strictly
  to exports and paths owned by this step while covering every row, kind, or situation of
  any spec table the card explicitly points to; include one stateful re-entry case
  (`call → mutate/delete/rebind → call again`) when discovery, persistence, caching,
  replacement, deletion, or rebinding is in scope; and run a dual-reading precision check so
  every example holds under any valid implementation (complete mocks, neutral mock callback
  boundaries, disjunctive clauses honored, standard ASCII interior invalid inputs, no
  unstated normalization demands). A required gate or the owner's tests must run every such case.
  After the card is final, write its worked examples to
  `<package_dir>/verification-cases/step-<NNN>.test.<ext>` and check the file against the
  pre-step checkout, as [Executable worked examples](outcome-contract.md#executable-worked-examples) defines.
  A case can exercise one output. If it restates a rule for a group of outputs, keep every member or reference the criterion directly. For an omitted
  input that inherits a default, give the value it inherits in the example. When a gate
  scope changes, update the owning card's executable commands and concrete cases from the
  approved decision, including during card refresh. Keep any separately owned coverage.
  Keep each `spec.md`-required or non-empty field required. Check each enumerated result
  against its exact condition row in the parent
  table, including adjacent cases with different outcomes. When Decisions needs that
  outcome, use a `Parent contract: spec.md:<line> "<verbatim row>"` reference in Decisions
  without rewriting the condition or result. Name a production boundary where the claim requires it.
  The implementer chooses assertions, fixtures and case organization. Retain independently
  authored gates and applicable existing evidence; presentation uses inspected captures.
- **Context.** Supply useful source pointers and non-obvious hazards. Label recommendations
  as such; omit a routine edit sequence. Outcome tables remain binding behavior.
- **Write set.** Targets names planned writes for scheduling, not an exhaustive edit recipe.

The parent writes every card, `hard` ones included, and is the only writer of shared artifacts. A card that adds a path to edit also adds it to that step's `writes` in
`spec-steps.json`: dispatch enforces the index, so an owner stops at startup on any mismatch.
When a target is large, identify its existing ownership boundary and any binding
maintainability constraint. Let the implementer choose private splits within that boundary.
A `hard` label does not require a particular first test or boundary-by-boundary edit packets.
Retain the chosen test-first discipline and any genuine ordering/dependency constraint;
leave test design and coherent edit batching to the owner.

Deepen any card only when repository evidence exposes a missing target, new public or ownership boundary, ambiguous acceptance behavior, unavailable focused verifier, architecture conflict, concurrency or migration risk, destructive data change, security boundary, or uncertain external runtime contract. These are the escalation triggers: resolve them yourself first, and dispatch a `spec-subspec-write` leaf for one step only when one remains unresolved (see Exceptional Deep-Planning Fallback).

Visual grounding is required independently of difficulty. For every `Visual: yes` card,
inspect the resolved reference or production precedent, the actual production surface,
applicable design rules, the design-system primitives/tokens it should reuse, and the
existing Playwright configuration or nearest Playwright test. This is a bounded visual
handoff, not permission for a broad UI survey.

#### Bind runtime work to the requested composition boundary

For a library-only deliverable, its public exported entrypoint is the runtime composition; do not
require an unrelated consuming application. Apply the shared deliverable-boundary rule.

When a step's own objective or acceptance coverage promises runtime- or user-observable behavior through a controller, provider, command, service, or adapter, use the named targets and immediate integration seam already required by the difficulty budget to identify:

```txt
Production wiring: <runtime entrypoint or composition owner path/symbol>
Concrete adapter: <production implementation path/symbol for internal injected interfaces | none — direct production call>
```

Place these lines in `Targets`. Do not add a repository survey merely to populate them. Dependency injection may replace true external boundaries such as an editor/runtime API, process spawning, filesystem, clock, or network. It does not make a test-only internal interface a production implementation. Every required internal injected interface must have an existing concrete adapter or a named adapter target in the same step.

Include at least one focused verification case that traverses the real production composition through the concrete adapter to an observable result, while faking only the final external boundary. When a host wires multiple callbacks, factories, or branch-specific adapters into a module, the composition test through the real host wiring must exercise each distinct wired callback or adapter seam — do not smoke only one branch through the host while isolated unit fixtures test the remaining branches with callbacks omitted or stubbed. If the entrypoint, adapter, or downstream command/API contract required by this step is absent and the prepared step does not own its addition, correct the spec/step targets or return a non-ready verdict. A deliberately library-only precursor may defer wiring only when its own acceptance coverage is non-runtime and a named later step explicitly owns the integration; never use that exception for a step that itself promises reachable behavior.

#### Prepare focused risk cases

For every medium or hard card, add these two lines to `Setup and Hazards` using only the spec, guardrails, invariants, targets, and repository context already read for that card:

```txt
Risk lenses: <comma-separated labels | none>
Live invariants: <comma-separated invariant IDs | none>
```

Use only applicable labels from this fixed vocabulary:

- `persistence-integrity`
- `atomic-publication`
- `concurrency`
- `lease-or-refcount`
- `idempotency`
- `cancellation`
- `resource-budget`
- `progress-observer`
- `filesystem-snapshot`
- `cross-step-contract`
- `external-runtime`
- `security-boundary`

List only live invariants that the step establishes, consumes, or can violate through its named targets. Do not perform extra repository surveying, add commands, or expand a full adversarial boundary matrix merely to populate these lines. Turn credible risks into concrete cases and sufficient focused commands in the card's verification block, using the already-grounded behavior and invariants. Reuse cases that cover multiple obligations; do not add one test per label. Labels identify prepared risks and do not trigger routine execution-time expansion. Use `none` when no label or invariant applies.

When a step can violate a live invariant that an earlier step established, add the
establishing gate's existing focused case to this card's verification commands; do not
write a new test for it: an invariant checked only where it was established is broken later by edits to the same code and surfaces in an unrelated step's review.

Apply the shared Verification Scheduling And Deadlines policy when assigning commands.
Choose the strategy to fit the change. Cards retain exact focused commands and cases,
with execution stages in Setup: useful unit feedback for concrete implementation decisions/debugging,
focused integration
checks when a concrete acceptance/debugging decision needs them, and broad suites in
configured CI on authorized pushed checkpoints and final HEAD. Without CI, broad testing
is operator-managed outside agent evidence; do not make it a local-suite or completion gate.
Name each integration case's distinct boundary failure; keep rule permutations in unit tests
unless the boundary affects them. Include smoke procedures only for missing runtime evidence
and preserve visual observations. EV owners produce test sources, focused results, and remaining
handoffs; branch review consolidates valid focused/CI results and executes outstanding
focused checks. Preserve exact CI command ownership and final-revision binding.
Do not create an implementation step solely to repeat those checks.

Read the strict card schema and strategy/command guidance in
[spec-subspec-write](../../spec-subspec-write/SKILL.md) before writing cards; reading its
contract does not require delegation. Every card must contain strict `planning` and
`verification` blocks matching that contract. The parent validates step numbers, filenames, concrete targets, focused commands, and observable cases mechanically. It does not create a second prose copy of the verification contract or semantically re-judge an equivalent planner's work.

When a step carries an `Evidence:` tag in `spec.md`, add one line per owned EV item to `Targets`:

```txt
Evidence: EV-<n> — rejects FH-<n> for CL-<n> — <exact command/procedure> — <environment> — <artifact path> — proof boundary: <honest limit>
```

Each Layer-1 skeleton / test-authoring step's card (`Complexity: hard`) lists its own passing lightweight smoke/typecheck/import gate as `Evidence: EV-<n> — ...` (`ownerStep: 1`, when publishing a contract skeleton) AND lists every authored Wave-2 contract gate (`authorStep: 1`) as `Authors: EV-<n> — <dedicated test path> → step <owner>` in `Targets`,
with the test files and new-entrypoint contract stubs as ordinary targets (never replacing existing working implementations with stubs). Its `verification.strategy` is
`test-first`; its commands include its own passing smoke/typecheck gate plus the authored gate commands, and its cases verify that the skeleton loads cleanly and distinguish expected assertion/unimplemented failures from syntax/import/typecheck errors and retained passing regressions. Each Wave-2 owner card keeps its `Evidence:` line for its authored gate (with a dedicated test file or isolated command selector so it never runs another Wave-2 step's failing stubs), uses
`test-first`, names its authored test files in `test_files`, states that the contract tests exist from Step 1, and focuses on replacing its stubs with working logic.
Keep each author in the same repository as its owners. Split independent groups to avoid
unnecessary prerequisites. Record the reason for Skeleton-First or separate test authorship (or any escape hatch such as commit hooks rejecting failing tests) in `spec-prepare.md`, and preserve already passing behavior when preparing changed tests.

Committed evidence such as integration tests also appears as ordinary targets; non-committed artifacts (QA walkthrough, screenshots, dry-run logs, benchmark output) name their destination under `evidence/` in the package (package-relative). Never plan caches, virtualenvs, dependency installs, bytecode or app-data copies under `evidence/`; a gate's mutable data uses a unique child of `$ADJACENT_RUN_CACHE`. In a package with several targets, write a committed path as `<repo id>:<path>` and give each card's `Targets` files the same form. A gate `artifact` in a new plan follows the same rule in every package: a bare `evidence/...` path is a package file outside the checkout and Git; write a gate artifact that must be committed in the checkout as `<repo id>:<path>`, and state beside it that the file records the gate's measured commit, is committed before the gate runs, is not rewritten by the gate command, and contains neither its own commit id nor the receipt id. A plan prepared earlier with a bare path that exists only in the checkout still resolves there. Never write the same bare path as both a package report and a committed file. Each card repeats the gate's phase, required flag, command, actual target/environment, effects,
authority source, rejected failure and proof boundary. Later-phase gates require a procedure and
handoff. Identify safe isolated pre-deploy checks separately from operations awaiting release or
authority; keep only unexecuted gates pending. Verify merge commands cannot accidentally target live
resources through environment files, setup/teardown or app startup. Do not invent evidence obligations the spec does not own.

Write Targets as grounded starting points and ownership references, never as an exhaustive file or permission whitelist. Include Outcome and Constraints; use optional Implementation Notes only for useful facts, recommendations or necessary ordering constraints. State in `Setup and Hazards` which criteria the step should establish now, preserve for later work, or may satisfy early even when another step was expected to own them. Treat applicable, authorized prepared verification as the execution plan. The implementation worker adds investigation or checks when actual code, a failure, or a material departure exposes a specific acceptance gap; it names that gap briefly. Do not routinely repeat architecture analysis or expand checks because a label is present.

For every `Visual: yes` card, include one of these exact lines in `Targets` (one line per
screen when the step groups several screens):

```txt
Visual reference: <prototype-or-visual-references>/<entry-file>
Visual reference: none
```

For a design package screen the line is the step's `Design reference:` line from `spec.md`,
and a screen with a design delta adds its `Design delta: design:<workspace>/<design>/diffs/NN-<id>.md against step M`
line beside it, copied exactly from the step.

Use `none` only when preparation found no prototype or reference design. Before implementing
visual changes, inspect the reference or named production precedent. For non-prototype visual
steps, this observation does not prescribe an edit sequence; full-screen HTML prototype steps
follow the two-pass layout sequence below.

After `Targets` and before any optional `Implementation Notes`, add this compact conditional section:

```markdown
### Visual Implementation Brief

Relevant reference: <page/route plus visible heading, stable selector, states, and interactions | none>
Reference authority: <what must match, the shell included; the prototype-only fixtures and dependencies to ignore; a shell difference only when a recorded design deviation or spec decision names it>
Base view: <member or step that implemented it, route/component | none>
Production surface: <route and component path/symbol>
Reuse: <existing components, tokens, and closest production precedent>
Behavior mapping: <prototype fixtures/interactions to real data, state, actions, and focus behavior>
UX obligations: <relevant loading/empty/error/partial states, feedback, keyboard/a11y, and responsive behavior>
Viewports: <named viewport sizes that expose the intended layout>
Playwright plan: <existing config/test, server or Storybook target, route/fixture, selectors, and screenshot paths>
Layout pass: <HTML prototype (non-delta) only: top regions to build before detail, in order, from `ui-refine.sh pipeline map`>
Layout check: <HTML prototype (non-delta) only: `"$HOME/.agents/scripts/ui-refinement/ui-refine.sh" pipeline match --proto design:<ws>/<slug>/<screen> --build <route URL> --viewport <WxH> --out "$ADJACENT_RUN_SCRATCH/match" --fail` (or `spec:<ws>/<pkg>/<file>`, plus any `--storage-state`/`--wait-for`/`--ignore`; or `deferred to step <N>` for a partial-screen/component step)>
```

Make every value concrete and step-specific; use `none` only when the item genuinely does
not apply. Storybook may provide the rendered target, but Playwright must drive it and
capture screenshots. The Playwright plan must use the smallest representative states and
viewports and must support rendering both the reference and production UI when the
reference is executable. Include the capture command in the strict verification block;
include a Playwright test file only for behavior a capture cannot establish, naming that
behavior. Non-visual cards omit the section. On a card with a `Design delta:` line,
`Base view` names the member or step that implemented the base view and its route and
component, and `Reference authority` names that base view as implemented and states that
the step owns the delta's hunks and the preservation of everything outside them; other
cards set `Base view: none`. The base screen is cited only through `Base view` and the
`Design delta:` line, never as a `Design reference:` line of the card: that line would claim
another member's screen and fail `steps coverage`.

`Reuse` names components, not intentions: each existing component by path and symbol (from
the repository's component inventory, such as `docs/ux/component-inventory.md`, or the
[ui-components](../../ui-components/SKILL.md) plan's `reuse` entries), and each shared
component this package creates (the plan's `create` entries, or a pattern repeated on two or
more screens or regions) as `create <Name> at <path>`, owned by the earliest step that needs
it. Never write bare `Reuse: none` on a prototype-backed card; if a greenfield single-screen
page genuinely has neither reusable nor repeated components, state that rationale explicitly.

When the visual reference is an HTML prototype (a `Design reference:` line or an `.html`
`Visual reference:`) and the card has no `Design delta:` line, also fill `Layout pass` and
`Layout check`. Run `ui-refine.sh pipeline map --proto <portable ref> --out <scratch>/map`
during preparation and list the top regions from `regions.json` in `Layout pass`. Write
`Layout check` with a portable `--proto` (`design:<ws>/<slug>/<screen>` or
`spec:<ws>/<pkg>/<file>`, never a machine-local path) and `--fail`, or `deferred to step <N>`
when an earlier partial-screen/component step hands full-screen verification to a later
`Visual: yes` step (see [Layout pass from an HTML
prototype](../../spec-step-run/references/visual-verification.md#layout-pass-from-an-html-prototype)).
`Design delta:` and non-HTML visual cards omit both fields. `spec-observe steps verify` enforces this.

#### Matched prototype scenarios

For prototype-driven work, use these existing fields to carry the matched scenario rather
than creating another planning artifact. `Reference authority` names owned visual regions,
including shell regions. Design parity at package end inspects each owned screen as a whole,
shell included, so `Reference authority` does not exempt shell differences by default: a
shell difference counts as a parity `deviation` only when a `design.json` deviation or a
spec decision records it, and is otherwise a `defect`. `Behavior mapping` names authoritative data sources and unresolved
relationships; sample identifiers and counts are not product constants. `Playwright plan`
names the scenario/fixture reference, identity, relevant clock/theme/initial state, bounded
readiness and cleanup. Reuse deterministic fixtures or the existing frozen-data lifecycle
proportionally. Include changed-data or post-action inspection when dynamic facts or state
indicators are part of the change (for example new IDs, nullable fields or a non-default sort),
and plan `uishot` + `see` captures for transient interaction states that have no standalone
URL for `Layout check`. For an explicit fold or viewport bound, set the screenshot gate’s `viewportBounds` entries with a unique `id`, target `capture:` reference in `capture`, CSS `width` and `height`, device `pixelRatio` (default 1) and named `edge` that must be fully visible in the native-size crop. The owner records the inspected capture and edge observation on that gate.
Do not invent missing geographic, ownership or count relationships to match a prototype;
route material gaps through the existing planning verdict/decision process.

When writing a card exposes independent objectives or unresolved consequential design
choices, revise the step decomposition first. During normal grounding, combine adjacent
`Visual: yes` screens that meet the entrypoint's existing up-to-three-screen grouping
rule. Split a screen back out when grounding shows it no longer meets that rule, for
example because it adds logic, params, a presentation rule, a fixture, a component owner,
or a behavioral test, or needs different component/CSS owner files or frozen inputs. Preserve each screen's
acceptance criteria, design references and digests, EV items and independently runnable
gates, plus real prerequisites, writes and resources. Update the spec, index and EV ownership,
then regenerate cards affected by changed step boundaries or requirements. Preserve
stable AC/CL/FH/EV identifiers where meaning survives. For an unimplemented re-plan,
remove obsolete canonical `step-<NNN>-subspec.md` files only after preserving the prior
planning snapshot; never remove execution learnings or evidence. Retain unchanged cards when their targets and requirements still apply.

Correct locally resolvable problems directly. Accumulate spec corrections discovered while producing cards, update the spec/index/guardrails once, then regenerate only cards whose inputs or required behavior changed. A missing field or stale private symbol is a repair, not a blocker.

A fallback leaf must return a compact card or identify the exact genuine blocker; the parent still owns all shared artifacts. A product decision the cards expose is resolved in this invocation under spec-write's Autonomous Work And Consequential Decisions, with its `decisions.md` entry, and preparation continues. Stop without publishing only for a stop-list decision, an unavailable dependency, or an irreconcilable spec/repository contract that cannot be resolved from local evidence.

#### Refine complexity once from prepared facts

Refine `Complexity:` and the index `difficulty` together from the grounded facts already gathered, never lowering a tier while concrete consequential judgment remains (genuine medium/hard uncertainty favors hard). Jev `step-difficulty` is disabled by default (opt-in only via `--enable-jev` / `SPEC_ENABLE_JEV=1`).

### 6. Validate the complete package

After the last write to `context.md`, `spec.md`, or any `step-<NNN>-subspec.md`, run `node "$tooling_root/scripts/spec-location/cli.mjs" stamp <package ref>` so every file carries the generated Locations block. Never hand-edit that block between the `spec-location:begin` and `spec-location:end` markers.

After the stamp, run `node "$tooling_root/scripts/spec-observe/cli.mjs" steps verify <package ref>` and fix every finding it reports, then rerun until it reports `ok: true`. Its findings include every question left for someone else (an open-questions section in the spec or the report, a critique decision with no entry in `decisions.md`, a `decision-required.md` that names no outside authority, a `decisions.md` entry with no Choice or `Check:` line); each is cleared by resolving the decision, not by rewording the section. It checks structure only (the index, coverage and evidence-plan checks; `spec.md` tags and footer against `spec-steps.json`; `compact-planning-mode` eligibility when `Planning mode: compact-single-pass` is declared — rejecting multi-target, `high`/`critical` risk, `irreversible` posture, or conflicting mode lines; evidence ownership; unmodified transitive gate-import checks (`gate-transitive-imports`), checkout-root nested Node loader checks (`gate-nested-resolution`), and unpinned runtime-version claims (`unpinned-runtime-version`); one ready card per step with its planning and verification blocks, command/test-file producer `requires` checks (`card-command-dependency`), `Consumed contracts:` reachability (`card-consumed-requires`), `Parent contract:` anchors, contract-weakening and redaction-contradiction checks (`card-contract-weakening`, `card-contract-contradiction`), restore-only generated-output checks (`card-generated-restore`), merge-gate command contract checks (`card-command-contract`), risk, visual, evidence, targets and footer lines; `criteria.md` and `decision-required.md` shape; a `spec-prepare.md` outcome the dashboard can read). A clean result is not readiness: do not reread those items by hand, and judge the rest:

- `steps lint` reports `concurrency_ready: true` for a single-target package (reason `multiple-targets` for a multi-target one), zero `step-strategies-missing` advisories (every modern step declares `strategies: []` or `1–2` matching play IDs), zero `contract-*` port-checker advisories (`contract-undeclared`, `contract-unmatched-consumer`, `contract-duplicate-provider`, `contract-missing-requires`, `contract-cycle`, `contract-write-mismatch`), and zero unexpected `design-model-*` advisories when `design-models.json` is present.
- **Inline Hard Shell grounded & complete, Soft Center deleted:** every card inlines its own grounded Hard Shell directly under `### Outcome` / `### Constraints` (never replaced with `"see spec.md#..."`, zero ungrounded paths/closed allowlists, zero full `design-models.json` dumps) and has zero Soft Center leakage (private helper decomposition, line-number edit choreography, test/fixture recipes, inner-loop test-filtering/pacing micromanagement, or generic language idioms).
- Every verification contract has concrete focused commands and observable cases, including
  a repo-fact-grounded worked example for each tested detail (scoped to this step, covering
  every row of card-referenced spec tables, stateful re-entry where applicable, and checked
  against dual valid readings) that a gate or the owner's tests run,
  and, for a Node, Elixir or Rust checkout, an executable examples file for the step that loads
  against the pre-step checkout and fails only where the step's behavior is missing,
  applicable domain counterexamples, owning-boundary proof, and ordinary-entry behavior from
  the Engineering Decisions contract; accepted deferrals have a concrete handoff.
- When Notes moves behavior out of a test case, reconcile that disposition with the
  implementation steps, cards, and gates. Name the receiving cases and the behavior each
  must exercise, including any still-supported branch of the old case. Resolve conflicting
  directions before declaring readiness.
- Each enumerated verification case matches its exact parent table row and any reference in
  Decisions cites that same row. `card-parent-outcome` catches direct duplicate assignments
  for fields with a parent table result covered by a verification case. Compare the
  conditions and results directly when the card uses other wording.
- Each output-producing setup/verification command has applicable existing ignore rules, ignore-rule ownership in its first producing step, or an explicit isolated output location, and every `evidence-plan.json` `gate.command` leaves tracked checkout files clean (`after.dirty === false`). Check concrete paths against repository rules; command-name heuristics alone cannot establish this.
- When acceptance depends on a runtime fact, check prior lifecycle states through the
  production read path. If that path loses the fact, include its producing owner in the
  step's writes or in a named prerequisite.
- Every ready card that promises runtime- or user-observable behavior names `Production wiring` and `Concrete adapter` targets and verifies the reachable production path across each distinct host-wired callback or adapter seam.
- Every `Visual: yes` description names its user-visible surface and exact reference, and
  its `Design delta:` line when the screen has a delta, plus relevant region/states, or explicitly names the production precedent when no reference
  exists; `spec-steps.json` contains that same description. Each such card's Playwright plan is its only screenshot mechanism.
- Every claim has a failure hypothesis and a gate capable of rejecting it, and every failure hypothesis a gate that can.
- Every gate's owning card carries a concrete command, environment, artifact, independence level, rejected failure, and proof boundary, and each merge gate's `evidence-plan.json` `command` is the executable recipe the card's `verification.commands` runs, with inspection stated separately.
- `evidence-plan.json.context.path` resolves to this package's required `context.md`.
- Context sources remain current, and
  posture fits actual exposure with every increase or reduction justified; user-visible work has QA-tour output; no required gate depends on human review or manual QA; every pre-mortem item carries a disposition.
- `criteria.md` holds prose properties only: no grep recipes, expected search-hit sets or verdict instructions (`steps verify` catches shell commands only).
- The context, report, spec, index, optional criteria/invariants, and all subspecs are complete before declaring readiness.

Record each design screen the plan deliberately does not implement (superseded, merged into another screen) in `spec.md` on its own line: `Design exclusion: design:<workspace>/<design>/screens/<file> because <reason>`. A reason is required. Prose elsewhere does not count, and `steps coverage` fails on a screen with neither a card nor an exclusion. With a screen selection (`locations.designs[].screens`) only the owned screens need a card or an exclusion; screens of other members are neither carded nor excluded here.

### 7. Write the report and publish last

Atomically write `spec-prepare.md` on every run. Keep it a compact structured readiness summary rather than repeating spec prose (in compact single-pass mode, include `Planning mode: compact-single-pass`). Include:

- Spec path and whether it changed.
- Review changes and rationale, or an unchanged verdict.
- Step-index reconciliation.
- Grouped screen sets with their original-to-final step mapping, or "no qualifying groups".
- Guardrails and invariant counts.
- Evidence posture and traceability counts; EV items with owning steps, rejected failure hypotheses, commands, artifacts, and the pre-mortem disposition summary.
- One row per step with difficulty, visual-reference summary, card depth, subspec path,
  verification strategy, and focused commands.
- **Wave Compression Summary:** `steps` (step count), `longest_chain`, `max_wave_width`, `parallel_speedup_bound` (`steps / longest_chain`), `critical_path`, `fan_in`, `concurrency_ready`, `serialized_overlaps`, `contracts_summary` (when contracts are declared), `design_models_summary` (when `design-models.json` is present), any `steps lint` advisories (`wave-overlap-serialization-advisory`, `step-granularity-advisory`, `step-strategies-missing`, `contract-*`, `design-model-*`), whether Skeleton-First Wave Planning was applied (or which explicit escape hatch applied: 1–2 step / single-file change, commit hooks forbidding failing tests, or pure `Visual: yes` scope), and one line for each critical-path dependency explaining why it cannot be cut — specifically justifying any chain edge beyond depth 3 (`longest_chain > 3`) (never claim overlap-serialized steps run concurrently).
- Corrections/reruns and open blockers.
- The outcome, as one plain line the dashboard reads to allow implementation: `Outcome: prepared`, `Outcome: decision-required`, or `Outcome: blocked`. Write it once; a second, different outcome makes the report invalid.

After writing the report, stamp the package and run `steps verify` once more; it parses the report exactly as the dashboard does and reports `preparation-report` when the outcome cannot be read.

If blocked or holding on a stop-list decision, stop after the report. Do not declare a partial package prepared. `blocked` is for a prerequisite outside this stage, such as a missing producer contract or input. A package output the stage has not written yet (`spec.md`, `spec-steps.json`, `evidence-plan.json`, a card) is never a blocker: write it, then run the checks. `Outcome: decision-required` is only for a stop-list decision; every other open choice is resolved before the report is written.

When the outcome is `decision-required`, also write the sibling `decision-required.md` in `package_dir` as defined in [Risk Tags And The `decision-required.md` Record](../../spec-work-tour/references/standalone-engineering-decisions.md).

Declare the package prepared only when its required artifacts exist, indexed steps have exactly one canonical card each, and all cards have a `ready` verdict. Do not emit `preparation.json` or another fingerprint/manifest replacement. Discard a legacy `preparation.json` during re-preparation.

## Exceptional Deep-Planning Fallback

When an escalation trigger requires a `spec-subspec-write` leaf, its prompt must say, in substance:

- Plan only the assigned step and write only the assigned subspec.
- Read `spec-subspec-write` fully and obey it.
- Receive the source excerpts (`path:line@revision`) and the decisions the parent has already gathered for this step, so the leaf reads only what they leave unresolved and does not repeat discovery.
- Do not spawn or delegate to another agent.
- Receive and honor the sourced context snapshot and operational boundaries.
- Read only the named targets, immediate callers/callees, existing test precedent, AGENTS test guidance, and bounded new-code precedent allowed by the leaf skill.
- For a visual step, receive the parent's resolved `Visual reference` path or `none`,
  relevant reference region/states, production precedent, applicable design-rule paths,
  and Playwright context needed to produce the complete visual brief.
- Return one of `ready`, `needs-spec-correction`, or `blocked`; never silently improvise around a spec/code mismatch.
- Do not implement code or modify shared preparation artifacts.

Do not use fallback delegation for routine grounding, formatting, or validation work the preparation agent can complete directly.

## Output

The single return contract for `spec-write`. Return `outcome: prepared` only after `steps verify` reports `ok: true` and the judgment items above hold, with `package_ref`, `package_dir`, `next: spec-run`, the step counts, material decisions and validation results.
When running under `spec_plan(kind: "spec-write")`, submit this outcome through `spec_plan_complete` before ending the session (the runtime re-runs `verifyPackage` and `validate-evidence-plan.mjs` on `outcome: "prepared"`). On a large package where authoring every card in one pass is impractical, you may return `outcome: "checkpoint"` at a clean phase boundary (`decisions.md` + `spec.md`, `spec-steps.json` + `evidence-plan.json`, or a finished batch of ready step cards) with concrete `remaining_work`; the runtime computes `missing_artifacts` from disk so the coordinator resumes only the remainder.
For a stop-list decision return `decision-required`, and for a genuine external blocker `blocked`; do not claim readiness. List the `decisions.md` entries this invocation added (`D-<n>` and choice) with the material decisions. A
`decision-required` return also writes the durable sibling `decision-required.md` exactly as section 7 specifies.
Report the canonical paths for `context.md`, `spec.md`, `spec-prepare.md`, `spec-steps.json`, `evidence-plan.json`, optional `criteria.md`/`invariants.md`, and each step subspec. State evidence posture and traceability counts, corrections, selected verification strategies, automation gaps, and whether the package is prepared.
