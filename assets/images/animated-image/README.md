# AnimatedImage fixtures

These fixtures are committed so the `AnimatedImage` rig and tests never depend on a
public server, network timing, or mutable third-party content.

## `lottie-checkout.json`

Hosanna UI contributors created this checkout check mark for the framework rig under Apache-2.0. A masked precomposition animates a trim path over 75 frames on a 512 × 512 canvas at 30 fps. See [third-party notices](../../../THIRD_PARTY_NOTICES.md) for the source.

## `player-loop.webp`

- Source: `assets/images/rigs/animated-poster-player-spritesheet.png`,
  derived from Pixel Frog's [Pixel Adventure](https://pixelfrog-assets.itch.io/pixel-adventure-1)
  artwork under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- Canvas: 64 x 80.
- Animation: three lossless RGBA frames, 140 ms each, infinite embedded loop.
- Size: 20,544 bytes.
- SHA-256: `458fa6a6ebab3218ba53f270e71db5adda2cca122ec2c00bc8f065f87e6ac7a9`.
- Generated with ImageMagick 7.1.2-3 and libwebp 1.6.0.

Reproduction recipe (run from the samples repository root):

```sh
fixture_dir="assets/images/animated-image"
scratch_dir="$(mktemp -d)"
magick assets/images/rigs/animated-poster-player-spritesheet.png -crop 64x80+0+0 +repage "$scratch_dir/frame-0.png"
magick assets/images/rigs/animated-poster-player-spritesheet.png -crop 64x80+64+0 +repage "$scratch_dir/frame-1.png"
magick assets/images/rigs/animated-poster-player-spritesheet.png -crop 64x80+128+0 +repage "$scratch_dir/frame-2.png"
img2webp -lossless -loop 0 \
  -d 140 "$scratch_dir/frame-0.png" \
  -d 140 "$scratch_dir/frame-1.png" \
  -d 140 "$scratch_dir/frame-2.png" \
  -o "$fixture_dir/player-loop.webp"
```

The public compatibility example at
`https://colinbendell.github.io/webperf/animated-gif-decode/4.webp` is useful for a
manual remote-content check, but is deliberately not a committed or CI dependency.
