# Button control

From the Controls section, the Button sample shows an activation counter that increments when the focused button receives Select.

## Sub-features

- `button-open` opens ButtonRig with `playButton` visible.
- `button-activate` increments the status from `Activated: 0` to `Activated: 1` on Select.

## How to get to it (user POV)

- On the springboard, open section `Controls`, then sample `Button`.
- Deep-link: `http://localhost:5170/?defaultSpringboardRig=Button&noAutoOpenLastScreen=true` (label or `ButtonRig`).

## Driving it with Vitest/hs

Preconditions:

- Doctor passes; Playwright Chromium installed.
- Prefer harness over interactive.

- **Harness.** Run `npm run test:ui:web -- controls/essential-controls.test.ts`. Exit code `0`. The test opens `ButtonRig` via `openRig(hs, 'ButtonRig', 'playButton')`, presses Select, and expects `buttonActivationStatus` text `Activated: 1`.
- **Certification overlap.** `npm run test:ui:web -- certification` includes the same remote activation path.
- **Interactive.** Deep-link to Button, confirm `playButton`, activate with Select/Enter/click; status shows `Activated: 1`.
- **Proof.** Retain harness report under `test-results/` and note command in `artifacts/verify/button-control/NOTES.md`.

## Gotchas

- Ready control id is `playButton`, not the springboard label alone.
- Status text must move from `Activated: 0` to `Activated: 1`; a static screenshot without the press is incomplete.
- Back uses `exampleRigUniversalBackButton` (`← Back`) or remote Back — do not assume browser history.
