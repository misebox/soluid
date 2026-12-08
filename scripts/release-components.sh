#!/usr/bin/env bash
set -euo pipefail

BUMP="${1:-}"

# The CLI carries the file manifest, so it has to be on npm first or an install
# of this release writes components whose imports were never installed.
# Read from the registry directly: npm wrappers such as safe-chain hide a
# version for a while after it is published.
PUBLISHED=$(curl -fsS https://registry.npmjs.org/soluid/latest 2>/dev/null | node -p "JSON.parse(require('fs').readFileSync(0)).version" 2>/dev/null || echo "")
LOCAL=$(node -p "require('./package.json').version")
if [ "$PUBLISHED" != "$LOCAL" ]; then
  echo "Publish the CLI first: npm has ${PUBLISHED:-nothing}, this tree is ${LOCAL}." >&2
  exit 1
fi
# Matching version numbers are not enough: cli/ can hold changes this release
# needs, such as a registry entry for a component it is about to ship.
if ! bash scripts/check-cli-drift.sh >/dev/null 2>&1; then
  echo "Publish the CLI first: cli/ has changes since v${PUBLISHED}." >&2
  bash scripts/check-cli-drift.sh >&2 || true
  exit 1
fi

# Get current version from latest components tag
CURRENT=$(git tag -l 'components-v*' --sort=-v:refname | head -1 | sed 's/components-v//')
if [ -z "$CURRENT" ]; then
  CURRENT="0.0.0"
fi

if [ -z "$BUMP" ]; then
  NEW="$CURRENT"
  TAG="components-v${NEW}"
  if git rev-parse "$TAG" >/dev/null 2>&1; then
    echo "Tag ${TAG} already exists. Specify patch|minor|major to bump." >&2
    exit 1
  fi
  echo "Releasing: ${TAG}"
else
  case "$BUMP" in
    patch|minor|major) ;;
    *) echo "Error: argument must be patch, minor, or major" >&2; exit 1 ;;
  esac

  IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT"
  case "$BUMP" in
    patch) PATCH=$((PATCH + 1)) ;;
    minor) MINOR=$((MINOR + 1)); PATCH=0 ;;
    major) MAJOR=$((MAJOR + 1)); MINOR=0; PATCH=0 ;;
  esac

  NEW="${MAJOR}.${MINOR}.${PATCH}"
  TAG="components-v${NEW}"
  echo "Bumping: ${CURRENT} -> ${NEW}"
fi

# Release notes come from CHANGELOG.md, so the site and the GitHub release say
# the same thing. Refuse to release without them: every release before this was
# published with empty notes precisely because nothing checked.
NOTES=$(bunx tsx scripts/release-notes.ts "$TAG") || {
  echo "Add a '## ${TAG} — YYYY-MM-DD' section to CHANGELOG.md first." >&2
  exit 1
}
NOTES_FILE=$(mktemp)
printf '%s\n' "$NOTES" > "$NOTES_FILE"

# Create tarball from src/components/ui (includes soluid/ folder)
# COPYFILE_DISABLE and the excludes keep macOS AppleDouble entries (._*) out of
# the archive; to the CLI they look like component files.
COPYFILE_DISABLE=1 tar --exclude='._*' --exclude='.DS_Store' -czf components.tar.gz -C src/components/ui .
echo "Created components.tar.gz"

# Tag and push
git tag "$TAG"
git push origin HEAD --tags

# Create GitHub release with tarball
gh release create "$TAG" components.tar.gz --title "$TAG" --notes-file "$NOTES_FILE"

# Clean up
rm components.tar.gz "$NOTES_FILE"

echo "Done: ${TAG}"
