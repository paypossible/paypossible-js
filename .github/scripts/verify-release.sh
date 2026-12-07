#!/usr/bin/env bash
# Checks a release before publishing, and works out its npm dist-tag.
#
# Inputs (environment):
#   RELEASE_TAG         the Git tag of the GitHub Release, e.g. v0.1.0
#   RELEASE_PRERELEASE  "true" if the Release is marked as a pre-release
# Outputs: version=... and dist_tag=... lines, appended to $GITHUB_OUTPUT when
# it is set, and printed either way.
#
# Run it locally from the repo root to try a tag before releasing:
#   RELEASE_TAG=v0.1.0 RELEASE_PRERELEASE=false .github/scripts/verify-release.sh
set -euo pipefail

fail() {
  echo "::error::$1" >&2
  exit 1
}

tag="${RELEASE_TAG:?RELEASE_TAG is not set}"
prerelease="${RELEASE_PRERELEASE:-false}"

version="$(node -p "require('./package.json').version")"

# The tag names the version being released.
[[ "$tag" == "v$version" ]] ||
  fail "Release tag '$tag' does not match package.json version '$version' (expected 'v$version')."

# The changelog has an entry for it.
grep -qF "## [$version]" CHANGELOG.md ||
  fail "CHANGELOG.md has no '## [$version]' heading."

# A pre-release version and a pre-release Release must agree.
if [[ "$version" == *-* ]]; then
  [[ "$prerelease" == "true" ]] ||
    fail "Version '$version' is a pre-release; mark the GitHub Release as a pre-release."
  dist_tag="next"
else
  [[ "$prerelease" != "true" ]] ||
    fail "The GitHub Release is marked pre-release, but version '$version' has no pre-release suffix."
  dist_tag="latest"
fi

echo "version=$version"
echo "dist_tag=$dist_tag"
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  {
    echo "version=$version"
    echo "dist_tag=$dist_tag"
  } >>"$GITHUB_OUTPUT"
fi
