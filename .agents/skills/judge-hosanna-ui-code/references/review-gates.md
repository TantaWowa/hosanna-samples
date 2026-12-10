# Hosanna UI Review Gates

Use this checklist against the changed diff and every config path it activates.

## Gate 1: Scope And Provenance

- Exact user request and non-goals reconstructed.
- Base/head SHAs and local/remote divergence checked.
- Commit list and diff stat match one architectural purpose.
- No rigs, demos, SDK pins, framework releases, or unrelated screens changed without authority.
- Existing working reference implementation was inspected and preserved or deliberately adapted.

## Gate 2: CollectionView Ownership

- Screen owns the actual `CollectionView`.
- No app-specific subclass/extension/wrapper exists just to share collection construction.
- App code uses public data-source and row APIs.
- Cells, headers, and footers are fragment/config driven.
- Custom supplementary controllers may own arbitrary behavior but do not host
  declarative Hosanna views.
- Supplementary presentation favors ViewFragments; direct SceneGraph nodes are
  retained or pooled, updated economically, and released deterministically.
- No collection reusable lifecycle mounts or hosts `BaseView`/`ViewStruct`,
  acquires a declarative Hosanna view through `IInstancePool`, invokes its
  declarative `onMount`, reparents its renderer, or releases it as a nested
  declarative view. Using a pool for direct SceneGraph nodes is valid.
- Native registries and class maps do not register a controller whose only purpose is to host a declarative view.

Suggested searches:

```sh
rg -n "extends CollectionView|CollectionViewSupplementaryView|BaseView|ViewStruct|IInstancePool|onMount|insertChild|headerClass|headerComponent|footerClass|footerComponent" <changed-files>
```

## Gate 3: Declarative Idioms

- Complex cells live in `cells.*` fragments.
- Complex headers/footers live in component fragments.
- Geometry inside cells uses fragment constraints where possible.
- Data binding uses `${data.*}`.
- style/theme reuse uses `~theme.*`, `$extends`, and style keys.
- status appearance uses `normal`/`focused`/`selected`/`disabled`.
- row/item behavior uses supported DSL triggers.
- fragment callbacks are narrow and do not recreate a rendering framework.
- simple struct values use constructor blocks; callbacks and complex values use fluent methods.

## Gate 4: Focus

Build an edge table:

| Source ID | Direction | Target ID | Owner | Exists | Duplicate | Self-loop |
|---|---|---|---|---|---|---|

Fail for:

- missing targets;
- self-loops;
- wrapper IDs used as focus proxies;
- the same direction mapped by parent and child;
- screen/leaf controls naming shell navigation without an established contract;
- shell and content both trying to open/close or focus the side menu;
- non-side-menu controls opening the side menu on focus.

## Gate 5: Responsive And roku-simulator

## Gate 6: Rendering Efficiency

Inspect `getViews()` and collection lifecycle code for:

- cloning rows/items;
- `JSON.stringify` or signature construction;
- repeated transforms before equality/revision guards;
- full data-source replacement;
- per-render focus-map construction;
- state allocation in cell/header presentation;
- continuous supplementary updates;
- declarative update plus direct write of the same field;
- pooled fragments that do not fully rebind reused state.

Require cheap guards, stable identity/revisions, batched mutations, and stateless fragment reuse.

## Gate 7: Tests

Tests must fail if the architecture regresses. Require assertions for:

- no nested declarative Hosanna views in collection reuse;
- complete rebinding and cleanup for ViewFragment or retained/pooled-node
  supplementary presentation;
- no declarative mount/reparenting in reusable lifecycles;
- focus graph validity;
- fragment state after reuse;
- incremental/revision-gated data updates;
- relevant UX breakpoints and expressions;
- exact preservation of the known working behavior.

Reject tests that only assert a helper/class/method exists.

## Gate 8: Validation

## Verdict Template

```text
Verdict: PASS | FAIL | BLOCKED

Findings:
- [severity] file:line — mechanism, consequence, required correction

Scope:
- base/head:
- commits/files:
- unrelated changes:

Architecture:
- screen/collection:
- fragments/supplementaries:
- focus:

Performance:
- hot paths:
- pooling/reuse:

roku-simulator:
- config variants/breakpoints:
- capabilities:
- validated surfaces:

Validation:
- command/check — result

Residual risk:
- ...
```

## Incident Regression Set

Check these state transitions:

- collection wrapper duplicated focus ownership;
- Shorts routed focus to itself;
- content focus opened the TV side menu;
- supplementary lifecycle mounted a declarative `BaseView`;
- tests enshrined the invalid controller;
- rendering cloned/stringified complete collections before guarding;
- unrelated rigs lost `ScrollView`;
- a large mixed-purpose PR hid live, shorts, shell, and SDK regressions;
- CI green was treated as architectural approval.
