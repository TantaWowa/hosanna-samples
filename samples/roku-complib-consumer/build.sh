#!/usr/bin/env bash
# Build the spike artifacts: two component-library zips and the consumer
# channel zip with the library URLs injected.
set -euo pipefail
cd "$(dirname "$0")"

HOST_IP="${SPIKE_HOST_IP:-$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo 127.0.0.1)}"
PORT="${SPIKE_PORT:-8061}"
LIB_URL="http://$HOST_IP:$PORT/spike-lib.zip"
RAF_URL="http://$HOST_IP:$PORT/spike-lib-raf.zip"
VENDOR_URL="http://$HOST_IP:$PORT/hosanna-vendor-lib.zip"

rm -rf out
mkdir -p out

(cd lib && zip -qr ../out/spike-lib.zip manifest components source)
(cd lib-raf && zip -qr ../out/spike-lib-raf.zip manifest components source)

rm -rf out/consumer
cp -R consumer out/consumer
sed -i '' "s|%LIB_URL%|$LIB_URL|g; s|%RAF_URL%|$RAF_URL|g; s|%VENDOR_URL%|$VENDOR_URL|g" out/consumer/components/MainScene.brs
[ -f ../../platforms/roku-complib/dist/hosanna-vendor-lib.zip ] && cp ../../platforms/roku-complib/dist/hosanna-vendor-lib.zip out/

# code library: copy generated modules into the consumer's components tree
mkdir -p out/consumer/components/codelib
cp ../../platforms/roku-codelib/out/hs_bridge_core.brs out/consumer/components/codelib/
cp ../../platforms/roku-codelib/out/source_0.brs out/consumer/components/codelib/
cp ../../platforms/roku-codelib/out/HosannaCodeLib_lib_init.brs out/consumer/components/codelib/
(cd out/consumer && zip -qr ../spike-consumer.zip manifest source components)

echo "Built:"
echo "  out/spike-lib.zip"
echo "  out/spike-lib-raf.zip"
echo "  out/spike-consumer.zip  (libraries served from http://$HOST_IP:$PORT/)"
