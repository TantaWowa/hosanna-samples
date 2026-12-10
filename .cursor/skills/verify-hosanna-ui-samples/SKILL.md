---
name: verify-hosanna-samples
description: Drive the Hosanna UI Samples public app and prove user-visible behavior. Default surface is the browser web simulator; use a Roku device when the change requires device validation. Use when proving a UI/sample change works, not for architecture/standards judgment (that is judge-hosanna-ui-code).
---

# Verify Hosanna UI Samples

Agent-facing control skill for the public sample app in this repo. Read the feature map under `features/` before driving. This skill proves **runtime behavior**. It does not apply Hosanna architecture rules — that is `.agents/skills/judge-hosanna-ui-code`.

## When to run which surface

## Launch

### A) Proof / harness (preferred)

The integration harness launches its own isolated browser app. Do not start `dev:server` for this path.

```sh
# once per machine / after Playwright upgrades
npm run test:ui:install

# focused proof (examples)
npm run test:ui:web -- smoke
npm run test:ui:web -- controls/essential-controls.test.ts
npm run test:ui:web:core
```

Harness ports (do not collide with manual `5170`): Vite `6174`, management `59650+`, CDP `60300`. Ready when Vitest starts tests and `hs.app.status().phase === 'ready'`.

Teardown: leave the Vitest process; global teardown kills the harness app. Do not `killall` Node/Vite.

### B) Interactive explore (browser MCP / headed Chromium)

Only when you need a live session outside Vitest:

```sh
npm run dev:server
# equivalent: npx hst run browser dev emulator --no-open
```

Ready when logs show `[run] Web app ready: http://localhost:5170` (or HTTP `GET http://localhost:5170/` returns 200). App also logs `[RLA] LAUNCHED`.

Deep-link into a sample (label or view name):

```text
http://localhost:5170/?defaultSpringboardRig=Button&noAutoOpenLastScreen=true
```

Second concurrent instance (required if `5170` is already taken by a human):

```sh
npx hst run browser dev emulator --no-open --vitePort 5171 --replace
```

Never drive a `5170` session you did not start for this verification run.

Teardown: stop the shell/process that launched `hst run` (Ctrl-C / kill that PID). Do not kill by process name.

## Doctor

```sh
.cursor/skills/verify-hosanna-samples/scripts/doctor.sh
```

Optional interactive check against a live `dev:server`:

```sh
VERIFY_URL=http://localhost:5170 .cursor/skills/verify-hosanna-samples/scripts/doctor.sh
```

Require exit code `0` before interactive drive. For harness proofs, doctor without `VERIFY_URL` is enough (Node, SDK, Playwright).

## Drive

### Preferred: Vitest + `hs` command plane

Open a sample with `openRig` (see `integration/support/rig.ts`): deep-link `defaultSpringboardRig` + wait for a ready control id. Drive with `hs.remote.press`, `hs.control.byId`, `hs.wait.forFocus`, `hs.proof.capture`. Do not invent raw Playwright DOM locators for Hosanna `#mainScene` content — there is no ARIA tree.

Focused recipes live in `features/*.md` and map to existing `integration/**/*.test.ts` files. Prefer running those tests over re-implementing steps in chat.

### Interactive: Cursor browser / CDP on `dev:server`

1. Doctor with `VERIFY_URL`.
2. Navigate to a deep-link URL from the feature file.
3. Prefer control ids visible in hierarchy/debug when available (`playButton`, `simpleButton`, `← Back` / `exampleRigUniversalBackButton`).
4. Springboard section/sample labels are button `text` (e.g. `Controls` → `Button`); there is no ARIA.

## Evidence

- Harness proofs: leave artifacts under `test-results/<run-id>/` (screenshots, hierarchy, logs, `report.html`). Pointers: `test-results/latest.html`, `test-results/latest.json`. Open with `npm run test:ui:report`.
- Copy or symlink a one-feature proof summary into `artifacts/verify/<feature-id>/` when handing off (include feature id, command run, pass/fail, path to `test-results` run). Do not delete `test-results` during cleanup.
- Interactive proofs: screenshot + note of deep-link URL and visible ready control/text into `artifacts/verify/<feature-id>/`.
- Proof standards: real user path (springboard or deep-link → interact → observe). Capture action and resulting state (e.g. `Activated: 1`), not only the final frame. Side effects only where the feature has them.

## Cleanup

- Harness: allow Vitest teardown; remove only scratch you created under `/tmp` or a named verify port. Keep `test-results/` and `artifacts/verify/`.
- Interactive: kill the `hst run` PID you started; leave evidence files.

## Helpers

```sh
.cursor/skills/verify-hosanna-samples/scripts/doctor.sh
```

## Feature map

Index: `features/README.md`. Drive the feature that matches the change; a single unrelated smoke is incomplete when the map lists a closer entry.
