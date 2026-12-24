# Incompatibility Assessment Template

Loaded by `spec-architect-initial` Step 4b only when the verdict is Red (INCOMPATIBLE).

### Assessment Structure

The front-matter block below MUST be the first bytes of `proposal.md` — it is the machine-readable signal source; the human `## Verdict` section below it remains the prose.

```markdown
---
verdict: INCOMPATIBLE
critique_recommended: false
---

# Architecture Assessment: [Feature/Problem Name]

## Summary

[One paragraph: what was requested and why it doesn't fit.]

## Constraints & Assumptions

[Intake answers and declared assumptions from Step 1, one line each, marked
user-confirmed or assumed. An incompatibility verdict can hinge on an
assumption — surfacing it here lets the user overturn the verdict cheaply.]

## Verdict: INCOMPATIBLE

## Why It Doesn't Fit

### [Friction Point 1]

[Specific explanation of the conflict. Not "it would be hard" — explain
the actual architectural mismatch.]

Example: "This project deploys as static HTML via a CDN with no server
runtime. The requested feature requires server-side state between requests
(maintaining a WebSocket connection), which is fundamentally impossible
in this deployment model."

### [Friction Point 2]

...

## What Would Need to Change

[If the user still wants this feature, what architectural changes are
required? Be honest about the scope.]

- [e.g., "Migrate from static hosting to a server-rendered deployment
  (Next.js on Vercel/Node, or similar). This affects the entire deployment
  pipeline, CI/CD, and likely the hosting cost model."]
- [e.g., "Introduce a message queue (SQS, RabbitMQ, BullMQ) for async
  job processing. This is new infrastructure the project doesn't have."]

## Alternative Approaches

[Propose solutions that DO fit the current architecture, even if they
don't perfectly match the original request. Explain the tradeoffs.]

### Alternative A: [Name]

[Description, how it fits, what's sacrificed compared to the original ask.]

### Alternative B: [Name]

[Description, how it fits, what's sacrificed compared to the original ask.]

## Recommendation

[Your honest recommendation: which alternative to pursue, or whether the
architectural change is worth making. Factor in the scope of change vs.
the value of the feature.]
```

### Guidance for incompatibility assessments

- **Name the specific conflict**, not the general category. "WebSockets require a persistent server process, and this project runs on Cloudflare Workers which have a 30-second execution limit" is useful. "This doesn't work with serverless" is not.
- **Always propose alternatives.** Even if they're imperfect. Polling instead of WebSockets. Optimistic UI instead of server-confirmed state. A third-party service instead of building it in-house. The user needs a path forward, not just a "no."
- **Distinguish "hard no" from "expensive yes."** Some things are truly impossible in the current architecture. Others are possible but would require significant changes. Be clear about which is which and what the cost of the "expensive yes" looks like.
- **Don't recommend over-engineering.** If the user's problem can be solved with a simpler approach that fits the architecture, recommend that even if it's less "architecturally pure." Pragmatism over perfection.
