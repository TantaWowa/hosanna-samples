# Dialog

The Dialog sample presents a modal from `simpleButton` and dismisses it so focus returns to the launcher control.

## Sub-features

- `dialog-open` shows the dialog with `okButton` focused (or reachable).
- `dialog-dismiss` Select/OK restores the pre-dialog focus path.

## How to get to it (user POV)

- Springboard section `Navigation`, sample `Dialog` (view `DialogRigView`).
- Deep-link: `?defaultSpringboardRig=Dialog&noAutoOpenLastScreen=true`.

## Driving it with Vitest/hs

Preconditions:

- Doctor passes; web harness available.

- **Harness.** Run `npm run test:ui:web -- dialogs/dialogs.test.ts` or `npm run test:ui:web -- certification` (dialog case). Expect exit code `0`. Tests `openRig(hs, 'DialogRigView', 'simpleButton')`, open dialog, assert `okButton` / dismiss restores.
- **Interactive.** Deep-link Dialog, activate `simpleButton`, confirm dialog chrome, dismiss via OK (`okButton`) or Cancel (`cancelButton`).
- **Proof.** `artifacts/verify/dialog/NOTES.md` + harness `test-results` pointer.

## Gotchas

- Ready id is `simpleButton` on the rig, not a DOM role.
- Dismiss proof requires focus/visibility after close, not only that the dialog once appeared.
