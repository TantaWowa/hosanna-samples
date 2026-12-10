---
name: hosanna-ui-standards
description: Apply the shared Hosanna UI philosophy, rule IDs, architectural decision gates, and intent-to-primitive patterns. Use whenever planning, implementing, debugging, refactoring, explaining, maintaining, or reviewing Hosanna UI application or framework code involving screens, aspect data adapters, CollectionView, rows, cells, fragments, semantic actions, controllers, focus, styling, lifecycle, async work, pooling, rendering performance, scope, or roku-simulator behavior.
---

# Hosanna UI Standards

Apply Hosanna's architectural intent before general UI instincts. Ask:

> How is this intended to be built in Hosanna?

## Establish Authority

Use evidence in this order:

1. The user's explicit requirement and every applicable `AGENTS.md`.
2. Current public APIs, tests, and working examples in the exact Hosanna version
   used by the project.
3. Current framework documentation.
4. The rules and patterns bundled with this skill.

When these disagree, do not silently choose. Preserve the user's requirement,
identify the conflicting evidence, and report a documentation or architecture
gap. Do not turn an aspirational statement or legacy example into a hard rule
without corroboration.

## Load Standards Selectively

Select one standards package and keep its complete authority closure together.
Under Tawi, require
`.agents/skills/hosanna-ui-standards/` in the candidate worktree and resolve
every `references/...` link there; a missing candidate-local package is
`BLOCKED`. Outside Tawi, prefer that checked-in package when it exists and
otherwise use the installed `hosanna-ui-standards` package that supplied this
skill, resolving references relative to its own directory. Never combine a
top-level skill with references from another checkout or installation.

1. Read [references/philosophy.md](references/philosophy.md).
2. Read [references/rule-index.md](references/rule-index.md).
3. Read
   [references/workflow-contract.md](references/workflow-contract.md) when
   planning, implementing, repairing, judging, refactoring, or maintaining
   role behavior.
4. Identify concepts from the request, plan, and touched files.
5. Read only the rule files selected by the index.
6. Read [references/patterns.md](references/patterns.md) when choosing or
   explaining an architecture.
7. Read [references/open-questions.md](references/open-questions.md) when source
   evidence is ambiguous or a proposed extension is not covered.
8. Read
   [references/framework-gap-protocol.md](references/framework-gap-protocol.md)
   when no supported public seam is evident.
9. Load adjacent rule groups when concepts interact, especially:
   - collection + focus;
   - collection data + adapters + actions;
   - fragments + pooling;
   - async + lifecycle;
   - responsive layout + platform capabilities;
   - scope + validation.

Do not load every detailed rule file merely because this skill triggered.

## Preserve Stable Rule Meanings

This checked-in package is the standards authority for Samples tasks and Tawi
candidates. Its promoted scope/workflow core and every common rule block stay
synchronized with Hosanna UI's versioned `hosanna-development` plugin. The
legacy `DATA-*`, `ACTION-*`, and `CALLBACK-*` candidate pack remains local to
Samples pending separate maintenance classification; do not cite it as a
universal Hosanna catalog.

Existing IDs keep their normative meaning. Do not silently rename, redefine,
weaken, or delete a rule. Use `maintain-hosanna-ui-standards` to classify
evidence, search for conflicts, and prepare an exact proposal. Apply a catalog
or workflow change only after a human explicitly approves that proposal. Keep
repository-only decisions in the active candidate's `AGENTS.md`, profile, or
operations guide; a newly approved Samples-only rule uses a `SAMPLES-*`
namespace and explicit profile opt-in.

## Apply Rules By Role

- **Planner:** select the architecture, cite applicable rule IDs, record
  exceptions, and leave no architectural redesign to the implementer.
- **Implementer:** follow the approved architecture, apply cited rules, infer
  additional rules from changed files, and stop on a mandatory conflict.
- **Judge:** independently reconstruct scope, evaluate each applicable mandatory
  rule against evidence, and cite rule IDs in findings.
- **Refactorer:** execute only a human-authorized `work kind=refactor` boundary,
  preserve its named invariants under `SCOPE-003`, and quarantine follow-on
  debt under `SCOPE-002`.
- **Maintainer:** classify architecture feedback proposal-first and mutate
  standards only after exact human approval of the proposed owner, normative
  delta, IDs, and paths.
- **Mentor:** map the user's intent to Hosanna primitives and explain why,
  without turning the answer into a conformance verdict.

## Handle Classification And Severity

- `mandatory`: required unless a documented exception applies.
- `preferred`: default architecture; deviations require a concrete reason.
- `conditional`: required only when its stated applicability is true.

Use:

- `BLOCKER`: violates a non-negotiable framework invariant.
- `MAJOR`: likely architectural, focus, lifecycle, performance, or
  roku-simulator defect.
- `MINOR`: valid behavior but not the preferred Hosanna mechanism.
- `NOTE`: uncertainty, evidence conflict, or documentation gap.

Severity in the references is a default. Use actual consequence and evidence to
set the final finding severity.

## Evidence Discipline

For every asserted violation, provide:

- rule ID;
- file and tight location;
- observed mechanism;
- consequence;
- required correction;
- confidence.

Do not report generic style preferences as architectural violations. Do not
claim conformance solely from green tests or CI.
