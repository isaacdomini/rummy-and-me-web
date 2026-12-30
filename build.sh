#!/bin/sh
set -eu
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist
cp index.html privacy.html support.html config.js sw.js manifest.webmanifest icon-192.png icon-512.png apple-touch-icon.png _headers 404.html dist/
cp -R .well-known dist/
