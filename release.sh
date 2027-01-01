#!/bin/bash
set -e

#
# Bumps all library versions, rebuilds, and publishes to the registry.
# Shows the version change and asks for explicit confirmation before proceeding
# (it's all too easy to type 'major' when you actually meant 'minor' :) !).
#
# Usage:
#   npm run release:patch                          # publish to local Verdaccio (http://localhost:4873)
#   npm run release:minor
#   npm run release:major
#   npm run release:patch:npm                      # publish to npmjs (https://registry.npmjs.org)
#   npm run release:minor:npm
#   npm run release:major:npm
#   npm run release:patch -- https://example.com  # publish to a custom registry
#

TYPE=$1
if [[ "${2:-}" == "--npm" ]]; then
  REGISTRY="https://registry.npmjs.org"
elif [[ -n "${2:-}" ]]; then
  REGISTRY="$2"
else
  REGISTRY="http://localhost:4873"
fi

if [[ "$TYPE" != "patch" && "$TYPE" != "minor" && "$TYPE" != "major" ]]; then
  echo "Usage: $0 [patch|minor|major] [registry-url]"
  exit 1
fi

# Read current version from a representative library package.json.
CURRENT=$(node -p "require('./libs/vocab-lit-core/package.json').version")

# Calculate the new version from the semver components.
IFS='.' read -r V_MAJOR V_MINOR V_PATCH <<< "$CURRENT"
case "$TYPE" in
  patch) NEW="$V_MAJOR.$V_MINOR.$((V_PATCH + 1))" ;;
  minor) NEW="$V_MAJOR.$((V_MINOR + 1)).0" ;;
  major) NEW="$((V_MAJOR + 1)).0.0" ;;
esac

echo ""
echo "  Release type : [$TYPE]"
echo "  From version : [$CURRENT]"
echo "  To version   : [$NEW]"
echo "  Registry     : [$REGISTRY]"
echo ""
read -p "Proceed with release? [y/N] " CONFIRM
echo ""

if [[ "$CONFIRM" != "y" && "$CONFIRM" != "Y" ]]; then
  echo "⛔ Release cancelled."
  exit 0
fi

npx nx release version "$TYPE"
npx nx run-many -t build
npx nx release publish --registry "$REGISTRY"

echo ""
echo "✓ Release [$NEW] published to [$REGISTRY]."
