# Focus, Lifecycle, Reuse, And Performance Rules

## FOCUS-001 — Respect Focus Ownership Boundaries

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** focus, ownership, collection-view, shell
- **Applies when:** Adding or changing directional focus, initial focus,
  restoration, overlays, shell regions, controls, or collection content.

**Rule**

Let the shell own shell-region transitions, the screen own transitions between
regions inside the screen, CollectionView own row/item focus, and a leaf control
own only local sibling transitions automatic focus cannot resolve. Route a
direction at one ownership boundary.

**Rationale**

Duplicated or leaked focus ownership produces self-loops, missing targets,
unexpected shell behavior, and conflicts with CollectionView restoration.

**Allowed exceptions**

An established explicit contract between two owners.

**Violation examples**

- A leaf screen names a side-menu node directly without a shell contract.
- Wrapper and child both route left.
- App code manually focuses rendered collection cells.

**Correct approach**

Use declarative focus facilities and supported CollectionView focus settings;
define explicit boundary contracts only where needed.

**Judge evidence**

Reconstruct focus edges with source, direction, target, owner, existence,
duplication, and self-loop status.

## FOCUS-002 — Plan Initial, Directional, Return, And Restored Focus

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** focus, planner, overlays, navigation
- **Applies when:** A screen combines fixed controls, collections, tabs,
  overlays, custom rows, or multiple focus regions.

**Rule**

Specify initial focus, directional transitions, return focus, restoration after
navigation/overlay dismissal, and the owner of each change.

**Rationale**

Focus behavior is part of the architecture on remote-driven surfaces, not a
polish task after layout.

**Allowed exceptions**

A single-region screen fully handled by automatic framework focus; state that
this is the case.

**Violation examples**

- A fixed action strip above a collection with no route back.
- Closing a dialog without a defined return target.

**Correct approach**

Include a focus plan and verify all explicit IDs exist and are reachable.

**Judge evidence**

Identify missing focus states or transitions and reproduce the stranded or
misrouted path.

## REUSE-001 — Fully Rebind Reused Presentation State

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** fragments, cells, supplementary, pooling, recycling
- **Applies when:** A fragment, cell, row, supplementary view, or node can be
  reused.

**Rule**

Treat every reused presentation object as stateful from its previous use.
Reapply or reset every data-, status-, focus-, selection-, visibility-, and
layout-dependent property.

**Rationale**

Pools intentionally return existing objects. Partial binding exposes stale
content and appearance.

**Allowed exceptions**

Properties proven immutable for the lifetime of the pooled style key.

**Violation examples**

- Clearing a badge only when new data has a badge.
- Reused supplementary content retaining the previous focused index.
- A fragment callback assuming fresh nodes.

**Correct approach**

Make binding complete and idempotent; add a reuse test that presents differing
states through the same instance.

**Judge evidence**

Trace properties across at least two uses and show any path that fails to reset
the prior value.

## LIFE-001 — Give Every Observer And Subscription An Owner And Cleanup Path

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** lifecycle, observers, observables, notifications, services
- **Applies when:** Registering callbacks, observers, subscriptions,
  notifications, timers, or service listeners.

**Rule**

Name the lifecycle owner and remove, unsubscribe, cancel, or otherwise dispose
the registration deterministically when that owner is released, detached,
replaced, or reused.

**Rationale**

Hidden or released views can remain active, mutate stale state, retain trees,
and duplicate work.

**Allowed exceptions**

A process-lifetime singleton subscription whose owner and lifetime are
explicitly documented.

**Violation examples**

- A hidden tab screen remains subscribed after root replacement.
- A recyclable presentation object accumulates observers.
- Notification handlers are registered without removal.

**Correct approach**

Tie registration and cleanup to the current framework lifecycle and test
release/reuse.

**Judge evidence**

Pair each registration site with its owner and cleanup path.

## ASYNC-001 — Prevent Stale Async Completion

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** async, lifecycle, recycling, data
- **Applies when:** Async work can outlive a screen, row, cell, fragment,
  supplementary view, request, or selected item.

**Rule**

Do not apply an async result to an owner that has been released, replaced,
detached, or recycled for different data. Cancel the work or validate current
ownership/version before applying the result.

**Rationale**

Async completion order is independent of UI ownership and reuse.

**Allowed exceptions**

Immutable process-level cache population that does not mutate a disposed UI
owner.

**Violation examples**

- An image or metadata request updates a recycled card.
- A screen response applies after navigation to another request.
- A released supplementary receives a timer callback.

**Correct approach**

Use cancellation, request identities, data revisions, or lifecycle guards
appropriate to the current framework API.

**Judge evidence**

Trace the start, owner, completion, guard, and cleanup of each relevant async
operation.

## PERF-001 — Put Cheap Guards Before Expensive Render Work

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** performance, render-path, getViews, allocation
- **Applies when:** Code runs during render, collection updates, layout, focus,
  or supplementary presentation.

**Rule**

Check stable identity, version, revision, or cheap equality before cloning,
mapping, serializing, allocating view state, or rebuilding focus graphs.

**Rationale**

A guard after O(rows + items) work does not prevent the cost it exists to
avoid.

**Allowed exceptions**

The data set is proven tiny and the simpler path is documented, or the work is
unavoidable for every render.

**Violation examples**

- `JSON.stringify` of all rows/items before comparing a signature.
- Full array cloning before checking a revision.
- Per-render focus-map allocation for unchanged inputs.

**Correct approach**

Preserve data identity or revisions and return before expensive transforms.

**Judge evidence**

Order the operations and identify work performed before the first effective
change guard.

## PERF-002 — Batch Incremental Collection Updates

- **Classification:** preferred
- **Default severity:** MAJOR
- **Tags:** performance, collection-view, data-source
- **Applies when:** Mutating CollectionView rows or items.

**Rule**

Use incremental data-source operations, batch related mutations, and call
`applyUpdates()` once when possible. Avoid replacing complete data sources for
small changes.

**Rationale**

The data source is designed for incremental, versioned changes and consolidated
invalidation.

**Allowed exceptions**

A true full replacement or framework API limitation demonstrated in the pinned
version.

**Violation examples**

- Rebuilding every row for one appended page.
- Applying each item mutation separately.

**Correct approach**

Use append/update/remove operations with stable row/item identities and one
consolidated apply.

**Judge evidence**

Compare the changed data scope with the invalidation and allocation scope.

## PERF-003 — Do Not Duplicate Declarative And Direct Writes

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** performance, rendering, fragments, scenegraph
- **Applies when:** Code updates fields represented in declarative state or
  fragment configuration.

**Rule**

Do not update the same presentation property through declarative state and a
direct renderer/node write in the same behavior path.

**Rationale**

Duplicate writes waste work, create ordering dependencies, and split ownership.

**Allowed exceptions**

A documented host synchronization step where both writes target distinct
owners, not the same presentation field.

**Violation examples**

- `setState({ x })` followed by `renderer.translation = [x, y]`.
- A fragment binding and callback both setting the same label text.

**Correct approach**

Choose the framework-owned declarative path or the justified retained-node path
for that field.

**Judge evidence**

Trace each write to the same effective node property and execution cycle.
