# Hosanna Intent-to-Primitive Patterns

Patterns are defaults, not substitutes for current source evidence. Cite the
rules that justify the chosen shape.

## Full TV Landing Or Browse Page

**Intent:** Hero content, selectors, rails, grids, interstitials, sticky or
position-aware content, and remote data.

**Default shape:** One screen-owned CollectionView composed from semantic rows.
Use data-source rows for content, row settings for row policy, fragments for
cells and supplementary presentation, and the CollectionView focus/positioning
model.

**Decision point:** Keep a small fixed action strip outside only when it is
truly constant and has an explicit focus boundary.

**Avoid:** Several unrelated scrolling systems glued together with manual focus
and scroll synchronization.

## Dynamic Card Grid

**Intent:** Growing or remote card results with recycling and focus.

**Default shape:** CollectionView with an appropriate grid/list row and
fragment-backed DynamicCells.

**Avoid:** Rebuilding collection focus, layout, visibility, or recycling in a
ScrollView/Repeater composition.

## Horizontal Content Rail

**Intent:** A focusable row of repeated content.

**Default shape:** A CollectionView row. The row owns layout and focus policy;
the fragment owns card presentation.

## Typed Response To Collection Rows

**Intent:** Several screens or response shapes share content/card rows without
duplicating loading and row construction.

**Default shape:** The screen loads typed service data and owns its
CollectionView, mutable data source, lifecycle, and local selection. A thin
aspect data adapter returns final `ICollectionViewDataSourceRow[]` by composing
pure semantic `create...Row` factories. Shared content factories live at an
app-wide content boundary; genuinely distinct row vocabulary stays with its
aspect. Fragments and config own cell presentation.

**Actions:** Configure or dispatch semantic application actions through the
central action manager. Keep a filter/source change local when it has no
application-wide meaning.

**Avoid:** Stateful row providers, pass-through adapters, generic callback
registries, navigation inside adapters, per-screen card factories, generic
technical dumping grounds such as `lib` or `collection/rows`, and one
monolithic adapter covering unrelated aspects.

## Heterogeneous Rail

**Intent:** One row containing multiple card presentations.

**Default shape:** Use mixed cell style keys where the pinned framework supports
them. Keep the shared DynamicCell mechanism and select fragment styles per item.

**Avoid:** New cell classes merely to obtain different visuals.

## Rich Full-Width Or Full-Screen Interstitial

**Intent:** A semantic row with behavior or measurement not expressible by the
standard row set.

**Default shape:** First exhaust configured standard rows and mixed fragments.
Use a supported custom row only when the requirement is genuinely row-level and
the extension API is confirmed.

## Small Fixed Control Strip

**Intent:** A bounded set of controls above or beside collection content.

**Default shape:** Ordinary Hosanna controls may sit outside CollectionView when
they do not participate in scrolling collection semantics.

**Required:** Define initial focus, transitions into the collection, transitions
back, and the owner of each boundary.

## Collection Header Or Footer

**Intent:** Passive or presentation-aware supplementary content attached to a
row.

**Default shape:** Configure a fragment-backed header/footer component and use
the base supplementary controller.

**Extension:** A custom `CollectionViewSupplementaryView` may implement any
required behavior. Do not host declarative Hosanna views in its reusable
lifecycle. Favor ViewFragments; direct SceneGraph nodes are valid when retained
or pooled, updated economically, and released deterministically.

## Bounded Real-View Detail Page

**Intent:** A finite set of real views whose complete instantiation is
intentional and safe.

**Default shape:** ScrollView can be appropriate. Do not force CollectionView
when the screen has no collection semantics.

**Decision point:** If repeated, remote, heterogeneous, or growing content
becomes the page's primary structure, revisit CollectionView.

## Responsive Shared Screen

**Intent:** One feature on Roku and in the web simulator.

**Default shape:** Share screen and data classes. Put static expression
differences in config variants, runtime geometry in injected `deviceLayout` or
established breakpoint helpers, and true host differences behind capability
checks.

**Avoid:** Browser viewport checks as a substitute for device metrics, or a new
surface taxonomy created inside one feature.
