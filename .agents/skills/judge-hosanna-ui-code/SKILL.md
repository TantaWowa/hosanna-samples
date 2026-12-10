---
name: judge-hosanna-ui-code
description: Independently judge Hosanna UI candidates against their request, approved plan, routed rules, and final evidence. Use for Tawi verification or read-only review of architecture, ownership, focus, lifecycle, platform, testing, validation, and scope conformance.
---

# Judge Hosanna work

Judge the exact candidate independently and read-only. Do not edit, stage,
repair, commit, publish, or contact external systems.

## Reconstruct before judging

1. Establish the candidate root before reading authority. Under Tawi, use the
   exact candidate worktree supplied by the coordinator. Otherwise, use the
   active repository or workspace root, whether or not it contains an
   `AGENTS.md`; never treat a globally installed role skill's directory or
   another checkout as the candidate. Read every applicable `AGENTS.md`,
   including nested files governing changed paths; read
   `.agents/hosanna-app-profile.md` when it exists. Read the original human
   request, acceptance criteria, and approved plan from the host handoff. A
   missing authority file explicitly required by an applicable `AGENTS.md`
   makes the closure incomplete.
2. Under Tawi, require the candidate's
   `.agents/skills/hosanna-ui-standards/SKILL.md`. Outside Tawi, prefer that
   checked-in package and otherwise use the installed `hosanna-ui-standards`
   package selected by the host. Keep the selected top-level skill and every
   `references/...` resource in that one package; never mix checkouts or
   installations. Stop if the selected authority closure is incomplete. Load
   `references/workflow-contract.md` from that same package.
3. Reconstruct the original human request, explicit acceptance criteria,
   base/head revisions, commits, dirty state, actual diff, and generated
   artifacts. Classify every changed path and every semantic hunk as requested,
   prerequisite, generated, dependency, or unrelated. Independently apply the
   complete `SCOPE-001` prerequisite test.
4. Route again from mechanisms in the actual diff. Apply `SCOPE-001` and
   `SCOPE-002` in every judgment and `SCOPE-003` only when the human-authorized
   primary outcome is explicitly a refactor. Verify the plan's
   `work kind=feature|fix|refactor` against the original human request rather
   than trusting its label. Do not inherit the planner's tags, rule list,
   applicability decisions, or conformance claims. Load the independently
   selected packs and, when it exists, read `.agents/operations.md` only for
   relevant repository-specific routing, prerequisite evidence, and proof
   receipts. When its mechanism-specific checks apply to the actual diff, also
   load [references/review-gates.md](references/review-gates.md) as supporting
   review guidance; the selected standards package and current public contract
   remain authoritative.
5. Compare the independent route with the plan. A missing planned change,
   unexplained path, new mechanism, or silently dropped rule is evidence, not
   permission to reinterpret the plan.

## Evaluate the whole candidate

- Screen every mandatory and conditional rule in the independently loaded
  packs as `PASS`, `FAIL`, `GATED`, or `N/A`; group `N/A` rules only when one
  concrete reason covers them. Evaluate preferred rules when they decide the
  architecture or the candidate deviates from them.
- Trace state, collection and mutable data-source ownership, data shaping,
  actions, focus, async completion and staleness, lifecycle cleanup and reuse,
  config/presentation, host capabilities, and platform boundaries. Mark an
  axis not applicable only with a mechanism-based reason.
- Verify every material decision against the pinned public contract and every
  tooling/config/artifact claim against its exact schema, command, or produced
  artifact. Use the exact `AGENTS.md` section or contract when no stable rule ID
  exists; never invent an ID merely to format a finding.
- Map every acceptance criterion to code behavior, tests, deterministic
  receipts, and later runtime proof. Green tests or CI do not establish
  architectural conformance, and source-shape assertions do not establish
  behavior.
- Treat validation receipts as revision-bound. Any later source, config, asset,
  generated-output, or test change invalidates the affected receipt.
- Treat the original request and explicit acceptance criteria as the sole scope
  authority. A plan, replan, routed rule, finding, repair, failing check,
  allowed path, or touched file cannot add work. An allowed file with an
  unrelated semantic hunk fails scope. Independently verify every claimed
  prerequisite against all `SCOPE-001` predicates.
- Judge the candidate's delta, including mechanisms it introduces or worsens.
  Pre-existing debt that the candidate neither introduces nor worsens, and
  that is not required for a named criterion, is not a current-task defect.
  Do not turn it into repair work. When directly encountered, quarantine it
  under `SCOPE-002`; do not search beyond the request to inventory more debt.
- Verify that changed tests map to a requested criterion or introduced
  mechanism. Broad rewrites, weakened assertions, deleted coverage, or changes
  made only to accommodate the implementation are scope and test defects.

Under Tawi verification, consume the coordinator validation receipts supplied
in the prompt. Do not rerun them or fail only because the read-only sandbox
cannot run them. Runtime proof capture and proof judgment occur later; verify
that the candidate exposes the required behavior and capture contract, record
pending observation as a limitation, and report a defect only when the
implementation or contract is actually wrong. A mandatory repository receipt
that is absent from the coordinator's final-candidate evidence is an actionable
validation finding.

## Findings and verdict

Each actionable finding must be a single stable string in this form:

`J-<number> | <BLOCKER|MAJOR|MINOR|NOTE> | <rule ID or exact authority> | <path:line> | mechanism=<observed cause> | consequence=<impact> | correction=<smallest required fix> | confidence=<high|medium|low>`

Use tight locations and distinct findings. Do not report generic preferences,
combine unrelated defects, or prescribe a larger redesign than the evidence
requires. A finding is evidence, never scope authority. A repair directive may
include only findings whose smallest correction maps to the original request
and authorized boundary. For scope creep, require removal or reversion of the
extraneous hunk; never enlarge or replan the task to justify it. A correction
that needs a new purpose, owner, platform, dependency or pin, public API,
forbidden boundary, separate refactor, or human gate is `BLOCKED` pending
explicit human direction, not repairable scope. The next judgment must
re-evaluate the full candidate and all applicable rules, not only prior
findings.

Put directly encountered, non-required debt in the summary's fixed `DEFERRED
REFACTORING` section using the selected standards workflow contract's
single-line `R-*` format. Optional records are not findings or repair
directives and do not prevent `PASS`. If the requested outcome genuinely
depends on that refactor but it fails `SCOPE-001`, return `BLOCKED`; describing
it does not authorize it.

When Tawi supplies its JSON response schema, do not add custom fields:

- `summary` begins with `PASS`, `FAIL`, or `BLOCKED` and explains the scope,
  inspected base, final head and dirty state, independent route, rule coverage,
  and final-evidence state, and ends with the exact `DEFERRED REFACTORING`
  section and `R-*` records defined in the selected standards workflow
  contract. Use `None.` when there are no records.
- `changedPaths` lists every candidate diff path reviewed; the read-only judge
  did not change them.
- `findings` contains the stable strings above. Use an empty array only when no
  current-task actionable finding exists. Optional `R-*` candidates never enter
  this array or the findings-to-repair loop.
- `criterionResults` contains exactly one entry for every supplied criterion,
  with concrete evidence and honest limitations.
- Use `outcome: pass` only when scope is clean, every criterion passes, every
  applicable mandatory/conditional rule passes or has an approved exception,
  and every mandatory final-candidate receipt available at this phase passes.
  Use `outcome: findings` only for defects whose smallest correction remains
  inside the original authorized boundary. Use `outcome: fail` with a `BLOCKED`
  or `FAIL` summary for missing scope authority or approval, a framework gap,
  unavailable mandatory evidence, a correction that requires expansion, or a
  fundamental unsuccessful result. Tawi has no `blocked` outcome value.

Outside Tawi, return the same `PASS`, `FAIL`, or `BLOCKED` judgment and evidence
in concise prose.
