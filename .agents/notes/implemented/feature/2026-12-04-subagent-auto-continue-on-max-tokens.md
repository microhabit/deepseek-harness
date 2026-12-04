# Agent Note: Local subagents cut off at the output-token limit continue automatically

Status: implemented

English | [中文](2026-12-04-subagent-auto-continue-on-max-tokens.zh.md)

## Problem

A local child whose reply hit the per-request output-token cap settled as `max-tokens` mid-task: the parent got "ran out of room before it finished" with a truncated closing message, and continuing the child was manual. With reasoning-capable routes the cap is shared with thinking, so long delegated work died routinely at 32k with a half answer (reported 2026-12-04).

## Decision

`@deepseek-ai/dsh-subagent` grows one volatile host config key, `autoContinueMaxTokens` (whole numbers 0–32; default `0`). While positive, the local natural-settlement watcher pre-checks the computed stop reason inside the final child-lock settlement decision: a `max-tokens` epoch with budget left is **not settled**. The manager queues one runtime-authored continuation as a new turn (`subagent-auto-continue` source kind, 1-based ordinal) and re-evaluates after the continued turn; `Activation.continues` counts issued continuations per residency epoch and is process-local, so a cold resume starts a fresh budget. Durable attribution is a new `MessageSourceMap` member rather than `user` — same-version persistence, since unknown kinds are opaque to older readers and fall through projections — while the message text self-identifies as runtime-authored, because the model still receives unprefixed user-role text and the prompt vocabulary calls that human. Guards: budget sampling per decision (volatile live edits apply), `assertAdmitting(root)`, structured-input and closing checks, capture/delivery failure fallback to plain settlement, `logSafely` wrapping plus the success line emitted outside the lock.

## Alternatives considered

**Auto-continue via a host plugin on `subagent/end`.** Rejected: the end edge fires after `notifySettlement` and child disposal, so it can only cold-resume a new activation with a second notice — never "do not settle". The manager's final settlement decision is the only pre-close admission point.

**Persisting the continuation budget on Session.** Rejected: a new epoch would inherit capability it did not earn; a crash-parked continuation instead replays once through ordinary inbox projection at no fresh-budget cost.

**Raising the route `maxTokens` instead.** Rejected by the deploying user (2026-12-04): the compaction auto-trigger threshold and retained-after-compaction budget scale with that value, so the cap stays 32000 and continuation absorbs the cut.

**Making the continuation a `user`-kind message.** Rejected: it would poison durable attribution (human vs runtime) across projections and consumers.

## Consequences

Settlement timing changes only for `max-tokens` epochs while budget remains (at most `budget` deferred finalizations); notice text and all other stop reasons are unchanged. Default `0` preserves upstream behavior; the web profile opts in with `3` and desktop ships it whenever its runtime carries this build plus one config line. `packages/subagent/subagent` grew tests for schema bounds, continuation-to-completed, explicit zero, budget exhaustion, caller delivery, committed structured close, pre-check fallback, and live budget edits — `continuation.spec.ts` runs 221 cases; the subagent-family regression is 89 files / 1797 passed; `tsc -b`, cordis/persistence/config catalogs, type-equiv manifest, translation pairing, and doc-typecheck are green. Live dsh web smoke completed an ON/OFF/ON round trip: forced >32000-token tasks cut at `outputTokens: 32000`, received exactly one continuation and settled `completed`; hot-removing the key reproduced legacy immediate max-tokens settlement. Residues: a crash-parked continuation replays FIFO before newer input (documented), an idle `interrupt` does not veto a queued continuation, and the GUI turn trigger renders the new kind with the default request row until a dedicated mapping lands.
