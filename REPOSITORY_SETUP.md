# Private repository setup — V16

Use the complete V16 workspace ZIP, not the incremental batch or older archive. Extract the `allvariant/` directory to a private local folder. Do not upload the ZIP as a repository file, and do not upload individual files one by one. Keep the original ZIP outside the repo for recovery. Root must directly contain AGENTS.md, README.md, CONTEXT_INDEX.md, .gitignore, .env.example, context/, docs/, prompts/, research/, universal/. Show hidden files if necessary. If an existing repo or uncommitted changes exist, stop and compare before merging. Do not overwrite.

## Existing cloud checkout

Open the existing repository under `/workspace`. Use this checkout for future authorized work. Read the current handoff and the task route for the selected unit. Tool availability is recorded in progress. I01 will define installation, startup and fixture-test instructions once executable code and a lockfile exist. The register records which archive files are missing.

## Recommended initial path (GitHub Desktop or CLI)

I00 can inspect this extracted local workspace before initializing Git. Open the folder in Codex (local workspace), run only I00 with founder approval, and review results. Then separately approve local Git initialization and publishing if desired. Keep business/learning notes private; review content and redact personal or third-party sensitive data before remote upload. A private repo is not a secrets manager. Do not add client records, real .env, credentials or evidence.

For a new local Git repo, after approval and from the exact extracted folder, use `git init -b main` (supported Git version), `git status --short`, then review files, `git add --all`, `git diff --cached --stat`, `git diff --cached` and `git commit -m "docs: initialize Allvariant planning workspace"`. If a repo already exists, do not reinitialize; inspect state and remote. If Git identity missing, configure your own identity locally. No commands have been run on your machine.

For a remote, use GitHub Desktop File > Add local repository, then Publish repository, keep code private selected. Alternatively create an empty private repo named `allvariant` (no extra README/license/gitignore) on https://github.com/new, then `git remote add origin <actual-private-repo-url>` and `git push -u origin main` after checking remote, branch and visibility. If using GitHub CLI, `gh repo create allvariant --private --source=. --remote=origin --push` only after verified local commit and approval. Never force push. Do not send credentials in prompts. Keep remote private; audit staged content and repo access. See https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github and https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop.

## Codex startup

Open `allvariant/`, not its parent or ZIP. Start with the launcher in P32; it points to `prompts/I00_MASTER.md`. Authorize I00 only. Preflight is read-only except continuity documents. No installs, Git init, source code, scanning, spend or remote actions in I00. After reviewing its output, authorize I01 separately. Each subsequent unit reads only relevant docs and updates current handoff. When changing computers or sessions use Git history and latest handoff, not an older ZIP. See the current progress record for observed cloud environment and Git checks.
