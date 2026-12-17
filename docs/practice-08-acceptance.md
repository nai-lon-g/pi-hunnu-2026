# 实践课 8：Pi Agent 小组功能验收

- 小组：第 21 组
- 小组仓库：<https://github.com/nai-lon-g/pi-hunnu-2026>
- 课程版基线：`c3cc91632d0a1950fb122605b190233f2aa0006e`
- 小组交付版本：`835740fa9f1d1390a59caa72bac023807c40f649`
- 需求 Issue：[#1](https://github.com/nai-lon-g/pi-hunnu-2026/issues/1)
- Project 看板：[nai-lon-g Project 1](https://github.com/orgs/nai-lon-g/projects/1)
- 关键 PR：[PR #7 正常路径测试记录](https://github.com/nai-lon-g/pi-hunnu-2026/pull/7)
- 功能实现合并提交：`59e9fe0db278b7417a2aaf18116f1a7763aa506c`

## 1. 交付内容

本次交付在课程版 Pi 上增加 `/last-tool` 斜杠命令：

- 读取当前会话当前分支最后一条 `toolResult`；
- 反查对应 assistant 消息中的 `toolCall`，显示工具名、参数、成功/失败状态和结果摘要；
- 没有工具调用时显示 `No tool call found in this session.`；
- 结果超过 1200 字符时截断并显示 `...(truncated)`；
- 只读会话历史，不重新执行工具，不额外请求模型。

实现位置：`.pi/extensions/last-tool.ts`。  
需求文档：`docs/practice-06-requirements.md`。  
组内运行/分工指南：`docs/practice-07-team-guide.md`。

## 2. 环境与运行方法

环境沿用实践 03/04：Node.js 24 LTS、npm、Git，仓库根目录已执行依赖安装和离线构建。

```powershell
cd D:\pi_test\pi-hunnu-2026
fnm use 24
node --version
node .\packages\coding-agent\dist\cli.js
```

第一次打开项目时选择 `Trust`。然后输入：

```text
请用 read 工具读取当前目录的 handoff.txt，并告诉我文件内容。
```

工具完成后输入：

```text
/last-tool
```

预期结果：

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

![实践 08 运行记录](practice-08-run.png)

*图：RPC 模式实际加载扩展并执行 `/last-tool` 的运行记录；先 `read`，再执行命令，输出工具参数和结果。*

## 3. 三类验收用例

| 用例 | 实际操作 | 预期 | 实际结果与证据 |
|---|---|---|---|
| 正常使用 | 新会话中先让 Pi 用 `read` 读取 `handoff.txt`，再执行 `/last-tool`；对照原版 `/session` | 原版只有工具计数；小组版显示最近一次工具名、参数、状态和结果 | 通过。`/last-tool` 显示 `Last tool: read`、`Status: ok`，参数含 `handoff.txt`，结果含两行文本；命令响应为 `handled`，没有新增模型请求。见 PR #7 和 #6 评审评论 |
| 边界情况 | 1. 无工具调用的新会话直接执行 `/last-tool`；2. 读取超过 2000 字符的文件后执行 `/last-tool` | 空会话显示 `No tool call found in this session.`；超长结果显示 `...(truncated)` | 通过。空会话无报错、无模型请求；超长结果在 1200 字符处截断。见 #6 的 B、C 用例 |
| 回归验证 | 执行 `/last-tool` 前后对比 `/session` 的统计，再执行普通提问和 `read` | 原有消息数、工具数、token 不变；普通工具调用正常 | 通过。`/last-tool` 前后 `totalMessages=7`、`toolCalls=2`、`toolResults=2`、`tokens.total=16810` 保持一致；普通 `read` 正常。见 #6 的 D 用例 |

## 4. 验收结论

对照实践 06 的三条验收条件：

1. 正常使用：通过；
2. 边界情况：通过；
3. 已有功能回归：通过。

结论：**验收通过**。需求 Issue #1 将记录交付版本和验收结论后关闭；看板中的需求项移入 Done，任务项由各负责人按实践 07 流程收尾。

## 5. 组员账号与分工

| 组员 | 账号 | 负责内容 | 证据 |
|---|---|---|---|
| 刘洋 | [L-Y-LEARN](https://github.com/L-Y-LEARN) | 需求分析、`/last-tool` 实现、看板/任务拆分、组内运行指南、RPC 验证 | [任务 #2](https://github.com/nai-lon-g/pi-hunnu-2026/issues/2)、[验证记录](https://github.com/nai-lon-g/pi-hunnu-2026/issues/2#issuecomment-7799157921) |
| panchangshou | [panchangshou](https://github.com/panchangshou) | 正常路径测试记录 | [PR #7](https://github.com/nai-lon-g/pi-hunnu-2026/pull/7) |
| sakoto505 | [sakoto505](https://github.com/sakoto505) | 边界与回归测试任务 | [任务 #4](https://github.com/nai-lon-g/pi-hunnu-2026/issues/4) |
| kioren1 | [kioren1](https://github.com/kioren1) | 使用说明与演示任务 | [任务 #5](https://github.com/nai-lon-g/pi-hunnu-2026/issues/5) |
| 代嘉恒 | [b1-ank](https://github.com/b1-ank) | 交叉评审与验收记录 | [任务 #6 评审记录](https://github.com/nai-lon-g/pi-hunnu-2026/issues/6#issuecomment-7799030459) |

## 6. 相关链接

- 课程版基线：`c3cc91632d0a1950fb122605b190233f2aa0006e`
- 小组交付：`835740fa9f1d1390a59caa72bac023807c40f649`
- 需求 Issue：<https://github.com/nai-lon-g/pi-hunnu-2026/issues/1>
- Project：<https://github.com/orgs/nai-lon-g/projects/1>
- 关键 PR：<https://github.com/nai-lon-g/pi-hunnu-2026/pull/7>
- 运行指南：<https://github.com/nai-lon-g/pi-hunnu-2026/blob/main/docs/practice-07-team-guide.md>
- 交叉评审：<https://github.com/nai-lon-g/pi-hunnu-2026/issues/6#issuecomment-7799030459>
