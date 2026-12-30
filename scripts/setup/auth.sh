#!/usr/bin/env bash
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

# Set once and kept: a new secret signs every user out.
if gh secret list --json name --jq '.[].name' | grep -qx BETTER_AUTH_SECRET; then
  echo "Sign-in is set up already."
else
  gh secret set BETTER_AUTH_SECRET --body "$(openssl rand -base64 32)"
  echo "Sign-in is set up; the next deploy of the API picks it up."
fi
