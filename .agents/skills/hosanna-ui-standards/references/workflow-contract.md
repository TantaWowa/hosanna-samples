# Hosanna Role Workflow Contract

This procedural contract connects planning, implementation, independent
judgment, repair, and separately authorized refactoring. Detailed architecture
rules remain authoritative in the routed rule packs.

## Scope authority

The original human request and explicit acceptance criteria are the only scope
authority. Plans, replans, route changes, findings, failing checks, repair
phases, and allowed paths cannot create work. Apply `SCOPE-001` and `SCOPE-002`
in every role. Apply `SCOPE-003` only when the human explicitly authorizes a
refactor as the primary outcome.

Every plan Boundary declares `work kind=feature|fix|refactor`. A role must
verify that label against the human request rather than trusting the prior
handoff. Replanning may replace an in-boundary mechanism or path plan; it
cannot add a purpose, owner, platform, dependency or pin, public API, forbidden
boundary, separate refactor, or human gate.

## Role handoffs

- Planning emits a complete `PLAN READY` contract or a `PLAN BLOCKED` result.
- Implementation emits `IMPLEMENTATION READY`, `REPAIR READY`, `REPLAN
  REQUIRED`, or `IMPLEMENTATION BLOCKED` against the exact final candidate.
- Independent judgment emits `PASS`, `FAIL`, or `BLOCKED`. Findings are
  evidence, never scope authority. Every repaired candidate receives a full
  re-judgment.
- Refactoring executes only a human-authorized `work kind=refactor` contract.
  The existence of a refactoring skill or candidate does not authorize it.

Each role binds its receipt to the base/head and dirty state it inspected.
Changing source, tests, configuration, assets, generated output, or the plan
invalidates every affected proof receipt.

## Deferred refactoring

Every planning, implementation/repair, independent-judgment, and refactoring
role summary governed by this contract ends with this exact section:

The separate `maintain-hosanna-ui-standards` governance role is out of band,
not a delivery-workflow or Tawi role. It does not emit `DEFERRED REFACTORING`;
it finishes with the proposal or apply result and receipt defined in the
maintenance role's `references/change-contract.md`.

```text
DEFERRED REFACTORING
None.
```

Replace `None.` with one line per directly encountered candidate when needed:

```text
R-<number> | evidence=<path:line and observed mechanism> | why-deferred=<why the current criteria do not require it> | proposed-outcome=<one behavior-preserving standalone outcome> | proposed-boundary=<one owner, likely allowed and forbidden paths, and platforms> | invariants=<observable behavior and public contracts to preserve> | acceptance=<standalone completion criteria> | dependencies=<known prerequisites, approvals, releases, or none> | rules-gates=<rule IDs and human/framework gates> | proof=<baseline and post-change tests, commands, and runtime evidence> | first-cut=<smallest independently reviewable step>
```

Keep every field on one line and do not put extra `|` characters inside field
values. An `R-*` record is a ready-to-plan work proposal, not a current-task
criterion, finding, changed path, repair directive, or authorization. Optional
candidates do not block a ready plan, implementation receipt, or `PASS`. A
candidate that is genuinely required but fails the `SCOPE-001` prerequisite
test blocks the current task pending explicit human direction.

Under a fixed Tawi response schema, put this section in `summary`, never in
`findings`, `changedPaths`, or `criterionResults`. Tawi may interpret findings
as repair authority.
