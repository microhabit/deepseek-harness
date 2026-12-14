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
    previous: "2026-11-25-latest-reminder-source"
    after: "b113f6c9802eb1b0014351f12acb311ba5d9b9443ae1065edf9f866ad109e787"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-25-latest-reminder-source"
    after: "a0067d21c665fbcd5bf66840a676a334b1b0b02227051b66f9f8bcd152b85936"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-25-latest-reminder-source"
    after: "673edd94bbf0d3ca77fb7459be0e596cb3d23f81d296dc6b58976c4be4472e3f"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-25-latest-reminder-source"
    after: "94ea116318808ce6c32912deb65a57a09106f0119287f9997fcf66c4552d2cc7"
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
