# Hosanna UI Samples

Roku UI examples built with [Hosanna UI](https://github.com/TantaWowa/hosanna-ui): controls, navigation, collections, dialogs, and video playback.

The browser simulator runs without invoking the compiler. For Roku builds, npm installs the proprietary Hosanna compiler under its bundled binary license. No license key is required.

## Browser quick start

Use Node.js **24.17.0**, npm and Git. A fresh checkout uses the published SDK and compiler pinned in [package.json](package.json).

```sh
git clone https://github.com/TantaWowa/hosanna-samples.git samples
cd samples
npm ci --include=optional
npx hst sdk:install
npm run dev
```

Open **http://localhost:5170**. The development command starts code generation, Vite, and the configured debugger services. Use the arrow keys to move focus, Enter for OK, and Backspace for Back. Click the app background first if a browser text field has keyboard focus.

The browser simulator is for developing the Roku application. Verify playback, remote timing, memory, and performance on Roku hardware before release.

## One shared framework checkout

To work on the framework and samples together, start in the samples repository with its dependencies installed. Clone the framework next to it and switch this checkout to local source.

```sh
git clone https://github.com/TantaWowa/hosanna-ui.git ../hosanna-ui
(cd ../hosanna-ui && npm ci && npm run generate)
npm run sdk:use-local
realpath hosanna-ui
```

`npm run sdk:use-local` links `../hosanna-ui` through npm for this checkout only and runs `hst sdk:install` to maintain the framework links under `src/`. Run it again after `npm ci` to use your sibling checkout. Check the active framework with `realpath hosanna-ui`.

If you previously used the Git SDK installer, run `npx hst sdk:migrate --replace-existing` once after `npm ci` and before `npm run sdk:use-local`. To use the published SDK instead, run `npm ci` and `npx hst sdk:install`.

The [game samples](https://github.com/TantaWowa/hosanna-games-public) can use that same framework:

```text
hosanna-workspace/
  hosanna-ui/
  samples/hosanna-ui -> node_modules/@tantawowa/hosanna-ui -> ../hosanna-ui
  games-samples/hosanna-ui -> ../hosanna-ui
```

Framework edits are shared by both applications. The source selection, generated files, and installed dependencies remain local development state.

## Build for Roku

The supplied Roku build uses the Hosanna compiler (`hsc`) to compile TypeScript into BrightScript and SceneGraph. Compiler access is licensed separately from this sample code.

Keep optional dependencies enabled during `npm ci` so npm installs the native compiler for macOS or glibc-based Linux on x64 or arm64. Check the version pinned in [package.json](package.json) and the lockfile before building.

```sh
npx hst compiler:status
npm run roku:build:prod
```

The generated package tree is `platforms/roku/src/`. To create a local sideload ZIP, run `npm run roku:bundle`; it builds production output and writes `out/roku-deploy.zip`.

For device development, configure your Roku address and developer password locally, then use `npm run roku:run:dev`. Keep device credentials out of commits. See the [Roku build guide](https://tantawowa.github.io/hosanna-ui/docs/environment-setup-building-for-roku) for the device workflow.

## Checks and source

```sh
npm run lint
npm test
npm run build
```

`npm run build` creates the browser build in `dist/`; it does not invoke `hsc`. Public sample screens live in `src/hosanna-ui-examples/`, and application host code lives in `src/sample-platform/`.

- [Framework source](https://github.com/TantaWowa/hosanna-ui)
- [Game samples](https://github.com/TantaWowa/hosanna-games-public)
- [Documentation](https://tantawowa.github.io/hosanna-ui/docs/introduction)

## License

The sample code is licensed under the [MIT License](LICENSE), and the [Hosanna UI framework source](https://github.com/TantaWowa/hosanna-ui) is licensed under Apache-2.0. The Hosanna compiler remains proprietary and closed source. It is distributed and licensed separately and has its own binary license.

Bundled media and fonts retain their original licenses; see [Third-party notices](THIRD_PARTY_NOTICES.md) and [Font licenses](FONT_LICENSES.md) before reusing them in another application. MIT does not grant additional rights to third-party materials.
