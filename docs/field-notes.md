# Field Notes

Observations from PathGuided's own planning. The plans are private, so these numbers cannot be checked from here. They describe one team's workflow and are not estimates for anyone else's.

## The shape of 252 plans

Measured in November 2026 from one project, in which our agents build their own tooling. Other kinds of software may be planned differently.

| Observation | Number |
| --- | --- |
| Steps in a plan | median 7 |
| Longest chain of steps that must run in order | median 4 |
| Most that parallel work could save (steps divided by chain) | median 1.7 times |
| Plans where steps with no stated order write the same file | 34 of 252 |
| Plans with a step named for a contract, types or a schema | 36 of 248 with more than one step |
| Fixed overhead for each step | 8 to 10 minutes |

Running steps in parallel could not have helped much, because the plans were mostly chains. When a step needs only another's **interface**, writing that interface first lets both start. Few plans did.

The overhead cuts the other way. Splitting work into more steps has a price even when they run side by side.

## What implementers reported

We read 895 notes that implementers wrote after finishing a step, across 95 packages.

- 33% said the step had been adapted from the plan. Adapting is normal, so it is not a useful warning by itself.
- 581 findings were addressed to a later step. Under the rules at the time, only 9 could be delivered to it.

The second number points past the spec itself. What an implementer learns has to reach the steps that come after it.

## How the methods grew

By December 2026 the initial architecture skill had 39 commits, the critic 25, and the spec-writing skill 112. Most changes answered one failure. Few were tested against the version before.

That is a reason for this repository. The methods are detailed, they are in use, and we do not know which parts earn their cost.
