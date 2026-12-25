# GitHub repo settings checklist

Settings that cannot be set from repo files (no connector support) — apply
in the GitHub UI once. Goal: only what a solo, AI-native repo uses.

## General (Settings → General)

- [ ] Disable Wikis, Projects, Discussions, Sponsorships (unused).
- [ ] Keep Issues on (task queue for agents), Actions on (CI).
- [ ] Pull requests: allow squash merging only; disable merge commits and
      rebase merging. Default squash message: PR title + description.
- [ ] Automatically delete head branches after merge.
- [ ] Require sign-off / web commit sign-off: off (solo repo, no benefit).

## Branch protection (Settings → Branches / Rulesets, for `main`)

- [ ] Require a pull request before merging (0 required approvals — solo).
- [ ] Require status checks: `build`, `e2e`; require branches up to date.
- [ ] Require conversation resolution before merging.
- [ ] Block force pushes and branch deletion. No bypass except admin
      emergencies (document any use in the PR).

## Actions (Settings → Actions → General)

- [ ] Workflow permissions: read repository contents by default
      (workflows already declare `permissions: contents: read`).
- [ ] Require approval for workflows from forks (none expected; private).

## Security (Settings → Code security)

- [ ] Dependabot alerts + security updates on (version updates are in
      `.github/dependabot.yml`).
- [ ] Secret scanning + push protection on.
- [ ] Private vulnerability reporting: off (private solo repo).

## Already in repo files

CODEOWNERS, PR/issue templates, Dependabot, CI with least-privilege
permissions, committed lockfile + `npm ci`, AGENTS.md + llms.txt.
