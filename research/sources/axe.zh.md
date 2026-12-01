# Axe：在命令行里运行单一职责的 LLM 智能体

> **原文标题**：Axe
> **原文地址**：https://github.com/jrswab/axe
> **作者**：jrswab
> **发布时间**：2026-03-12
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 jrswab 所有，本译文仅用于学习与研究

> **译者说明**
>
> README 本身没有标注发布日期，此处的 2026-03-12 是该项目在 Hacker News 上的提交日期。译文按抓取时的 README 全文翻译，略去了徽章、Star 历史与贡献者列表。README 使用 TOML 作为智能体配置格式（并非 YAML），译文保留原样。

---

一个用于管理和运行 LLM 驱动的智能体的命令行工具。

## 为什么要有 Axe？

大多数 AI 工具默认你想要的是一个聊天机器人：一个长期运行的会话，带着巨大的上下文窗口，一次把所有事都做完。但好的软件不是这样工作的。好的软件是小的、聚焦的、可组合的。

Axe 对待 LLM 智能体的方式，就像 Unix 对待程序：每个智能体只把一件事做好。你用一个 TOML 文件定义它，给它一项聚焦的技能，然后从命令行运行它。把数据管道传进去，把结果拿出来。把智能体串起来。用 cron、git hook 或 CI 触发它们。用你已经在用的任何东西就行。没有守护进程，没有图形界面，没有需要你全面投入的框架。只有一个二进制文件，加上你的配置。

## 概述

Axe 编排由 TOML 配置文件定义的 LLM 驱动的智能体。每个智能体都有自己的系统提示、模型选择、技能文件、上下文文件、工作目录、持久记忆，以及向子智能体委派任务的能力。

Axe 是执行者，不是调度器。它的设计目标是和标准 Unix 工具组合使用——cron、git hook、管道、文件监视器——而不是重新发明调度与工作流编排。

v1 版本的兼容性承诺见 [COMPATIBILITY.md](https://github.com/jrswab/axe/blob/master/COMPATIBILITY.md)。

## 特性

- **多提供商支持**——Anthropic、OpenAI、Ollama（本地模型）、OpenCode 和 AWS Bedrock

- **基于 TOML 的智能体配置**——声明式、可纳入版本控制的智能体定义

- **子智能体委派**——智能体可以通过 LLM 工具调用调用其他智能体，带深度限制与并行执行

- **持久记忆**——带时间戳的 markdown 日志，在多次运行之间携带上下文

- **记忆垃圾回收**——由 LLM 辅助的模式分析与裁剪

- **技能系统**——可在多个智能体之间共享的可复用指令集

- **标准输入管道**——把任意输出直接管道给智能体（`git diff | axe run reviewer`）

- **本地智能体目录**——在全局配置之前自动发现 `<cwd>/axe/agents/` 中的智能体，也可以用 `--agents-dir` 指向任意位置

- **试运行模式（dry-run）**——只检查解析后的上下文，不调用 LLM

- **JSON 输出**——带元数据的结构化输出，便于编写脚本

- **内置工具**——文件操作（读、写、编辑、列目录）被沙箱限制在工作目录内；shell 命令执行；URL 抓取；网页搜索

- **输出白名单**——把 `url_fetch` 和 `web_search` 限制到指定主机名；私有/保留 IP 始终被阻断（SSRF 防护）

- **token 预算**——通过 `[budget]` 配置或 `--max-tokens` 参数限制单次智能体运行的累计 token 用量

- **MCP 工具支持**——通过 SSE 或 streamable-HTTP 传输连接外部 MCP 服务器以获取额外工具

- **可配置重试**——针对提供商的瞬时错误（429、5xx、超时）使用指数、线性或固定退避

- **极少的依赖**——只有四个直接依赖（cobra、toml、mcp-go-sdk、x/net）；所有 LLM 调用都用标准库实现

## 安装

从源码构建以及导入 `pkg/runner` 需要 Go 1.26.11 或更高版本。

**预编译二进制文件**（无需 Go）可在 [GitHub Releases 页面](https://github.com/jrswab/axe/releases/latest)下载，支持 Linux、macOS 和 Windows。

用 Go 安装：

```
go install github.com/jrswab/axe@latest
```

> 对于本地检出（checkout）的仓库，Go 默认的自动工具链选择可能会使用 `PATH` 中已有的 `go1.26.11`，或者在已安装工具链较旧时下载它。下载被阻断或无法验证时，即使依赖已缓存也可能失败。`GOTOOLCHAIN=local` 会禁用工具链切换，此时要求已安装的 Go 版本至少为 1.26.11。带版本号的 `go install` 使用目标模块的最低版本要求，但不使用其工具链建议。如果安装失败，请检查 Go 版本与工具链是否可用，从 [go.dev/dl](https://go.dev/dl/) 升级，或者改用预编译二进制文件。

或者从源码构建：

```
git clone https://github.com/jrswab/axe.git
cd axe
go build .
```

## 快速开始

初始化配置目录：

```
axe config init
```

这会在 `$XDG_CONFIG_HOME/axe/` 创建目录结构，包含一个示例技能和一个存放提供商凭据的默认 `config.toml`。

脚手架式创建一个新智能体：

```
axe agents init my-agent
```

编辑它的配置：

```
axe agents edit my-agent
```

运行这个智能体：

```
axe run my-agent
```

从其他工具管道传入输入：

```
git diff --cached | axe run pr-reviewer
cat error.log | axe run log-analyzer
```

## 示例

[`examples/`](https://github.com/jrswab/axe/blob/master/examples) 目录里有可直接运行的智能体，复制到你的配置里就能用。其中包含代码审查器、提交信息生成器和文本摘要器——每个都带一份聚焦的 SKILL.md。

```
# Copy an example agent into your config
cp examples/code-reviewer/code-reviewer.toml "$(axe config path)/agents/"
cp -r examples/code-reviewer/skills/ "$(axe config path)/skills/"

# Set your API key and run
export ANTHROPIC_API_KEY="your-key-here"
git diff | axe run code-reviewer
```

完整的安装说明见 [`examples/README.md`](https://github.com/jrswab/axe/blob/master/examples/README.md)。

## Docker

Axe 提供 Docker 镜像，用于在隔离、加固的容器中运行智能体。

### 构建镜像

```
docker build -t axe .
```

多架构构建（linux/amd64、linux/arm64）可通过 buildx 完成：

```
docker buildx build --platform linux/amd64,linux/arm64 -t axe:latest .
```

### 运行智能体

挂载配置目录，并以环境变量方式传入 API key：

```
docker run --rm \
  -v ./my-config:/home/axe/.config/axe \
  -e ANTHROPIC_API_KEY \
  axe run my-agent
```

用 `-i` 参数管道传入标准输入：

```
git diff | docker run --rm -i \
  -v ./my-config:/home/axe/.config/axe \
  -e ANTHROPIC_API_KEY \
  axe run pr-reviewer
```

如果未挂载配置卷，axe 会以退出码 2（配置错误）退出，因为不存在任何智能体 TOML 文件。

### 运行单个智能体

上面的示例挂载了整个配置目录。如果你只需要用一个技能运行一个智能体，可以把这些文件分别挂载到容器内预期的 XDG 路径。通过环境变量传入 API key 时，不需要 `config.toml`。

```
docker run --rm -i \
  -e ANTHROPIC_API_KEY \
  -v ./agents/reviewer.toml:/home/axe/.config/axe/agents/reviewer.toml:ro \
  -v ./skills/code-review/:/home/axe/.config/axe/skills/code-review/:ro \
  axe run reviewer
```

智能体的 `skill` 字段会自动按容器内的 XDG 配置路径解析，因此不需要 `--skill` 参数。

如果要使用**不同于**智能体 TOML 中声明的技能，用 `--skill` 参数覆盖它。这种情况下你只需挂载替换用的技能——TOML 中声明的原技能会被完全忽略：

```
docker run --rm -i \
  -e ANTHROPIC_API_KEY \
  -v ./agents/reviewer.toml:/home/axe/.config/axe/agents/reviewer.toml:ro \
  -v ./alt-review.md:/home/axe/alt-review.md:ro \
  axe run reviewer --skill /home/axe/alt-review.md
```

如果智能体声明了 `sub_agents`，则所有被引用的智能体 TOML 及其技能也必须挂载。

### 持久化数据

挂载数据卷后，智能体记忆可在多次运行之间保留：

```
docker run --rm \
  -v ./my-config:/home/axe/.config/axe \
  -v axe-data:/home/axe/.local/share/axe \
  -e ANTHROPIC_API_KEY \
  axe run my-agent
```

### Docker Compose

仓库包含 `docker-compose.yml`，用于让 axe 与本地 Ollama 实例一起运行。

**仅使用云提供商（不用 Ollama）：**

```
docker compose run --rm axe run my-agent
```

**带 Ollama sidecar：**

```
docker compose --profile ollama up -d ollama
docker compose --profile cli run --rm axe run my-agent
```

**拉取 Ollama 模型：**

```
docker compose --profile ollama exec ollama ollama pull llama3
```

> **注意：** compose 中的 `axe` 服务声明了 `depends_on: ollama`。只要通过 compose 启动 axe，Docker Compose 就会尝试启动 Ollama 服务，即使这次运行只用云提供商。如果只想用云提供商、不用 Ollama，直接用 `docker run`，不要用 `docker compose run`。

### 宿主机上的 Ollama

如果 Ollama 直接运行在宿主机上（不是通过 compose），这样指向它：

- **Linux：** `--add-host=host.docker.internal:host-gateway -e AXE_OLLAMA_BASE_URL=http://host.docker.internal:11434`

- **macOS / Windows（Docker Desktop）：** `-e AXE_OLLAMA_BASE_URL=http://host.docker.internal:11434`

### 安全

容器（通过 compose）默认以以下加固设置运行：

- **非 root 用户**——UID 10001

- **只读根文件系统**——可写位置为配置挂载点、数据挂载点和 `/tmp/axe` tmpfs

- **丢弃全部能力**——`cap_drop: ALL`

- **禁止提权**——`no-new-privileges:true`

这些设置不限制出站网络访问。如果要隔离一个只与本机 Ollama 通信的智能体，加上 `--network=none`，并手动把它接入共享的 Docker 网络。

### 卷挂载

| 容器路径 | 用途 | 默认访问权限 |
| --- | --- | --- |
| `/home/axe/.config/axe/` | 智能体 TOML 文件、技能、`config.toml` | 读写 |
| `/home/axe/.local/share/axe/` | 持久记忆文件 | 读写 |

配置目录是读写的，因为 `axe config init` 和 `axe agents init` 会往里写。如果只运行智能体，可以挂载为 `:ro`。

### 环境变量

| 变量 | 是否必需 | 用途 |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | 使用 Anthropic 时必需 | API 认证 |
| `OPENAI_API_KEY` | 使用 OpenAI 时必需 | API 认证 |
| `AXE_OLLAMA_BASE_URL` | 使用 Ollama 时必需 | Ollama 端点（compose 中默认 `http://ollama:11434`） |
| `AXE_ANTHROPIC_BASE_URL` | 否 | 覆盖 Anthropic API 端点 |
| `AXE_OPENAI_BASE_URL` | 否 | 覆盖 OpenAI API 端点 |
| `AXE_OPENCODE_BASE_URL` | 否 | 覆盖 OpenCode API 端点 |
| `TAVILY_API_KEY` | 使用 web_search 时必需 | Tavily 网页搜索 API key |
| `AXE_WEB_SEARCH_BASE_URL` | 否 | 覆盖网页搜索端点 |

## CLI 参考

### 命令

| 命令 | 说明 |
| --- | --- |
| `axe run <agent>` | 运行一个智能体 |
| `axe agents list` | 列出所有已配置的智能体 |
| `axe agents show <agent>` | 显示智能体的完整配置 |
| `axe agents init <agent>` | 脚手架式创建新的智能体 TOML 文件 |
| `axe agents edit <agent>` | 在 `$EDITOR` 中打开智能体 TOML |
| `axe config path` | 打印配置目录路径 |
| `axe config init` | 用默认值初始化配置目录 |
| `axe gc <agent>` | 为某个智能体运行记忆垃圾回收 |
| `axe gc --all` | 对所有启用了记忆的智能体运行 GC |
| `axe version` | 打印当前版本 |

### 运行参数

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `--model <provider/model>` | 来自 TOML | 覆盖模型（例如 `anthropic/claude-sonnet-4-20250514`） |
| `--skill <path>` | 来自 TOML | 覆盖技能文件路径 |
| `--workdir <path>` | 来自 TOML 或当前目录 | 覆盖工作目录 |
| `--timeout <seconds>` | 120 | 请求超时时间 |
| `--max-tokens <int>` | 0（不限制） | 限制本次运行的累计 token 用量（超出时退出码为 4） |
| `--dry-run` | false | 显示解析后的上下文，不调用 LLM |
| `--verbose` / `-v` | false | 把调试信息（模型、耗时、token、提供商报告的缓存计数、重试）打印到 stderr；未设置预算时只显示非零的缓存计数 |
| `--json` | false | 把输出包装成带元数据的 JSON 信封 |
| `-p` / `--prompt <string>` | （无） | 作为用户消息的内联提示；优先级高于标准输入 |
| `--agents-dir <path>` | （自动发现） | 覆盖智能体搜索目录 |

#### 用户消息的优先级

发给 LLM 的用户消息按以下顺序解析：

1. **`-p` / `--prompt` 参数**——如果提供了非空、非纯空白值，就用它作为用户消息。

2. **管道传入的标准输入**——如果 `-p` 缺失或为空/纯空白，则使用管道传入的标准输入。

3. **内置默认值**——如果 `-p` 和标准输入都没有提供内容，则使用默认消息 `"Execute the task described in your instructions."`。

当 `-p` 和管道输入同时存在时，管道输入会被静默忽略（不发出警告）。空值或纯空白的 `-p` 被视为未提供，会落到标准输入，再到默认值。

**示例：**

```
axe run my-agent -p "Summarize the README"
```

### 退出码

| 退出码 | 含义 |
| --- | --- |
| 0 | 成功 |
| 1 | 运行时错误 |
| 2 | 配置错误 |
| 3 | 提供商/网络错误 |
| 4 | 超出 token 预算 |

## 智能体配置

智能体定义为 `$XDG_CONFIG_HOME/axe/agents/` 下的 TOML 文件。

```
name = "pr-reviewer"
description = "Reviews pull requests for issues and improvements"
model = "anthropic/claude-sonnet-4-20250514"
system_prompt = "You are a senior code reviewer. Be concise and actionable."
skill = "skills/code-review/SKILL.md"
files = ["src/**/*.go", "CONTRIBUTING.md"]
workdir = "/home/user/projects/myapp"
max_turns = 75                # optional; defaults to 50 when unset
tools = ["read_file", "list_directory", "run_command"]
sub_agents = ["test-runner", "lint-checker"]
allowed_hosts = ["api.example.com", "docs.example.com"]

[sub_agents_config]
max_depth = 3       # maximum nesting depth (hard max: 5)
parallel = true     # run sub-agents concurrently
timeout = 120       # per sub-agent timeout in seconds

[memory]
enabled = true
last_n = 10         # load last N entries into context
max_entries = 100   # warn when exceeded

[[mcp_servers]]
name = "my-tools"
url = "https://my-mcp-server.example.com/sse"
transport = "sse"
headers = { Authorization = "Bearer ${MY_TOKEN}" }

[params]
temperature = 0.3
reasoning_effort = "low"           # optional; OpenAI-compatible providers only (see below)
max_tokens = 4096
# response_format = "json_object"   # text, json_object, or json_schema

[budget]
max_tokens = 50000    # 0 = unlimited (default)

[retry]
max_retries = 3           # retry up to 3 times on transient errors
backoff = "exponential"   # "exponential", "linear", or "fixed"
initial_delay_ms = 500    # base delay before first retry
max_delay_ms = 30000      # maximum delay cap

[[mcp_servers]]
name = "filesystem"
transport = "stdio"
command = "/usr/local/bin/mcp-server-filesystem"
args = ["--root", "/home/user/projects"]
```

除 `name` 和 `model` 外，所有字段都是可选的。

### 参数

`reasoning_effort` 是可选字符串。Axe 原样透传，不对取值做校验。为空或省略表示不发送该键。只有 OpenAI、Atlas Cloud、Cheaper Inference、Eden AI、LiteLLM、Runcrate 和 Standard Compute 会把它作为顶层 `reasoning_effort` 发送。Anthropic、MiniMax、Ollama、OpenCode、Gemini、Bedrock 和 OpenRouter 会忽略它。支持的取值取决于模型，例如 `low`、`none`、`high` 或 `max`。

当 TOML 显式设置 `temperature`（包括 `"temperature": 0`）时，OpenAI、Atlas Cloud、Cheaper Inference、Eden AI、LiteLLM、Runcrate 和 Standard Compute 会发送它。TOML 省略 `temperature` 时，这些提供商会省略该键。其他提供商仍然会省略零温度。

`params.cache_enabled` 省略时默认为 `true`；显式设为 `true` 或 `false` 可选择 Axe 是否使用适用的缓存提示。每次运行都使用自己的智能体定义，因此子智能体不会继承父级的选择。OpenAI Chat 的缓存由提供商管理且自动生效；把它设为 `false` 不会禁用它。

对 Anthropic Messages 而言，启用的提示会把系统提示和之前按顺序排列的工具标记为静态前缀。如果系统提示为空，则标记最后一个工具；如果两者都为空，Axe 不添加断点。对话消息（包括任务与子智能体上下文）位于该断点之外。是否命中取决于提供商和模型的限制以及缓存可用性；提示不保证命中，也不保证省钱。

对 Bedrock Converse 而言，启用的提示会在系统文本之后、以及按顺序排列的工具规格之后（各自存在时）分别添加默认检查点；空的静态输入不添加检查点。工具 schema 的必填名称顺序稳定，变化的对话消息位于这些静态前缀之外。AWS 的模型、API、区域和路由决定是否支持、检查点数量上限、最小前缀长度和 TTL；较短的前缀可能不会被缓存。缓存读取和写入是提供商报告的计数，不是命中或省钱的证明。当前资格规则请参见 [AWS 提示缓存指南](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)。

缓存计数只是本次智能体运行的提供商报告。使用 `--verbose` 且没有 token 预算时，`Cache:` 行只显示非零计数，例如 `Cache:    120 read, 40 written` 或 `Cache:    120 read`；有预算时则始终显示两个计数，包括零。`--json` 会把同样的累计计数报告为 `cache_read_tokens` 和 `cache_write_tokens`，为零时省略。嵌套运行的计数留在该嵌套运行内部，不会传给父级。Axe 报告 Anthropic 和 Bedrock 的缓存读取与写入，以及 OpenAI Chat 的缓存读取。计数不是命中或省钱的证明。

#### 可选的缓存探测

想自己观察缓存行为，可以用相同的系统提示和工具、不同的任务，把同一个智能体运行两次，使用 `--verbose` 或 `--json`，然后比较计数。每次运行都会用你自己的凭据产生付费的提供商调用。结果是某一时点的，取决于模型、区域和提供商限制；计数为零不能证明缓存被禁用或不支持。记录结果时不要包含 API key 或其他机密。

### 重试

智能体可以对 LLM 提供商的瞬时错误重试——速率限制（429）、服务器错误（5xx）和超时。重试是选择加入的，默认关闭。

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `max_retries` | 0 | 初始请求之后的重试次数。0 表示禁用重试。 |
| `backoff` | `"exponential"` | 策略：`"exponential"`（带抖动）、`"linear"` 或 `"fixed"` |
| `initial_delay_ms` | 500 | 第一次重试前的基础延迟，毫秒 |
| `max_delay_ms` | 30000 | 延迟上限，毫秒 |

只重试瞬时错误。认证错误（401/403）和错误请求（400）从不重试。启用 `--verbose` 时，每次重试都会记录到 stderr。`--json` 信封包含 `retry_attempts` 字段，便于观测。

### 输出白名单

使用 `url_fetch` 或 `web_search` 的智能体可以通过 `allowed_hosts` 字段限制到特定主机名：

```
allowed_hosts = ["api.example.com", "docs.example.com"]
```

| 行为 | 细节 |
| --- | --- |
| 为空或缺失 | 允许所有公共主机名 |
| 非空列表 | 只允许精确匹配的主机名（不区分大小写，不支持通配子域） |
| 私有 IP | 无论白名单如何始终阻断——loopback、link-local、RFC 1918、CGNAT、IPv6 私有地址 |
| 重定向 | 每个重定向目标都会重新按白名单和私有 IP 检查进行验证 |
| 子智能体 | 继承父级的 `allowed_hosts`，除非子智能体 TOML 显式设置了自己的 |

### token 预算

限制单次运行的累计 token 用量（输入 + 输出，跨所有轮次和子智能体调用）：

```
[budget]
max_tokens = 50000   # 0 = unlimited (default)
```

或者通过参数覆盖：

```
axe run my-agent --max-tokens 10000
```

当参数设为大于零的值时，它优先于 TOML。

超出预算时，当前响应会返回，但不再执行后续工具调用。进程以**退出码 4**退出。超预算的运行不会追加记忆。

使用 `--verbose` 时，每轮的累计用量都会记录到 stderr。使用 `--json` 时，输出信封包含 `budget_max_tokens`、`budget_used_tokens` 和 `budget_exceeded` 字段（不限制时省略）。

### 响应格式

通过 `[params]` 段把 LLM 输出约束为特定格式。OpenAI、Atlas Cloud、Cheaper Inference、Eden AI、LiteLLM、Ollama、OpenRouter、Runcrate 和 Standard Compute 提供商会转发该设置；其他提供商忽略它。对于网关，支持情况取决于所选模型和后端。

```
# String shorthand
[params]
response_format = "json_object"

# Table form (required for json_schema)
[params.response_format]
type = "json_schema"
[params.response_format.schema]
name = "my_schema"
type = "object"
```

| 类型 | 说明 |
| --- | --- |
| `text` | 默认的自由文本输出 |
| `json_object` | 合法的 JSON 对象（由提供商在解码时强制） |
| `json_schema` | 符合所给 schema 的 JSON；需要 `[params.response_format.schema]` |

## 工具

智能体可以使用内置工具与文件系统交互、执行命令。启用工具后，智能体进入对话循环——LLM 可以发起工具调用、接收结果并继续推理，最多 `max_turns` 轮（默认 50）。

### 内置工具

| 工具 | 说明 |
| --- | --- |
| `list_directory` | 列出相对于工作目录的目录内容 |
| `read_file` | 读取文件内容，输出带行号，可选分页（offset/limit） |
| `write_file` | 创建或覆盖文件，按需创建父目录 |
| `edit_file` | 在文件中查找并替换精确文本，可选全部替换模式 |
| `run_command` | 通过 `sh -c` 执行 shell 命令，返回合并后的输出 |
| `url_fetch` | 抓取 URL 内容，去除 HTML 标签并截断 |
| `web_search` | 搜索网页并返回结果 |
| `call_agent` | 把任务委派给子智能体（由 `sub_agents` 控制，而非 `tools`） |

把工具加入智能体的 `tools` 字段即可启用：

```
tools = ["read_file", "list_directory", "run_command"]
```

`call_agent` 工具不在 `tools` 中列出——当配置了 `sub_agents` 且未达到深度限制时，它会自动可用。

### 路径安全

所有文件工具（`list_directory`、`read_file`、`write_file`、`edit_file`）都被沙箱限制在智能体的工作目录内。绝对路径、`..` 穿越和符号链接逃逸都会被拒绝。

### 并行执行

当 LLM 在单轮中返回多个工具调用时，它们默认并发执行。这同时适用于内置工具和子智能体调用。可在 `[sub_agents_config]` 中用 `parallel = false` 禁用。

### MCP 工具

智能体可以使用外部 [MCP](https://modelcontextprotocol.io/) 服务器的工具。在智能体 TOML 中用 `[[mcp_servers]]` 声明服务器：

```
[[mcp_servers]]
name = "my-tools"
url = "https://my-mcp-server.example.com/sse"
transport = "sse"
headers = { Authorization = "Bearer ${MY_TOKEN}" }
```

启动时，axe 连接每个声明的服务器，通过 `tools/list` 发现可用工具，并把它们和内置工具一起提供给 LLM。

| 字段 | 是否必需 | 说明 |
| --- | --- | --- |
| `name` | 是 | 服务器的可读标识 |
| `url` | 是 | MCP 服务器端点 URL |
| `transport` | 是 | `"sse"` 或 `"streamable-http"` |
| `headers` | 否 | HTTP 头；支持 `${ENV_VAR}` 插值 |

MCP 工具完全由 `[[mcp_servers]]` 控制——它们不在 `tools` 字段中列出。如果 MCP 工具与已启用的内置工具同名，内置工具优先。

## 技能

技能是可复用的指令集，为智能体提供领域特定的知识和工作流。它们定义为遵循社区 SKILL.md 格式的 `SKILL.md` 文件。

### 技能解析

智能体 TOML 中的 `skill` 字段按以下顺序解析：

1. **绝对路径**——原样使用（例如 `/home/user/skills/SKILL.md`）

2. **相对于配置目录**——例如 `skills/code-review/SKILL.md` 解析为 `$XDG_CONFIG_HOME/axe/skills/code-review/SKILL.md`

3. **裸名称**——例如 `code-review` 解析为 `$XDG_CONFIG_HOME/axe/skills/code-review/SKILL.md`

### 脚本路径

技能经常引用辅助脚本。由于 `run_command` 在智能体的 `workdir` 中执行（不是技能目录），**SKILL.md 中的脚本路径必须是绝对路径**。相对路径会失败，因为脚本不在智能体的工作目录中。

```
# Correct — absolute path
/home/user/.config/axe/skills/my-skill/scripts/fetch.sh <args>

# Wrong — relative path won't resolve from the agent's workdir
scripts/fetch.sh <args>
```

### 目录结构

```
$XDG_CONFIG_HOME/axe/
├── config.toml
├── agents/
│   └── my-agent.toml
└── skills/
    └── my-skill/
        ├── SKILL.md
        └── scripts/
            └── fetch.sh
```

## 本地智能体目录

默认情况下，智能体从 `$XDG_CONFIG_HOME/axe/agents/` 加载。Axe 也支持项目本地的智能体目录，用于按仓库定义智能体。

### 自动发现

如果 `<cwd>/axe/agents/` 存在，axe 会在全局配置目录之前搜索它。与全局智能体同名的本地智能体会遮蔽全局的那个。

```
my-project/
└── axe/
    └── agents/
        └── my-agent.toml   ← found automatically
```

### 显式覆盖

用 `--agents-dir` 指向任意目录：

```
axe run my-agent --agents-dir ./custom/agents
```

该参数在所有命令上可用：`run`、`agents list`、`agents show`、`agents init`、`agents edit` 和 `gc`。

### 解析顺序

1. `--agents-dir`（如果提供）

2. `<cwd>/axe/agents/`（自动发现）

3. `$XDG_CONFIG_HOME/axe/agents/`（全局兜底）

第一个包含匹配的 `<name>.toml` 的目录胜出。

### 智能脚手架

如果 `<cwd>/axe/agents/` 已存在，`axe agents init <name>` 会写入那里，否则回退到全局配置目录。

## 提供商

| 提供商 | API key 环境变量 | 默认 Base URL |
| --- | --- | --- |
| Anthropic | `ANTHROPIC_API_KEY` | `https://api.anthropic.com` |
| Atlas Cloud | `ATLASCLOUD_API_KEY` | `https://api.atlascloud.ai/v1` |
| Cheaper Inference | `CHEAPER_INFERENCE_API_KEY` | `https://api.cheaperinference.com/v1` |
| Eden AI | `EDENAI_API_KEY` | `https://api.edenai.run/v3` |
| LiteLLM（代理） | `LITELLM_API_KEY` | `http://localhost:4000/v1` |
| OpenAI | `OPENAI_API_KEY` | `https://api.openai.com` |
| Ollama | （无需） | `http://localhost:11434` |
| OpenCode | `OPENCODE_API_KEY` | 可配置 |
| Runcrate | `RUNCRATE_API_KEY` | `https://api.runcrate.ai/v1` |
| Standard Compute | `STANDARDCOMPUTE_API_KEY` | `https://api.stdcmpt.com/v1` |
| AWS Bedrock | （使用 AWS 凭据） | 基于区域 |

**AWS Bedrock 配置：**

主运行和嵌套运行使用相同的 AWS 设置；两者都不使用普通 API key 或 Base URL 覆盖。

- 区域：`AWS_REGION` → `AWS_DEFAULT_REGION` → `AXE_BEDROCK_REGION` → `config.toml` 中的 `[providers.bedrock] region`。区域是必需的，必须是单个小写 DNS 标签（1–63 个小写 ASCII 字母、数字或连字符，首尾不能是连字符）。

- 凭据：完整的 `AWS_ACCESS_KEY_ID` 与 `AWS_SECRET_ACCESS_KEY` 环境变量对优先，可附带 `AWS_SESSION_TOKEN`。否则，Axe 读取 `AWS_SHARED_CREDENTIALS_FILE` 或 `~/.aws/credentials`，选择 `AWS_PROFILE` 或 `default`；该 profile 必须同时包含两个键。这不是完整的 AWS SDK 凭据链。嵌套设置失败时会给出指引，但不会向父级泄露本地凭据文件路径。

- 模型 ID：使用完整的 Bedrock 模型 ID（例如 `bedrock/anthropic.claude-3-5-sonnet-20241022-v2:0`）。

除 Bedrock 之外的提供商，Base URL 可以用 `AXE_<PROVIDER>_BASE_URL` 环境变量或在 `config.toml` 中覆盖。

Atlas Cloud 在智能体 TOML 中使用形如 `atlascloud/qwen/qwen3.8-max` 的模型名。

Cheaper Inference 在智能体 TOML 中使用形如 `cheaperinference/gpt-5.4-mini` 的模型名。

Eden AI 的模型 id 带有上游厂商前缀，例如 `edenai/openai/gpt-4o-mini` 或 `edenai/anthropic/claude-haiku-4-5`。自定义 Eden AI Base URL 要求 HTTPS，`localhost` 和 loopback/私有 IP 字面量除外（用于本地代理）。

Runcrate 在智能体 TOML 中使用形如 `runcrate/deepseek-ai/DeepSeek-V4.1-Flash` 的模型名。

Standard Compute 使用 OpenAI 兼容的 Chat Completions API。把智能体模型设为 `standardcompute/StandardCompute`，每个请求会被路由到最便宜且能处理它的已启用模型，并带自动回退；也可以用 `GET https://api.stdcmpt.com/v1/models` 中的任意 id 固定模型（例如 `standardcompute/<model-id>`）。参见 [https://standardcompute.com](https://standardcompute.com)。

对于 [LiteLLM](https://github.com/BerriAI/litellm) 代理，设置 `LITELLM_API_KEY`（或 `[providers.litellm] api_key`），可选设置 `AXE_LITELLM_BASE_URL`（或 `[providers.litellm] base_url`）。默认 URL 是 `http://localhost:4000/v1`；不带 `/v1` 的 URL 也可以。使用代理的模型名，例如 `litellm/claude-sonnet`。

可用时，运行结果的 JSON `cost` 字段报告的是**最终响应的成本**，而不是带工具调用的运行中此前所有请求的总和。流式传输在没有正的 cost 头时回退到 `usage.cost`。要启用该元数据，请在 **LiteLLM 代理的 YAML 配置**中（不是 Axe 的 `config.toml`）设置：

```
litellm_settings:
  include_cost_in_streaming_usage: true
```

如果代理没有报告有效的成本，JSON 的 `cost` 字段会被省略。

## 许可证

Apache-2.0。见 [LICENSE](https://github.com/jrswab/axe/blob/master/LICENSE)。

---

*译注：原文使用 TOML 作为智能体配置格式；译文中所有配置块、命令与字段名保持原样。*
