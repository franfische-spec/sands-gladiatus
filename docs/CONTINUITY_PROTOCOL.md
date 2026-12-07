# Mandatory continuity and checkpoint protocol

This protocol applies to **every ChatGPT conversation, OpenCode session, Prometheor worker, editor agent and other autonomous contributor** that works on Blood & Laurel. It is a project requirement, not an optional handoff suggestion.

## Rule

Never finish a work session with meaningful progress existing only in chat context, tool output, a local uncommitted diff or an agent's private workspace. Safeguard it in the shared Git repository so the next chat can resume without asking the owner to repeat context.

## Start of every session

1. Read `AGENTS.md`, this file, and the latest section of `docs/ARGOS_HANDOFF.md` before changing anything.
2. Fetch the active branch and exact HEAD from GitHub. Check the current working tree/PR/CI state when the environment permits it. Do not assume a remembered SHA, branch or test result is still current.
3. Identify the next concrete task and avoid overwriting parallel work. Use a separate worktree/branch for independent agents and reconcile changes deliberately.

## Checkpoint cadence

Save a checkpoint:
- after a meaningful implementation or integration milestone;
- after a test, CI, export, build or visual review reaches a result;
- immediately when a blocker or changed assumption is discovered;
- before handing work to another agent or another chat;
- **before ending every session**, even when the work is partial or blocked.

A checkpoint must be durable in the shared repository. Commit it to the active project branch (or a clearly named working branch/PR when that is the established workflow), and verify the resulting commit SHA. Never claim that progress is saved until the commit is confirmed remotely. Do not force-push, reset, discard another agent's work or merge a stale/failed PR to manufacture a clean state.

## Required handoff contents

Append a dated, numbered section to `docs/ARGOS_HANDOFF.md` containing:

1. Repository, active branch and last verified HEAD/commit. The branch's live HEAD is authoritative; always fetch it again on resume.
2. What changed, with exact paths and the purpose of each change.
3. The commits that contain the work (short and full SHA when practical).
4. Tests/builds actually run, exact CI run IDs and their actual state (passed, failed, queued, in progress). Separate native/headless checks from rendered visual/profile evidence. Never label pending work as passed.
5. Screenshots/artifacts inspected or produced, including workflow/artifact IDs where available.
6. Open defects, risks, failed experiments and PRs that must remain unmerged.
7. External setup/authorization still required from the owner; never imply a local installation, OAuth flow or MCP tool is connected until independently verified.
8. The next 1–3 concrete actions, in priority order, and any exact files/commands needed.

Keep old handoff sections as history. Append rather than silently rewriting prior checkpoint facts; correct factual errors explicitly with a new note.

## Files to update

- `docs/ARGOS_HANDOFF.md`: required, authoritative session-to-session technical handoff.
- `CHANGELOG.md`: add a concise entry for meaningful implementation milestones.
- `ROADMAP.md`: change only when the project's planned status or next priority has genuinely changed.
- `AGENTS.md`: shared rules for every agent; update only when a durable project rule changes.

## If the session cannot commit

Do not pretend the work is saved. Preserve a complete patch/diff and a clear handoff in the response, state the exact blocker, and make the next agent's first action commit or recover it. If repository write access is available, use it to commit the checkpoint rather than leaving it to the user.

## Resume contract

The next agent must begin by fetching the latest branch HEAD and reading the newest handoff section. It should continue from the recorded next action, re-check outstanding CI and external integration status, and avoid repeating completed work. The owner should not need to restate the project goal or reconstruct what the previous chat did.
