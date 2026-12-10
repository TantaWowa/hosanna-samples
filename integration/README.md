# Roku sample UI regression tests

This directory verifies the public sample application's behavior. Framework regression automation belongs in `hosanna-ui/test/roku-simulator-rigs/`.

The suite uses Vitest and the semantic `hs` fixture from `@tantawowa/hosanna-tools/testing`. Browser runs launch an owned Chromium instance for the Roku web simulator. A physical Roku is the final device validation target.

## Setup

Use Node.js 24.17.0. From the samples folder:

```sh
npm ci
npm run sdk:use-local
npm run test:ui:install
npm run test:ui:typecheck
npm run test:ui:web
```

The local SDK command links the sibling `../hosanna-ui` source tree shared with `games-samples`. Framework changes are used by both applications.

Run a focused suite with `npm run test:ui:web:core`, `npm run test:ui:web:collection`, or `npm run test:ui:web:certification`. Use `npm run test:ui:headed` to see the browser and `npm run test:ui:debug` for launch logs.

Tests that use media fixtures require the local stream server:

```sh
npm run generate:test-streams
npm run serve:test-streams
```

## Roku device validation

Activate the Hosanna compiler license, configure a reachable Roku development device, and run:

```sh
HS_TEST_DEVICE=192.0.2.10 \
HOSANNA_ROKU_DEVICE_IP=192.0.2.10 \
HOSANNA_ROKU_DEV_PASSWORD='from-a-secret-store' \
npm run test:ui:roku
```

The Roku developer password is required for device screenshots. Store credentials outside source control.

## Test structure and evidence

`hosanna-test.config.ts` defines launch settings, ports, reports and capture settings. `global-setup.ts` owns runtime startup and shutdown. `fixture.ts` supplies typed `test`, `expect` and `hs` helpers. Use stable control IDs and observable waits when extending a test.

Reports and evidence go to ignored `test-results/`. Run `npm run test:ui:report` to open the latest report, or `npm run test:ui:report:index` to build an index. Keep the complete directory together so relative artifact links resolve.

Review screenshot differences before using `npm run test:ui:update` to accept a new browser baseline. Browser simulation does not replace testing remote input, video and performance on Roku hardware.
