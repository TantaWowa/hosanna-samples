# Scoped repository operations

[AGENTS.md](../AGENTS.md) is the enforceable repository authority. This guide
routes affected work to current tracked commands and evidence without copying
all of [README.md](../README.md),
[integration/README.md](../integration/README.md), or
[package.json](../package.json). Read only the relevant route.

[hosanna.json](../hosanna.json) declares the Git distribution and compiler
version. In this workspace, `npm run sdk:use-local` selects the sibling
`../hosanna-ui` source through a private HST override. Record the resolved
source path and revision (or note an uncommitted initial checkout) used for
validation; use `npx hst config source show` to inspect the active selection.

## Route operational work

## Tawi source snapshot receipt

Before Tawi starts, record the policy source checkout's absolute path, current
revision, intended base, and clean status. The policy loader resolves
top-level skill paths from that checkout before creating a candidate. A dirty
source, mismatched base, missing registered skill, digest mismatch, or unknown
snapshot identity is `BLOCKED`. After candidate creation, load the complete
standards closure only from the candidate.

Tawi seals the exact top-level `SKILL.md` bytes but not recursively referenced
packs. Therefore a successful phase load must be paired with relative-link,
rule-ID/reference, and candidate-local closure validation.

## Framework and generated state

Run `npm ci` before authoritative validation when the installed tooling does
not match `package-lock.json`. Install or restore the shared `hosanna-ui/`
link with `npm run sdk:use-local`; HST also maintains the framework source
links under `src/`. Never convert it to a submodule.
Before launching a worktree, restore ignored secrets/config through the
supported flow.

Treat tracked `assets/meta/app.config*.json` as hand-owned AppConfig source.
Treat generated `src-generated/app-config/**`, `public/asset-bundles/`, runtime
build config, `dist*`, `.hosanna-tools/build/`, platform build products,
screenshots, reports, and artifacts as generated. Inspect generated output when
proof requires it, but do not stage it unless the human request explicitly
identifies a tracked generated contract.

## Validation receipts

The full repository PR-readiness receipt is:

```sh
npm run lint
npm run build
npm test
npm run roku:build
git diff --check
```

For integration work, use the exact focused commands in
[integration/README.md](../integration/README.md) and map each acceptance
criterion to observable behavior. For agent-workflow changes, additionally:

1. run `npm run test:agent-skills` and validate all six checked-in skill
   directories with the official skill validator;
2. parse every changed YAML and JSON file;
3. verify every relative Markdown link;
4. audit rule IDs for duplicates and unresolved references;
5. recompute every Tawi digest from the final exact `SKILL.md` bytes; and
6. run Tawi's real config and phase loaders for planning, replanning,
   implementation, repair, and verification, asserting declared order.

The maintenance skill is validated as part of the six-skill package but must
not be registered in Tawi. Proposal mode is read-only, and exact human approval
of a complete proposal is required before any standards mutation.

Every receipt is bound to the exact candidate state. Any later source, test,
configuration, asset, generated-output, role-skill, or policy change
invalidates the affected receipt and requires revalidation.

## Proof record

The completion report names the routed rules, exact commands, pass/fail
results, affected targets, skipped coverage, and residual risk. Under Tawi,
implementation names coordinator-owned validation still required; the judge
consumes only final-candidate receipts and treats a missing mandatory receipt
as a finding.
