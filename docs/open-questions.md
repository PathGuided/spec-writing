# Open Questions

Questions this repository is set up to help with. None is under study here yet. No experiment is scheduled, and nothing below is a result.

## Models

- Which models write specs that other models implement correctly?
- Is the best spec writer also the best implementer? If not, which job deserves the stronger model?
- Which models notice that a request is missing something, and which fill the gap silently?
- Which models find functionality that already exists, and draw the right conclusion from it?

We have never compared models side by side on any of these.

## Methods

- Does a separate critic find problems that the author would not find on a second reading?
- Do worked examples reduce defects enough to pay for writing them, and how often are they wrong?
- Does writing shared contracts first shorten the work, or move the integration problems?
- Which rules in the [method snapshots](../methods/README.md) could be removed with no effect?
- When is a short single-pass plan as good as the long route?

## Working without a reader

We want agents to go from a request to a merged change without a person checking the spec. That raises questions of its own:

- Which mistakes in a spec are caught later by verification, and which pass straight through?
- Can a program tell that a spec leaves something unsettled?
- What should a spec carry so that a person can understand it months later?

## Before any comparison

[Measuring spec quality](measuring-spec-quality.md) lists the traps we know about. The first one to settle is noise: how much do results vary when the same spec is implemented several times?
