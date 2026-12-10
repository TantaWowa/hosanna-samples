# Framework-gap protocol

Apply when a requested capability has no obvious supported public seam.

| Classification | Meaning | Outcome |
| --- | --- | --- |
| Application policy | Product/domain behavior using a public seam | Keep in the app |
| Reusable app component | Cohesive product component built from public APIs | Keep in the app; record in its profile if agents may misclassify it |
| Missing framework capability | Generic need with no supported public seam | Stop and propose the smallest framework addition |
| Framework bug | Public/documented behavior fails in a minimal reproduction | Stop and propose a regression/fix in the framework |

Before classifying a gap, inspect the pinned public API, framework source/tests,
portable Samples when available, and curated symbols. Record every mechanism
examined.

For a missing capability or bug:

1. Create the smallest deterministic framework/Samples reproduction.
2. State affected platforms and the smallest plausible public surface.
3. Raise the classification and design to a human.
4. If approved, implement, test, and release the framework change first.
5. Pin the released version, then add only the thin application consumer.

An emergency app workaround may be proposed with an owner, upstream issue,
removal version/condition, and regression test, but it still requires explicit
human approval before implementation. Custom CollectionView rows/layouts and
ambiguous raw SceneGraph/native boundaries use the same stop gate.
