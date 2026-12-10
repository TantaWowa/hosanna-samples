# roku-simulator, SceneGraph, Scope, Test, And Validation Rules

## XPLAT-001 — Share Screen Architecture in Roku apps and the simulator

- **Classification:** preferred
- **Default severity:** MAJOR
- **Tags:** roku-simulator, screens, responsive
- **Applies when:** A feature runs on Roku and in the web simulator.

**Rule**

Keep the same screen and data architecture on Roku and in the web simulator
unless a real host capability makes sharing impossible.

**Rationale**

Forked screens drift in behavior, focus, data mapping, and lifecycle while
static presentation differences are already supported by configuration.

**Allowed exceptions**

A platform capability or interaction model that cannot be represented by the
shared public framework surface.

**Violation examples**

- Separate Roku and simulator screen classes only for spacing and size.
- Copying collection data logic into platform branches.

**Correct approach**

Share screen/data classes and vary static presentation, runtime geometry, or
host integration at their intended layers.

**Judge evidence**

Show the duplicated architecture and whether the difference is presentation,
geometry, or a true capability.

## XPLAT-002 — Separate Config Variants, Runtime Geometry, And Capabilities

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** responsive, config, device-layout, capabilities
- **Applies when:** Behavior or layout differs by expression, viewport, device,
  or host.

**Rule**

Use config variants for static expression-specific tokens and geometry, injected
`deviceLayout` or established breakpoint helpers for runtime viewport
decisions, and capability checks for real host features.

**Rationale**

Expression, viewport, and capability are different dimensions. Conflating them
can mistake a browser viewport for the simulated Roku resolution.

**Allowed exceptions**

Explicitly simulator-only or Roku bridge code may use its host APIs directly.

**Violation examples**

- Scattered `window` checks in shared views.
- Treating browser window dimensions as the Roku design viewport.
- Adding a new `compact-touch`/`ten-foot` taxonomy during one screen task.

**Correct approach**

Use the project's existing config layers, `deviceLayout`, breakpoint helpers,
and platform capabilities.

**Judge evidence**

Identify which dimension the code is testing and whether it uses the matching
framework layer.

## SG-001 — Use Direct SceneGraph At Legitimate Boundaries

- **Classification:** conditional
- **Default severity:** MAJOR
- **Tags:** scenegraph, native, supplementary, performance
- **Applies when:** Code directly creates, retains, observes, or mutates
  SceneGraph nodes.

**Rule**

Use direct SceneGraph where native integration, a framework extension, or an
efficient retained presentation path genuinely requires it. Do not use raw
SceneGraph as an escape hatch from Hosanna architecture.

**Rationale**

Hosanna intentionally organizes SceneGraph ownership and lifecycle. Direct
nodes are valid when they remain inside an explicit owner and cleanup contract.

**Allowed exceptions**

ViewFragment internals, bridge/platform implementations, retained or pooled
supplementary presentation, and framework-owned primitives.

**Violation examples**

- A screen manually builds a SceneGraph renderer instead of Hosanna views.
- Native observers survive their owner.
- New nodes are created repeatedly in a collection hot path.

**Correct approach**

Keep direct nodes retained or pooled, update them economically, and bind their
lifetime to an explicit owner.

**Judge evidence**

Identify the boundary, owner, construction frequency, updates, and cleanup.

## SCOPE-001 — Keep One Human-Authorized Purpose

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** scope, provenance, dependencies
- **Applies when:** Planning, implementing, repairing, refactoring, or reviewing
  a ticket, diff, branch, commit, or pull request.

**Rule**

The original human request and its explicit acceptance criteria are the scope
authority. A plan, route delta, replan, failing check, finding, repair phase,
allowed file, or the fact that a file is already touched grants no additional
authority. Keep every semantic edit within one requested outcome. Do not add a
new purpose, owner, platform, dependency or framework pin, public API, forbidden
boundary, screen, rig, demo, release, or architecture taxonomy without explicit
human direction.

A claimed prerequisite is in scope only when all of these are proven:

1. direct causal evidence shows a named acceptance criterion cannot be met
   without it;
2. it serves the same outcome, owner, and target set and changes no dependency,
   framework pin, or public API;
3. it is the smallest viable change; and
4. it has no independently useful outcome that can reasonably ship separately.

Pre-existing debt or failures, consistency, modernization, future-proofing,
testability, cleanup, or convenience never satisfy this test.

**Rationale**

Broad diffs hide regressions, complicate validation, and make architectural
review unreliable.

**Allowed exceptions**

Only a prerequisite that passes every predicate above and is explicitly named
in the plan. If proof is incomplete, stop and request direction.

**Violation examples**

- A screen migration combined with unrelated navigation and SDK changes.
- Fixing unrelated rigs opportunistically in the same PR.
- Reformatting or extracting helpers across unrelated hunks of an allowed file.
- Expanding an automated replan or repair to justify a new owner or purpose.

**Correct approach**

Classify every changed semantic hunk, not only every path, as requested,
prerequisite, generated, or unrelated. Remove unrelated edits. A route delta
may update rule applicability only; it cannot add work. Replanning may replace
the mechanism or paths only within the same authorized outcome.

**Judge evidence**

Compare the human request and criteria with the commit list, diff stat, every
changed file, and every semantic hunk. For a scope-creep finding, the smallest
correction is removal of the extraneous edit, never expansion of the plan.

## SCOPE-002 — Quarantine Discovered Refactoring

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** scope, refactor, cleanup, repair, provenance
- **Applies when:** Current work exposes adjacent debt, cleanup, or another
  potentially useful change.

**Rule**

Do not search beyond the request to inventory debt. A rename, move, extraction,
abstraction, ownership migration, cleanup, dependency change, rule-conformance
migration, adjacent bug fix, or broad test rewrite is outside scope unless it
is the explicit requested outcome or a prerequisite that passes `SCOPE-001`.
“Cleaner,” “nearby,” “reduces duplication,” and “makes implementation easier”
do not make it necessary.

Leave directly encountered, non-required debt unchanged. Surface it as a
separate `R-*` refactoring candidate with concrete evidence, why it is separate,
one standalone outcome and owner, likely allowed and forbidden paths/platforms,
behavior and public contracts to preserve, applicable rules and gates,
standalone acceptance criteria, known dependencies, baseline/post-change proof,
and the smallest independent first cut. An agent cannot promote its own
candidate. A nonblocking candidate does not enter the
current plan, diff, findings-to-repair loop, or validation scope and does not
prevent completion. If the requested outcome genuinely cannot proceed without
it and the prerequisite test fails, stop for explicit human authorization.

**Rationale**

Quarantine preserves useful architectural insight without turning discovery,
review, or automated repair into self-authorized scope growth.

**Allowed exceptions**

None without a new explicit human authorization and a bounded plan satisfying
`SCOPE-003`.

**Violation examples**

- Renaming nearby types while adding one control variant.
- Treating pre-existing debt as an automatic repair finding.
- Editing an `R-*` candidate because its path is already allowed.
- Weakening unrelated tests to accommodate an implementation.

**Correct approach**

Preserve unrelated code and tests. Record the candidate in the handoff's
`DEFERRED REFACTORING` section and continue when it is nonblocking. If it is
blocking, make no candidate edits and request a separate authorization.

**Judge evidence**

Prove the candidate was directly encountered, not actively inventoried; that
it was not edited or converted into repair scope; and that every actionable
finding's smallest correction remains inside the original authorized boundary.

## SCOPE-003 — Execute One Bounded Refactor Purpose

- **Classification:** mandatory
- **Default severity:** BLOCKER
- **Tags:** refactor, scope, invariants, proof, ownership
- **Applies when:** The human-authorized primary outcome is explicitly a
  refactor.

**Rule**

Execute one named, behavior-preserving refactor purpose across one cohesive
owner or contract. Before editing, record the debt mechanism, exact allowed and
forbidden paths, target platforms, public and observable invariants, baseline
evidence, post-change proof, and the one smallest independently reviewable cut.
An allowed file is not blanket permission; every semantic hunk must serve the
single purpose.

Do not mix feature work, behavior fixes, dependency or SDK changes, platform
expansion, framework releases, repository-wide normalization, broad formatting,
or adjacent cleanup. If changes can be independently reviewed, landed, or
reverted, they are separate refactors. A newly discovered follow-on is
quarantined under `SCOPE-002`; it never expands the active refactor. Stop before
changing the approved purpose, owner, platform set, dependency set, framework
pin, public contract, forbidden boundary, or human-gate status.

**Rationale**

Small, invariant-bound refactors are reviewable and reversible. Large mixed
rewrites hide behavior changes and make proof ambiguous.

**Allowed exceptions**

Only an explicitly authorized behavior or public-contract change named in the
request; it becomes a feature or fix criterion and must not be smuggled in as
refactoring.

**Violation examples**

- Combining several ownership migrations under one “cleanup” title.
- Bumping the framework while extracting an app component.
- Turning a local rename into repository-wide terminology normalization.
- Folding a newly discovered bug fix into the refactor.

**Correct approach**

Capture a passing or otherwise characterized baseline, make the smallest cut,
prove the named invariants on the final tree, and stop at the requested outcome.
Create separate `R-*` candidates for follow-ons.

**Judge evidence**

Compare every semantic edit to the one named debt and owner. Verify exact path
boundaries, baseline and final proof, preserved behavior/public contracts, and
the absence of independent purposes or follow-on cleanup.

## TEST-001 — Test Behavior And Architectural Invariants

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** tests, architecture, regression
- **Applies when:** A change affects framework ownership, focus, reuse,
  lifecycle, responsive behavior, or a prior incident mechanism.

**Rule**

Write tests that fail when the forbidden mechanism or user-visible behavior
regresses. Do not treat a test asserting that a helper, class, or method exists
as architectural evidence.

**Rationale**

Tests can preserve an incorrect implementation just as easily as a correct one.

**Allowed exceptions**

A behavior cannot be automated with current tooling; document the precise
manual evidence instead.

**Violation examples**

- A test blesses a supplementary controller class but never detects nested
  declarative mounting.
- Focus tests assert config strings without checking missing targets or loops.
- Reuse tests never present two different items through one instance.

**Correct approach**

Test that reusable collection paths do not host declarative Hosanna views; test
complete rebinding and cleanup for ViewFragment or retained/pooled-node
presentation, focus graph validity, incremental updates, responsive variants,
lifecycle cleanup, and the requested working behavior as applicable.

**Judge evidence**

Explain which architectural regression each test would catch and demonstrate
gaps in mechanism coverage.

## VAL-001 — Validate Every Affected Surface

- **Classification:** mandatory
- **Default severity:** MAJOR
- **Tags:** validation, platforms, builds, tests
- **Applies when:** Claiming implementation or review completion.

**Rule**

Run the repository-required checks and validate each affected platform or
expression in proportion to the change. Do not claim success when tests failed
before collection or an affected platform was not exercised.

**Rationale**

The browser simulator and Roku hardware have different execution constraints. A passing simulator check does not prove hardware behavior.

**Allowed exceptions**

An unavailable target or environment; report the exact skipped coverage and
residual risk.

**Violation examples**

- Passing web tests after changing Roku generation.
- Claiming native behavior from a standalone JS harness.
- Ignoring a test command that never collected tests.

**Correct approach**

Run the relevant unit tests and simulator build. Build the Roku package and verify changed device behavior on Roku hardware when available. Report unavailable checks explicitly.

**Judge evidence**

List commands, results, target coverage, failures, skips, and whether validation
actually reached the affected behavior.
