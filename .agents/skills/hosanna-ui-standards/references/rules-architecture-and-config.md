# Architecture And Configuration Rules

## ARC-001 — Choose The Intended Hosanna Primitive

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** architecture, all, framework-primitives
- **Applies when:** Planning, implementing, or reviewing any Hosanna UI change.

**Rule**

Identify the intended Hosanna primitive before adding a custom mechanism. Use the established Roku application view, focus, state and configuration contracts.

**Rationale**

Foreign-framework structures can bypass Hosanna's rendering, lifecycle, focus,
configuration, pooling, and roku-simulator contracts while still appearing to
work locally.

**Allowed exceptions**

Direct host-platform work at a documented bridge or capability boundary.

**Violation examples**

- Introducing a component lifecycle copied from React.
- Managing focus with ad hoc DOM or native-view listeners.
- Building a parallel renderer around raw SceneGraph nodes.

**Correct approach**

Search current docs, APIs, tests, and working examples for the framework's
existing screen, controller, collection, fragment, focus, and lifecycle
mechanisms.

**Judge evidence**

Identify the custom mechanism, the Hosanna primitive it duplicates or bypasses,
and the resulting ownership or lifecycle conflict.

## ARC-002 — Keep Ownership At One Explicit Layer

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** architecture, ownership, controllers, focus
- **Applies when:** A feature crosses a screen, shell, controller, collection,
  row, fragment, service, or platform boundary.

**Rule**

Assign each behavior to one owner. Do not route the same focus transition,
rendering responsibility, lifecycle, or state change through multiple layers.

**Rationale**

Duplicated ownership creates self-targeting focus, redundant writes, stale
state, and behavior that depends on mount or update order.

**Allowed exceptions**

None currently documented. Coordination between owners is valid; duplicate
ownership is not.

**Violation examples**

- A shell and a screen both open the side menu on left focus.
- A wrapper and its CollectionView both declare the same next-focus edge.
- Declarative state and direct renderer code both write the same field.

**Correct approach**

Document the owner of screen state, collection policy, row policy, fragment
presentation, focus boundaries, async work, and cleanup before implementation.

**Judge evidence**

Trace the same behavior through each layer and show the competing owners or
write paths.

## ARC-003 — Prove A New Abstraction Is Necessary

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** architecture, extension, abstractions
- **Applies when:** Adding a controller type, collection helper, focus system,
  renderer, cell type, layout type, lifecycle helper, or surface taxonomy.

**Rule**

Prove that current configuration, fragments, row settings, data sources, public
callbacks, DSL actions, composition, or supported extension points cannot
represent the requirement before introducing a new abstraction.

**Rationale**

Convenience abstractions often hide ownership and freeze one screen's
assumptions into a reusable layer.

**Allowed exceptions**

A framework-authorized extension with a documented missing capability.

**Violation examples**

- A generic collection wrapper that leaks shell focus IDs.
- A new surface resolver created during a single-screen task.
- A custom rendering callback layer that repeats fragment data binding.

**Correct approach**

State the missing capability, inspect the pinned framework version, and use the
smallest supported extension point.

**Judge evidence**

Compare the abstraction with current public APIs and show whether the claimed
gap exists.

## CFG-001 — Keep Stable Presentation Declarative

- **Classification:** preferred
- **Default severity:** MINOR
- **Tags:** json, config, styling, fragments, rows
- **Applies when:** Structure, style, geometry, state appearance, row settings,
  or reusable presentation is stable.

**Rule**

Put stable presentation in app configuration where supported. Use fragments,
theme values, row and cell style keys, state blocks, constraints, `$extends`,
and data binding before imperative TypeScript.

**Rationale**

Declarative configuration preserves reuse, server-driven composition,
roku-simulator variants, state styling, and renderer optimization.

**Allowed exceptions**

Behavior that is genuinely dynamic, computed from runtime state, asynchronous,
or tied to a host capability.

**Violation examples**

- Constructing a complex cell tree in TypeScript.
- Reapplying focused appearance from an event handler instead of state blocks.
- Hardcoding row geometry that already has a config variant.

**Correct approach**

Use `${data.*}`, `~theme.*`, state-specific views, fragment constraints, row
settings, and config variants; keep TypeScript for orchestration and dynamic
behavior.

**Judge evidence**

Identify stable imperative construction and the existing declarative facility
that can express it.

## CFG-002 — Keep Dynamic Behavior In The Narrowest Supported Hook

- **Classification:** preferred
- **Default severity:** MINOR
- **Tags:** callbacks, dsl, typescript, fragments
- **Applies when:** Declarative data and styles cannot fully express behavior.

**Rule**

Use the narrowest existing dynamic mechanism: DSL triggers, registered fragment
functions, fragment callbacks, row callbacks, screen methods, then a supported
framework extension.

**Rationale**

A narrow hook retains framework ownership and avoids creating a second
rendering or navigation system.

**Allowed exceptions**

Documented bridge or host integration code may use its platform API directly.

**Violation examples**

- A broad callback that manually reconstructs a fragment.
- Screen code reaching into CollectionView internals for a supported DSL action.

**Correct approach**

Escalate through supported mechanisms only as the requirement demands.

**Judge evidence**

Show that the implementation selected a broader mechanism despite an adequate
narrower public hook.

## EXT-001 — Do Not Specialize Concrete Framework Primitives For Convenience

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** extension, subclassing, collection-view, controllers
- **Applies when:** Application code proposes to subclass or wrap
  `CollectionView`, `NavController`, `TabController`, or another concrete
  framework primitive.

**Rule**

Do not subclass or wrap a concrete framework primitive merely to share screen
construction, inject app policy, expose external focus targets, or avoid its
configuration and composition model.

**Rationale**

Concrete primitives own complex internal lifecycle, focus, navigation, and
pooling contracts. Application specializations easily couple to internals and
duplicate ownership.

**Allowed exceptions**

- Framework-owned specialized primitives.
- An application extension explicitly approved by the framework author after a
  missing public capability is demonstrated.
- Supported subclassing of `CollectionViewSupplementaryView`, governed by
  `SUP-001` and `SUP-002`.

**Violation examples**

- `AppCollectionView extends CollectionViewView` solely to animate or configure
  screen rows.
- `CustomTabController extends TabControllerView` to add screen-specific focus
  behavior.
- A wrapper that forwards shell IDs into its child collection.

**Correct approach**

Let the screen own the concrete primitive. Use its public configuration, data,
callbacks, DSL, and composition APIs. Extend `BaseAggregateView` only when the
requirement is genuinely a new aggregate controller and current source supports
that boundary.

**Judge evidence**

Show the subclass or wrapper, its purpose, and the existing composition or
configuration path it bypasses. Treat legacy sample subclasses as evidence to
investigate, not automatic permission.

## CTRL-001 — Use Aggregate Controllers Only For Aggregate Ownership

- **Classification:** conditional
- **Default severity:** MAJOR
- **Tags:** controllers, navigation, aggregate-view
- **Applies when:** A new controller coordinates navigable child views or
  transitions.

**Rule**

Use the current base aggregate-controller extension layer when a genuinely new
aggregate ownership model is required. Do not use it to recreate NavController,
TabController, or simple screen composition.

**Rationale**

Aggregate controllers own presentation, transition, visibility, focus, and
child lifecycle semantics.

**Allowed exceptions**

None currently documented.

**Violation examples**

- A new aggregate controller that is functionally a renamed tab controller.
- Using aggregate ownership for a decorative screen region.

**Correct approach**

Compose existing controllers or keep the behavior on the screen unless the
feature truly manages navigable children as an aggregate.

**Judge evidence**

Identify the child lifecycle and transition responsibility that does or does not
justify aggregate ownership.
