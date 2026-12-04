---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-04-subagent-auto-continue-source

English | [中文](2026-12-04-subagent-auto-continue-source.zh.md)

## Summary

Adds the `subagent-auto-continue` message source kind used by runtime-queued continuations after a local subagent's reply is cut off at the per-request output-token limit.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-04-subagent-auto-continue-source
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-24-todo-reminder-source"
    after: "777f3c8045e562aa5e04f7d4bb526620b3f59ed857a9b89a6ceef249bf7b7d1d"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "2730f1e9f8247dd09e3d499c1daa2865aefa85a88c9d79010cf6e76985daa833"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-todo-reminder-source"
    after: "4f3af3ff14fbed3de114e099150b9b6af81d94e1af347d079d5a4dbea0557a6e"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "481bb20db8a9ca01f676289521d6f9ee82a6758458e97ad79f312907527bc826"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

MessageSource maps are merge-extensible unions; a new variant does not change the meaning or readability of existing records. Older readers keep unknown source kinds as opaque records and fall through them (event projection maps unknown kinds to `inject`, session-reference collects only `user`, turn triggers render the default request row), so logs containing the new kind stay readable and round-trip unchanged; new readers of older logs are unaffected. The header version stays V4.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/subagent/subagent/tests/continuation.spec.ts: 219 tests passed (schema bounds -1/1.5/33, one continuation settling completed, explicit zero, budget exhaustion, caller delivery, committed structured close, pre-check fallback). tsc -b packages/subagent/subagent: exit 0. verify-translation-pairing / verify-config-catalog / doc-typecheck pass. Live dsh web smoke: a max-tokens turn (usage output=32000) queued exactly one subagent-auto-continue message and settled completed; the GUI session history renders it.

<a id="dev-note"></a>
## Dev Note

None.
