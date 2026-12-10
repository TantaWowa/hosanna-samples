# Navigation push/pop

The Navigation sample pushes a child screen and Back restores focus to the control that opened it.

## Sub-features

- `nav-push` opens a child from `Button2` (NavigationRigView).
- `nav-child-visible` shows the child title.
- `nav-back` Back restores focus to the launcher control.

## How to get to it (user POV)

- Springboard section `Navigation`, then the navigation rig sample (view `NavigationRigView`).
- Deep-link using the springboard label or `NavigationRigView` with `noAutoOpenLastScreen=true`.

## Driving it with Vitest/hs

Preconditions:

- Doctor passes; web harness available.

- **Harness.** Run `npm run test:ui:web -- navigation` or the navigation case in `npm run test:ui:web -- certification`. Exit code `0`. Certification opens `NavigationRigView` / `Button2`, asserts child title, Back restores focus.
- **Interactive.** Deep-link the navigation rig, activate the push control, confirm child, press Back / `← Back`.
- **Proof.** `artifacts/verify/navigation-push-pop/NOTES.md` + `test-results` pointer.

## Gotchas

- Prefer remote/app Back over browser History.back.
- Focus restoration is the proof, not merely that a child once flashed on screen.
