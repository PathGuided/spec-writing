# Measuring Spec Quality

Notes for anyone who wants to compare models or methods at spec writing. No comparison is under way here.

## Look at what the spec produces

A spec is good if the work that follows goes well. The outcomes that matter:

- fewer defects in the implementation, including behavior that was asked for and never built;
- less time to a finished change;
- fewer tokens spent implementing;
- the cost of planning, counted on the same bill.

A spec that halves implementation cost and doubles planning cost may be no improvement.

## Measures that do not work alone

| Measure | Why it misleads |
| --- | --- |
| Required sections and keywords are present | A bad spec can have every heading. Our own automatic check works this way and cannot separate good specs from bad. |
| Resemblance to the plan that shipped | Another plan may be as good or better. |
| Length or number of steps | More is not better, and either is easy to increase. |
| A model's opinion of the document | It rewards fluent writing. Compare it with real outcomes before trusting it. |

## A fairer design

1. Fix the task, the starting code and the implementing model.
2. Change only the spec: a different author model or a different method.
3. Have the implementer build from each spec, several times.
4. Grade the result with tests that neither the author nor the implementer has seen.
5. Report the variation between runs of the **same** spec. If it is as large as the difference between specs, there is no finding.

The implementer matters. A strong one may repair a weak spec and hide the difference, so use more than one.

## Grading fairly

Most of our early mistakes were in the graders, not the models.

- **The grader enforces only what the task states.** For each hidden assertion, write down the sentence that requires it. If there is none, remove the assertion or fix the task.
- **A second, differently built solution must pass.** If only the reference solution passes, the grader is testing resemblance.
- **Plausible wrong solutions must fail.** Plant several and check each one.
- **The starting point must fail** the new tests and pass the old ones.
- **Repeat the reference run many times.** Any failure is a fault in the test.
- **When different models fail in the same way, inspect the grader first.**
- **Make tasks harder through behavior**, not by hiding requirements.

For spec writing there is one more trap. If a task leaves something open on purpose, the grader must accept every reasonable answer, or check that the spec settled the question at all.

## Keeping a test set usable

Keep tasks, hidden tests and reference solutions out of public repositories, including this one. Record the model, settings, prompt version and date for every run. The [method snapshots](../methods/README.md) have digests so that a result can say exactly which instructions were used.
