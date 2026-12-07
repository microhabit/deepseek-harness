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
    previous: "2026-11-24-session-auto-resume-source"
    after: "c79556f581c79b6f0cc416cd60fc2106546a9f1b1e3118af6b5e514583105e30"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-session-auto-resume-source"
    after: "02622133edf55cf5180466e8edb148a62056a170535401e52ee6c0017098a9c6"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-session-auto-resume-source"
    after: "92a65d503dad812481c75ea92cb66b79139229b933edf828c2b205e0420730ff"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-session-auto-resume-source"
    after: "fe8303c11e0576072babe8232cf691741ff1eaec4ae40973aa0f00c43963e4f5"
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
