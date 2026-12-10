---
name: maintain-hosanna-ui-standards
description: Classify evidence-backed Hosanna UI architecture feedback and propose or apply explicitly human-approved changes to canonical shared rules, app extensions and profiles, workflow contracts, and open questions. Use when asked to add, clarify, resolve, synchronize, or feed a Hosanna architecture lesson back into standards; not for ordinary feature implementation, refactoring, or conformance review.
---

# Maintain Hosanna UI standards

Turn architecture feedback into a correctly owned, reviewable standards
proposal. This role is separate from ordinary planning, implementation, repair,
judgment, and refactoring. Those roles may report a gap but must never mutate
the authority they are consuming.

Read [references/change-contract.md](references/change-contract.md) before
classifying a change or preparing an approval request.

## Default to proposal mode

Proposal mode is strictly read-only. Do not edit, stage, commit, publish,
release, open or update external work, or synchronize a consumer copy.

1. Establish the candidate root and canonical owner. Read every applicable
   `AGENTS.md`, repository profile, operations guide, original human request,
   current base and head revisions, dirty state, and pinned framework,
   compiler, and plugin versions.
2. Select one complete standards package. Read its top-level skill, philosophy,
   rule index, relevant rule packs, workflow contract, and open questions. Read
   the framework-gap protocol when no supported public seam is evident.
3. Inspect the pinned public API, source, tests, documentation, and tooling
   contracts needed to establish the lesson. Another application is never
   sufficient evidence for a universal rule.
4. Search existing rule IDs, semantic neighbors, exceptions, profiles, open
   questions, and owning toolchain guidance before proposing a new entry.
5. Classify ownership and change kind using the change contract. Prefer an
   application policy, namespaced extension, open question, framework gap, or
   owning toolchain change when the evidence is not a universal Hosanna UI
   invariant.
6. Return every required proposal field with the exact normative delta,
   compatibility effect, canonical-first sync plan, validation, stop
   conditions, and one precise approval sentence.

Return `STANDARDS PROPOSAL READY` only when the proposal is evidence-complete,
correctly owned, and exact enough to approve without interpretation. Return
`STANDARDS PROPOSAL BLOCKED` when evidence, ownership, a supported seam, or a
material decision is unresolved. A proposal does not authorize its own
application.

## Require an exact apply authorization

Enter apply mode only when both of these already exist:

- a complete, pre-existing standards proposal; and
- current explicit human approval of that exact proposal.

A general request to improve architecture, a ticket, implementation approval,
review finding, previously approved workaround, plan, or agent-generated
proposal is not standards-edit authority. Clarifications, exceptions,
open-question resolutions, deletions, and downstream synchronization are also
standards mutations and require the same gate. Under this v1 contract,
retirement, deprecation, deletion, and normative replacement remain
proposal-only: return `STANDARDS PROPOSAL BLOCKED` for application until a
separately human-approved lifecycle representation and migration contract has
been added to the authority.

Bind approval to the canonical owner repository, base revision, change kind,
affected IDs and namespaces, exact normative delta, and allowed paths. If the
base or evidence changes, or the paths, semantics, classification, severity,
applicability, exceptions, namespace, compatibility, or sync/release plan
changes materially, emit a revised proposal and stop for renewed approval.
Never self-promote a proposal.

Approval to edit local files does not authorize commits, pushes, pull requests,
releases, issues, or consumer synchronization. Perform those operations only
when separately requested.

## Apply the approved change

1. Re-establish the approved snapshot and repeat the duplicate, conflict,
   ownership, and public-contract checks.
2. Edit only approved paths and semantics. Preserve stable IDs: clarify
   wording without changing meaning, allocate a new approved ID only for a
   genuinely new, non-conflicting normative lesson, and put application
   exceptions in an explicitly opted-in application namespace. Do not apply a
   retirement, deletion, deprecation, or normative replacement under the v1
   lifecycle gate.
3. Update the canonical source, index, workflow, roles, open questions, and
   version only where the approved proposal requires them. Apply canonical
   changes before any separately authorized vendored synchronization.
4. Run the dependency-free structural validator. Resolve the script relative
   to this maintenance skill's directory, never relative to an arbitrary
   candidate or repository working directory. Use the selected package's
   actual maintenance-skill root. For example, use the first path in the
   canonical upstream plugin and the second in a checked-in consumer bundle:

   - `node plugins/hosanna-development/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.mjs`
   - `node .agents/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.mjs`

   Add `--roles-root`, `--profile`, or `--policy` when validating those
   surfaces. The validator proves structure and references, not semantic
   correctness or evidence quality.
5. Run the focused validator tests from the same selected root by adding
   `--test` before its `scripts/validate-catalog.node-test.mjs` path. For
   example, use `node --test .agents/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.node-test.mjs`
   in a checked-in consumer or the corresponding
   `plugins/hosanna-development/skills/...` path upstream,
   then run skill and plugin validation, repository checks, and any approved
   behavior, platform, bundle, or downstream proof.
6. Compare the final diff by semantic hunk with the approved proposal. Stop
   before including an opportunistic clarification, cleanup, rule, exception,
   or sync.

Finish with `STANDARDS CHANGE READY` and the complete apply receipt from the
change contract. Use `STANDARDS CHANGE BLOCKED` when the approved identity no
longer matches, evidence changed materially, validation failed, or another
human gate is required.

## Non-negotiable boundaries

- Never redefine, rename, weaken, or delete an existing shared rule under the
  same ID.
- Never leave two active rules with conflicting normative meaning; lifecycle
  changes remain proposal-only until the authority defines their encoding and
  migration behavior.
- Never turn one application's convention into a universal rule from that
  application alone.
- Never add a rule to compensate for a missing or broken public framework seam;
  route that through the framework-gap protocol first.
- Never let ordinary Tawi phases invoke this role as an editing authority.
- Never claim referenced resources are digest-sealed when a policy hashes only
  the top-level `SKILL.md`.
