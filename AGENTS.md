# Hosanna UI Samples agent router

This repository is the public-facing Roku sample and application host
for Hosanna UI. Internal framework proofs and regression suites belong in the
Hosanna UI repository, not here.

Before planning, changing, or reviewing UI, tests, assets, build configuration,
or platform hosts:

1. Read [the Samples profile](.agents/hosanna-app-profile.md).
2. Select the appropriate checked-in role skill under `.agents/skills/` and
   load its candidate-local `hosanna-ui-standards` package.
3. Inspect the original human request, the relevant live sample and tests,
   [hosanna.json](hosanna.json), and the public contracts in the exact installed
   Hosanna checkout. Do not name framework APIs from memory.
4. Use [the scoped operations guide](.agents/operations.md) to route only the
   commands and proof needed by the affected surfaces.

The original human request and its explicit acceptance criteria are the sole
scope authority. Before production edits, record the five-entry **Boundary**
(`work kind=feature|fix|refactor`), **Route**, **Evidence**, **Ownership**, and
**Small cut and proof** contract required by `plan-hosanna-ui-code`. Apply
`SCOPE-001` and `SCOPE-002` in every role. Apply `SCOPE-003` only when a human
explicitly authorizes a refactor as the primary outcome.

Tawi and other staged workflows use one checked-in chain:
`plan-hosanna-ui-code` for planning/replanning,
`implement-hosanna-ui-code` for implementation/repair, and
`judge-hosanna-ui-code` for independent verification. The
`refactor-hosanna-ui-code` guard may be present during editing phases but is
dormant without explicit human refactor authorization. Replanning may replace
an in-boundary mechanism or path plan; it cannot add a purpose, owner,
platform, dependency or pin, public API, forbidden boundary, or human gate.
Findings provide evidence, not scope authority. Put discovered non-required
debt only in the exact `DEFERRED REFACTORING`/`R-*` handoff defined by the
[workflow contract](.agents/skills/hosanna-ui-standards/references/workflow-contract.md).

Architecture feedback and requests to add, clarify, resolve, or synchronize a
rule use `maintain-hosanna-ui-standards`. That role defaults to a read-only,
evidence-backed proposal and may edit an authority only after exact human
approval of the proposal. It is deliberately absent from Tawi's ordinary
planning, editing, repair, and verification phases.

Before Tawi starts, record the policy source checkout's absolute path,
revision, intended base, and clean status. Tawi resolves top-level skills from
that snapshot before candidate creation. After creation, the candidate's
`AGENTS.md`, profile, operations guide, standards package, and referenced packs
are authoritative; never mix them with another checkout or personal install.

Stop for explicit human direction before introducing a custom CollectionView
row/layout, an application-local framework workaround, a new architecture
rule or exception, a shared host/compiler hack, split ownership, or any scope
expansion. The existence of a lower-level or legacy sample is not approval.

## Repository boundaries

`src/hosanna-ui-examples/` owns public-facing sample screens, public-facing
rigs, and sample applications; `src/sample-platform/` owns sample host
integration; `integration/` verifies those public samples and their target
packages; and `platforms/` owns thin target hosts. Reusable framework/runtime
behavior belongs in Hosanna UI, build/run orchestration in Hosanna Tools,
compiler behavior in the separately distributed Hosanna compiler, and lint policy in the framework monorepo’s ESLint package.

Add every new small functional proof, bug reproduction, compatibility rig, and
framework regression to `TantaWowa/hosanna-ui`: app-visible proofs go in its
top-level `rigs/` app, and regression automation goes in
`test/roku-simulator-rigs/` or the relevant framework test owner. A new rig
belongs in this repository only when customers or application developers are
expected to read, run, or learn from it as a supported public sample. Tests
added here must verify that public sample or its app-owned platform packaging,
not provide general framework regression coverage.

Existing bug, compatibility, legacy, workaround, and intentional-error rigs
remain for compatibility and history. They are not precedent for adding or
extending internal rigs here. Establish an existing rig's purpose from its
registration, tests, and nearby documentation before using it as architecture
evidence. Do not generalize arbitrary sample code into a reusable pattern.

Treat `hosanna-ui/`, `src-generated/`, `public/asset-bundles/`, generated
runtime build config, build output, artifacts, secrets, and local profiles as
installer/generator/local state unless a tracked source file explicitly says
otherwise. The tracked `assets/meta/app.config*.json` files are hand-owned
AppConfig source; generated `src-generated/app-config/**` is not. Do not commit
generated or local state as a repair.

## Framework installation and worktrees

Use `npm run sdk:use-local` to install the sibling `../hosanna-ui` checkout
through HST shared-source mode. Both Samples and Games use this same framework
through their `hosanna-ui` symlinks and generated `src/` links. Keep the local
source override private to the checkout. Never convert Hosanna UI into a
submodule or commit a `hosanna-ui` gitlink.

Before launching a worktree, restore its ignored `secrets/` and other required
local configuration from the source checkout or the supported secret-restore
flow. Do not use ad hoc symlinks as a runnable setup.

## Validation and publication

Use Node 24.17 and npm. The repository's PR-readiness sequence is:

1. `npm run lint`
2. `npm run build`
3. `npm test`
4. `npm run roku:build`
5. `git diff --check`

Add focused integration/platform checks when the changed surface requires
them. A skipped or unavailable target must be reported with its residual risk.
Do not claim CI success until the actual PR checks are green.

Create semantic branches without an automatic agent prefix. Commit, push, and
open a PR only when the user's request authorizes those writes. Never merge
without separate explicit authorization.

## Agent skills

### Issue tracker

ClickUp is authoritative; use `$work-on-ticket` for execution. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the shared five-state triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Use the repository's single-context domain docs. See `docs/agents/domain.md`.
