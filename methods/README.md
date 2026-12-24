# Method Snapshots

These are the instructions PathGuided's agents follow to plan a change, copied on 2026-12-24. They are here to be **read and compared**, not installed. They call private commands, read a private folder layout, and name parts of a runtime that is not public. An agent told to follow one outside that setup will fail or improvise.

| Snapshot | What it does | Version |
| --- | --- | --- |
| [`spec-architect-initial`](skills/spec-architect-initial/SKILL.md) | Reads the current system, then proposes an approach or explains why the change does not fit. | 23 |
| [`spec-architect-critics`](skills/spec-architect-critics/SKILL.md) | Reviews the proposal independently, with evidence for each finding. | 15 |
| [`spec-write`](skills/spec-write/SKILL.md) | Turns the proposal into a spec, ordered steps and a verification plan. | 39 |
| [Outcome contract](skills/spec-write/references/outcome-contract.md) | What a step must pin down, and what it must leave to the implementer. | |
| [Prepare package](skills/spec-write/references/prepare-package.md) | Grounds each step in the code and writes a card for the implementer. | |
| [Incompatibility assessment](skills/spec-architect-initial/references/incompatibility-assessment.md) | What to write when the change does not fit the current system. | |
| [Compact single pass](skills/spec-write/references/compact-single-pass.md) | A shorter route for small, reversible changes. | |
| [Engineering decisions](skills/spec-work-tour/references/standalone-engineering-decisions.md) | Reuse, deferral, and settling decisions during the work. | |
| [`identify-where`](skills/identify-where/SKILL.md) | Finds the files that own a behavior described in plain language. | 3 |

**Start with the outcome contract.** It is short, it makes sense alone, and most of [what makes a spec work](../docs/what-specs-must-settle.md) comes from it.

Links to files outside this folder are broken, because those files are private. [`snapshot.json`](snapshot.json) records the source revision, a digest of each file, and the one wording change made before publishing. The test suite checks the digests, so an accidental edit fails.

To refresh, copy newer versions, read each one for private names, and update the digests. Keep the old version in Git history so that earlier results still refer to something.

The skills carry an MIT license notice in their headers. The files under `skills/` are available under the [MIT License](LICENSE). The rest of the repository is Apache-2.0.
