# Hosanna standards change contract

Use this contract for both a read-only proposal and an explicitly approved
application. It governs ownership, stable IDs, approval identity, downstream
synchronization, and the evidence needed to change architectural authority.

## Ownership classification

Choose exactly one primary classification.

| Classification | Meaning | Canonical home |
|---|---|---|
| `APP_POLICY` | Product, domain, or operational behavior using supported public seams | The application's applicable `AGENTS.md`, profile, or operations guide |
| `APP_EXTENSION` | A judgeable reusable application convention or exception | A namespaced application rule pack plus explicit profile opt-in and index route |
| `UNIVERSAL_CATALOG` | A framework-agnostic Hosanna UI construction or ownership invariant corroborated by the supported public contract | The upstream `hosanna-development` shared pack and index |
| `WORKFLOW_CONTRACT` | Cross-role scope, handoff, approval, or proof semantics | The upstream shared scope pack and workflow contract, plus role skills only when behavior requires them |
| `OPEN_QUESTION` | Evidence is unresolved, conflicting, or insufficient for a normative answer | `open-questions.md`, with the evidence and safe default |
| `FRAMEWORK_GAP` | A generic capability has no supported public seam | The owning framework change and reproduction before any rule |
| `FRAMEWORK_BUG` | A documented public seam fails in a minimal reproduction | The owning framework regression and fix before any rule |
| `TOOLCHAIN_POLICY` | Tool-owned compiler, lint, generation, run, or metadata behavior | Hosanna Tools, the separately distributed compiler, the ESLint package, or supported-API metadata as appropriate |
| `DOCUMENTATION_ONLY` | Explanatory wording that changes no normative field or behavior | The owning documentation |

An application extension must not rename or redefine a shared ID. A framework
gap or bug follows the framework-gap protocol: approve, fix, test, and release
the owning change first, then consider whether a standards change remains
useful. An emergency application workaround remains separately human-gated.

Every application-extension rule pack must contain this exact standalone
machine-readable marker, regardless of its filename:

```markdown
<!-- hosanna-rule-pack: app-extension -->
```

The applicable application profile must affirm every prefix from marked packs
with exactly one field whose comma-separated values name each prefix
explicitly:

```markdown
- **Hosanna app-extension prefixes:** HCOL-*, HCFG-*
```

The example names are illustrative, not reserved. A family shorthand, bare
token elsewhere in the profile, negative statement, or prose mention is not an
opt-in. A declared prefix without a marked pack, or a marked-pack prefix absent
from the field, is invalid.

## Change kinds and stable IDs

- `ADD` — add a genuinely new normative lesson under a new ID in an existing,
  human-approved namespace; it must not conflict with an active rule.
- `CLARIFY` — improve wording without changing classification, severity,
  applicability, mechanism, exceptions, judge evidence, or normative meaning.
- `EXCEPTION` — add an application namespace rule and explicit profile
  opt-in; never weaken a shared rule globally.
- `RESOLVE` — move an approved, evidenced open question into documentation or
  a rule while preserving its decision history.
- `SYNC` — copy an approved canonical revision byte-for-byte into a consumer;
  do not make opportunistic edits during propagation.

These are the complete active change kinds under the v1 contract. An
actionable proposal selects exactly one. `LIFECYCLE_DESIGN` is a blocked
lifecycle status, not a change kind and never apply authority.

Adding a namespace, changing ownership, classification, severity,
applicability, allowed exceptions, or judge evidence, deleting a rule, or
resolving ambiguity normatively is always material. Never silently reuse,
rename, or redefine an existing ID.

This v1 contract has no active-rule lifecycle encoding. Deprecation,
retirement, deletion, or normative replacement is therefore proposal-only.
For such a request, record `change-kind: unavailable under v1` and the separate
field `lifecycle-status: LIFECYCLE_DESIGN`, specify the required lifecycle
representation and migration, emit `STANDARDS PROPOSAL BLOCKED`, and do not
edit authority files. A separate human-approved change must first add an
unambiguous lifecycle representation and update this contract and validator.
Do not work around the gate by adding a second active rule with conflicting
meaning or by removing the old rule.

## Required proposal

A proposal contains all of these fields:

1. **request** — the exact human request and explicit non-goals.
2. **snapshot** — candidate root, canonical-owner repository, base and head
   revisions, dirty state, and pinned SDK, compiler, and plugin versions.
3. **change-kind, classification, and lifecycle-status** — one ownership
   classification and, for an actionable proposal, exactly one active change
   kind with the evidence-backed rationale plus
   `lifecycle-status: NOT_APPLICABLE`. For a retirement, deprecation, deletion,
   or normative-replacement request, record instead
   `change-kind: unavailable under v1` and
   `lifecycle-status: LIFECYCLE_DESIGN`; that combination requires
   `STANDARDS PROPOSAL BLOCKED` and cannot enter apply mode.
4. **owner-and-target** — canonical repository/package, namespace, and exact
   intended paths; list downstream consumer copies separately.
5. **current-gap** — the observable problem or ambiguity and its consequence.
6. **evidence** — applicable authority files, current rule IDs and open
   questions, pinned public API/source/tests/docs, mechanisms examined,
   conflicts, and excluded evidence. Another application is never sole
   authority for a universal rule.
7. **duplicate-conflict-search** — semantic neighbors and exact IDs, plus why
   this is an addition, clarification, exception, or resolution rather than a
   duplicate; identify `lifecycle-status: LIFECYCLE_DESIGN` as blocked when
   replacement or retirement is required.
8. **normative-delta** — the complete proposed rule or exact before/after
   wording. Use the complete rule schema below for a rule.
9. **compatibility** — affected citations and consumers, ID lifecycle,
   migrations, and exceptions.
10. **alternatives** — the smallest rejected options and why they do not
    resolve the evidenced gap.
11. **sync-release** — canonical-first order, version or release requirements,
    vendored consumers and pins, and which operations are authorized versus
    pending.
12. **validation** — structural, behavioral, platform/framework, plugin,
    bundle, synchronization, and independent forward-test proof as applicable.
13. **risks-open-questions** — unresolved evidence and explicit stop
    conditions.
14. **approval-request** — one exact sentence naming the mutation, canonical
    owner, affected IDs or namespaces, normative delta, and allowed paths.

Use `STANDARDS PROPOSAL READY` only when every field is complete and the exact
approval sentence would authorize no interpretation. Otherwise use
`STANDARDS PROPOSAL BLOCKED` and identify the missing evidence or decision.

## Rule schema

Every rule uses this structure:

```markdown
## PREFIX-NNN — Imperative title

- **Classification:** mandatory|preferred|conditional
- **Default severity:** BLOCKER|MAJOR|MINOR|NOTE
- **Tags:** nonempty, comma-separated routing tags
- **Applies when:** a concrete applicability predicate

**Rule**

The normative mechanism.

**Rationale**

Why the mechanism matters.

**Allowed exceptions**

Explicit exceptions or `None.`

**Violation examples**

Concrete violations.

**Correct approach**

The conforming mechanism.

**Judge evidence**

Evidence required for a conformance judgment.
```

Encode the lesson rather than substituting a source pointer. Keep operational
proof in the proposal and receipts unless the rule itself must require it.

## Approval identity and apply gate

Approval is bound to:

- canonical owner repository and package;
- base revision and evidence snapshot;
- change kind and ownership classification;
- affected IDs and namespaces;
- exact normative delta;
- exact allowed paths;
- compatibility and lifecycle treatment; and
- canonical sync and release sequence.

Apply mode requires current explicit human approval of this exact proposal. If
any bound field changes materially, produce a revised proposal and stop.
Approval of local edits does not authorize commits, pushes, pull requests,
issues, releases, or downstream synchronization.

## Required apply receipt

A `STANDARDS CHANGE READY` receipt contains:

1. the approval quote or reference and exact approved proposal identity;
2. canonical owner, base revision, final revision, and initial/final dirty
   state;
3. exact changed paths with one semantic purpose per path;
4. IDs added, clarified, excepted, or resolved, and confirmation that every
   other existing ID retained its meaning and active lifecycle;
5. the repeated evidence, ownership, duplicate, and conflict result;
6. validation commands and exact results;
7. plugin/catalog version, digest, and release result;
8. downstream synchronization completed versus still pending; and
9. deviations, limitations, or gates requiring renewed approval.

Use `STANDARDS CHANGE BLOCKED` instead when the approved identity changed,
evidence no longer supports the delta, validation failed, or another human gate
is required.

## Structural validation

Resolve the validator relative to the maintenance skill directory, not the
caller's current working directory. Use the selected package's actual path. In
the canonical upstream plugin, run:

```sh
node plugins/hosanna-development/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.mjs
node --test plugins/hosanna-development/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.node-test.mjs
```

In a checked-in consumer bundle, run the byte-identical tools from that skill
root instead:

```sh
node .agents/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.mjs
node --test .agents/skills/maintain-hosanna-ui-standards/scripts/validate-catalog.node-test.mjs
```

The script defaults to the sibling `hosanna-ui-standards` package. It also
accepts:

- `--candidate-root <path>` to select the trusted candidate repository boundary;
- `--standards-root <path>`;
- `--roles-root <path>` to validate explicit rule citations and relative
  links across role skill trees;
- `--profile <path>` to require application-extension profile opt-in; and
- `--policy <path>` to validate Tawi registrations, paths, phases, and exact
  top-level `SKILL.md` SHA-256 digests.

Use conventional inline Markdown links. Reference-style link definitions and
escaped or entity-encoded destinations are intentionally unsupported by this
structural gate (same-line GFM footnote definitions remain allowed). Inline
code masking is line-local; link-like syntax inside multiline code spans is
intentionally unsupported. HTML comments inside blockquote or list containers
are unsupported and remain visible rather than acting as masking syntax. More
generally, only column-zero HTML comment openers mask content; indented,
inline, and container forms produce a structured validation error.

Under this contract, the Tawi policy `skills` map is an executable registration
surface, not a passive digest inventory. `maintain-hosanna-ui-standards` must
be absent from that map and from every Tawi phase, including a nominal
registration with `phases: []`. Proposal and apply authority remain outside
Tawi behind their direct human gates; a desire for passive digest tracking does
not authorize policy registration.

The validator checks deterministic structure and reference closure. It cannot
judge semantic duplication, evidence quality, ownership, or whether a proposed
normative lesson is correct. Tawi policies currently hash registered top-level
`SKILL.md` bytes only; referenced packs are candidate-worktree resources and
must never be described as recursively digest-sealed.
