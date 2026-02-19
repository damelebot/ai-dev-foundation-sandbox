# TASK-0003 Review Gate Hardening

## Goal
Strengthen the PR review workflow so Codex/Copilot evidence is always easy to find and auditable.

## Scope
- In scope: document and enforce a lightweight review-evidence checklist in repo docs/PR template.
- Out of scope: changing CI infrastructure or adding paid third-party services.

## Acceptance Criteria
1. PR template requires links for Codex evidence, Copilot evidence, and CI run.
2. CONTRIBUTING docs explain when each review gate is required.
3. A single docs-only PR is created, reviewed, and merged with CI green.

## Required URLs
- Repo: https://github.com/damelebot/ai-dev-foundation-sandbox
- PR #5 (task seed): https://github.com/damelebot/ai-dev-foundation-sandbox/pull/5
- PR #6 (PR template hardening): https://github.com/damelebot/ai-dev-foundation-sandbox/pull/6
- PR #7 (CONTRIBUTING guidance): https://github.com/damelebot/ai-dev-foundation-sandbox/pull/7

## Status (2026-02-19)
- AC1: ✅ Done (PR template requires Codex/Copilot/CI evidence links via PR #6)
- AC2: ✅ Done (CONTRIBUTING includes evidence-link/review-gate guidance via PR #7)
- AC3: ⚠️ Partially aligned (completed via multiple docs-only PRs instead of a single PR)
