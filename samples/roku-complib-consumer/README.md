# Roku Component Library Consumer Sample

Runnable Roku sample that verifies a host channel consuming packaged component
libraries and code-library modules.

## What it is

- `lib/` — a minimal component library: a Group node (`SpikeWidget`), a Task
  node (`SpikeTask`), an internal node only referenced by bare name
  (`SpikeInternal`), and a shared `.brs` in a nested folder (stand-in for the
  shared hosanna-core files a published library will carry).
- `lib-raf/` — a second, separate library whose only component declares
  `Library "Roku_Ads.brs"`. Kept separate so a compile failure there cannot
  poison the main checklist.
- `consumer/` — a plain, non-Hosanna channel that loads both libraries via
  `ComponentLibrary` nodes and prints `SPIKE-RESULT: <check>=PASS|FAIL` lines
  to the debug console, ending with `SPIKE-COMPLETE`.

## Run it

```bash
export ROKU_HOST=<ROKU_IP>
export ROKU_PASSWORD=yourdevpassword
./run-consumer.sh
```

The script builds the zips, serves them over HTTP from this machine
(`SPIKE_PORT`, default 8061 — the consumer's library URLs are injected at
build time from your LAN IP), sideloads the consumer, and streams the device
console. The device must be able to reach this machine over the LAN.

## Checklist mapping

| SPIKE-RESULT | Proposal checklist item |
|---|---|
| `libLoad` | Library loads via ComponentLibrary |
| `createWidget` | Host instantiates `LibId:NodeName` |
| `initField` | Field defaults/init writes visible across the boundary |
| `callFuncSharedFile` | `pkg:` script URIs (incl. nested folders) resolve to the lib root |
| `bareNameCreate` | Bare-name cross-references inside the lib resolve |
| `libWroteGlobal` / `globalShared` | `m.global` is shared with the host (collision surface is real) |
| `createTask` / `taskLifecycle` | Task args/control/output across the boundary |
| `taskOwnScope` | Task-thread `GetGlobalAA()` is its own scope |
| `rafLibLoad` / `rafInLibScope` | `Library "Roku_Ads.brs"` inside complib scope |

Two-libs-side-by-side interference is implicitly covered by loading
`spike-lib` and `spike-lib-raf` in the same scene.

## Expected outcomes feed the proposal

- If `bareNameCreate` fails, generated wrappers must qualify sibling node
  names with the host-assigned prefix — a design change for publish mode.
- If `rafInLibScope` fails, ad SDKs must be code libraries (or host-side),
  not component libraries.
- `globalShared` passing confirms the `m.global` key-prefixing rule is
  mandatory, not theoretical.
