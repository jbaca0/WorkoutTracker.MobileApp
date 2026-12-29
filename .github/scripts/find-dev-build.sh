#!/usr/bin/env bash
# Turns a dev TestFlight build number into the commit it was built from, and refuses
# any build that did not come from a passing deploy of main.
# Needs BUILD_NUMBER, EXPO_TOKEN, GH_TOKEN, GITHUB_REPOSITORY, GITHUB_OUTPUT.
set -euo pipefail

if ! [[ "$BUILD_NUMBER" =~ ^[0-9]+$ ]]; then
  echo "::error::Enter a build number such as 12."
  exit 1
fi

builds=$(npx --yes eas-cli@28.5.0 build:list --platform ios --build-profile dev \
  --status finished --app-build-version "$BUILD_NUMBER" --limit 1 --json --non-interactive)
commit=$(jq -r '.[0].gitCommitHash // empty' <<<"$builds")
if [ -z "$commit" ]; then
  echo "::error::There is no finished dev build $BUILD_NUMBER on EAS."
  exit 1
fi

# Rules out builds started by hand from unmerged code.
passed=$(gh api \
  "repos/$GITHUB_REPOSITORY/actions/workflows/deploy-dev.yml/runs?branch=main&event=push&status=success&head_sha=$commit" \
  --jq '.total_count')
if [ "$passed" -eq 0 ]; then
  echo "::error::Commit $commit has no successful deploy to dev from main."
  exit 1
fi

echo "commit=$commit" >> "$GITHUB_OUTPUT"
echo "Releasing dev build $BUILD_NUMBER, commit \`${commit:0:7}\`" >> "$GITHUB_STEP_SUMMARY"
