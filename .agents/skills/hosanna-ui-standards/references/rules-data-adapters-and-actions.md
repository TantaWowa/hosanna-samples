# Data Adapter And Action Rules

### Contents

- `DATA-001` — Adapt typed aspect data into finished rows.
- `DATA-002` — Compose pure `create...Row` factories.
- `DATA-003` — Keep collection runtime state on its screen.
- `ACTION-001` — Route semantic actions through the action manager.
- `CALLBACK-001` — Use narrow, portable local hooks.

Use semantic `create...Row` vocabulary only when the active candidate's live
code and pinned contracts support it. An implementation in another client may
suggest vocabulary but is not architecture authority. Partition adapters by
application aspect and keep shared row primitives at the narrowest genuinely
reusable app-wide boundary.

These rules do not prohibit legitimate dependency injection or framework
presentation ownership. IoC may construct and inject the owners named below;
injection does not transfer their responsibilities. `ViewFragmentProvider` and
`DynamicCell` remain the supported fragment/cell presentation path; adapters
and factories emit their data and settings keys but do not acquire or own them.

## DATA-001 — Adapt Typed Aspect Data Into Finished Rows

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** data-adapter, collection-view, rows, ownership, aspects
- **Applies when:** A screen converts a typed service or HTTP response into
  CollectionView content.

**Rule**

Use a stateless aspect-level data adapter that accepts typed data and returns
finished `ICollectionViewDataSourceRow[]`. Keep transport and loading in the
service/screen path; let the screen invoke the adapter and install its result in
the screen-owned data source.

Do not make an adapter own navigation, services, mutable UI state, lifecycle,
the action manager, a CollectionView, or a data source. Do not add pass-through
layers that merely rename or relay the same payload or rows.

**Rationale**

This gives the observable flow `screen loads typed data -> aspect adapter
composes rows -> screen installs rows -> CollectionView renders` without
creating a second controller layer.

**Allowed exceptions**

None documented. Dependency injection may construct the named owners, but it
does not transfer their responsibilities to the adapter.

**Violation examples**

- An adapter injects services or the action manager and owns a mutable data
  source.
- A pass-through provider relays the same payload or finished rows without a
  useful transformation.

**Correct approach**

Name the adapter for the aspect or response contract, keep it pure and
synchronous, and split it when distinct aspects or row vocabularies would make
one file monolithic. Do not create one adapter per screen unless the screens
have distinct typed response contracts. A literal `aspects/` directory is
optional; responsibility is the partition.

**Judge evidence**

Trace the typed response to final rows, then verify that runtime ownership
remains on the screen and that each intermediate abstraction transforms data in
a demonstrably useful way.

## DATA-002 — Compose Pure `create...Row` Factories

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** data-adapter, rows, factories, fragments, reuse
- **Applies when:** Application code constructs CollectionView rows or common
  card items.

**Rule**

Express row vocabulary as pure functions with semantic names such as
`createFeaturedRow`, `createContentRow`, `createFilterRow`, and
`createSourceRow`. Reuse app-wide content/card row primitives across aspects;
keep a factory aspect-local only when its row vocabulary is genuinely distinct.

Factories return row definitions and item data/settings keys. They do not
instantiate or own cells, services, state, navigation, callback registries, or
CollectionView objects. Cell presentation remains declarative in fragments and
configuration.

**Rationale**

Pure factories remove duplicated row construction while preserving
CollectionView, screen, and fragment ownership.

**Allowed exceptions**

None documented. An aspect-local factory remains valid when its row vocabulary
is genuinely distinct, as described by the rule.

**Violation examples**

- A row factory instantiates cells, services, callback registries, or a
  CollectionView.
- One generic provider accumulates every application row type without a
  cohesive domain owner.

**Correct approach**

Compose shared factories from thin aspect adapters. Preserve semantic IDs,
settings keys, item identity, and platform variants expected by configuration.
Do not create per-screen row machinery, one app-wide provider containing every
row type, or a generic technical folder such as `lib/` or `collection/rows`
when a content/domain owner exists.

**Judge evidence**

Inspect factory inputs/outputs and dependencies; prove it is deterministic,
presentation-declarative, and shared at the correct responsibility boundary.

## DATA-003 — Keep Collection Runtime State On Its Screen

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** data-adapter, screen, collection-view, data-source, lifecycle, state
- **Applies when:** A screen loads, filters, refreshes, or displays collection
  rows.

**Rule**

Let the screen own its actual `CollectionView`, mutable
`CollectionViewDataSource`, loading/error/refresh lifecycle, request-staleness
guards, and genuinely local state such as the selected filter or source. A
shared base screen may coordinate repeated screen behavior, but must not hide
the concrete collection behind a wrapper or transfer ownership to an adapter or
provider.

**Rationale**

Runtime ownership must coincide with lifecycle and focus ownership. Moving it
into a row provider makes refresh, disposal, selection, and stale completion
implicit.

**Allowed exceptions**

A shared base screen may coordinate repeated screen behavior, but the concrete
screen still owns its collection, mutable data source, and lifecycle.

**Violation examples**

- An adapter or row provider owns the mutable CollectionView data source.
- A wrapper hides the concrete collection and its refresh or disposal path
  from the screen.

**Correct approach**

Keep response data and local selections on the screen, derive finished rows
through the adapter, and update the stable screen-owned data source through its
public API.

**Judge evidence**

Identify the owner of the collection, data source, load request, local
selection, row installation, and disposal path.

## ACTION-001 — Route Semantic Actions Through The Action Manager

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** actions, navigation, routing, entitlement, authentication
- **Applies when:** A collection interaction requests navigation, playback,
  authentication, entitlement, or another application-level effect.

**Rule**

Produce or dispatch a semantic action through the centralized action manager so
routing and policy retain one interception point. Row adapters may configure
declarative semantic-action triggers or item action data, and screens may
dispatch selection events; adapters and factories must not navigate directly or
own the action manager.

**Rationale**

Central routing preserves authentication, login, entitlement, analytics, and
other policy consistently across entry points.

**Allowed exceptions**

A genuinely local interaction, such as selecting a filter and reloading the
same screen, may remain with the owning screen.

**Violation examples**

- A row adapter navigates or starts playback directly.
- A screen creates a duplicate effect path that bypasses the action manager's
  authentication, entitlement, or analytics interception.

**Correct approach**

Use the existing semantic action type and action-manager dispatch path. Keep a
truly local interaction, such as selecting a filter and reloading the same
screen, local unless application architecture gives it broader meaning.

**Judge evidence**

Trace normal content selection to the centralized interception point and check
that no adapter, factory, or duplicate direct call bypasses it.

## CALLBACK-001 — Use Narrow, Portable Local Hooks

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** callbacks, dsl, function-pointer, roku, roku-simulator
- **Applies when:** A row or item needs behavior not fully represented by a
  semantic action or declarative binding.

**Rule**

Use the narrowest supported DSL trigger, typed callback, or direct function
pointer. Keep truly local interactions on the owning screen. Do not introduce a
generic callback registry merely for indirection, capture mutable adapter state,
or depend on JavaScript closure/`.call` behavior that the pinned Hosanna
compiler does not preserve.

**Rationale**

Callback indirection obscures ownership and JavaScript-only function behavior
can compile into invalid or incompatible BrightScript.

**Allowed exceptions**

Use a supported local hook only when a semantic action or declarative binding
cannot represent the interaction, and keep it with the owning screen.

**Violation examples**

- A generic callback registry adds indirection without a required owner.
- A callback captures mutable adapter state or relies on closure/`.call`
  behavior that is not portable to the pinned Roku compiler.

**Correct approach**

Confirm the hook in the pinned public API. Prefer exported direct functions for
portable row callbacks, then validate web behavior and inspect generated
BrightScript/source maps for every new function-pointer mechanism.

**Judge evidence**

Identify why the hook is local, its owner and cleanup, its compiled call shape,
and the web/Roku evidence proving portability.
