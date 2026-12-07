# Agent Fuse — Failure Ledger

> Auto-managed by `agent-fuse`. Do not let the same error signature pass 2 strikes without human review.

## Active Strikes

| Signature | Count | Last Seen | Files Changed | Lines Changed | Note |
|---|---:|---|---:|---:|---|
| *(none)* | 0 | - | 0 | 0 | - |

## Circuit Breaker Protocol
When `Count >= 2` or budget (`3 files / 120 lines`) is exceeded:
1. Stop editing immediately.
2. Summarize root-cause hypothesis.
3. Present 2–3 options and wait for user decision.
4. Run `npx agent-fuse reset` once resolved.
