# MCP 本地代码助手

MCP 本地代码助手面向使用 Git 管理的 Python 项目。你可以在浏览器工作台里提出代码问题或开发任务，让 Agent 查找函数定义与引用、补单元测试、修复 Ruff 告警，并审查生成的 Git 补丁。

**[下载 Windows、macOS 和 Linux 通用启动包 v0.4.0](https://github.com/ppp110888/mcp-code-agent-demo/releases/download/v0.4.0/mcp-code-agent-local-v0.4.0.zip)** · [版本说明](https://github.com/ppp110888/mcp-code-agent-demo/releases/tag/v0.4.0)

工作台运行在你自己的电脑上。使用本地 Ollama 时，源码会交给本机模型处理。启动后请打开终端显示的 `http://127.0.0.1:端口/`。

## 能做什么

| 功能 | 你可以这样用 |
| --- | --- |
| 代码检索 | 查找 Python 函数、类的定义和引用，定位相关测试，并读取指定文件行。 |
| 单元测试 | 在授权范围内补测试，在断网 Docker 沙箱里运行 pytest，并查看实际退出码。 |
| Lint 修复 | 用 Ruff 检查并尝试修复指定 Python 文件里的告警。 |
| 变更交付 | 在独立 Git worktree 中生成修改，查看工具轨迹、下载 Git diff，并继续或恢复已有任务。 |

## 快速开始

1. 安装 **Python 3.11+**、**Git**、**Docker** 和 **Ollama**，启动 Docker 并使用 Linux 容器模式。
2. 下载并解压启动包。Windows 双击 `start-windows.cmd`，按照提示输入 Python Git 仓库路径。如需写入，再输入仓库内的相对路径，例如 `tests`。留空即为只读。
3. 等待依赖和默认模型 `qwen3:4b` 准备完成。首次启动需要下载依赖和模型。启动器会打开浏览器，也会在终端打印本机地址。
4. 在工作台输入任务，例如「找到 `calculate_total` 的定义、调用方和相关测试」。如需修改文件，勾选允许写入，再检查工具记录、补丁和实际 pytest 退出码。

在 macOS 或 Linux 上，从解压目录运行以下命令。把仓库路径和可写目录换成你本机的值。

```sh
python3 start.py --repo /path/to/project --allow tests
```

## 配置与排查

| 情况 | 处理方式 |
| --- | --- |
| 双击后网页没打开 | 先看启动终端。如果已打印 `Web workbench:`，把后面的完整地址复制到浏览器，并保持终端运行。 |
| 提示 Ollama 不可用 | 安装并启动 Ollama，再运行启动器。已有兼容的模型服务时，可以用 `--base-url` 和 `--model` 指定端点及模型。 |
| 提示 Docker 不可用 | 启动 Docker，确认终端执行 `docker info` 有结果，且容器类型为 Linux。 |
| 无法修改或运行测试 | 启动时设置可写路径，提交任务时勾选写入。目标项目有额外 Python 依赖时，可用 `--image` 指定预装依赖的沙箱镜像。 |
| 仓库无法识别 | 选择已有至少一次提交的 Git 仓库。任务从当前提交创建独立工作树。 |

## 验证情况

Windows 上已验证启动包可以在干净的 Python 环境中安装并启动工作台，也已验证真实本地模型调用 MCP 检索代码。补丁生成、Docker 测试和导出已通过测试端点验证。默认 `qwen3:4b` 的完整编辑和测试流程仍待端到端验证。
