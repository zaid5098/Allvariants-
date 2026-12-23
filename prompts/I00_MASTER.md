# I00 — Preflight and private workspace

**V16 | Task-specific execution prompt | NOT_STARTED at packaging.** Use the shared completion contract in [P32](../docs/engineering/32_CODEX_PROMPTS.md#shared-completion-contract-applies-to-every-unit). The separate master contract is missing from this checkout. This is a detailed expansion of P32; P31 and current decisions govern.

## Source task and boundaries

**Release:** R0  
**Prerequisite:** None; founder must explicitly authorize I00  
**Read:** P19/P21/P31; root configuration; shared instructions and applicable P27/P28.  
**Requirement trace:** AV-N12 (minimum; confirm full mapping in P02/P31).

**Task to execute:** Inspect actual working directory, Git state (if any), OS/architecture, available RAM/disk and installed Git, Node and pnpm versions. Check browser/isolation prerequisites without downloading anything; ask the founder for missing quota or spend information only when needed. Identify existing files and conflicts before suggesting scaffold. Record candidate supported toolchain and approval needs; no actual secret values.

**Acceptance evidence:** Report actual commands and statuses, private workspace path (redacted if necessary), missing tooling, compatible isolation options and what requires approval. No installs, remote repository, Git initialization or source changes in this unit. Only update continuity docs.

**Stop boundary:** Missing runtime, unknown ownership or dirty workspace: preserve files and record a blocked preflight; do not silently select a different directory.

**Founder learning:** Why pinned toolchains and private repositories matter. Finish with the shared completion contract and stop for review.

## Execution plan (perform in order)

1. Inventory actual extracted directory; verify AGENTS, HANDOFF, index, P31/P32 and hidden config. Record the missing catalog and other archive gaps listed in the context index. Confirm whether this is new or existing workspace and whether uncommitted files need preservation.
2. Inspect OS, architecture, CPU/RAM/disk and executable availability using read-only commands appropriate to OS. Record Git, Node, pnpm versions or absence, browser/runtime and container/VM prerequisites. Check existing local config without printing secrets.
3. Identify supported toolchain candidates and security topology. Distinguish a browser context from independent process/network containment; list evidence still needed for I02. Do not install, launch scans, create Git metadata or run application scripts that do not exist.
4. Record privacy and repo destination (local/private remote optional), available credits/budget as user-confirmed or unknown, and exact proposed I01 setup. A requested push or install needs separate approval.

## Required verification checklist

- [ ] Record actual directory and Git status or absence; list commands, versions and exit status.
- [ ] Check required docs and safe config template without exposing any real env data.
- [ ] Report missing tools, containment blockers and permissions. Mark unverified items honestly; no code, installation or remote changes.

## Deliverables and checkpoint

Record actual changed files, commands/results, requirement IDs, test evidence, skipped checks, blockers and next bounded action in the session checkpoint/handoff; follow the P32 shared completion contract. Stop for founder review. Do not advance automatically.
