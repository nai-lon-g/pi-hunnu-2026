# Pi Agent `/last-tool` 命令使用说明与演示

- 小组：第21组
- 编写人：kioren1
- 关联需求：[Issue #1](https://github.com/nai-lon-g/pi-hunnu-2026/issues/1)
- 关联任务：[Issue #5](https://github.com/nai-lon-g/pi-hunnu-2026/issues/5)

## 1. 功能介绍

使用 Pi Agent 进行项目开发时，用户可能需要查看最近一次工具
调用的具体信息。例如，Pi 刚刚读取了哪个文件、使用了什么参数、
工具是否执行成功以及返回了什么内容。

通过 `/last-tool` 命令，用户可以直接查看当前会话分支中
最近一次工具调用的结果，减少手动翻找历史消息的操作。

该命令提供以下信息：

- 最近一次调用的工具名称；
- 工具执行状态；
- 工具调用参数；
- 工具返回的结果摘要。

该命令只读取已有会话记录，不会重新执行工具，
也不会额外请求模型。

## 2. 使用前提

- 已安装 Git 和 Node.js，建议使用课程环境 Node.js 24。
- 已下载小组 Pi Agent 仓库。
- 已安装项目依赖。
- 已完成模型配置，能够正常使用 Pi Agent 调用工具。
- 项目中存在 `.pi/extensions/last-tool.ts` 扩展文件。

## 3. 启动 Pi Agent

以下操作以 Windows PowerShell 为例。

### 3.1 获取项目

```powershell
git clone https://github.com/nai-lon-g/pi-hunnu-2026.git
cd pi-hunnu-2026
```

### 3.2 安装项目依赖

首次运行时执行：

```powershell
npm install --ignore-scripts
```

如需构建项目，可执行：

```powershell
npm run build
```

### 3.3 准备演示文件

在项目根目录创建 `handoff.txt`，写入以下内容：

```text
这是第21组的Pi Agent实践演示文件。
当前任务：编写last-tool命令使用说明。
负责人：kioren1
```

### 3.4 启动程序

在项目根目录执行：

```powershell
.\pi-test.bat
```

如果首次启动时出现 `Trust project folder?`，
确认项目来源可信后选择 Trust，允许加载项目扩展。

## 4. 命令使用方法

在 Pi Agent 的交互界面输入：

```text
/last-tool
```

该命令无需额外参数。

要查看具体的工具调用结果，当前会话中需要至少存在一次
已经返回结果的工具调用。

## 5. 使用演示

### 5.1 场景一：当前会话没有工具调用

启动一个新会话，在没有调用任何工具的情况下输入：

```text
/last-tool
```

预期输出：

```text
No tool call found in this session.
```

该提示表示当前会话中还没有可以展示的工具调用结果。

#### 运行截图

![空会话演示](./images/last-tool-empty.png)

### 5.2 场景二：查看最近一次文件读取结果

在 Pi Agent 中输入以下提示词：

```text
请使用 read 工具读取当前目录下的 handoff.txt 文件，
告诉我里面的内容。只调用一次 read 工具，不要调用其他工具。
```

等待 Pi 完成文件读取，确认 read 工具已经成功执行。

在同一个会话中输入：

```text
/last-tool
```

预期输出示例：

```text
Last tool: read
Status: ok
Arguments:
{
  "path": "handoff.txt"
}
Result:
这是第21组的Pi Agent实践演示文件。
当前任务：编写last-tool命令使用说明。
负责人：kioren1
```

实际文件路径和参数可能因运行环境而有所不同。

#### 运行截图

![正常调用演示](./images/last-tool-normal.png)

## 6. 输出字段说明

| 字段 | 含义 |
|---|---|
| Last tool | 最近一次返回结果的工具名称 |
| Status | 工具执行状态，ok 表示成功，error 表示失败 |
| Arguments | 工具调用时使用的参数 |
| Result | 工具返回的结果摘要 |

## 7. 注意事项

- 命令只显示当前会话分支中最近一次工具调用的结果。
- 未调用工具时会显示对应的提示信息。
- 工具调用参数超过800个字符时会被截断。
- 工具结果超过1200个字符时会被截断。
- 截断的内容末尾会显示 `...(truncated)`。
- 图片等非文本内容会以 `[image]` 等占位符显示。
- 执行该命令不会重新调用工具。

## 8. 常见问题

### Q1：为什么提示没有工具调用记录？

当前会话中可能尚未执行过工具。

可以先让 Pi 使用 read 工具读取一个文件，
再执行 `/last-tool`。

### Q2：为什么无法识别 /last-tool 命令？

请检查：

1. 是否使用了小组仓库的最新代码。
2. 是否在项目根目录启动 Pi。
3. 是否存在 `.pi/extensions/last-tool.ts`。
4. 是否已允许加载可信项目的扩展。

确认后重新启动 Pi。

### Q3：为什么结果没有完整显示？

为了避免过长的内容占用终端界面，扩展会对超过
长度限制的参数和结果进行截断。

## 9. 相关资料

- [实践06需求分析文档](./practice-06-requirements.md)
- [实践07组内运行与分工指南](./practice-07-team-guide.md)
- [last-tool扩展源码](../.pi/extensions/last-tool.ts)