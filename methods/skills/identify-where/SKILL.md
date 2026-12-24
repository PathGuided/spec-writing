---
name: identify-where
description: "Identify where a plain-language feature or behavior lives in the current codebase and return the top-level file(s) to inspect first. Use this when the user says 'where is X implemented', 'find where this logic lives', 'which file handles Y', 'locate this feature', or 'what file should I read first for Z'. Also trigger when someone describes behavior in prose and wants likely owning files."
argument-hint: "[plain-language functionality description] [optional search scope path]"
disable-model-invocation: true
license: MIT
metadata:
  version: "3"
---

# Identify-Where

Find the best starting file(s) for a feature described in plain language. This skill favors top-level ownership files (routes, feature entry modules, public API exports, page roots, orchestrators) over leaf helpers so the next agent can orient quickly.

## Arguments

- `$1` - Required. Plain-language description of functionality to locate (example: `user invite email flow`).
- `$2` - Optional. Search scope path. Defaults to `.`.

## Before Starting

1. Confirm `$1` is present and non-empty.
2. Set variables:

```bash
feature_query="$1"
search_scope="${2:-.}"
```

3. If `AGENTS.md` exists, read it first to learn routing, module boundaries, and naming conventions.
4. List top-level directories and manifests to understand stack boundaries before searching deeply.

## Steps

### 1. Search by behavior first

The request is plain language, so start with the code index, which matches behavior
rather than exact words. Ask `code_search` (the Pi tool, or the CLI described in
`skills/code-search/SKILL.md`) two or three plain-language questions, for example:

- the request itself, reworded as "where does … happen";
- the entry point a person or caller reaches first ("which route or handler starts …");
- where the key value or state it depends on originates.

```bash
search_cli="${LOCAL_SEARCH_CLI:-$HOME/.agents/scripts/search/cli.mjs}"
search_workspace="${WORKSPACE_CATALOG_ID:?set the bound workspace catalog ID}"  # e.g. customer-portal
bun --no-install "$search_cli" code_search --workspace "$search_workspace" --query "where does $feature_query happen" --limit 10
# Narrow to a subdirectory of the repository with a repository-relative prefix:
bun --no-install "$search_cli" code_search --workspace "$search_workspace" --path-prefix "lib/" --query "where does $feature_query happen" --limit 10
```

`--root` only chooses which repository's corpus to search (from that checkout's origin);
it never narrows the search to that directory. Use `--path-prefix` with a
repository-relative path, such as the scope path relative to the repository root, to narrow.

When an architecture index is available, also run `document_search` on the
`architecture` collection to find the owning component and its boundaries.

- Read the result receipt. Code hits come from the published default-branch
  commit (`state.source_revision` of the code view). A code view whose
  `worktree_overlay` is `missing` was queried from a linked worktree: this
  checkout may differ from that commit, so read each hit in the current
  checkout. Find uncommitted or branch changes with `rg`, which search does not cover.
- Search is discovery, not proof. An empty or failed search is not evidence that the
  behavior is absent; say which search failed and continue with step 2.
- Never build, refresh or enroll an index to make search work.

### 2. Confirm and widen with exact searches

Extract domain nouns, action verbs and obvious technical variants from `feature_query`
(for example `invite` -> `invitation`), plus any identifiers the search hits revealed, and
search filenames and content with `rg`:

```bash
query_regex="$(printf '%s' "$feature_query" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9 ]/ /g' | xargs -n1 | paste -sd'|' -)"
rg --files "$search_scope" | rg -i "$query_regex"
rg -n -i "$query_regex" "$search_scope"
```

Use `rg` alone for exact symbols, literals and caller tracing; it found callers more
reliably than semantic search in testing.

### 3. Prioritize top-level ownership files

From all matches, rank files in this order:

1. Route/entry wiring (router configs, endpoint declarations, feature registries)
2. Feature root modules/pages/components
3. Service/orchestration modules coordinating business logic
4. Domain models/contracts used by the above
5. Leaf helpers/utilities (only when no stronger owner exists)

When present, prefer files that are imported by many callers or act as the first boundary for the behavior.

**Pattern reference:** Reachability-first analysis mirrors `skills/controller-refactor-plan/SKILL.md`.

### 4. Validate with one hop of dependency tracing

For the top 3-5 candidates, confirm they are actually involved by checking imports/callers:

```bash
candidate="<path>"
candidate_base="$(basename "${candidate%.*}")"
rg -n "$candidate_base" "$search_scope"
```

Discard false positives and promote files with concrete behavioral evidence.

### 5. Produce a concise ranked result

Return:

- One `Primary file` when confidence is high.
- `Other likely files` (usually 2-5) ranked by confidence.
- A short rationale per file with concrete evidence.
- Confidence level (`high`, `medium`, `low`).

Use this output shape:

```markdown
## Primary File
- `<path>` - Why this is the ownership entry point.

## Other Likely Files
- `<path>` - Why it likely participates.

## Evidence
- `<code_search or architecture hit, read and confirmed>`
- `<rg signal>`

## Confidence
- `<high|medium|low>`
```

## Conventions

- Prefer exact repository paths over conceptual guesses.
- Separate observed evidence from inference, and say which candidates came from code search and which from `rg`.
- If multiple areas look valid, include all plausible top-level owners rather than forcing a single answer.
- If evidence is weak, say so explicitly and list the next best files to inspect.
- Keep recommendations entry-first, not utility-first.

**Pattern reference:** Evidence-first reporting style should follow `skills/specops-analysis/SKILL.md` and architecture-context checks should follow `skills/spec-architect-initial/SKILL.md`.
