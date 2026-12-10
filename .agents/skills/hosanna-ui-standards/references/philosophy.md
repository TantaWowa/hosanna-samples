# Hosanna Framework Philosophy

Hosanna lets applications be expressed declaratively while retaining the
performance characteristics and host integration of carefully written
SceneGraph applications.

The framework is intentionally opinionated. Architectural consistency is more
valuable than allowing every feature to invent its own UI mechanism.

Working code is not sufficient. Hosanna code should normally be:

- declarative;
- composable;
- data- and JSON-driven where appropriate;
- virtualized and pooled on growing collection paths;
- explicit about ownership and focus;
- safe across disposal, reuse, and async completion;
- economical in node creation and render-time allocation;
- shared in Roku apps and the simulator until a real capability requires divergence.

Hosanna does not hide SceneGraph behind an unrelated abstraction. It gives
SceneGraph structure, ownership, lifecycle, and roku-simulator semantics through
Hosanna primitives.

CollectionView embodies framework knowledge about full-page composition,
layout, focus, recycling, and constrained-device performance. Treat it as more
than a generic list widget.

Stable structure and presentation should live in declarative configuration when
the framework supports it. TypeScript should own genuinely dynamic behavior,
orchestration, state transformation, callbacks, async work, and platform
integration.

For collection-driven application data, screens own loading, local state, the
real CollectionView, and its mutable data source. Pure aspect adapters compose
typed responses into finished rows from shared `create...Row` factories;
fragments render those rows, and semantic application effects pass through the
central action manager.

Agents must assume the framework has an intended mechanism for common UI
problems before creating another abstraction. The governing question is:

> How does Hosanna intend this to be implemented?

Maximum performance on constrained targets, especially Roku, often produces a
clearer architecture on less constrained platforms too.
