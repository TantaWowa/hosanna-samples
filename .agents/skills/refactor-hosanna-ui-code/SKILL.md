---
name: refactor-hosanna-ui-code
description: Execute one explicitly authorized, behavior-preserving Hosanna UI refactor within an approved boundary. Use only when refactoring is the named primary outcome; during feature, fix, or ordinary repair work, quarantine discovered debt instead of changing it.
---

# Refactor one Hosanna boundary

This skill grants no scope or approval. Execute its refactoring workflow only
when the original human request or later explicit human direction authorizes a
refactor as the primary outcome and names one debt to change. The approved plan
must record that authority as `work kind=refactor`, but a coordinator-approved
or agent-written plan cannot create it. A branch name, deferred-refactor record,
judge finding, rule violation, nearby cleanup, or allowed file path is not
authorization.

Tawi may inject this skill statically during every implementation and repair
phase. When the human did not authorize refactoring, do not use this skill to
edit; apply only the quarantine rule below and defer execution to the ordinary
implementer. When the human did authorize refactoring but the Boundary omits or
mislabels `work kind=refactor`, request an in-boundary replan before any edit.

## Establish authority

1. Read every applicable `AGENTS.md`, the original human request and acceptance
   criteria, the approved five-entry plan, and the current base revision,
   inspected head, and dirty-state record from the candidate worktree. Read the
   repository profile when one exists. Independently verify that
   `work kind=refactor` describes the human-authorized primary outcome rather
   than trusting the plan label.
2. Under Tawi, require the candidate's
   `.agents/skills/hosanna-ui-standards/` package. Outside Tawi, prefer that
   checked-in package and otherwise use the installed `hosanna-ui-standards`
   package selected by the host. From the one selected package, load its
   top-level skill, philosophy, rule index, workflow contract, `SCOPE-001`,
   `SCOPE-002`, `SCOPE-003`, and every pack routed by the mechanisms that the
   refactor will touch. Never combine a top-level skill with references from
   another checkout or installation; a missing Tawi candidate-local package is
   `BLOCKED`.
3. Inspect the pinned public contracts, tests, and repository evidence for the
   named owner. Read operational guidance only for affected proof surfaces.
   Existing code may establish the current mechanism, but it does not expand
   the requested outcome.

Stop before editing unless the approved contract states all of the following:

- one named debt and one behavior-preserving outcome;
- one cohesive owner, boundary, or public contract;
- the concrete current mechanism and evidence for changing it;
- observable behavior, public APIs, data semantics, focus, lifecycle, config,
  generated artifacts, and platform behavior that must remain unchanged;
- the base revision, inspected head, initial dirty state, exact allowed paths,
  exact forbidden paths, target platforms, and explicit non-goals;
- the smallest standalone cut, with no independently useful second purpose;
- explicit standalone acceptance criteria mapped to observable proof;
- dependencies and ordering constraints, with `none` stated when there are no
  external, framework, release, or prerequisite dependencies;
- baseline evidence and the focused, repository, and affected-platform proof
  that must pass after the cut; and
- every prerequisite, exception, and human or framework gate.

Missing authority, a missing supported seam, or any expansion beyond the
original human request is `BLOCKED` and uses `outcome: fail` under Tawi. Request
replanning only when the same authorized debt and outcome need a replacement
mechanism or path contract. Do not fill either gap by guessing or by creating a
broader abstraction.

## Execute the smallest cut

- Preserve pre-existing user changes and edit only the named debt in allowed
  paths. An allowed file is not permission to alter unrelated hunks.
- Keep the existing cohesive owner unless changing that owner is the sole
  authorized outcome. Follow the routed Hosanna rules and pinned public seams;
  do not invent a wrapper, base class, generic helper, custom row/layout,
  platform fork, compatibility layer, or framework workaround as a shortcut.
- Do not combine a feature, behavior fix, dependency or SDK change, platform
  expansion, framework release, broad rename, formatting campaign, test
  modernization, or neighboring cleanup with the refactor.
- Treat independently reviewable, landable, or revertible purposes as separate
  work. If the cut crosses another owner or contract for an independently useful
  result, stop and split it rather than making the active refactor larger.
- Change tests only to preserve or prove observable behavior and legitimate
  architectural invariants. Do not replace one private-shape assertion with
  another or weaken a rule, test, build, or validation requirement.
- Correct a failure caused by the refactor only when the smallest correction is
  inside the approved purpose and paths. Report pre-existing or unrelated
  failures without repairing them. Return `replan` only when a replacement
  mechanism or path remains inside the original authorized debt and outcome.
  Return `fail` as `BLOCKED` before a new purpose, independently useful debt,
  platform, dependency, framework change, exception, or human gate enters the
  work.

Compare the final diff with the baseline by semantic hunk, not just by path.
Every changed hunk must be necessary for the one authorized outcome or its
proof. Revert introduced scope creep rather than documenting it as acceptable.

## Quarantine follow-on refactors

Do not search outside the evidence needed for the active work to inventory
debt. When directly encountered debt is not necessary for the authorized cut,
leave its source and tests unchanged and emit the complete deferred-refactor
record required by `SCOPE-002`. Never add that record to current criteria,
allowed paths, validation scope, or a repair directive, and never promote it
without a new explicit authorization and plan.

When a human later promotes an `R-*` record, treat it only as evidence for a
new plan. Before editing, re-establish its mechanism against the new base and
require the plan to restate its standalone outcome, acceptance criteria,
dependencies, owner, allowed and forbidden paths, preserved invariants, and
proof. Candidate wording never supplies missing authority or a stale contract.

A nonblocking deferred refactor does not prevent completion. If the active
outcome genuinely cannot be completed without separately authorizing it, stop
before editing the larger boundary and return `fail` as `BLOCKED`. Do not
implement the candidate first and ask for approval afterward.

## Repair and Tawi responses

During a Tawi `repair` phase, repair only actionable findings that concern the
already authorized refactor. An `R-*` deferred-refactor record is never repair
authority. A finding that requires another refactor, owner, or boundary returns
`fail` as `BLOCKED`; use replanning only for a replacement mechanism or path
inside the same original authorization.

Use the ordinary implementation skill's fixed Tawi response envelope and
outcome values; do not add fields or invent a refactoring outcome. In `summary`,
record `work kind=refactor`, the inspected base, final head and dirty state, the
named debt and owner, preserved invariants, final paths, applied rule IDs,
deviations, proof added or run, and coordinator-owned validation still
required. End `summary` with a fixed `DEFERRED REFACTORING` section using the
workflow contract's exact one-line `R-*` syntax, or the exact two lines
`DEFERRED REFACTORING` and `None.`. Never put an `R-*` record in Tawi
`findings`, because that array may authorize a repair loop. Never add one to
`changedPaths` or `criterionResults` either. `changedPaths` is the exact
current diff, while `findings` contains only actionable defects or gates in the
active authorized work. Use `complete` only when the single cut is ready for
coordinator validation. Use `replan` only for a replacement mechanism or path
within the same human-authorized outcome; use `fail` as `BLOCKED` for an
authority expansion or unavailable required evidence.

Outside Tawi, report the same boundary, preservation, proof, deferred items,
and honest remaining limitations in concise prose.
