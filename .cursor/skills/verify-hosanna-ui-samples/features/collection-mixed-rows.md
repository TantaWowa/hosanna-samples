# Mixed-rows collection

The Mixed Rows CollectionView sample loads multiple row types and moves focus with Down on the remote.

## Sub-features

- `collection-open` shows `collectionView-mixed-rows`.
- `collection-rows` exposes the expected mixed row count (7 in certification).
- `collection-focus-down` moves focus when Down is pressed.

## How to get to it (user POV)

- Springboard section `Collection Views`, sample `Mixed Rows` (`CollectionViewMixedRowsRig`).
- Deep-link: `?defaultSpringboardRig=Mixed%20Rows&noAutoOpenLastScreen=true` or `CollectionViewMixedRowsRig`.

## Driving it with Vitest/hs

Preconditions:

- Doctor passes; web harness available.

- **Harness.** Run `npm run test:ui:web -- collection/essential-collection.test.ts` or the mixed-rows case under `npm run test:ui:web -- certification`. Exit code `0`. Opens via `openRig(hs, 'CollectionViewMixedRowsRig', 'collectionView-mixed-rows')`.
- **Interactive.** Deep-link Mixed Rows; confirm collection visible; press Down and observe focus change.
- **Proof.** `artifacts/verify/collection-mixed-rows/NOTES.md` + `test-results` pointer.

## Gotchas