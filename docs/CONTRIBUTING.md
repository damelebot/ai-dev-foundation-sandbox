# Contributing

## Workflow (Orchestrated)
1. Define acceptance criteria in `tasks/*.md`.
2. Run preflight checks (`workdir`, `branch`, `session`) before agent execution.
3. Implement in feature branch (Claude Code as primary implementation agent).
4. Run lint/test/build locally.
5. Run Codex independent review and apply actionable fixes.
6. Open/update PR using template.
7. Request Copilot review as reviewer (UI first). If unavailable, mark gate as blocked.
8. Merge only after all gates are satisfied.

## Orchestration Visibility (required in every update)
Use this report format in progress updates:

- **Phase**: requirements / implementation / review / fix / merge
- **Owner**: Iori / Claude / Codex / Copilot
- **Action**: what was executed
- **Artifact**: commit/PR/review evidence
- **Next**: next concrete action
- **Blocker**: single blocker and minimum decision needed

## URL-based Reporting (required)
Every significant update must include:
- Repo URL
- Branch name
- PR URL
- CI run URL
- Codex/Copilot review evidence URL (or explicit reason unavailable)

## PR Evidence Link Policy (required)
For every PR, fill evidence links explicitly in the PR body/template:
- Codex: URL to review comment/thread (or `N/A` with reason)
- Copilot/Human: URL to reviewer evidence (or `N/A` with reason)
- CI Run: URL to the exact run/job used as merge gate

## Session Management Rules
- Claude: use explicit session continuity (`--session-id` or `--resume`) for multi-step tasks.
- Codex: use a fixed review mode (e.g., base/main or uncommitted review) and record which mode was used.
- Before each run, verify: correct repository, correct target branch, expected session context.

## Execution Cadence Rules
- 1 cycle = at least 1 concrete artifact (commit, review note, PR update, or merge action).
- Status-only cycles are not allowed during active execution windows.

## Copilot Review Gate
1. Request Copilot as PR reviewer (prefer GitHub UI).
2. Verify via API (`requested_reviewers`) when CLI output is ambiguous.
3. If reviewer assignment is not possible, treat PR as gate-unmet (do not merge).

## PR Topology Rule (single PR)
- One task = one PR.
- Do not keep Copilot-generated sub-PRs open as parallel delivery lanes.
- If Copilot creates a sub-PR, immediately fold its commit(s) into the main task PR and close the sub-PR.

## Definition of Done (DoD)
A task is complete only when all are true:
- Claude implementation commit(s) exist.
- Codex review findings are recorded and addressed (or explicitly waived).
- Copilot review gate is satisfied (assignment/evidence) or explicitly blocked and approved.
- CI is green.
- PR is merged.
- Retrospective notes captured for next iteration.

## Bootstrap PR Checklist (TASK-0001)
- [ ] Branch created from `main`
- [ ] Tiny docs-only change committed
- [ ] Codex review comments captured in PR conversation
- [ ] PR opened and CI passing
