# Spec Writing (`@pathguided/spec-writing`)

Methods, notes and measurement ideas for one question: **which models and methods write specs that lead to good software?** Built by [PathGuided](https://pathguided.com).

When a coding agent implements a spec alone, nobody is there to answer questions. Whatever the spec leaves open gets decided anyway, silently, by whichever agent reaches it first. "Return a short label for a duration" sounds complete until one implementation shows `25h` and another shows `1d 1h`. Both followed the spec.

| When a spec... | What tends to follow |
| --- | --- |
| Leaves an edge in prose | Two reasonable implementations disagree, and a hidden test decides which was "right". |
| Names the errors to handle and stops there | Every other error falls through. |
| Misses a helper that already exists | The agent writes a second one, and the two drift apart. |
| Dictates private helpers and the order of edits | Attention goes to instructions that change nothing a user can see. |
| Gives a worked example that is wrong | The agent obeys it. |

> **Status: research in progress.** This is a collection of working methods and open questions, not a tool. PathGuided plans its own work this way, but we have not compared models or methods side by side. Use anything here that helps you. We make no promise of support or stability.

**Contents**
- [Try It](#try-it)
- [What Is Here](#what-is-here)
- [What We Know and What We Don't](#what-we-know-and-what-we-dont)
- [How It Fits With Other Work](#how-it-fits-with-other-work)
- [Documentation Map](#documentation-map)

---

## Try It

Requires Node.js `>= 22.19.0`. There is nothing to install and no API key to set.

### 1. Run the `$0` offline demo

It takes one loose spec, runs two implementations that both follow it, and shows where they disagree. Then it runs the same cases against a spec that settles them.

```sh
git clone https://github.com/PathGuided/spec-writing.git
cd spec-writing
npm run demo
```

```text
seconds     reading A   reading B   same?
0           (empty)     0s          no
90          1m          1m 30s      no
3600        1h          1h          yes
90000       25h         1d 1h       no
```

The example is invented and small on purpose. It shows how the problem arises, not how often.

### 2. Read the two versions of the spec

Compare [`loose.md`](examples/duration-label/loose.md) with [`pinned.md`](examples/duration-label/pinned.md). The second is mostly a table of inputs, exact results and tempting wrong answers.

### 3. Apply it to your own spec

Take one behavior from a spec you have. Write down the exact result for the empty case, the refused case and the boundary. If you have to stop and think, an agent would have guessed. [What a spec must settle](docs/what-specs-must-settle.md) has the full list.

---

## What Is Here

- **The methods we use, as they stand.** [`methods/`](methods/README.md) holds the instructions our agents follow to propose an approach, criticize it and write the spec. They depend on private tooling, so they are for reading and comparing, **not for installing**. Each file has a digest, so a later result can say exactly which version it used.
- **The reasons behind them.** Most rules exist because a particular run failed. The notes say what happened.
- **Notes on scouting.** Finding what already exists is half of writing a good spec, and agents are uneven at it.
- **Notes on measurement.** How a fair comparison could work, and the grading mistakes we have already made.

---

## What We Know and What We Don't

**Observed**, in our own private work, which cannot be checked from this repository:

- One spec named the errors that should trigger a fallback and left the rest open. Eight independent implementations all let the same kind of error through.
- Across 252 plans from one project, the median plan had 7 steps and the median longest chain was 4. Running steps in parallel could save at most about 1.7 times.
- Our automatic check of spec quality looks for sections and keywords. It cannot separate a good spec from a bad one.

The [field notes](docs/field-notes.md) have the rest.

**Not known.**

- Which models write specs that other models implement correctly. We have never compared them.
- Whether a separate critic finds more than a second reading by the author.
- Whether worked examples save more than they cost.
- Which of our own rules could be deleted with no effect.

**These methods are used, not proven.** They grew one failure at a time, and few changes were tested against the version before. The [open questions](docs/open-questions.md) list what we would like to learn. No study is under way here.

---

## How It Fits With Other Work

- **[SpecBench](https://arxiv.org/html/2605.30314v1)** tests whether agents can find what is wrong with a spec. We are interested in what happens when agents write one and others build from it. See [prior art](docs/prior-art.md).
- **[Verification Planning](https://github.com/PathGuided/verification-planning)** takes the next step: given a spec and a change, what needs to be checked?
- **[Decision Requests](https://github.com/PathGuided/decision-requests)** covers the few questions an agent should not settle alone.
- **[Modulator](https://github.com/PathGuided/modulator)** steers an agent while it implements.

---

## Documentation Map

| Guide | What it covers |
| --- | --- |
| **[What a Spec Must Settle](docs/what-specs-must-settle.md)** | What to pin down, what to leave alone, worked examples, and the failures behind each rule. |
| **[Scouting](docs/scouting.md)** | Finding what already exists, and what a useful report contains. |
| **[Measuring Spec Quality](docs/measuring-spec-quality.md)** | Outcomes that matter, measures that mislead, and how to grade fairly. |
| **[Method Snapshots](methods/README.md)** | The architect, critic and spec-writing instructions, copied whole. |
| **[Field Notes](docs/field-notes.md)** | The shape of 252 plans, and what 895 implementer notes said. |
| **[Open Questions](docs/open-questions.md)** | What we would like to learn about models, methods and working without a reader. |
| **[Prior Art](docs/prior-art.md)** | Related benchmarks and practice, with reading status. |
| **[Examples](examples/duration-label/README.md)** | One function specified loosely and exactly. |
| **[Provenance](PROVENANCE.md)** | Where the first contents came from, what changed, and what was left out. |

## Development

```sh
npm test      # Checks the snapshot digests and the worked example
npm run demo  # Offline comparison of the two specs
```

## License

[Apache-2.0](LICENSE), except the files under `methods/skills/`, which are under the [MIT License](methods/LICENSE).
