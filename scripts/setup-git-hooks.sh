#!/bin/sh
set -eu

if ! command -v gitleaks >/dev/null 2>&1; then
  echo "Install Gitleaks first: https://github.com/gitleaks/gitleaks#installing"
  exit 1
fi

chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
echo "Git hooks enabled. Staged commits will be scanned by Gitleaks."
