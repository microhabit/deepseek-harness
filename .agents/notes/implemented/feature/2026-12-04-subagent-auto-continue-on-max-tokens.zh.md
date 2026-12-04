# Agent Note：被输出上限截断的本地子代理自动续跑

Status: implemented

[English](2026-12-04-subagent-auto-continue-on-max-tokens.md) | 中文

## Problem

本地子代理的回复撞上单次请求输出 token 上限时，会以 `max-tokens` 半途结算：父级收到 "ran out of room before it finished" 和半截收尾，继续它只能手动。思考型路由下思考与正文共用该上限，长委派任务经常在 32k 处带着半截答案死掉（2026-12-04 报告）。

## Decision

`@deepseek-ai/dsh-subagent` 新增一个 volatile Host 配置键 `autoContinueMaxTokens`（0–32 的整数，默认 `0`）。大于 0 时，本地自然结算观察器在最终 child-lock 结算决策内预检算出的停止原因：`max-tokens` 且额度未尽时**不结算**，管理器以新一轮投递一条运行时编写的续跑消息（`subagent-auto-continue` source kind，从 1 开始计），续跑轮结束后重新评估；`Activation.continues` 按驻留 epoch 计数且只存在于进程内，冷恢复开启新额度。持久归属是新增的 `MessageSourceMap` 成员而非 `user`——same-version 持久化，因为未知 kind 对旧读取方不透明并被投影透传——消息文本自述来自运行时，因为模型收到的仍是不带前缀的 user-role 文本，提示词词表把那种文本算作人类。防护：预算按每次结算决策采样（volatile 热改即生效）、`assertAdmitting(root)`、结构化输入与关闭检查、采集/投递失败回退到原有结算、`logSafely` 包裹且成功行在锁外输出。

## Alternatives considered

**用宿主插件监听 `subagent/end` 实现续跑。** 否决：end 边在 `notifySettlement` 与子级释放之后发出，只能冷恢复成一个新 activation 并产生第二条通知，做不到「不结算」。管理器的最终结算决策是唯一在 close 准入之前的挂载点。

**把续跑预算持久化到 Session。** 否决：新 epoch 会继承它并未挣得的能力；崩溃时遗留的续跑消息改为按既有 inbox 投影免费重放一次。

**改为抬高路由 `maxTokens`。** 部署方用户否决（2026-12-04）：自动压缩触发阈值与压缩后保留预算随该值联动，因此上限维持 32000，由续跑消化截断。

**把续跑消息用 `user` kind。** 否决：会在各投影与消费方把持久归属（人类 vs 运行时）污染掉。

## Consequences

仅 `max-tokens` 且额度未尽的 epoch 改变结算时序（至多延迟 `budget` 次收尾）；通知文案与其余 stop reason 一概不变。默认 `0` 保持上游行为；web profile 显式配 `3` 开启，桌面待其运行时带本构建后加一行配置即得。`packages/subagent/subagent` 新增 schema 边界、续跑即 completed、显式 0、预算耗尽、caller 投递、committed structured 后不再续跑、预检回退、热改预算的测试——`continuation.spec.ts` 现有 221 例；子代理家族回归 89 文件 / 1797 全绿；`tsc -b`、cordis/persistence/config 目录、type-equiv manifest、双语配对、doc-typecheck 全绿。dsh web 真机冒烟完成 ON/OFF/ON 往返：强制 >32000 token 的任务在 `outputTokens: 32000` 处被截断、收到恰好一条续跑并 completed；热摘键复现原先的立即 max-tokens 结算。残留：崩溃遗留续跑按 FIFO 先于新输入重放（已写文档）；idle 的 `interrupt` 不能否决已入队续跑；GUI turn 触发器在专配映射前以默认请求行展示该 kind。
