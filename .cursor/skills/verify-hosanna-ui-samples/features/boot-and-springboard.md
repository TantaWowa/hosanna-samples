# Boot and springboard

The sample app launches to the Example Springboard, connects the deterministic command plane, and exposes a view hierarchy with no fatal uncaught errors.

## Sub-features

- `boot-ready` reaches `phase === 'ready'` with matching test run metadata.
- `boot-capabilities` exposes remote, screenshot, registry, and logs.
- `boot-hierarchy` returns a non-empty view hierarchy.
- `boot-no-fatal` finds no error logs matching uncaught/fatal/unhandled.

## How to get to it (user POV)

- Open the browser sample at `http://localhost:5170` (interactive) and land on the springboard titled for Hosanna UI Example.
- Run the harness smoke suite (preferred).

## Driving it with Vitest/hs

Preconditions:

- `npm run test:ui:install` has been run on this machine.
- `.cursor/skills/verify-hosanna-samples/scripts/doctor.sh` exits 0.
- No need for `dev:server`; the harness launches its own app.

- **Harness smoke.** Run `npm run test:ui:web -- smoke`. Exit code `0`. The test `integration/smoke/launch.test.ts` asserts ready status, capabilities, hierarchy length `> 0`, empty fatal logs, and captures proof `startup-ready`.
- **Interactive springboard.** Run `npm run dev:server`, wait for `[run] Web app ready: http://localhost:5170`, open that URL with `noAutoOpenLastScreen=true`. Springboard section labels such as `Controls` and `Sample Apps` are visible as button text.
- **Proof.** Keep `test-results/latest.html` and write `artifacts/verify/boot-and-springboard/NOTES.md` naming the command and pass/fail.

## Gotchas