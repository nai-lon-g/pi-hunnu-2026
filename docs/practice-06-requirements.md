# 实践课6：Pi Agent 已有功能分析与需求设计

- 小组：第 21 组
- 小组仓库：<https://github.com/nai-lon-g/pi-hunnu-2026>
- 基线提交：`c3cc91632d0a1950fb122605b190233f2aa0006e`
- 记录人：刘洋（L-Y-LEARN）
- 本文档是小组需求分析草稿，最终由组长汇总并在小组仓库提交需求 Issue

## 1. 我们想解决的真实场景

小组一起用 Pi 调试项目时，经常出现这种情况：让 Pi 连续读文件、跑命令、改代码，终端里滚过很多工具卡片。过一会儿想确认“刚才最后一次工具到底做了什么、参数是什么、结果是什么”，只能往上翻很久，或者重新让模型再执行一次。

`/session` 可以看到当前会话的消息数、工具调用数和 token 用量，但它是统计信息，不保存“最后一次工具调用的具体内容”。`/export` 能把整个会话导出，但为了看一条工具结果去导出文件太重。`read` 工具能读文件，却不能读“上一次工具调用的结果”。

所以我们想加一个很小的斜杠命令：**`/last-tool`**。它只做一件事：把当前会话最近一次工具调用的名称、参数、状态和结果摘要找出来，直接显示在 Pi 里。

## 2. 现状分析

| 用户想完成什么 | 原版如何操作，实际结果是什么 | 哪些需求还无法完成，遇到了什么问题 |
|---|---|---|
| 回看最近一次工具调用做了什么 | 在聊天区向上滚动，找最近的工具卡片；卡片里能看到工具名、参数和结果 | 会话长时很难找；终端重绘或清屏后可能已经看不到；没有一条命令能直接取“最后一次” |
| 快速判断最后一次工具是否失败 | 看工具卡片的颜色/状态，或往上翻错误信息 | 没有命令式摘要；失败结果和成功结果混在滚动记录里 |
| 只想看结果，不想重新执行工具 | 重新让模型调用一次工具，或手动执行同样的命令 | 会重复执行、可能产生副作用，也会多消耗一次模型调用 |
| 查看当前会话统计 | `/session` 显示 Total/User/Assistant/Tools 计数、token 和费用 | 有计数，但没有“最近一次工具”的名称、参数和结果文本 |

### 已核对过的等价能力

- `/session`：`handleSessionCommand()` 会显示 `Tools: N calls, M results`，但只有计数，没有具体内容（`interactive-mode.ts:6884` 附近）。
- 工具卡片：交互界面会显示每次工具调用，但它是滚动界面的一部分，没有“取最后一条”的命令。
- `read` 工具：能读文件内容，不能读取会话里的历史工具结果。
- `/export`：导出整个会话，适合归档，不适合快速查看一条结果。

因此这个需求和 `/session` 不重复：`/session` 回答“有多少”，`/last-tool` 回答“最后一次具体是什么”。

## 3. 谁在什么场景下需要什么结果

**目标用户**：使用 Pi 做项目开发、需要回看工具执行记录的小组成员。

**触发方式**：在 Pi 交互界面输入 `/last-tool`，不需要额外参数。

**用户会看到**：

```text
Last tool: read
Status: ok
Arguments:
{
  "path": "handoff.txt"
}
Result:
待办：补充 README 的启动说明
启动命令：npm run demo -- --profile cedar-582
```

如果没有工具调用，显示：

```text
No tool call found in this session.
```

如果结果是图片或非文本内容，显示 `[image]` 这类占位，不尝试渲染图片。结果太长时只显示前 1200 个字符，并标注 `...(truncated)`。

**本次交付范围**：

- 只读取当前会话当前分支的最后一条 `toolResult`；
- 只显示工具名、参数、成功/失败状态、结果文本摘要；
- 不重新执行工具，不修改会话，不调用模型；
- 作为 Pi 扩展实现，不改 `packages/coding-agent` 的核心代码；
- 不覆盖嵌套工具、并行工具的完整时间线，只取最近一条，后续需要再扩展。

## 4. 初步实现思路

选择 **Pi 扩展接口**，不直接改核心：

1. 在小组仓库 `.pi/extensions/last-tool.ts` 中注册命令：

   ```ts
   pi.registerCommand("last-tool", {
     description: "Show the most recent tool call and its result",
     handler: async (_args, ctx) => { ... },
   });
   ```

2. 用 `ctx.sessionManager.getBranch()` 取当前分支的 entries，从后往前找 `type === "message" && message.role === "toolResult"` 的条目。
3. 用 `toolResult.toolCallId` 在同一分支里反查 assistant 消息中的 `toolCall`，拿到工具名和参数。
4. 用 `ctx.ui.notify(...)` 显示格式化后的文本；没有工具结果时显示友好提示。
5. 结果文本截断到 1200 字符，避免一条超长输出把界面刷满。

这样做的原因：

- 扩展可以随小组仓库一起提交，不需要重新构建整个 monorepo；
- 不改核心工具执行路径，回归风险小；
- 如果后续证明这个功能常用，再考虑迁移成内置命令，迁移成本也不高。

### 后续分工建议（对应实践 07）

| 角色 | 工作 |
|---|---|
| 功能实现 | 维护 `last-tool.ts`，处理工具结果查找、参数反查、截断和空结果 |
| 验证 | 准备含 `read`、`bash`、无工具三种会话，按验收条件测试并记录输出 |
| 文档/演示 | 更新 README 使用说明，录制或截图 `/last-tool` 的演示，准备组会展示 |
| 评审 | 另一位组员按验收条件复跑，检查没有影响 `/session` 和正常工具调用 |

## 5. 验收条件

### 条件 1：正常使用

在一个新会话中让 Pi 执行一次 `read`（例如读取 `handoff.txt`），然后输入 `/last-tool`。

预期：

- 显示 `Last tool: read`；
- 参数里能看到文件路径；
- 结果里能看到文件内容；
- 状态为 `ok`；
- 不产生新的模型请求，不重新执行 `read`。

### 条件 2：边界情况

在一个没有任何工具调用的新会话中直接输入 `/last-tool`。

预期：

- 显示 `No tool call found in this session.`；
- 不报错、不崩溃、不调用模型。

另一个边界：让工具产生超过 1200 字符的输出，再执行 `/last-tool`，预期结果末尾出现 `...(truncated)`，界面不会被超长文本刷屏。

### 条件 3：已有功能回归

在同一个会话中先执行 `/session`，再执行 `/last-tool`。

预期：

- `/session` 仍然显示原有的 Total/User/Assistant/Tools 统计和 token 信息；
- `/last-tool` 不修改会话文件、不改变消息数量；
- 普通提问和工具调用仍然正常，扩展不会拦截或改变工具执行结果。

## 6. 本次先做的实现

本次先在小组仓库加入一个最小可用版本：

- `.pi/extensions/last-tool.ts`：扩展实现；
- 本文档：需求、场景、范围、分工和验收条件。

实现只覆盖 `/last-tool` 的正常路径和空结果，先保证组会能演示；并行工具、嵌套工具、图片结果等更复杂的情况留到实践 07 按任务拆分。

### 本地验证记录

先用假的 session branch 直接调用命令 handler，确认格式和空结果分支：

```text
=== with tool (last-tool) ===
[info]
Last tool: read
Status: ok
Arguments:
{
  "path": "handoff.txt"
}
Result:
待办：补充 README 的启动说明
启动命令：npm run demo -- --profile cedar-582

=== no tool (last-tool) ===
[info]
No tool call found in this session.
```

然后用 `--mode rpc` 启动真实的 Pi 进程，先让 Pi 读取 `handoff.txt`，再发送 `/last-tool`，实际收到了扩展的 `notify` 记录：

```text
Last tool: read
Status: ok
Arguments:
{
  "path": "handoff.txt",
  "offset": null,
  "limit": null
}
Result:
待办：补充 README 的启动说明
启动命令：npm run demo -- --profile cedar-582
```

这次验证说明扩展能被 Pi 加载，命令能拿到真实的 `toolResult` 和对应的 `toolCall` 参数；执行 `/last-tool` 后没有新的 `[P4] Agent 即将请求模型`，说明它不会额外请求模型。扩展文件也通过了 `tsc --noEmit` 类型检查。


