---
name: implement-hosanna-ui-code
description: Implement or repair approved Hosanna UI plans while preserving rule, ownership, and scope contracts. Use for Tawi implementation or repair and for production changes to screens, components, collections, rows/fragments, actions, focus, lifecycle, platforms, or related tests.
---

# Implement Hosanna work

Implement the approved plan; do not redesign it while coding. Under Tawi, the
coordinator owns commits, publication, tracker writes, and validation.

## Establish the implementation boundary

1. Establish the candidate root before reading authority. Under Tawi, use the
   exact candidate worktree supplied by the coordinator. Otherwise, use the
   active repository or workspace root, whether or not it contains an
   `AGENTS.md`; never treat a globally installed role skill's directory or
   another checkout as the candidate. Read every applicable `AGENTS.md`,
   including nested files governing planned paths; read
   `.agents/hosanna-app-profile.md` when it exists. Read the original human
   request, acceptance criteria, and complete approved plan from the host
   handoff. A missing authority file explicitly required by an applicable
   `AGENTS.md` makes the closure incomplete.
2. Under Tawi, require the candidate's
   `.agents/skills/hosanna-ui-standards/SKILL.md`. Outside Tawi, prefer that
   checked-in package and otherwise use the installed `hosanna-ui-standards`
   package selected by the host. Keep the selected top-level skill and every
   `references/...` resource in that one package; never mix checkouts or
   installations. Stop if the selected authority closure is incomplete.
3. From the selected standards package, load
   `references/workflow-contract.md`, the plan's routed packs, and the named
   public contracts before editing. Read `.agents/operations.md` only when it
   exists and only for relevant repository-specific routing, prerequisite
   evidence, and proof receipts. Apply `SCOPE-001`/`SCOPE-002`; add `SCOPE-003`
   only for an explicitly human-authorized refactor. Verify that the plan
   contains all five entries, including `work kind=feature|fix|refactor`, exact
   allowed paths, ownership axes, rule receipt, and proof matrix. Independently
   verify the work kind against the original human request rather than trusting
   the plan label. Request replanning before editing when the contract is
   incomplete; missing human authority is `IMPLEMENTATION BLOCKED`.
   When the selected collection, fragment, focus, config, or rendering
   mechanism benefits from concrete generic examples, also load
   [references/idioms-and-red-flags.md](references/idioms-and-red-flags.md).
   Treat it as supporting guidance; the selected standards package and current
   public contract remain authoritative.
4. Inspect the actual worktree and preserve pre-existing user changes. Bind the
   work to the plan's base, inspected head, and dirty-state record; report a
   mismatch instead of treating unrelated state as part of the task.

## Implement without self-authorizing drift

- The original human request and explicit acceptance criteria are the sole
  scope authority. The plan, a replan, an applicable rule, a failing check, an
  allowed path, or an already-touched file cannot add work. Apply `SCOPE-001`
  and `SCOPE-002` throughout implementation. Never treat `work kind=refactor`
  in a plan as refactor authorization unless the original human request or
  later explicit human direction supplies it.
- Edit only the approved outcome and exact allowed paths. Classify every actual
  changed path and every semantic hunk as requested, prerequisite, generated,
  dependency, or unrelated. Map each edited hunk to a named criterion or a
  prerequisite that independently passes every `SCOPE-001` predicate. An
  allowed file is not blanket permission. Do not introduce
  unrelated cleanup, formatting churn, renames, extraction, abstraction,
  modernization, adjacent fixes, or pre-existing rule-debt remediation.
  Preserve and report unrelated pre-existing state; never overwrite somebody
  else's work to make the diff look clean.
- Follow the planned owner, supported public seam, config boundary, action
  path, focus contract, lifecycle, and platform placement. Do not introduce a
  helper, wrapper, base class, custom row/layout, type alias, platform fork, or
  framework workaround without the planned evidence and required approval.
- Re-route the actual mechanisms as the diff develops. A route delta may be
  appended before editing only to record newly applicable tags, packs, and rule
  dispositions. It cannot add an edit, criterion, cleanup, path, owner,
  platform, dependency, proof target, or gate. If new applicability changes the
  planned work, stop before editing.
- Use `replan` only when an incorrect mechanism or path plan can be replaced
  within the same human-authorized outcome, owner, target set, dependency and
  framework pins, public contracts, forbidden boundaries, and gate status. A
  replan phase grants no authority. Use `fail` with `IMPLEMENTATION BLOCKED`
  when the work needs a new purpose, owner, platform, dependency or pin, public
  API, forbidden boundary, separate refactor, human approval, external release,
  or unavailable required evidence. Explicit human direction must come before
  any expanded replacement plan or edit.
- Test user-visible behavior and architectural invariants, not source wording
  or private composition. Add or change only the smallest test hunks mapped to
  a named criterion or newly introduced mechanism. Preserve unrelated tests;
  never delete, weaken, broadly rewrite, or update their assertions merely to
  accommodate the implementation. Targeted diagnostics may guide
  implementation, but do not claim coordinator-owned validation or downstream
  runtime proof has passed.
- Never weaken a mandatory rule, validation command, or test to make the
  candidate green. New reusable rules or repository exceptions require any
  human gate declared by the active repository and do not belong inside an
  implementation detour.

## Repair mode

In a Tawi `repair` phase, change only what the approved findings require. Map
each edit to both a finding and the original authorized criterion; a finding is
evidence, never scope authority. Repair only a finding whose smallest correction
fits the original boundary, and preserve unaffected behavior and tests. For a
scope-creep finding, remove or revert the extraneous edit; never expand the plan
to justify it. Use `replan` only for an in-boundary plan correction. If a
correction needs a new architecture, purpose, owner, platform, dependency or
pin, public API, forbidden boundary, separate refactor, or approval, return
`fail` with `IMPLEMENTATION BLOCKED` pending explicit human direction. Expect
the coordinator to invalidate affected receipts, rerun validation, and send
the entire candidate through independent judgment again.

When implementation or repair directly encounters useful work that is not
required, do not edit it or search for more. Add a `SCOPE-002` candidate to the
fixed `DEFERRED REFACTORING` section using the selected standards workflow
contract's single-line `R-*` format. Optional records do not enter `findings`
or repair and do not prevent a ready result. If the requested outcome genuinely
depends on the candidate but it fails `SCOPE-001`, block for explicit human
direction.

## Fit Tawi's fixed response envelope

When Tawi supplies its JSON response schema, do not add custom fields:

- `summary` begins with `IMPLEMENTATION READY`, `REPAIR READY`,
  `REPLAN REQUIRED`, or `IMPLEMENTATION BLOCKED`. It records the plan followed,
  inspected base, final head and dirty state, final ownership, applied rule IDs,
  route deltas, deviations, tests added, and coordinator validations still
  required, and ends with the exact `DEFERRED REFACTORING` section and `R-*`
  records defined in the selected standards workflow contract. Use `None.`
  when there are no records.
- `changedPaths` is the exact current `git diff` path set, including tests,
  config, assets, and generated files. It is not the intended plan list.
- `findings` records unresolved assumptions, deviations, gates, and skipped
  evidence as concise strings with an authority reference. A ready result has
  no hidden blocker. Optional `R-*` candidates never enter this array and a
  supplied finding never creates scope authority.
- `criterionResults` contains exactly one honest entry for every supplied
  criterion, citing current code/test evidence and listing coordinator or
  downstream proof as a limitation when it has not run.
- Use `outcome: complete` only when the candidate is wholly within scope and
  ready for coordinator validation. Use `outcome: replan` only for a required
  in-boundary plan correction. Use `outcome: fail` for missing scope authority,
  approval, or evidence and for any other genuine blocked or unsuccessful
  result; repair and replanning cannot self-authorize expansion.

Outside Tawi, report the same receipt and status in concise prose after making
the approved changes and running the repository-required checks permitted by
the task.
