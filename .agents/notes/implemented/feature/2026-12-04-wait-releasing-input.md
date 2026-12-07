# Agent Note: Wait-releasing input hands foreground shell commands to the background

Status: implemented

English | [中文](2026-12-04-wait-releasing-input.zh.md)

## Problem

A foreground shell call (`bash`/`pwsh` with a job registry) waited on its job until the command settled or the timeout promoted it, and no input could interrupt the wait: a user steer queued at 16:04 on 2026-12-02 sat behind an `ssh ... timeout 420` wait for six minutes, and a child's approval request (#eaf10a78 on 2026-12-04) timed out and was auto-rejected at 3 minutes because the lead was inside a 7-minute `job_output` wait. The `job_output` wait had its own release, but it recognized only `source.kind === 'user'`, so plugin-raised urgent input never released it, and the two shell tools had no release at all.

## Decision

Blocking tool waits subscribe to `agent/inbox/inserted` and release on input classified by [`releasesWaitOnInput`](../../../../packages/jobs/jobs/src/wait-release.ts): a user-authored steer, or any message whose producer marked it with `source.interrupt === true`. The mark is how a non-human producer declares urgency for delivery only. `source.kind === 'user'` is human-attested input and carries authority elsewhere — the goal tools grant direct-human authority from it, the repeat-tool guard resets on it, titles and turn outlines attribute prompts by it — so an approval broker must keep its own kind and may never borrow `user` (the review that caught this is dated 2026-12-04). The mark convention is the interim contract pending the shared steer signal tracked as #5965 in [tool-jobs](../../../../packages/jobs/tool-jobs/src/index.ts).

Releasing ends the WAIT, never the command. The shell tools (`tool-bash`, `tool-pwsh`) reuse their existing promoted hand-over: `registry.get` supplies the current projection when the release raced the wait's own resolution, one consuming read seeds the output, the job keeps running, and `job_output` continues after it. The promoted wire value gains optional `releasedBy` — `'user'` renders `[user steered; still running; moved to background job <id>]`, any other kind renders `[interrupted: <kind>; still running; ...]`; a timeout promotion carries no field. `job_output` names the same cause in its status line (`[status: running, user steered]` or `interrupted: <kind>`). Whether the wait rejected for the release or the caller's abort is read from the signal pair (`steerInput` vs `exec.signal`), never from the error's identity, and an abort always keeps the old `stop('tool call aborted')` semantics — release never swallows cancellation. A release during preparation (no process published yet) skips the `timed out during preparation` kill: the still-preparing command becomes a background job instead, which a hung preparation would otherwise never become without a deadline; the trade-off is accepted because the job panel can stop it. Agents without an inbox (event-only and fixture agents) release nothing.

## Alternatives considered

**Interrupting only on `kind === 'user'` and letting the broker masquerade.** Rejected for the authority leak above: approval text is child-controlled and would grant direct-human goal authority in non-human-opened turns.

**Waiting for the shared steer signal (#5965).** Correct long-term, but the concrete failures (steer behind a 7-minute wait, approvals timing out at 3 minutes) needed a fix now; the predicate converges three call sites to one helper and one mark field, so the future signal swaps the trigger, not the semantics.

**Releasing on any next-step input.** Plugin notices and injected context also land in next-step; releasing on them would churn short commands into background jobs on routine injection. The explicit mark keeps the set opt-in.

**Killing a still-preparing command that was released.** Rejected: release is defined as never killing; a preparation hung by sandbox setup is inspectable as a background job.

## Consequences

User steers and producer-marked urgent input (approval requests) interrupt foreground shell waits and `job_output` waits immediately; the command survives as a killable background job with its output stream handed to `job_output`. Model turns and edit/write tools are untouched — they never sat on this wait. The 28 PTC `system-prompt.expected.md` sidecars (4 sdk, 20 session, 4 web) gained `releasedBy?: string;` between `timeoutMs: number;` and `output: string;` in the bash `promoted` projection and were updated in place with byte-uniform inserts verified against the renderer's own optional-string shape (`stopped?: string;`) and the `tool-registry-ptc` suite (238 tests); the recorded replay lanes that own those scenarios cannot run their comparison on Windows by design (`tool-bash` is disabled on win32 in the base bundle) or without provider credentials, so the recorded-session comparison stays with the POSIX CI lanes. The shell unit lanes pin: release on user steer, on a queued-at-start steer, on a marked interrupt without borrowing the user kind, non-release for unmarked plugin notices, and the preparation-stage hand-over without a kill — 255 tests across `tool-jobs` and `tool-pwsh` stay green. A steer that lands in the same tick as the wait's own timeout can label the promotion as released (cosmetic, documented in code), and a command settling between the release and `registry.get` settles exactly as a timeout promotion does. Follow-ups not in this change: the `wait_agent` wait keeps the old behavior (#5965 tracks it), and the broker's own plugin (`permission-broker` v1.1.0 in the web profile) emits the mark for approvals while keeping its own kind for child notes.
