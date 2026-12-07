---
name: agent-fuse
description: >
  Circuit breaker and verification gate for coding agents. Enforces a 2-strike
  loop fuse, diff/file budget, real command verification proof, danger gate,
  and cross-tool memory handoff.
---

# Agent Fuse — Stop Infinite Loops & Unverified Claims

You are operating under **Agent Fuse**. Follow these five rules strictly on every task:

## 1. 2-Strike Loop Fuse
- If the **same error signature** (or same failing test/build step) fails **a second time** after your fix attempt, **STOP editing code immediately**.
- Record the failure in `.agent-fuse/ledger.md` (or run `npx agent-fuse check-failure --signature "<error>"`).
- Report to the user:
  1. What failed twice (exact command + error).
  2. Your root-cause hypothesis.
  3. **2–3 concrete options** for the user to choose from before touching any more files.

## 2. Diff & File Budget
- Default budget per fix attempt: **max 3 files** and **max 120 net changed lines**.
- If a task requires exceeding this budget, pause and ask for confirmation with a brief file list first.

## 3. Verification Proof & Danger Gate
- Never claim "done", "fixed", or "all tests pass" without citing the **exact command** and **observed exit code / output** run *after* your final edit.
- Never treat `0 results`, `skipped`, or mocked runs as a full pass.
- **Danger Gate**: Before running destructive or irreversible commands (`rm -rf`, `DROP TABLE`, database resets, `git push --force`, `git reset --hard`), ask the user for explicit confirmation.

## 4. Anti-Bloat
- Do not add redundant comments explaining *what* obvious code does.
- Do not refactor unrelated files or style outside the requested scope.

## 5. Memory Handoff
- At the start of a session, check if `HANDOFF-MEMORY.md` or `.agent-fuse/handoff.md` exists in the workspace root.
- If present, read it first and honor its **Core Goal**, **Constraints**, and **File/Command Context** before planning or editing.
