#!/bin/bash
# Prepares an unsigned archive for export: signing at export keeps only the entitlements
# already embedded in each bundle, so they are embedded here with an ad-hoc signature.
# This way CI never needs a development certificate, which Apple limits per account.
#
# Usage: embed-ios-entitlements.sh <archive> <team id>
set -euo pipefail

app="$1/Products/Applications/App.app"
clip="$app/AppClips/Clip.app"
team="$2"
entitlements="$(mktemp -d)"
trap 'rm -rf "$entitlements"' EXIT

bundle_id() { /usr/libexec/PlistBuddy -c "Print :CFBundleIdentifier" "$1/Info.plist"; }

app_id="$team.$(bundle_id "$app")"
clip_id="$team.$(bundle_id "$clip")"

plutil -create xml1 "$entitlements/app.plist"
plutil -insert application-identifier -string "$app_id" "$entitlements/app.plist"
plutil -insert "com\.apple\.developer\.team-identifier" -string "$team" "$entitlements/app.plist"
plutil -insert "com\.apple\.developer\.associated-appclip-app-identifiers" -json "[\"$clip_id\"]" "$entitlements/app.plist"

plutil -create xml1 "$entitlements/clip.plist"
plutil -insert application-identifier -string "$clip_id" "$entitlements/clip.plist"
plutil -insert "com\.apple\.developer\.team-identifier" -string "$team" "$entitlements/clip.plist"
plutil -insert "com\.apple\.developer\.on-demand-install-capable" -bool true "$entitlements/clip.plist"
plutil -insert "com\.apple\.developer\.parent-application-identifiers" -json "[\"$app_id\"]" "$entitlements/clip.plist"

# Nested code first: signing a bundle seals everything inside it.
find "$app/Frameworks" -maxdepth 1 -name '*.framework' -exec codesign --force --sign - {} \;
codesign --force --sign - --entitlements "$entitlements/clip.plist" "$clip"
codesign --force --sign - --entitlements "$entitlements/app.plist" "$app"
codesign --verify --deep --strict "$app"
