# 构建 MCP 客户端

> **原文标题**：Build an MCP client
> **原文地址**：https://modelcontextprotocol.io/tutorials/building-a-client
> **作者**：Model Context Protocol 文档团队
> **发布时间**：未标注（页面随 MCP 规范版本持续更新，本文对应 2026-07-28 版规范）
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Model Context Protocol / Anthropic 所有，本译文仅用于学习与研究

> **译者说明**
>
> 原文以标签页形式提供了 Python、TypeScript、Java、Kotlin、C#、Ruby、Rust 多个语言版本。本译文**只完整翻译 Python 标签页**以及各标签页共享的引言、结尾「下一步」。其余语言版本（TypeScript、Java、Kotlin、C#、Ruby、Rust）未收录，需要时请查阅[原文](https://modelcontextprotocol.io/tutorials/building-a-client)。
>
> 代码保持与原文一致，仅将注释译为中文；变量名、函数名、命令、包名一律保留原文。

---

> 上手构建你自己的客户端，让它能接入所有 MCP 服务器。

在本教程中，你将学习如何构建一个由 LLM 驱动的聊天机器人客户端，它可以连接到 MCP 服务器。

在开始之前，最好先读完[构建 MCP 服务器](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server.md)教程，这样你能理解客户端与服务器之间是如何通信的。

## Python

> 本教程的完整代码可以在[这里](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/mcp-client-python)找到。

### 系统要求

开始之前，请确认你的系统满足以下要求：

* macOS、Windows 或 Linux 电脑
* 已安装最新版本的 Python
* 已安装最新版本的 `uv`
* 必须使用 Python MCP SDK 2.0.0 或更高版本

### 准备环境

首先，用 `uv` 创建一个新的 Python 项目：

```bash macOS/Linux
# 创建项目目录
uv init mcp-client
cd mcp-client

# 创建虚拟环境
uv venv

# 激活虚拟环境
source .venv/bin/activate

# 安装所需依赖
uv add mcp anthropic python-dotenv

# 删除样板文件
rm main.py

# 创建主文件
touch client.py
```

```powershell Windows
# 创建项目目录
uv init mcp-client
cd mcp-client

# 创建虚拟环境
uv venv

# 激活虚拟环境
.venv\Scripts\activate

# 安装所需依赖
uv add mcp anthropic python-dotenv

# 删除样板文件
del main.py

# 创建主文件
new-item client.py
```

### 配置 API 密钥

你需要一个来自 [Anthropic Console](https://console.anthropic.com/settings/keys) 的 Anthropic API 密钥。

创建一个 `.env` 文件来保存它：

```bash
echo "ANTHROPIC_API_KEY=your-api-key-goes-here" > .env
```

把 `.env` 加入 `.gitignore`：

```bash
echo ".env" >> .gitignore
```

> [!WARNING]
>
> 请务必妥善保管你的 `ANTHROPIC_API_KEY`！

### 编写客户端

#### 导入与初始化

首先，设置好导入语句，以及文件其余部分共享的那些配置：

```python
import asyncio
import sys

from mcp import Client, StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp_types import TextContent

from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv()  # 从 .env 加载环境变量

MODEL = "claude-haiku-5-5"
# 除非另有指示，模型会自适应地思考；max_tokens 同时限制思考与回复，
# 所以两边都要留出余量。
MAX_TOKENS = 10000
MAX_TOOL_TURNS = 10
anthropic = Anthropic()
```

`Client` 是你的程序与服务器对话的唯一对象。列出工具、调用某个工具、读取某个资源——这些都是它上面的方法。

#### 管理服务器连接

接下来，我们要判断针对给定的服务器脚本该启动哪个进程：

```python
def server_params(server_script_path: str) -> StdioServerParameters:
    """描述运行 MCP 服务器的子进程

    Args:
        server_script_path: 服务器脚本的路径（.py 或 .js）
    """
    if server_script_path.endswith(".py"):
        command = "python"
    elif server_script_path.endswith(".js"):
        command = "node"
    else:
        raise ValueError("Server script must be a .py or .js file")

    return StdioServerParameters(command=command, args=[server_script_path])
```

`StdioServerParameters` 只是配置，不是连接。`stdio_client()` 把它变成一个 stdio 传输层，而 `Client` 在你进入它的 `async with` 块时打开这个传输层。这两步我们都会在 `main()` 里做。

#### 查询处理逻辑

现在来加核心功能：处理查询并应对工具调用：

```python
async def process_query(client: Client, query: str) -> str:
    """用 Claude 和可用工具处理一次查询"""
    messages = [
        {
            "role": "user",
            "content": query
        }
    ]

    tool_list = await client.list_tools()
    available_tools = [{
        "name": tool.name,
        "description": tool.description,
        "input_schema": tool.input_schema
    } for tool in tool_list.tools]

    final_text = []

    # 第一次调用 Claude API
    response = anthropic.messages.create(
        model=MODEL,
        max_tokens=MAX_TOKENS,
        messages=messages,
        tools=available_tools
    )

    for _ in range(MAX_TOOL_TURNS):
        # 处理响应，收集工具调用
        tool_uses = []
        for content in response.content:
            if content.type == 'text':
                final_text.append(content.text)
            elif content.type == 'tool_use':
                tool_uses.append(content)

        if not tool_uses:
            return "\n".join(final_text)

        tool_results = []
        for tool_use in tool_uses:
            # 执行工具调用
            result = await client.call_tool(tool_use.name, tool_use.input)
            final_text.append(f"[Calling tool {tool_use.name} with args {tool_use.input}]")

            tool_results.append({
                "type": "tool_result",
                "tool_use_id": tool_use.id,
                "content": "\n".join(
                    block.text
                    for block in result.content
                    if isinstance(block, TextContent)
                ),
                "is_error": result.is_error
            })

        # 原样回放助手这一轮，然后在一封用户消息里回应它的全部
        # 工具调用
        messages.append({"role": "assistant", "content": response.content})
        messages.append({"role": "user", "content": tool_results})

        # 取 Claude 的下一次响应
        response = anthropic.messages.create(
            model=MODEL,
            max_tokens=MAX_TOKENS,
            messages=messages,
            tools=available_tools
        )

    # 触到了轮次上限。保留最后一次响应的文本。如果它还在请求更多工具，
    # 说明这些工具没有执行。
    final_text.extend(content.text for content in response.content if content.type == 'text')
    if any(content.type == 'tool_use' for content in response.content):
        final_text.append(f"[Stopped after {MAX_TOOL_TURNS} tool-use turns]")
    return "\n".join(final_text)
```

`call_tool` 返回一个 `CallToolResult`。它的 `content` 是一个块列表，所以在读取 `.text` 之前要先收窄到 `TextContent`。工具里抛出的异常不会在这里抛出：它会把 `is_error` 置位后返回，把这个标志继续传给 Claude，Claude 就能读到信息并换个办法再试。

每一轮都会把 Claude 返回的助手消息原样回放（包括思考块），并在一封用户消息里回应这一轮的所有 `tool_use` 块。只要这两者对不上，Messages API 就会拒绝这段对话。每次调用都带上 `tools`，Claude 才能持续调用工具；循环会一直跑到 Claude 在不调用工具的情况下给出回答，或者达到 `MAX_TOOL_TURNS`——此时客户端会说明它已停止。

#### 交互式聊天界面

现在加聊天循环：

```python
async def chat_loop(client: Client) -> None:
    """运行交互式聊天循环"""
    print("\nMCP Client Started!")
    print("Type your queries or 'quit' to exit.")

    while True:
        try:
            query = (await asyncio.to_thread(input, "\nQuery: ")).strip()
        except EOFError:
            break

        if query.lower() == 'quit':
            break

        try:
            response = await process_query(client, query)
            print("\n" + response)
        except Exception as e:
            print(f"\nError: {e}")
```

`input()` 是阻塞的，所以它跑在工作线程上。这样你输入的时候，事件循环仍能空出来照看连接。

#### 主入口

最后加上主执行逻辑：

```python
async def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: uv run client.py <path_to_server_script>")
        sys.exit(1)

    async with Client(stdio_client(server_params(sys.argv[1]))) as client:
        tool_list = await client.list_tools()
        tool_names = [tool.name for tool in tool_list.tools]
        print("\nConnected to server with tools:", tool_names)

        await chat_loop(client)


if __name__ == "__main__":
    asyncio.run(main())
```

那个 `async with` 就是整个连接生命周期。进入时启动服务器并与它商定协议版本；离开时断开连接并关掉子进程。没有任何东西需要你手动关闭。

完整的 `client.py` 文件可以在[这里](https://github.com/modelcontextprotocol/quickstart-resources/blob/main/mcp-client-python/client.py)找到。

### 关键组件解析

#### 1. 客户端初始化

* 一个 `Client` 承载整条连接，`async with` 就是它的全部生命周期
* 没有 connect/close 成对调用，事后也不需要清理
* 配置 Anthropic 客户端，用于与 Claude 交互

#### 2. 服务器连接

* 同时支持 Python 和 Node.js 服务器
* 校验服务器脚本类型
* 把服务器作为子进程启动，并通过 stdio 与它通信
* 连接建立后列出可用工具

#### 3. 查询处理

* 每次查询都开启一段新对话
* 处理 Claude 的响应和工具调用
* 执行一轮中的每个工具调用，然后在一封消息里统一回应
* 只要 Claude 还在请求工具就持续循环，上限为 `MAX_TOOL_TURNS`
* 把结果拼成一段连贯的回复

#### 4. 交互界面

* 提供简单的命令行界面
* 处理用户输入并展示响应
* 包含基本的错误处理
* 支持优雅退出

#### 5. 资源管理

* 离开 `async with` 块即断开连接并关闭服务器子进程
* 查询失败会被报告出来，但不会结束会话
* 输入 `quit` 或关闭标准输入即可干净退出

### 常见定制点

1. **工具处理**
   * 修改 `process_query()` 以处理特定类型的工具
   * 调整 `MAX_TOOL_TURNS`，允许每次查询进行更多或更少的工具调用轮次
   * 为工具调用添加自定义错误处理
   * 实现针对具体工具的响应格式化
2. **响应处理**
   * 自定义工具结果的格式化方式
   * 添加响应过滤或转换
   * 实现自定义日志
3. **用户界面**
   * 增加 GUI 或 Web 界面
   * 实现更丰富的控制台输出
   * 添加命令历史或自动补全

### 运行客户端

要配合任意 MCP 服务器运行客户端：

```bash
uv run client.py path/to/server.py # python 服务器
uv run client.py path/to/build/index.js # node 服务器
```

> [!NOTE]
>
> 如果你是在继续[服务器快速入门里的天气教程](https://github.com/modelcontextprotocol/quickstart-resources/tree/main/weather-server-python)，你的命令大概会是这样：`uv run client.py .../quickstart-resources/weather-server-python/weather.py`

客户端将会：

1. 连接到指定的服务器
2. 列出可用工具
3. 启动一个交互式聊天会话，你可以：
   * 输入查询
   * 看到工具的执行过程
   * 得到 Claude 的响应

下面是连接到服务器快速入门里的天气服务器时，应该看到的样子：

![Python MCP 客户端在命令行中与 Claude 交互的示例截图](https://mintcdn.com/mcp/4ZXF1PrDkEaJvXpn/images/client-claude-cli-python.png?fit=max&auto=format&n=4ZXF1PrDkEaJvXpn&q=85&s=686d6e0ae7c54f807827db111eaed7d4)

### 工作原理

当你提交一次查询时：

1. 客户端从服务器获取可用工具列表
2. 你的查询连同工具描述一起发送给 Claude
3. Claude 决定要使用哪些工具（如果有的话）
4. 客户端通过服务器执行所有被请求的工具调用
5. 结果回传给 Claude；只要 Claude 还在请求工具，第 3 到第 5 步就重复，直到达到 `MAX_TOOL_TURNS`
6. Claude 给出自然语言回复
7. 回复展示给你

### 最佳实践

1. **错误处理**
   * 检查 `result.is_error`，而不是指望失败的工具抛异常
   * 给工具循环设置上限，这样即使查询始终无法收敛也能返回
   * 提供有意义的错误信息
   * 妥善处理连接问题
2. **资源管理**
   * 让 `async with` 块负责连接的生命周期
   * 在需要服务器期间保持连接打开
   * 处理服务器断开的情况
3. **安全**
   * 把 API 密钥安全地存放在 `.env` 中
   * 校验服务器响应
   * 谨慎对待工具权限
4. **工具名称**
   * 工具名称可以按[此处](https://modelcontextprotocol.io/specification/2026-07-28/server/tools.md#tool-names)规定的格式进行校验
   * 如果工具名称符合规定格式，MCP 客户端就不应让它校验失败

### 疑难排查

#### 服务器路径问题

* 再确认一遍服务器脚本的路径是否正确
* 相对路径不生效时改用绝对路径
* Windows 用户请确保路径中使用正斜杠（/）或转义的反斜杠（\\）
* 确认服务器文件扩展名正确（Python 用 .py，Node.js 用 .js）

正确用法的示例：

```bash
# 相对路径
uv run client.py ./server/weather.py

# 绝对路径
uv run client.py /Users/username/projects/mcp-server/weather.py

# Windows 路径（两种格式都可以）
uv run client.py C:/projects/mcp-server/weather.py
uv run client.py C:\\projects\\mcp-server\\weather.py
```

#### 响应耗时

* 第一次响应最长可能需要 30 秒
* 这是正常现象，在此期间会：
  * 初始化服务器
  * 由 Claude 处理查询
  * 执行工具
* 后续响应通常更快
* 在最初的等待期间不要中断进程

#### 常见错误信息

如果你看到：

* `FileNotFoundError`：确认命令（`python`、`node`）可用
* `Connection closed`：检查服务器路径，并直接运行服务器命令看它能否启动
* `Tool execution failed`：确认工具所需的环境变量已设置
* `Timeout error`：考虑调大 `Client` 上的 `read_timeout_seconds`

## 下一步

> **示例服务器**
>
> 看看我们的官方 MCP 服务器与实现合集：[https://modelcontextprotocol.io/examples](https://modelcontextprotocol.io/examples.md)

---

*译注：本文档站点的 Python 标签页在原文中即为上述完整内容。原文各语言标签页在代码组织上略有差异（例如 TypeScript 版用 `MCPClient` 类封装连接，Kotlin 版额外解释了从 MCP 协议版本 2025-11-25 的兼容性限制），这些内容本译文未收录。*
