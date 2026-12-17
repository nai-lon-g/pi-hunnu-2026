# 实践课7：`/last-tool` 正常路径测试记录

- 组号：第 21 组
- 负责人：panchangshou
- 任务 Issue：[#3](https://github.com/nai-lon-g/pi-hunnu-2026/issues/3)
- 关联需求：[#1](https://github.com/nai-lon-g/pi-hunnu-2026/issues/1)
- 测试时间：2026-12-17 15:51–15:52（Asia/Shanghai）
- 测试环境：Windows，Node v24.15.0
- Pi 版本：fork 基线 `c3cc91632d0a1950fb122605b190233f2aa0006e`；`last-tool.ts` 和文档取自小组 `main` 的 `99ed2d47d2e88bf6ffe8b70ae53eefc9ae88be5a`
- 运行方式：`node packages/coding-agent/dist/cli.js --mode rpc --approve --session-dir <会话目录> --name practice7-normal-path-test`
- RPC 会话：`01a282fc-8e26-74b5-b94b-22b2a9586302`

## 测试步骤与结果

1. 新开一个 Pi 会话，发送：

   ```text
   请用 read 工具读取当前目录的 handoff.txt，并告诉我文件内容。
   ```

2. Pi 调用了 `read` 工具。RPC 事件记录的工具参数：

   ```json
   {
     "toolName": "read",
     "args": {
       "path": "D:/pi-hunnu-2026/handoff.txt",
       "offset": null,
       "limit": null
     }
   }
   ```

   工具返回（`isError: false`）：

   ```text
   待办：补充 README 的启动说明
   启动命令：npm run demo -- --profile test-877
   ```

3. 在同一会话执行 `/last-tool`。`prompt` 响应为 `{"disposition":"handled"}`，扩展的 `notify` 输出为：

   ```text
   Last tool: read
   Status: ok
   Arguments:
   {
     "path": "D:/pi-hunnu-2026/handoff.txt",
     "offset": null,
     "limit": null
   }
   Result:
   待办：补充 README 的启动说明
   启动命令：npm run demo -- --profile test-877
   ```

## 无额外模型请求验证

执行 `/last-tool` 前后调用 `get_session_stats`：

| 项目 | 执行前 | 执行后 |
|---|---:|---:|
| userMessages | 1 | 1 |
| assistantMessages | 2 | 2 |
| toolCalls | 1 | 1 |
| toolResults | 1 | 1 |
| totalMessages | 5 | 5 |
| tokens.total | 13650 | 13650 |
| cost | 0.001375088 | 0.001375088 |

RPC 事件记录中，`/last-tool` 的 `prompt` 响应之后只有该响应和一条 `extension_ui_request`（`method: "notify"`），没有 `agent_start`、`message_*` 或 `tool_execution_*` 事件。`/last-tool` 返回 `disposition: "handled"`，说明该输入由扩展命令直接处理，没有启动模型运行。

## 验收结论

- [x] `/last-tool` 显示 `Last tool: read`；
- [x] 能看到文件路径和结果文本；
- [x] 状态为 `ok`；
- [x] 执行 `/last-tool` 后没有新的模型请求。

以上四项均通过。

## 备注

- Pi 的 `read` 工具把相对路径 `handoff.txt` 解析为 `D:/pi-hunnu-2026/handoff.txt`，所以 `/last-tool` 的 `Arguments` 中显示的是实际调用参数。路径和结果文本均正确显示。
- 为便于自动采集证据，本次使用 Pi 支持的 RPC 模式驱动真实进程；扩展加载、命令处理和会话状态与交互模式相同。
- 终端记录见 [practice-07-normal-path-test.log](practice-07-normal-path-test.log)。
