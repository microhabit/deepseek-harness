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
## 兼容性

MessageSource 映射是可合并扩展的联合；新增变体不改变既有记录的含义与可读性。旧读取方把未知 source kind 作为不透明记录保留并透传（事件投影把未知 kind 映射为 `inject`、session-reference 只收集 `user`、turn 触发器渲染默认请求行），因此含新 kind 的日志仍可读取并原样往返；新读取方读旧日志不受影响。头部版本保持 V4。

<a id="verification"></a>
## 验证

pnpm exec vitest run packages/subagent/subagent/tests/continuation.spec.ts：219 个测试通过（schema 边界 -1/1.5/33、单次续跑即 completed、显式 0、预算耗尽、caller 投递、committed structured 后不再续跑、预检失败回退）。tsc -b packages/subagent/subagent 退出码 0。verify-translation-pairing / verify-config-catalog / doc-typecheck 通过。dsh web 真机冒烟：max-tokens 轮次（usage output=32000）恰好注入一条 subagent-auto-continue 并 completed 结算，GUI 会话历史正常展示。

<a id="dev-note"></a>
## 开发备注

无。
