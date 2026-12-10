# Hosanna UI Samples verification map

This directory is the maintained source for verifying user-facing behavior of the public samples app. Read the index before driving, then use the matching feature file.

## Baseline preconditions

## Driving conventions

- Start from a clean harness launch (`cleanLaunch` inside tests) or `noAutoOpenLastScreen=true` deep-links.
- Prefer running the named `integration/**/*.test.ts` over re-encoding remote presses in chat.
- Capture proofs via `hs.proof.capture` / `test-results/`, and copy a short handoff under `artifacts/verify/<feature-id>/` when needed.
- Restore nothing special after harness tests; do not delete proof artifacts in cleanup.

## Proof and skip reporting

## Feature entry contract

Each feature file starts with an H1 and one paragraph, then exactly four H2s: `Sub-features`, `How to get to it (user POV)`, `Driving it with <harness>`, `Gotchas`.

## Features

- [Boot and springboard](./boot-and-springboard.md) — app ready, hierarchy, command plane.
- [Button control](./button-control.md) — Controls → Button activate via Select.
- [Dialog](./dialog.md) — present and dismiss a sample dialog.
- [Mixed-rows collection](./collection-mixed-rows.md) — CollectionView mixed rows focus move.
- [Navigation push/pop](./navigation-push-pop.md) — push child, Back restores focus.
