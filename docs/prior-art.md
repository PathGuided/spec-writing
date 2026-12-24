# Prior Art

Work on specs for coding agents. "Read" means the source, or the part described, was opened. "Abstract" means only the abstract was. The list came from a few targeted searches, not a systematic review. Check the source before you quote it.

## Judging specs

| Source | What it offers | Status |
| --- | --- | --- |
| [SpecBench](https://arxiv.org/html/2605.30314v1) | A benchmark that asks agents to find what is wrong with a spec. The best agent scored 44.4%. | Read in part |
| [Measuring What a Specification Determines](https://arxiv.org/abs/2608.19475) | A way to measure how much of a program's behavior a spec fixes. The authors say it is not a quality measure on its own. | Abstract |

SpecBench is the closest to our questions. It measures finding faults in a spec, which is related to writing a good one but is not the same.

## Missing information

- **[Ambig-SWE](https://arxiv.org/abs/2502.13069v3)** (abstract) studies coding agents given underspecified issues.
- **[Ask or Assume?](https://arxiv.org/abs/2603.26233)** (abstract) studies agents that decide when to ask.

## Examples as specs

- **[Specification by Example](https://gojko.net/books/specification-by-example/)** (summary) is long-standing practice for people: agree on concrete examples and check them automatically. Our worked examples apply the same idea to an implementer that will not ask what you meant.

## Benchmarks and their limits

- **[The SWE-Bench Illusion](https://arxiv.org/abs/2506.12286)** (abstract) finds signs that models remember parts of a public benchmark. It is a reason to keep test sets private.
- **[Are "Solved Issues" in SWE-bench Really Solved Correctly?](https://arxiv.org/abs/2503.15223)** (abstract) finds that some patches counted as correct fail the developers' own tests.

## Agents working together

- **[Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657)** (abstract) sorts failures into types, including problems in how the system was specified.
- **[Agentless](https://arxiv.org/abs/2407.01489)** (abstract) uses a fixed sequence of finding, repairing and checking, and does well without a free-roaming agent. Any elaborate planning method should be compared with something that simple.
