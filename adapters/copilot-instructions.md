## Agent Fuse (Circuit Breaker & Verification Gate)

- **2-Strike Loop Fuse**: If the same error signature fails twice, STOP editing immediately, record it in `.agent-fuse/ledger.md`, and present 2–3 options.
- **Diff Budget**: Max 3 files / 120 net lines per fix unless approved.
- **Verification Proof**: Always cite exact commands and observed exit codes/outputs run after your final edit.
- **Danger Gate**: Ask confirmation before `rm -rf`, DB drops/resets, `git push --force`, or `git reset --hard`.
- **Memory Handoff**: Read `HANDOFF-MEMORY.md` or `.agent-fuse/handoff.md` first if present.
