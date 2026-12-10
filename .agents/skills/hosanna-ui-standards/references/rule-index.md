# Hosanna Rule Index

Use tags from the request, plan, or changed files to select detailed rules. Load
adjacent files only when concepts interact.

| Rule IDs | Tags | Reference |
|---|---|---|
| `ARC-*`, `CFG-*`, `EXT-*`, `CTRL-*` | architecture, ownership, json, styling, controllers, extension | [rules-architecture-and-config.md](rules-architecture-and-config.md) |
| `DATA-*`, `ACTION-*`, `CALLBACK-*` | data-adapter, aspects, row-factory, actions, routing, callbacks, function-pointer | [rules-data-adapters-and-actions.md](rules-data-adapters-and-actions.md) |
| `COL-*`, `ROW-*`, `CELL-*`, `SUP-*`, `REP-*`, `SCROLL-*` | collection-view, rows, cells, fragments, supplementary, repeater, scroll-view, pooling | [rules-collections.md](rules-collections.md) |
| `FOCUS-*`, `REUSE-*`, `LIFE-*`, `ASYNC-*`, `PERF-*` | focus, lifecycle, async, observables, notifications, recycling, render-path, performance | [rules-focus-lifecycle-performance.md](rules-focus-lifecycle-performance.md) |
| `XPLAT-*`, `SG-*`, `SCOPE-*`, `TEST-*`, `VAL-*` | responsive, platform, scenegraph, scope, tests, validation | [rules-roku-simulator-and-validation.md](rules-roku-simulator-and-validation.md) |

## Core Gate Set

Apply these to almost every Hosanna UI change:

- `ARC-001` — Choose the intended Hosanna primitive.
- `ARC-002` — Keep ownership at one explicit layer.
- `CFG-001` — Keep stable presentation declarative.
- `SCOPE-001` — Keep the change to one human-authorized purpose.
- `SCOPE-002` — Quarantine discovered refactoring as separate work.
- `TEST-001` — Test behavior and architectural invariants.
- `VAL-001` — Validate every affected surface.

Add collection rules whenever a diff touches CollectionView, rows, cells,
fragments, supplementary content, Repeater, ScrollView, focus routing, or
collection data sources.

Add `SCOPE-003` when, and only when, the human explicitly authorized a
refactor as the primary outcome.

Add data/action rules whenever a diff converts service responses into rows,
shares row construction across screens, configures row callbacks, or changes
collection selection and application routing.

For those changes, apply the complete adapter/action gate:

- `DATA-001` — adapt typed aspect data into finished rows.
- `DATA-002` — compose pure semantic `create...Row` factories.
- `DATA-003` — retain collection runtime state on the owning screen.
- `ACTION-001` — centralize cross-screen and domain effects.
- `CALLBACK-001` — keep only narrow, portable local hooks.

## Source Vocabulary

Current source uses `BaseAggregateView`/`BaseAggregateViewView` as the base
aggregate-controller extension layer. Older discussion may call this
`AggregateViewController`. Resolve terminology against the project's pinned
framework version before naming an API in a plan or finding.
