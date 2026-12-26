#!/usr/bin/env bash
# Builds the maskable app icons (manifest.json, purpose "maskable") from the
# regular icon: the logo is scaled to 60% and centred on white, so it stays
# inside the 80% safe zone whatever shape the phone crops it to.
# Needs ImageMagick 7 (magick). Run from the repo root.
set -euo pipefail
src=public/images/icons/alcance-in-512x512.png
for s in 192 512; do
  w=$((s * 60 / 100))
  magick "$src" -trim +repage -resize "${w}x${w}" -background white \
    -gravity center -extent "${s}x${s}" -alpha remove -alpha off -strip \
    "public/images/icons/alcance-in-maskable-${s}x${s}.png"
done
