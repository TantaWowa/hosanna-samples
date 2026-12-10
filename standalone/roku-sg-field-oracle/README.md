# Pure Roku SceneGraph field oracle

This minimal channel runs the `safe-v1` field lifecycle probes entirely in
BrightScript on Roku's SceneGraph render thread. It deliberately does not load
Hosanna or any transpiled TypeScript, so its output is a native reference for
the app-facing roku-simulator contract rig.

Package and install it with credentials from the environment:

```sh
cd standalone/roku-sg-field-oracle
zip -qr /tmp/roku-sg-field-oracle.zip manifest source components
curl --digest -u "rokudev:$ROKU_DEVPASSWORD" \
  -F 'mysubmit=Install' \
  -F 'archive=@/tmp/roku-sg-field-oracle.zip' \
  "http://$ROKU_IP/plugin_install"
curl -d '' "http://$ROKU_IP:8060/keypress/Launch/dev"
```

Read the developer console on port `8085`. The machine-readable result is the
single line prefixed with `SG_ORACLE_RESULT|`.

The oracle covers dynamic-field defaults and types, case-insensitive lookup,
change-only and always-notify observers, built-in fields, `setFields`,
`update`, `update(..., true)`, container copying, event payloads, callback and
message-port observers, unobserve behavior, re-entrant writes, and synchronous
field visibility.

The app-facing `SceneGraphFieldContractRig` remains a separate run. Comparing
the two artifacts prevents the native reference from accidentally exercising
Hosanna's wrappers.
