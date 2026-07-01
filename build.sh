#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
VERSION="0.0-1"
OUTPUT="WOLButton-${VERSION}.spk"

rm -f "$ROOT/package.tgz" "$ROOT/$OUTPUT"
tar -C "$ROOT/payload" -czf "$ROOT/package.tgz" ui

stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
cp "$ROOT/INFO" "$ROOT/package.tgz" "$ROOT/PACKAGE_ICON.PNG" "$ROOT/PACKAGE_ICON_256.PNG" "$stage/"
cp -a "$ROOT/conf" "$ROOT/scripts" "$stage/"
tar -C "$stage" -cf "$ROOT/$OUTPUT" INFO PACKAGE_ICON.PNG PACKAGE_ICON_256.PNG conf scripts package.tgz

echo "Built: $ROOT/$OUTPUT"
