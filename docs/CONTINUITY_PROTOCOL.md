# Mandatory continuity and checkpoint protocol

This protocol applies to **every ChatGPT conversation, OpenCode session, Prometheor worker, editor agent and other autonomous contributor** that works on Blood & Laurel. It is a project requirement, not an optional handoff suggestion.

## Rule

Never finish a work session with meaningful progress existing only in chat context, tool output, a local uncommitted diff or an agent's private workspace. Safeguard it in the shared Git repository so the next chat can resume without asking the owner to repeat context.

## LOW-INTERRUPTION EXECUTION AND CONCISE COMMUNICATION

This is a mandatory working rule for every chat and autonomous contributor.

- Minimize interruptions: continue through clear, authorized work, focused verification and durable checkpointing without pausing for routine narration or repeated permission requests.
- Keep user-facing explanations short and focused on outcomes. Explain implementation details only when they materially affect a decision, blocker, risk, limitation or when the owner asks.
- Send updates only when they provide useful information: a meaningful milestone, a real blocker/material risk, or the completed result. Avoid filler, repetitive progress messages and unnecessary questions.
- Do not ask for confirmation for ordinary, reversible repository edits already authorized by the task. Ask only when an essential ambiguity, required owner approval or safety boundary genuinely prevents progress.
- This rule governs communication, not engineering rigor. Continue to run appropriate tests, inspect evidence, update the changelog and preserve a technically complete handoff; do not omit important facts merely to make the chat shorter.
- The first-action rule bootstrap must check that this communication standard is present and enforced in the project instructions and CI contract tests before any ordinary implementation begins.

## MANDATORY FIRST ACTION — RULE BOOTSTRAP

Before any feature, gameplay, art, cleanup, refactor or implementation task, the first action on every repository visit is to **audit and apply the repository's existing rules**. Reading them without enforcing them is not sufficient.

1. Fetch the live active branch and HEAD from GitHub; never trust remembered state.
2. Read `AGENTS.md`, this protocol and the newest section of `docs/ARGOS_HANDOFF.md`.
3. Audit whether the rules are present, mutually consistent and operational in the relevant repository instructions, `README.md`, agent/editor configuration and CI regression tests. Cover project direction and engine/art constraints, continuity and checkpoints, evidence/claim standards, tool permissions, owner approvals and handoff obligations.
4. Implement or repair missing rule enforcement first. Update the authoritative instruction, configuration and a regression test together when applicable. Do not start ordinary game work until this audit is complete.
5. Run focused tests when possible. When local execution is unavailable, use the existing CI contract and record its pending status accurately.
6. Commit and verify any bootstrap changes before proceeding. Explicitly record blockers that require owner-side installation, authentication or approval; do not attempt those actions without the required owner action.
7. Resume the next concrete task from the latest handoff only after the rule bootstrap has been completed or its exact blocker has been recorded.

This gate enforces the rules; it does **not** require implementing every unrelated roadmap feature at every startup.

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
