# 实践课7 组内运行与分工指南

- 小组：第 21 组
- 仓库：<https://github.com/nai-lon-g/pi-hunnu-2026>
- 需求 Issue：[#1](https://github.com/nai-lon-g/pi-hunnu-2026/issues/1)
- 看板：[Project 1](https://github.com/orgs/nai-lon-g/projects/1)
- 看板视图：[View 1](https://github.com/orgs/nai-lon-g/projects/1/views/1)

这份文档是组内协作时的“怎么跑、文件在哪、每个人做什么”。`/last-tool` 的功能实现已经在 `main` 上，实践 07 主要是测试、文档、评审和验收，不是重新写一遍功能。

## 1. 怎么运行

环境沿用实践课 3 的 Node 24 + `node_modules`。当前工作目录：

```powershell
cd D:\pi_test\pi-hunnu-2026
fnm use 24
node --version   # v24.24.0
```

如果是新 clone 的仓库，先按实践 03 安装依赖并构建；当前目录已经有构建产物，可以直接启动：

```powershell
node .\packages\coding-agent\dist\cli.js
```

也可以从源码入口启动：

```powershell
.\pi-test.bat
```

第一次打开项目时如果出现 `Trust project folder?`，选择 `Trust`。启动后先让 Pi 执行一次工具，例如：

```text
请用 read 工具读取当前目录的 handoff.txt，并告诉我文件内容。
```

等它完成工具调用后，在 Pi 里输入：

```text
/last-tool
```

正常应该看到类似输出：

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

如果没有工具调用，会显示：

```text
No tool call found in this session.
```

### 重新构建什么时候需要

`last-tool` 是放在 `.pi/extensions/` 里的扩展。只改这个扩展时，重启 Pi 就会重新加载，不需要重新编译整个 monorepo。

如果改了 `packages/` 下的核心源码，才需要：

```powershell
npm run build:offline
```

当前环境已经准备好模型数据；如果 `build:offline` 提示模型数据缺失，再使用需要联网的 `npm run build` 或先补齐模型目录。

## 2. 文件结构

```text
pi-hunnu-2026/
├── .pi/
│   └── extensions/
│       └── last-tool.ts              # /last-tool 的实现
├── docs/
│   ├── practice-06-requirements.md   # 需求分析、场景、验收条件
│   └── practice-07-team-guide.md     # 本文档
├── packages/
│   ├── agent/                        # Agent 循环（本次不改）
│   ├── ai/                           # 模型目录和 provider（本次不改）
│   └── coding-agent/                 # CLI / 交互界面
│       └── dist/                     # 构建产物，不手改
├── package.json
└── README.md
```

### `last-tool.ts` 里面的结构

- `findLastToolResult(branch)`：从 `ctx.sessionManager.getBranch()` 的末尾往前找 `message.role === "toolResult"` 的条目。
- `findToolArguments(branch, toolCallId)`：用 `toolCallId` 回到 assistant 消息里找对应的 `toolCall`，拿到参数。
- `contentToText(content)`：把 `text` 结果转成文本，图片等非文本显示成 `[image]` 之类的占位。
- `truncate(text, max)`：超过长度时截断并加 `...(truncated)`。
- `lastToolExtension(pi)`：注册 `/last-tool` 命令，用 `ctx.ui.notify(...)` 显示结果。

它只读当前会话历史，不执行工具、不修改会话、不调用模型。

## 3. 每个人要做什么

看板上目前是：

| Issue | 负责人 | 任务 | 当前状态 |
|---|---|---|---|
| #1 | 组长 | 实践课6 需求分析（看板基准） | In Progress |
| #2 | 刘洋 L-Y-LEARN | 维护 `/last-tool` 实现、准备评审 | Done |
| #3 | panchangshou | 正常路径测试 | Todo |
| #4 | sakoto505 | 边界与回归测试 | Todo |
| #5 | kioren1 | 使用说明与演示 | Todo |
| #6 | b1-ank（代嘉恒） | 交叉评审与验收 | 评审记录已提交，待组长复核更新状态 |

### 刘洋（#2，已完成）

- 功能实现已经在 `main`：`.pi/extensions/last-tool.ts`；
- 需求文档在 #1；
- 后续如果有人评审提出问题，负责解释或做小修正；
- 本任务已关闭，不重新开新功能。

### panchangshou（#3 正常路径测试）

1. 新开一个 Pi 会话；
2. 让 Pi 用 `read` 读取一个文件；
3. 执行 `/last-tool`；
4. 记录输入、工具调用、命令输出、截图或日志；
5. 确认 `/last-tool` 没有产生新的模型请求；
6. 把结果贴到 #3，状态从 Todo 移到 In Progress → In Review。

### sakoto505（#4 边界与回归）

1. 在没有工具调用的新会话执行 `/last-tool`，应显示 `No tool call found in this session.`；
2. 让工具产生超过 1200 字符的输出，再执行 `/last-tool`，应看到 `...(truncated)`；
3. 执行 `/session`，确认原有消息数、工具数和 token 信息还在；
4. 确认普通提问和工具调用没有受影响；
5. 把测试记录贴到 #4，按流程更新状态。

### kioren1（#5 使用说明与演示）

1. 写一份给新组员看的 `/last-tool` 使用说明，可以基于本文档补充，但要有自己的演示步骤；
2. 至少放一张真实运行截图或终端记录；
3. 说明正常输出、空结果、需要先有工具调用这三个点；
4. 文档里链接需求 #1；
5. 完成后把文档 PR/提交链接贴到 #5，状态更新到 In Review。

### b1-ank（代嘉恒，#6 交叉评审）

1. 已认领 #6，并把自己加到 Assignee；
2. 已实际复跑正常路径、空会话、超长截断和 `/session` 回归用例；
3. 已查看 #3、#4 的测试要求并补充独立验证（#3、#4 负责人仍应提交自己的记录）；
4. 已核对需求文档里的三条验收条件；
5. 已在 #6 写下输入、结果和“通过”结论：<https://github.com/nai-lon-g/pi-hunnu-2026/issues/6#issuecomment-7799030459>；
6. 等组长和其他组员复核后，再把 #6 更新到 In Review / Done。

### 组长

- 维护看板、需求和任务 Issue；
- 检查每个人的证据是否真的能复现；
- 组织另一位组员做交叉评审；
- 功能整体验收通过后再关闭需求 #1。

## 4. 状态流转

按实践 07 的要求：

```text
Todo（还没开始）
  → In Progress（开始做）
  → In Review（提交了测试记录/PR，等别人复核）
  → Done（另一位组员复核，相关改动已合并）
```

当前 #2 是 Done；#3–#5 都还没开始，留在 Todo；#6 已由 b1-ank 提交交叉评审记录，等组长复核后更新状态。

## 5. 给测试同学的小提醒

- 先用 `read` 读文件，再执行 `/last-tool`，否则可能看到空结果；
- 每次测试最好新开一个会话，避免上一条工具结果影响判断；
- 截图中不要出现 API Key、`auth.json` 等敏感信息；
- 不要直接改 `dist/`，改源码或扩展后重新启动/构建；
- 测试记录要写“输入是什么、输出是什么、结论是什么”，不要只放一张图。
