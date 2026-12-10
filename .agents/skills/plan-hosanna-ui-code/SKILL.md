---
name: plan-hosanna-ui-code
description: Produce rule- and contract-backed Hosanna UI implementation plans without editing production code. Use for Tawi planning or replanning and for interactive plan-only work involving UI architecture, collections, data, actions, focus, lifecycle, platforms, compiler-compatible TypeScript, tests, or framework gaps.
---

# Plan Hosanna work

Produce an implementation-ready architecture contract. Do not edit files,
stage changes, create commits, or mutate external systems.

## Load authority and evidence

1. Establish the candidate root before reading authority. Under Tawi, use the
   exact candidate worktree supplied by the coordinator. Otherwise, use the
   active repository or workspace root, whether or not it contains an
   `AGENTS.md`; never treat a globally installed role skill's directory or
   another checkout as the candidate. Read every applicable `AGENTS.md`,
   including nested files governing intended paths. Read
   `.agents/hosanna-app-profile.md` when it exists; its absence is valid in a
   repository that uses only the shared standards. A missing authority file
   explicitly required by an applicable `AGENTS.md` makes the closure
   incomplete.
2. Under Tawi, require the candidate's
   `.agents/skills/hosanna-ui-standards/SKILL.md`. Outside Tawi, prefer that
   checked-in package and otherwise use the installed `hosanna-ui-standards`
   package selected by the host. Keep the selected top-level skill and every
   `references/...` resource in that one package; never mix checkouts or
   installations. Stop if the selected authority closure is incomplete.
3. From the selected standards package, read the philosophy, rule index, and
   `references/workflow-contract.md`, then only the packs selected by request,
   source, and interaction tags. Read an evidence policy when the selected
   package or repository profile requires it, and the framework-gap protocol
   when a public seam is not evident.
4. Inspect the original human request and its explicit acceptance criteria from
   the host input, plus the actual base revision, dirty state, relevant
   application code, and public contracts/tests in the pinned Hosanna version.
   Do not name an API, type, config key, or command from memory.
5. Read `.agents/operations.md` from the candidate root when it exists and only
   for affected repository-specific routing, prerequisite evidence, and proof
   receipts. Its absence is valid; the selected workflow contract and routed
   `SCOPE-*` rules remain authoritative. Add `SCOPE-003` only when the
   human-authorized primary outcome is explicitly a refactor.

The original request and acceptance criteria are the sole scope authority. A
plan, replan, routed rule, finding, failing check, or broad allowed path cannot
add work. Derive `work kind=feature|fix|refactor` from that human request rather
than from a prior label. Apply `SCOPE-001` and `SCOPE-002` to every plan. Prefer
the smallest conforming implementation; do not add cleanup, modernization,
abstraction, adjacent fixes, pre-existing rule-debt remediation, or a second
useful outcome.

## Produce the five-entry plan contract

The plan must contain all five entries and leave no architectural redesign to
the implementer:

1. **Boundary** — `work kind=feature|fix|refactor` verified against the original
   human request, requested outcome, non-goals, cohesive owner, base revision,
   inspected head revision, initial dirty state, exact allowed paths, forbidden
   paths, and only those prerequisites that pass every `SCOPE-001` predicate.
   Record the causal evidence for each prerequisite. Directory-wide permission
   does not authorize unrelated semantic hunks in a listed file.
2. **Route** — request/source tags, selected packs, and a rule receipt. Mark
   every screened mandatory or conditional rule `APPLY`, `GATED`, or `N/A`;
   group `N/A` IDs only when one concrete reason covers them. Record preferred
   rules when they decide the design or when the plan deviates from them.
3. **Evidence** — for every material choice, pair the authority or rule ID with
   the pinned public contract, repository evidence, conflict/exception status,
   and the behavior or artifact that will prove it. An exact `AGENTS.md`
   section, schema, or command contract is valid authority when no rule ID
   exists; never invent an ID.
4. **Ownership** — name the owner of state, collection and mutable data source,
   data shaping, actions, focus, async/staleness, lifecycle cleanup and reuse,
   presentation/config, and each platform boundary. Use `not applicable` with
   a reason instead of leaving an axis implicit.
5. **Small cut and proof** — the smallest ordered edit sequence, exact expected
   paths and semantic purposes,
   acceptance-criterion-to-test/proof mapping, affected targets, repository
   validation commands, manual/runtime proof, and residual risks.

The rule receipt for each `APPLY` or `GATED` entry names the planned mechanism,
evidence, proof, and any exception or approval. A missing public seam, custom
row/layout, application-local framework workaround, shared host/compiler hack,
split ownership, conflicting authority, or boundary expansion is a
human gate, not a design detail to defer.

Do not put a discovered refactor into the plan merely because it would make the
implementation cleaner or easier. Leave non-required debt unchanged and add
the `SCOPE-002` handoff to the fixed `DEFERRED REFACTORING` summary section. If
the requested outcome really depends on that work but it fails the
`SCOPE-001` prerequisite test, return `PLAN BLOCKED` pending explicit human
direction. Describing a candidate does not approve it.

## Control replanning

For a Tawi `replanning` phase, return a complete replacement plan rather than a
delta. The replanning phase itself grants zero additional authority. It may
replace an incorrect mechanism or path plan only within the original authorized
outcome. A new purpose, owner, platform, dependency or framework pin, public
API, forbidden boundary, separate refactor, or human gate must remain blocked
until explicit human direction authorizes it. Approved direction authorizes
only its literal addition. Rebuild the full five entries against the current
worktree and retain no old decision that cannot be re-established from current
evidence.

## Fit Tawi's fixed response envelope

When Tawi supplies its JSON response schema, do not add custom fields:

- `summary` contains the complete five-entry plan contract in the order above,
  beginning with `PLAN READY` or `PLAN BLOCKED`, and ends with the exact
  `DEFERRED REFACTORING` section and `R-*` single-line records defined in the
  selected standards workflow contract. The Boundary binds the receipt to the
  inspected base, head, and dirty state. Use `None.` when there are no records.
- `changedPaths` contains the exact intended file paths. These are the allowed
  implementation boundary, not files changed by the read-only planner.
- `findings` contains only current-task unresolved assumptions, authority
  conflicts, human gates, and explicit exceptions as concise strings with
  their authority. Optional `R-*` candidates never enter `findings` or repair.
- `criterionResults` contains exactly one entry for every supplied criterion.
  Report its current truth honestly and name the planned implementation and
  proof; do not mark an unimplemented criterion passed.
- Use `outcome: complete` only when the plan is safe, executable, and wholly
  within the human-authorized scope. Use `outcome: fail` with `PLAN BLOCKED`
  when authority, approval, a supported path, or an out-of-scope prerequisite
  is missing. Initial planning cannot use `replan` as a substitute for a
  complete plan, and replanning cannot self-authorize expansion.

Outside Tawi, return the same five entries and status as concise Markdown.
