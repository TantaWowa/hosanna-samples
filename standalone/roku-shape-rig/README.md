# Standalone Roku shape raster lab

This minimal SceneGraph channel isolates rounded-shape rasterization from Hosanna startup. Its current fixture contains the sample app's exact 40 independent nine-patch requests and 13 independent full-size mask requests, and prints per-file timings to the Roku debug console.

Package and install it with:

```sh
cd standalone/roku-shape-rig
zip -qr /tmp/roku-shape-rig.zip manifest source components assets
curl --digest -u "rokudev:$ROKU_DEVPASSWORD" \
  -F 'mysubmit=Install' \
  -F 'archive=@/tmp/roku-shape-rig.zip' \
  http://ROKU_IP/plugin_install
curl -d '' http://ROKU_IP:8060/keypress/Launch/dev
```

Read timings from the developer console on port `8085`.

## Roku Ultra `.28` benchmark

Five cold-generation attempts were measured with seven representative full-size shapes:

| Attempt | Strategy | Time |
| --- | --- | ---: |
| 1 | Sequential, instrumented baseline | 997 ms |
| 2 | Five independent Task workers | 879 ms |
| 3 | Two balanced Task workers | 1,019 ms |
| 4 | One Task with loop invariants hoisted | 1,084 ms |
| 5 | One atlas PNG plus vertically coalesced draw spans | **434 ms** |

Five Tasks overlap, but bitmap drawing and PNG encoding slow substantially under contention. The winning atlas approach uses one transparent bitmap, coalesces adjacent rows with identical spans into multi-row `DrawRect` calls, and performs one `GetPng`/`WriteFile` operation. It is 2.30x faster than the instrumented baseline, but it yields one atlas rather than independent scalable nine-patch files.

### Independent nine-patches and masks

The atlas is not compatible with Hosanna's requirement for an individual URI per `.9.png` and mask. The exact 53-file workload was therefore measured separately:

| Strategy | Time | Relative to Hosanna |
| --- | ---: | ---: |
| Hosanna generator, one Task | 7,971 ms | 1.00x |
| Lightweight native BRS, one Task | 8,156 ms | 0.98x |
| Lightweight native BRS, five Tasks | **5,417 ms** | **1.47x** |
| Five Tasks with masks cost-balanced | 5,419 ms | 1.47x |

The practical floor on this Roku Ultra is about 5.42 seconds. Even a 3x3 PNG takes roughly 100–120 ms sequentially; with five Tasks, individual encodes slow to roughly 400–500 ms because Roku's bitmap/PNG path is contended. Cost balancing does not improve the total. The useful strategy is five lightweight workers producing separate files; the native single-worker rewrite and atlas are not suitable improvements for this contract.
