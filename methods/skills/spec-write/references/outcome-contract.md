# Outcome-oriented step contracts (Hard Shell, Soft Center)

Apply **Hard Shell, Soft Center** to parent Architecture and Implementation Steps, prepared
cards, and their execution/review handoffs: **pin external and cross-step boundaries
ruthlessly (Hard Shell)** and stay **deliberately hands-off inside owned files (Soft Center)**.
A shorter card does not provide discretion when its parent still prescribes private
implementation.

## What preparation settles (Hard Shell)

Front-load each step's **own** applicable boundary facts **directly inside `step-<NNN>-subspec.md`**
under `### Outcome` and `### Constraints` (exploiting primacy bias) in compact bullet or tabular
form so zero external contracts are left to guessing:

1. **Exported surface & seams:** exact `Writes:` paths, exported symbol names, parameter
   shapes (positional vs. destructured options object), and default values.
2. **Return & projection shapes across every state:** exact field names, nesting, and
   `null` vs. `undefined` (omitted) vs. `0` vs. `[]`. For lists, dashboards, or projections,
   name every state and state explicitly which items are included vs. excluded in **both**
   row lists and summary counts/denominators.
3. **Error / Refusal Code Matrix:** a 2-column mapping (`condition → exact code string`,
   CLI exit code if applicable, and required fields) for every caller-observable or tested
   failure branch, plus atomicity / no-op guarantees on failure (committed files and
   unrelated staging files left untouched). Never leave an error/refusal `code` implicit.
4. **Boundary & ordering semantics:** strict vs. inclusive inequalities (`>` vs. `>=`,
   `<` vs. `<=`) for timestamps, windows, caps, and limits, plus exact tie-breaking and
   sort order (including null/untimed rows).
5. **Security & trust-boundary invariants:** path containment, symlink refusal, file modes
   (`0600`/`0700`), redaction scope, pre-I/O input validation, and lock/generation/CAS
   fences are part of the Hard Shell whenever observable.
6. **Worked examples for tested details:** state explicitly every behavior or data detail
   that a covered acceptance criterion or this step's gates check (output shape and
   wrapping, field names, verbatim vs. normalised values, members included or excluded
   from a count, accepted vs. refused inputs, error codes); never leave it to surrounding
   prose or existing code conventions. Prose alone does not settle such a detail: give at
   least one worked example, input → exact expected output, plus the refusal case where
   one exists, as a `verification.cases` entry. An example is a contract instance, not a
   test body or fixture recipe. Only where a credible near-miss exists, name it as the
   counterexample (`returns the map itself, not { ok, map }`); do not list every wrong
   answer. Screen presentation stays with inspected captures. Ground every worked example
   with five precision rules:
   - **Pre-step repo-fact verification:** before authoring `verification.cases`, inspect
     actual exported symbols, enum/constant values (object vs. scalar, exact status
     literals), and real upstream producer shapes in the existing repository rather than
     inventing plausible literals, hand-rolled fixtures, or exotic Unicode edge inputs
     from prose (place standard ASCII invalid inputs inside strings, not at trim edges).
   - **Step-scope authority + card-referenced spec tables:** author worked examples only
     for exports, methods, and paths owned by this step (never future-step methods or
     unstated ancestor checks), while covering every row, kind, or situation of any spec
     table or list the card explicitly points to (including top-level vs. nested
     passthrough fields).
   - **Stateful lifecycle & re-entry:** when a step involves filesystem discovery,
     persistence, caching, replacement, deletion, or rebinding, include one
     state-transition worked example (`call → mutate/delete/rebind → call again`)
     verifying updated state with no stale cache or leftover staging files.
   - **Dual-reading precision check:** verify every worked example holds under any valid
     implementation — populate complete mock boundaries, keep mock callback returns
     neutral (never feed un-normalized or symlinked returns from a mock callback to
     demand caller-side re-normalization unless the contract explicitly requires it), and
     honor disjunctive (`"refuses or excludes"`) clauses.
   - **Whole result for each stated state:** when an example covers a state (a refusal,
     an interrupted or partial write, an empty or absent input) and the result type
     allows more than one value for a field in that state, state which value, and give
     the complete result rather than one field. A field left out and a field present as
     `undefined` or `null` are different results; say which. For example, a storage
     failure at the metadata phase returns `effects: { credential: 'removed', metadata:
     'unchanged', binding: 'unchanged' }` with `remaining: { credential: false, metadata:
     true, binding: true }`, not only `remaining.metadata === true`. When the choice is
     genuinely open, say so, so the implementation and its checks accept every value.

**Inline rule (no `spec.md` hyperlink trap):** Each step card must inline its own compact
Hard-Shell rows directly in `### Outcome` / `### Constraints` — **never replace a card's Hard
Shell with a hyperlink such as `"see spec.md#..."`**. Workers execute from the card and Turn-1
bundles without re-reading a large `spec.md`. Target `<= 6,000` chars per card so the full
card fits inside Turn 1's `CARD_CHARS` pack without truncation: include only this step's own
boundary rows rather than duplicating sibling tables or narrative prose. Keep `Parent contract: spec.md:<line> "<verbatim
excerpt>"` citations alongside when restating binding parent contracts.

**Anti-Hallucination Hard-Shell Guardrail:** A Hard Shell is high-voltage — faithful
implementers obey every pinned boundary literally. Pin exact paths, subpaths, keys, or closed
enums **only** when sourced from existing repository code, the proposal/requirements, or this
package's own Step-1 authored contract tests. Never casually invent ungrounded subpaths or
closed allowlists in prose. The same sources supply worked-example values: never invent an
input or expected output that the implementer must then reconcile with reality. When no
source settles a tested value, resolve it as a decision or report the gap.

Also state preserved behavior, scope, authority, visual-reference requirements, grounded
source pointers, existing command entrypoints, and non-obvious environment or library
facts. Distinguish observed facts from recommendations. Existing dependency APIs and
independently authored gates remain binding; do not silently reopen settled contracts in
active packages.

## Soft Center deletion rules

Before finalizing `spec.md` or any step card, **delete** every sentence prescribing *how*
to code inside owned files unless a sourced constraint requires it (naming why an
alternative violates correctness, authority, a consumer contract, or a repository rule):

- **Private helpers & local decomposition:** private helper names, internal module splits,
  or local loop/data-structure recipes.
- **Step-by-step coding choreography:** line-by-line edit sequences (*"first read A, add
  constant B at line 40, then refactor C..."*).
- **Test-factoring & fixture recipes:** fixture factory names, shared test-helper layout,
  or subtest wrapping style.
- **Inner-loop workflow micromanagement:** per-test filtering choreography
  (`--test-name-pattern` pacing), context-budget wrap-up rules, or self-policing re-read
  loops.
- **Generic language idioms:** standard JS/TS/Elixir/Python patterns; state only
  non-standard repo gotchas or exact contract deviations.

Do not manufacture a constraint merely to remove a choice.

## Working discipline and evidence

A step may require test-first. That requires a meaningful missing-behavior observation
before implementation; it does not require preparation to design the tests. The owner
chooses cases and fixtures that demonstrate the accepted behavior and reject credible
failures. Keep test authoring with that owner unless independent authorship or a shared
contract genuinely warrants a separate prerequisite. Preserve existing authored gates.

Verification cases describe conditions, actions and observable results. Concrete domain
examples are useful: preserving 330 seconds when only dates change, or rejecting stale
responses, defines success without prescribing assertions or harness internals. The card's
worked examples (item 6) are executed verification, not illustration: a required gate or
the owner's tests must run each one, so an implementation cannot pass its own tests while
contradicting the card. Preparation also writes the card's worked examples as an
executable file (see Executable worked examples below); the card schema does not change.
Name a production boundary when reachability,
isolation or persistence is part of the claim;
leave the test seam open otherwise. Presentation is verified by inspected captures.

Keep exact required gate commands, evidence IDs, environments and proof boundaries.
Use existing focused command entrypoints as discovery aids; do not invent future test
names just to fill a card. In planning-v2, `commands` stays nonempty and concrete,
`test_files` lists known files (and may be empty when the owner will choose them), and
`cases` states required behavior. Identify advisory commands in Setup; gates remain
mandatory. An owner may refine an advisory selector to its chosen cases, recording the
actual command, but may not weaken acceptance or silently replace a required gate.
Choose a bounded runnable verification entrypoint; an unavailable means of proving a
required claim is a real preparation gap, not permission to leave a placeholder.

## Executable worked examples

For each step whose card states worked examples, `spec-write` writes them as one executable
file at `<package_dir>/verification-cases/step-<NNN>.test.<ext>` after the card is final. The
card-examples gate (`pi/extensions/spec-runtime/card-examples-gate.mjs`, active when the
runtime runs with v8 model profiles) runs this file when the builder claims completion and
refuses a failing claim once, with the failing output. The file is never committed, and
the card's own gates stay as written. A wrong example can push a builder to break correct code,
so a missing example is cheaper than a wrong one.

- **Languages.** Node (`.mjs`; in a TypeScript checkout, load source or build output the
  installed Node can import), Elixir
  (`step-<NNN>_test.exs`) and Rust (`.rs`). For any other language, write no file; the
  card's cases remain the contract.
- **One test per worked example**, titled with the example as the card states it, so a
  refusal names the example. Cover the refusal case and the near-miss when the card gives
  them. Assert only what the card states, using the card's literals.
- **Sources.** The card, `spec.md` and the pre-step repository only. Never derive an expected
  value from an implementation or from a test written for this step.
- **Every valid reading passes.** Assert the complete result the card pins for each state.
  When the card leaves a choice open (argument form, ordering of unordered output, a value
  it marks as open), accept every reading the card allows or leave the example out. A
  missing pin found while writing the file is a card defect: fix the card, then the file. Reuse the repository's real producers for inputs instead of hand-built shapes.
- **How it runs.** The gate copies the file into a git-excluded folder of the checkout and
  runs it from the checkout root with an allowlisted environment: `PATH`, `HOME`, `TMPDIR`,
  locale and XDG variables, the language's tool homes, and `CHECKOUT` (the checkout's
  absolute path). No credential variable is passed. Node runs `node --test` with a
  30-second limit; load the step's code through `CHECKOUT`, never a path relative to the
  file, and import inside each test so a missing export fails that test only. Elixir runs
  `mix test`, which compiles the project, so reference its modules directly. Rust compiles
  the file alone with `rustc --test`; write a Rust file only when the examples can
  exercise the code without the crate's build. Keep cases deterministic: fixed clocks, no
  network, temporary files under `TMPDIR`.
- **Check before handoff.** Run the file against the pre-step checkout from its root, for
  Node with `CHECKOUT="$PWD" node --test <package_dir>/verification-cases/step-<NNN>.test.mjs`.
  For Elixir and Rust, copy it into a disposable worktree of the pre-step revision and run it
  there, never in the live checkout. The file must load. A case may fail only because
  behavior this step or an earlier step adds is missing. A syntax error, a failure while loading the file, or a failure in the example's
  own setup is a defect to fix. A case that passes before the step while claiming new
  behavior is either redundant or wrong; fix or remove it.

## Card and review shape

Keep `planning` version 2 and its machine fields, `verification`, `### Targets`,
applicable evidence/visual/risk fields, and footer unchanged. Inline the step's own Hard Shell
directly in `### Outcome` (assigned result and exported surface) and `### Constraints`
(per-state shapes, Error / Refusal Code Matrix, boundary inequalities, security invariants, and
`Parent contract:` citations — never `"see spec.md#..."`); refer to `verification.cases` rather
than duplicating them. Do not paste full `design-models.json` views into prose cards:
`context-pack.mjs` automatically injects each step's `## Contract Bundle` and bounded
`## Design Model Slice` at Turn 1. `### Targets` holds grounded starting points and
ownership/dependency references, not a mandatory edit checklist. Use optional
`### Implementation Notes` only for a useful recommendation, observed hazard, or necessary
ordering constraint, explicitly labeled. Omit routine edit sequences and Soft Center prose.

A card is ready when its Hard Shell (result, grounded external boundaries, prerequisites, and
sufficient proof) is inlined and complete, and Soft Center recipes are deleted. Open routine
implementation or test-design choices do not make it non-ready. Review against the Hard
Shell and evidence, not conformity to a suggested internal method. Record material
departures from binding contracts through the existing decision route; ordinary choices do
not require a departure narrative. Legacy Edit Sequence sections remain useful starting
guidance subject to their actual binding constraints.

## Example

Hard Shell (`### Outcome` / `### Constraints`, inlined directly on the card):
- `writeSecret(storeDir, key, value)` writes atomically (`0600` file inside `0700` dir);
  on any failure before commit, existing committed bytes and unrelated staging files remain
  untouched. Returns `{ ok: true, key }` (omits `code`).
- Error / Refusal Code Matrix:
  - Symlinked or wrong-mode store dir/file → `{ ok: false, code: 'unsafe-secret-storage' }`
  - Pre-rename staging/write I/O failure → `{ ok: false, code: 'storage-unavailable' }`
  - Empty/invalid key → `{ ok: false, code: 'invalid-input' }` (validated before any I/O)
- Working discipline: `test-first`; cover happy path, symlink/mode refusal, pre-rename
  failure preserving committed bytes and foreign staging files, and invalid-key no-op.

Worked examples (`verification.cases`):
- `writeSecret(dir, 'api', 's3cr3t')` → `{ ok: true, key: 'api' }`, not
  `{ ok: true, key: 'api', code: null }`.
- `writeSecret(dir, '', 'x')` → `{ ok: false, code: 'invalid-input' }`; no file is created.

Soft Center (deleted): do not specify a private `writeTempAndSwap()` helper, `.tmp-`
naming recipe, `makeStore()` fixture factory, or inner-loop test-filtering cadence.
