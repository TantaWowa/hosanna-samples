# Rule-driven Hosanna agent workflow

This repository carries a checked-in Hosanna workflow for Samples and Tawi. Its
shared scope, workflow, role, refactor, and maintenance contracts are
synchronized from Hosanna UI's versioned `hosanna-development` plugin. It adds
no production/runtime behavior. The workflow is progressively disclosed
through explicit authorities rather than assuming that arbitrary files under
`docs/` are discovered automatically.

## Authority chain

1. [AGENTS.md](../AGENTS.md) is the repository router and constraint authority.
2. [The Samples profile](../.agents/hosanna-app-profile.md) records the local
   application, sample/contract distinctions, boundaries, targets, and human
   gates.
3. [Scoped operations](../.agents/operations.md) route affected work to the
   current tracked commands and proof receipts.
4. [Hosanna standards](../.agents/skills/hosanna-ui-standards/SKILL.md) select
   universal rule packs by the request and live mechanisms.
5. [Tawi policy](../.tawi/policy.yaml) pins and orders the same role skills.

This document explains that chain; it is not a second rulebook. A role learns
the client dynamically by reading the candidate's `AGENTS.md`, profile,
operations guide, original request, `hosanna.json`, relevant live code and
tests, and public contracts in the actual installed Hosanna revision.

## Role and scope contract

The staged workflow keeps planning, editing, and judgment separate:

- `plan-hosanna-ui-code` handles planning and replanning read-only. It emits a
  complete five-entry contract; replanning replaces that contract and grants
  no new authority.
- `implement-hosanna-ui-code` handles implementation and repair. Every changed
  semantic hunk maps to the original request or a prerequisite that passes the
  complete `SCOPE-001` test.
- `judge-hosanna-ui-code` independently reconstructs the request, candidate
  diff, rule route, and final receipts. Findings are evidence, not permission
  to expand repair.
- `refactor-hosanna-ui-code` is an editing guard for one separately authorized,
  behavior-preserving refactor. Static injection does not activate it.
- `maintain-hosanna-ui-standards` classifies architecture feedback and prepares
  a read-only, evidence-backed proposal. It applies a standards change only
  after exact human approval and is never a normal Tawi editing role.

The original human request and explicit acceptance criteria are the only scope
authority. `SCOPE-001` admits a prerequisite only when direct causal evidence
shows a criterion cannot be met without it, it keeps the same outcome/owner/
targets and adds no dependency, pin, or public API, it is the smallest viable
change, and it has no independently shippable outcome. `SCOPE-002` leaves
directly encountered non-required debt untouched. `SCOPE-003` applies only
when the human-authorized primary outcome is explicitly a refactor.

Every role summary ends with the exact `DEFERRED REFACTORING` section defined
by the [workflow contract](../.agents/skills/hosanna-ui-standards/references/workflow-contract.md).
An `R-*` line is a ready-to-plan proposal, never a current criterion, finding,
repair directive, or authorization. Under Tawi it stays in `summary`, never
`findings`, `changedPaths`, or `criterionResults`.

## Candidate-local standards and Tawi

Tawi registers these ordered roles:

| Phase | Ordered skills |
| --- | --- |
| planning, replanning | standards → planner |
| implementation, repair | standards → implementer → refactor guard |
| verification | standards → judge |

The policy pins SHA-256 over each exact top-level `SKILL.md`. Referenced rule
packs are not recursively injected or sealed by the current engine, so every
role requires the complete candidate-local standards directory and refuses to
mix it with a personal install or another checkout. Relative-link and rule-ID
audits validate that remaining closure.

## Shared versus Samples-specific guidance

Hosanna UI's versioned `plugins/hosanna-development` plugin owns universal
scope, workflow, role, refactor, maintenance, and framework-gap governance.
Samples keeps the promoted files byte-identical where they are fully shared.
The checked-in standards closure remains authoritative for a Samples task or
Tawi candidate; agents never splice its top-level skill together with packs
from a personal install or another checkout.

The Samples catalog also contains a legacy `DATA-*`,
`ACTION-*`, and `CALLBACK-*` candidate pack. This follow-up preserves those
repository-local candidates pending separate maintenance classification, while
restoring every common shared rule block to its exact upstream text. A later
promotion requires the proposal-first maintenance workflow, corroborating
public/framework evidence, exact human approval, and canonical-first
synchronization.

Samples-specific knowledge otherwise stays thin and has no `SAMPLES-*` rules
today. The profile limits new work here to public-facing examples and sample
applications, routes new internal proofs and framework regressions to Hosanna
UI, and treats existing internal-style rigs as legacy rather than ownership
precedent. It also records the `ExampleApp`/springboard/base-screen ownership
path, separates browser-profile evidence from simulator/device proof,
identifies tracked AppConfig source, and protects installer-owned and generated
boundaries. A newly approved local rule must use the `SAMPLES-*` namespace and
explicit profile opt-in.

No client-specific rule, product component, target policy, evidence
exclusion, SDK pin, or application workaround is included.

## Installation and synchronization ownership

The Hosanna UI plugin is the canonical distributable owner of shared skills.
Samples does not manage global or personal skill installation and includes no
personal bundle manifest or installer. Its `.agents/skills/` copy exists for
repository-local discovery and complete Tawi candidate closure; Tawi never
mixes it with a personal installation.

Synchronize shared changes canonical-first and copy an approved upstream
revision without opportunistic edits. Recompute all Tawi digests and rerun the
maintenance validator tests, catalog/role/profile/policy audit, official skill
validation, relative-link audit, and real phase loader after every sync. The
maintenance skill itself remains outside Tawi because ordinary phases may
report a standards gap but cannot mutate the authority they consume.
