#!/bin/bash

# Script to generate PWA icons from a source image
# Usage: ./scripts/generate-pwa-icons.sh path/to/source-image.png

# This script requires ImageMagick to be installed
# Install on Ubuntu/Debian: sudo apt-get install imagemagick
# Install on macOS: brew install imagemagick

if ! command -v convert &> /dev/null; then
    echo "ImageMagick is not installed. Please install it first."
    echo "Ubuntu/Debian: sudo apt-get install imagemagick"
    echo "macOS: brew install imagemagick"
    exit 1
fi

SOURCE_IMAGE=${1:-"public/icons/icon.svg"}

if [ ! -f "$SOURCE_IMAGE" ]; then
    echo "Source image not found: $SOURCE_IMAGE"
    echo "Usage: $0 path/to/source-image.png"
    exit 1
fi

SIZES=(72 96 128 144 152 192 384 512)

echo "Generating PWA icons from $SOURCE_IMAGE..."

for SIZE in "${SIZES[@]}"; do
    OUTPUT="public/icons/icon-${SIZE}x${SIZE}.png"
    echo "Creating $OUTPUT..."
    convert "$SOURCE_IMAGE" -resize "${SIZE}x${SIZE}" "$OUTPUT"
done

echo "✓ All icons generated successfully!"
echo ""
echo "Generated icons:"
ls -lh public/icons/icon-*.png
