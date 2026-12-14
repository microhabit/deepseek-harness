---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-12-04-subagent-auto-continue-source

[English](2026-12-04-subagent-auto-continue-source.md) | 中文

## 概述

新增 `subagent-auto-continue` 消息来源 kind，用于本地子代理回复被单次请求输出 token 上限截断后由运行时投递的自动续跑消息。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

MessageSource 映射是可合并扩展的联合；新增变体不改变既有记录的含义与可读性。旧读取方把未知 source kind 作为不透明记录保留并透传（事件投影把未知 kind 映射为 `inject`、session-reference 只收集 `user`、turn 触发器渲染默认请求行），因此含新 kind 的日志仍可读取并原样往返；新读取方读旧日志不受影响。头部版本保持 V4。

<a id="verification"></a>
## 验证

pnpm exec vitest run packages/subagent/subagent/tests/continuation.spec.ts：219 个测试通过（schema 边界 -1/1.5/33、单次续跑即 completed、显式 0、预算耗尽、caller 投递、committed structured 后不再续跑、预检失败回退）。tsc -b packages/subagent/subagent 退出码 0。verify-translation-pairing / verify-config-catalog / doc-typecheck 通过。dsh web 真机冒烟：max-tokens 轮次（usage output=32000）恰好注入一条 subagent-auto-continue 并 completed 结算，GUI 会话历史正常展示。

<a id="dev-note"></a>
## 开发备注

无。
