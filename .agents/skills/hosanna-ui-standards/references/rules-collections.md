# Collection, Row, Cell, And Supplementary Rules

## COL-001 — Use CollectionView For Collection-Driven Pages

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** collection-view, collections, virtualization, pages
- **Applies when:** A production screen is substantially composed of dynamic,
  growing, remote, heterogeneous, or screen-sized lists, rails, grids, sections,
  selectors, or interstitial content that needs collection focus and recycling.

**Rule**

Use CollectionView as the primary page-composition system. Model the page as
data plus configured semantic rows before assembling multiple scrolling
containers manually.

**Rationale**

CollectionView is Hosanna's declarative full-screen system. It owns row and cell
composition, scrolling, focus, positioning, incremental data updates, reuse,
and rendering.

**Allowed exceptions**

- A bounded set of real views where full instantiation is intentional.
- A specialized Repeater/GridRepeater use justified by current source and a
  concrete requirement not needing CollectionView's row/page semantics.
- A framework-authorized custom collection primitive.

**Violation examples**

- A remote card page built from ScrollView plus Repeater with manual focus.
- Separate rails and selectors manually synchronized despite fitting semantic
  CollectionView rows.

**Correct approach**

Create a screen-owned CollectionView, map content to data-source rows, use row
settings for policy, and render cells/supplementaries with fragments.

**Judge evidence**

Describe the page's dynamic collection semantics and show the manual layout,
focus, or reuse behavior replacing CollectionView.

## COL-002 — Let The Screen Own Its Actual CollectionView

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** collection-view, ownership, wrappers, focus
- **Applies when:** A screen contains a CollectionView.

**Rule**

Let the screen own and configure the real CollectionView. Do not insert a
generic wrapper or subclass to share screen construction or external focus
policy.

**Rationale**

Wrappers hide the true focusable owner and can duplicate focus routing,
lifecycles, and layout state.

**Allowed exceptions**

A framework-owned public primitive explicitly designed to wrap CollectionView.

**Violation examples**

- A wrapper and CollectionView both marked as initial focus.
- A helper that accepts arbitrary shell focus IDs.
- A subclass used only to install row data and callbacks.

**Correct approach**

Share pure data mapping, config styles, callbacks, or screen-level helper
functions while keeping the concrete CollectionView in the screen's view tree.

**Judge evidence**

Trace the view hierarchy and focus maps to show whether the screen owns the
actual collection.

## COL-003 — Do Not Reimplement CollectionView Internals

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** collection-view, recycling, focus, layout, visibility
- **Applies when:** Code manages CollectionView content, positioning, or focus.

**Rule**

Do not manually recreate CollectionView's row/item recycling, lazy rendering,
focus movement, focus restoration, visibility tracking, scroll-position
management, or layout through application code.

**Rationale**

Those behaviors are coupled and performance-sensitive. Reimplementing one
usually breaks another.

**Allowed exceptions**

Framework-internal work explicitly changing the primitive itself.

**Violation examples**

- App code acquiring cells from internal pools.
- Manual cell focus movement based on rendered indices.
- A second visibility cache outside the data source and CollectionView.

**Correct approach**

Use public data-source changes, row settings, focus settings, callbacks, and DSL
actions.

**Judge evidence**

Identify the manually managed behavior and the public CollectionView owner it
duplicates.

## ROW-001 — Rows Own Row-Level Policy

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** rows, layout, focus, collection-view
- **Applies when:** Behavior or presentation applies to a complete collection
  row.

**Rule**

Express row-level layout, positioning, focus strategy, interaction triggers,
header/footer settings, and collection behavior through row data/settings or a
supported custom row.

**Rationale**

Putting row policy into every cell duplicates work and prevents CollectionView
from coordinating the row.

**Allowed exceptions**

Item-specific variations supported through mixed cell style keys, item focus
settings, or item triggers.

**Violation examples**

- Every cell calculates the rail's position.
- Cell callbacks implement row-wide focus movement.
- Header policy is copied into item data.

**Correct approach**

Keep item presentation in fragments and row policy in the data-source row and
resolved row settings.

**Judge evidence**

Show repeated item/cell logic that represents a row-wide decision.

## ROW-002 — Justify Custom Rows By A Row-Level Requirement

- **Classification:** conditional
- **Default severity:** MAJOR
- **Tags:** rows, custom-row, extension
- **Applies when:** Introducing or selecting a custom row/layout type.

**Rule**

Use a custom row only for behavior that is genuinely row-level and cannot be
expressed by current standard row types, settings, fragments, or callbacks.

**Rationale**

Custom rows are a significant extension point with layout, focus, reuse, and
rendering responsibilities.

**Allowed exceptions**

None currently documented beyond a demonstrated row-level requirement.

**Violation examples**

- A custom row created only to obtain a different card visual.
- A custom row replacing an existing mixed-cell or sticky-row configuration.

**Correct approach**

Document the missing standard-row capability and the exact supported custom-row
contract before implementation.

**Judge evidence**

Compare the requirement with available row settings and show whether the gap is
real.

## CELL-001 — Use DynamicCell With Fragments

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** cells, dynamic-cell, fragments, pooling
- **Applies when:** Rendering application collection cells.

**Rule**

Use the framework's DynamicCell and vary application cell presentation through
fragment styles, data, state blocks, constraints, and mixed cell style keys. Do
not create an application DynamicCell subclass merely to customize presentation.

**Rationale**

DynamicCell already owns fragment acquisition, binding, status, parenting, and
reuse. A new cell type duplicates that lifecycle.

**Allowed exceptions**

A framework-internal cell primitive explicitly required by a new framework
capability.

**Violation examples**

- `PosterCell extends DynamicCell`.
- A new cell class created for a hero tile layout.
- Imperative nodes constructed in a cell instead of a fragment.

**Correct approach**

Create or evolve `cells.*` fragments and select them through row or item style
keys.

**Judge evidence**

Show the custom cell type and whether its behavior can be expressed by current
fragment and style APIs.

## SUP-001 — Never Host Declarative Hosanna Views In Supplementary Lifecycles

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** supplementary, collection-view, lifecycle, performance
- **Applies when:** Implementing a collection header, footer, or other
  supplementary reusable presentation.

**Rule**

Do not mount a declarative `BaseView` or `ViewStruct` inside a supplementary
view. Do not acquire one from `IInstancePool`, call its declarative `onMount`,
reparent its renderer, drive it with `setState`, or release it as a nested
declarative view from the collection hot path.

**Rationale**

Declarative Hosanna views have a lifecycle and renderer owner that conflicts
with the supplementary reusable lifecycle. Mounting one there splits ownership
and adds unnecessary work.

**Allowed exceptions**

None currently documented.

**Violation examples**

- A supplementary controller mounts an app `BaseView` into the row container.
- A pooled declarative view has its renderer inserted under the supplementary
  node.

**Correct approach**

Favor ViewFragments. Direct SceneGraph nodes are valid under `SUP-002`.

**Judge evidence**

Search the supplementary path for `BaseView`, `ViewStruct`, `IInstancePool`,
declarative `onMount`, renderer insertion/reparenting, or declarative `setState`.

## SUP-002 — Judge Supplementary Views By Efficiency And Lifecycle Safety

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** supplementary, fragments, scenegraph, pooling, performance
- **Applies when:** A base or custom supplementary view creates, owns, updates,
  or releases presentation.

**Rule**

A supplementary view may implement any required behavior. It must do so
efficiently inside its reusable lifecycle. Favor ViewFragments. When using
direct SceneGraph nodes, retain or pool them, avoid repeated construction and
redundant writes, fully update reused state, and release owned resources
deterministically.

**Rationale**

The architectural constraint is not how much behavior a supplementary owns; it
is avoiding expensive, split, or stale presentation mechanisms in a hot path.

**Allowed exceptions**

Continuous presentation work is allowed when the visual requirement genuinely
changes continuously and the cost is measured or otherwise justified.

**Violation examples**

- Rebuilding the same node tree on every scroll update.
- Writing the same property through a fragment and direct node access.
- Retained nodes leaking after the supplementary is released.
- Reused presentation exposing the previous row's state.

**Correct approach**

Use the base fragment-backed controller where sufficient, or implement a custom
supplementary with retained fragments/nodes and explicit reuse and cleanup.

**Judge evidence**

Inspect construction frequency, presentation update mode, ownership, state
rebinding, direct writes, and release behavior. Do not flag custom behavior by
itself.

## REP-001 — Repeater Is Not The Default Page Collection

- **Classification:** preferred
- **Default severity:** MAJOR
- **Tags:** repeater, collection-view, pages
- **Applies when:** Choosing Repeater or GridRepeater for production application
  collection content.

**Rule**

Prefer CollectionView for full-screen or row-composed collection pages.
Justify Repeater/GridRepeater from a concrete specialized requirement and
current framework evidence.

**Rationale**

Repeater source has visible-item behavior, but CollectionView is the documented
declarative full-screen system with data-source rows, fragments, focus, DSL, and
page composition. Capability alone does not make Repeater the default.

**Allowed exceptions**

Small bounded repetition or a specialized repeater layout whose lifecycle and
focus requirements are intentionally simpler than CollectionView.

**Violation examples**

- Selecting Repeater for a remote multi-section card page because it can repeat
  views.
- Nesting repeaters and scroll views to recreate CollectionView rows.

**Correct approach**

Run the CollectionView decision gate and record why row/page semantics are not
needed.

**Judge evidence**

Compare the implemented semantics with both primitives; do not report a
violation solely because the word `Repeater` appears.

## SCROLL-001 — Use ScrollView For Bounded Real Views

- **Classification:** conditional
- **Default severity:** MAJOR
- **Tags:** scroll-view, collections, performance
- **Applies when:** Choosing ScrollView as the main scrolling primitive.

**Rule**

Use ScrollView when rendering the complete bounded child tree is intentional
and safe. Do not use it as the foundation for a dynamic page that needs
CollectionView's row, focus, data-source, or reuse semantics.

**Rationale**

ScrollView is a valid Hosanna primitive, but its ownership model differs from a
collection-driven page.

**Allowed exceptions**

None beyond the stated bounded-real-view applicability.

**Violation examples**

- A large remote grid inside ScrollView.
- Manual focus restoration across dynamic ScrollView children.

**Correct approach**

Keep finite detail-page content in ScrollView; move growing/repeated page
composition to CollectionView.

**Judge evidence**

Measure or characterize content bounds, growth, focus semantics, and whether all
children are intentionally real at once.
