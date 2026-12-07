# Agent Note：让位输入把前台 shell 命令移交后台

状态：已实现

[English](2026-12-04-wait-releasing-input.md) | 中文

## 问题

前台 shell 调用（组合了 job 注册表的 `bash`/`pwsh`）等待其 job 直到命令结算或超时移交，任何输入都无法打断该等待：2026-12-02 一条 16:04 到达的用户插话在 `ssh ... timeout 420` 的等待后排了六分钟；2026-12-04 一个子 agent 的权限申请（#eaf10a78）因主 agent 卡在 7 分钟 `job_output` 等待里、3 分钟无人处理而被超时自动拒绝。`job_output` 等待有自己的让位逻辑，但只认 `source.kind === 'user'`，插件发起的紧急输入从不能让位；而两个 shell 工具完全没有让位逻辑。

## 决策

阻塞型工具等待订阅 `agent/inbox/inserted`，对 [`releasesWaitOnInput`](../../../../packages/jobs/jobs/src/wait-release.ts) 判定的输入让位：用户插话，或生产方用 `source.interrupt === true` 显式标记的消息。标记是非人类生产方只为「投递紧急性」声明的手段。`source.kind === 'user'` 是宿主认证的人类输入，在其他地方承载授权——goal 工具据此授予 direct-human 权限、repeat 守卫据此复位、标题与轮次大纲据此归因——所以权限代理必须保留自有 kind，绝不可借 `user`（2026-12-04 的审查抓出了这一点）。标记约定是 #5965 共享 steer 信号落地前的中间契约，见 [tool-jobs](../../../../packages/jobs/tool-jobs/src/index.ts)。

让位结束的是「等待」，绝不结束命令。两个 shell 工具（`tool-bash`、`tool-pwsh`）复用既有的 promoted 移交：让位与等待自身结算竞态时由 `registry.get` 补齐当前投影，一次消费式读取带上目前为止的输出，job 继续运行，`job_output` 从此处接续。promoted 线路值新增可选 `releasedBy`——`'user'` 渲染 `[user steered; still running; moved to background job <id>]`，其他 kind 渲染 `[interrupted: <kind>; still running; ...]`；超时移交不带该字段。`job_output` 在状态行标明同一原因（`[status: running, user steered]` 或 `interrupted: <kind>`）。让位与调用方取消的区分靠信号对（`steerInput` 与 `exec.signal`）而非错误身份，且取消始终维持原 `stop('tool call aborted')` 语义——让位绝不吞掉取消。准备阶段（进程尚未发布）的让位跳过 `timed out during preparation` 杀停：仍在准备的命令转为后台 job；没有截止时间的挂起准备本来只会长期挂着，接受该代价是因为任务面板可以停掉它。没有 inbox 的 agent（事件型与夹具 agent）不触发任何让位。

## 取舍记录

**只认 `kind === 'user'` 并让代理冒充。** 否决，理由即上文的授权泄漏：审批文本由子 agent 控制，在非人类开启的轮次中会授予 direct-human goal 权限。

**等共享 steer 信号（#5965）再做。** 长期正确，但具体故障（插话卡在 7 分钟等待后、审批 3 分钟超时）需要现在修；本改动把三处调用点收敛到一个谓词与一个标记字段，未来信号只换触发方式，不换语义。

**对任何 next-step 输入让位。** 插件通知与注入上下文也落在 next-step；对它们让位会把常规注入也变成后台移交。显式标记保持集合为显式选择加入。

**让位时杀掉仍在准备的命令。** 否决：让位的定义就是不杀；被沙箱布置卡住的准备可作为一个可停掉的后台 job 被检查。

## 影响

用户插话与生产方标记的紧急输入（权限申请）会立刻打断前台 shell 等待与 `job_output` 等待；命令作为可停掉的后台 job 存活，输出流交给 `job_output` 接续。模型生成与 edit/write 工具不受影响——它们本就不在这条等待上。28 个 PTC `system-prompt.expected.md` 侧车（4 个 sdk、20 个 session、4 个 web）在 bash `promoted` 投影的 `timeoutMs: number;` 与 `output: string;` 之间各插入一行 `releasedBy?: string;`，以字节级统一的插入完成，并与渲染器自身的可选字符串形态（`stopped?: string;`）和 `tool-registry-ptc` 套件（238 个测试）核对；拥有这些场景的录制回放通道在 Windows 上按设计无法跑对比（base 组合在 win32 禁用 `tool-bash`）、sdk 通道需要提供方凭据，因此录制会话对比留给 POSIX CI。shell 单元通道钉住：用户插话让位、启动前已排队插话让位、不借 user kind 的标记让位、未标记插件通知不让位、准备阶段移交不杀——`tool-jobs` 与 `tool-pwsh` 共 255 个测试保持全绿。与等待自身超时同 tick 到达的插话可能把移交标记为让位（仅文案，代码内已注明）；在让位与 `registry.get` 之间结算的命令与超时移交完全同路径。不在本次范围：`wait_agent` 的等待维持原行为（#5965 在跟踪）；web profile 的 `permission-broker` v1.1.0 为审批发标记、给子会话注记保留自有 kind。
