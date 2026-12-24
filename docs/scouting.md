# Scouting

Scouting is finding out what already exists before designing a change. A spec that misses an existing helper produces a second one, and the two drift apart.

These are observations from our own trials. We did not record rates, so read them as things to look for.

## What we saw

- **Agents rarely search unless told to.** Having a search tool available was not enough.
- **Finding the code is not the same as understanding it.** One agent was handed code with a flag that already meant "there is no new data". It wrote a new condition that ignored the flag.
- **A good example gets copied too faithfully.** Agents that followed the right precedent also copied its extra triggers, although the task said "only then".
- **They also tighten what should stay loose.** One replaced a loose message match with a strict one that the senders did not promise to satisfy.

## What a scout should return

Conclusions first, then evidence:

1. **What to reuse or follow**, with its path.
2. **What already carries the condition**: an existing flag, parameter or contract that must be used and not worked out again.
3. **What transfers from the precedent, and what does not.** Placement and style often transfer. Its triggers and special cases often do not.
4. **Which constraints to keep.**
5. **What was searched, and what remains uncertain.** An empty search does not prove that something is absent.

The person or agent who receives the report follows each conclusion or says why not. Otherwise the report is easy to read and ignore.

## Finding the owner

Search for the behavior ("format a duration for display") before guessing a symbol name. When several files match, prefer them in this order:

1. where the feature is connected to the application;
2. the root of the feature;
3. the service that carries out the behavior;
4. the domain model;
5. a helper.

[`identify-where`](../methods/skills/identify-where/SKILL.md) has the longer version.

## What is not known

- Whether a separate scout beats one agent that searches for itself.
- Which models find an existing capability and also draw the right conclusion from it.
- How much a scout's report should contain before it stops helping.
- Whether a wrong report does more damage than none.
