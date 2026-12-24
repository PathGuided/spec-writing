# What a Spec Must Settle

Working notes on writing specs that a coding agent will implement without asking questions. The rules came from failures in single runs. A single run shows that something can happen, not how often.

## Pin the outside, leave the inside

A spec should be exact about anything another part of the system, a test or a user can observe. It should say nothing about how the code inside is arranged, unless a stated constraint requires it.

| Settle | Leave to the implementer |
| --- | --- |
| Exported names, parameters and defaults | Private helper names |
| The result for each state, including empty, missing and refused | Loops and data structures |
| Error codes, and what stays unchanged after a failure | The order of edits |
| `>` or `>=`, sort order and ties | How tests and fixtures are organized |
| Security rules that can be observed | Ordinary language idioms |

Too little on the left lets two correct-looking implementations disagree. Too much on the right spends the implementer's attention on instructions that change nothing.

## Give the exact result

Prose rarely settles an edge. For any detail a test will check, give an input and its complete expected output. Name the tempting wrong answer when there is one. The [duration label example](../examples/duration-label/README.md) shows two implementations of one loose spec that disagree on six of eight inputs.

A wrong example does more harm than a missing one, because the implementer will obey it. Before including one:

- Check names, constants and shapes in the repository. Do not write them from memory.
- Keep to what this step owns.
- If something is stored, cached or replaced, include the second call as well as the first.
- Check that every valid reading of the spec passes the example.
- Give the whole result. A missing field and a field set to `null` are different answers.

## Rules and the failures behind them

| What happened | What we do now |
| --- | --- |
| A spec named the errors that should trigger a fallback and left the rest open. Eight independent implementations all let input and output errors through. | Any step that sorts inputs into outcomes gets a table with a row for everything else. |
| The order of precedence between states was spread over five steps. A stale warning stayed hidden. | One step owns the order. |
| A plan had 51 steps, and 45 of them were single screens. | Similar neighboring screens share a step. Grouping would have given 34 to 37. |
| The parts of a hard step first ran together at the end. About an hour went on some 15 integration failures, one after another. | A thin version that runs end to end comes first. |
| A rule was tested only in the step that introduced it. It broke five steps later. | Later steps that could break it run the same check. |

## Settle decisions before writing steps

An open question in a spec is answered by whoever implements it, usually without anyone noticing. Investigate, choose, and record the reason and what would prove it wrong. [Decision Requests](https://github.com/PathGuided/decision-requests) covers the few that need a person.

## Match the effort to the change

A small, reversible change in one repository does not need a proposal, a critique and a stack of step cards. Our shorter route is limited to low or medium risk with no security boundary, no data migration and no public contract at stake. We have not measured where the line should be.
