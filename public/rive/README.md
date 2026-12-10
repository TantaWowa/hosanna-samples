# Rive sample content

These files intentionally live under `public/rive` instead of the application
`assets` directory. They are development sample content and must not be copied
into Roku `pkg:/assets`, where the embedded images and fonts would make the
channel package unnecessarily large. The Vite build also removes `/rive` from
production `dist`; this directory is served only by the local development
server.

## Web

Start the normal Hosanna web development server:

```sh
npx hst run web dev browser
```

Vite serves this directory from `/rive`, for example:

```text
http://localhost:5170/rive/official-volume-bars/volume_bars.riv
```

`build-config/dev.web.json` supplies `serverIp: "localhost"` to the samples.

## Roku or another physical device

The device must use the LAN address of the development machine, not
`localhost`. Create the ignored local profile
`build-config/profiles/local-rive.json`:

```json
{
  "serverIp": "<YOUR_DEVELOPMENT_MACHINE_IP>"
}
```

Replace the example address with an address reachable from the device. Keep the
web server running so it listens on port `5170`, then launch Roku with that
profile:

```sh
npx hst run web dev browser --no-open
npx hst run roku dev device --profile local-rive
```

The Rive samples build URLs such as:

```text
http://<YOUR_DEVELOPMENT_MACHINE_IP>:5170/rive/official-volume-bars/volume_bars.riv
```

The downloaded `.riv` file and its embedded image/font assets are written to
CacheFS by `RiveManager`. The same root `serverIp` build-config value is
available for other samples that need to fetch large development files from
the local server.
