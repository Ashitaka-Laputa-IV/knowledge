# 拆解 Codex 的智能体循环

> **原文标题**：Unrolling the Codex agent loop
> **原文地址**：https://openai.com/index/unrolling-the-codex-agent-loop/
> **作者**：Michael Bolin（OpenAI 技术团队成员）
> **发布时间**：2026-01-23
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 OpenAI 所有，本译文仅用于学习与研究

---

[Codex CLI](https://developers.openai.com/codex/cli) 是我们跨平台的本地软件智能体，目标是在你的机器上安全、高效地运行，同时产出高质量、可靠的软件改动。自从[四月份首次发布 CLI](https://openai.com/index/introducing-o3-and-o4-mini/) 以来，我们对于如何构建一个世界级软件智能体积累了大量的认知。为了把这些洞见摊开来讲，这是系列文章的第一篇，我们会探讨 Codex 工作方式的各个方面，以及来之不易的经验教训。（如果你想更细颗粒度地了解 Codex CLI 是如何构建的，可以看我们的开源仓库 [https://github.com/openai/codex](https://github.com/openai/codex)。我们设计决策的许多细节都留存在 GitHub issue 和拉取请求里，想深入了解可以去翻。）

作为开篇，我们聚焦*智能体循环*（agent loop）——它是 Codex CLI 的核心逻辑，负责编排用户、模型，以及模型为完成有意义的软件工作而调用的工具之间的交互。我们希望这篇文章能让你清楚看到，我们的智能体（也就是「harness」）在利用 LLM 时扮演什么角色。

在深入之前，先澄清一下术语：在 OpenAI，「Codex」涵盖一整套软件智能体产品，包括 Codex CLI、Codex Cloud 和 Codex VS Code 扩展。本文聚焦 Codex 的 *harness*，它提供支撑所有 Codex 体验的核心智能体循环与执行逻辑，并通过 Codex CLI 呈现出来。为方便起见，下文会交替使用「Codex」和「Codex CLI」。

## 智能体循环

每个 AI 智能体的核心都叫「智能体循环」。智能体循环的一个简化示意是这样的：

![题为「智能体循环」的示意图，展示 AI 系统如何处理用户请求、调用工具、观察结果、更新计划并返回输出。箭头连接用户输入、模型推理、工具动作和最终回复等步骤。](https://images.ctfassets.net/kftzwdyauwt9/6eFpyKRVVEF6nNnKv7Tp1o/557f226a1f0e9c704af62a5c842a3037/oai_Unrolling_the_Codex_agent_loop_Agent_loop_desktop-light.svg?w=3840&q=90)

一开始，智能体接收来自用户的*输入*，把它纳入自己为模型准备的一组文本指令，这组指令称为*提示词*（prompt）。

下一步是查询模型：把指令发过去，要求它生成回复，这个过程称为*推理*（inference）。推理期间，文本提示词首先被翻译成一串输入 [token](https://platform.openai.com/docs/concepts#tokens)——也就是索引模型词表的整数。这些 token 随后被用来对模型采样，产生一串新的输出 token。

输出 token 再被翻译回文本，成为模型的回复。因为 token 是增量产生的，这个翻译过程可以和模型运行同时进行，这就是为什么许多基于 LLM 的应用会显示流式输出。在实践中，推理通常封装在一个以文本为操作对象的 API 后面，把分词细节抽象掉。

作为推理步骤的结果，模型要么 (1) 对用户最初的输入给出最终回复，要么 (2) 请求一次*工具调用*，由智能体去执行（例如「运行 `ls` 并报告输出」）。在 (2) 的情况下，智能体执行这次工具调用，把它的输出追加到原始提示词后面。这个输出被用来构造新的输入，用于再次查询模型；智能体于是能把新信息纳入考虑，再试一次。

这个过程重复进行，直到模型不再发出工具调用，而是给用户产出消息（在 OpenAI 的模型里称为*助手消息*，assistant message）。很多情况下这条消息直接回答了用户最初的请求，但也可能是对用户的追问。

因为智能体可以执行修改本地环境的工具调用，它的「输出」并不局限于助手消息。很多时候，软件智能体的主要输出是它在你机器上写下或修改的代码。尽管如此，每一轮总是以一条助手消息结束——比如「你要的 `architecture.md` 我已经加好了」——它标志着智能体循环进入终止状态。从智能体的角度看，工作完成了，控制权交还给用户。

从*用户输入*到*智能体回复*的这一段旅程（即图中所示）称为一次对话*轮次*（turn，在 Codex 中是一个*线程*，thread）。不过这一次*对话轮次*里可以包含**模型推理**与**工具调用**之间的多次迭代。你每次在已有对话里发一条新消息，对话历史都会被纳入新一轮的提示词，其中包含之前各轮的消息与工具调用：

![题为「多轮智能体循环」的示意图，展示 AI 智能体如何迭代地接收用户输入、生成动作、查询工具、更新状态并返回结果。图中包含标注步骤、箭头，以及说明智能体推理周期的工具输出示例。](https://images.ctfassets.net/kftzwdyauwt9/67Y5AbWYQzVzoHA0ncwx6X/08404ec338d7c29e8bc0cc662172e4b0/oai_Unrolling_the_Codex_agent_loop_Multi-turn_agent_loop_desktop-light.svg?w=3840&q=90)

这意味着，随着对话增长，用于采样模型的提示词长度也在增长。这个长度很关键，因为每个模型都有一个*上下文窗口*，即单次推理调用可用的最大 token 数。注意这个窗口同时包含输入 token *和*输出 token。可以想象，智能体在一轮里可能决定发起数百次工具调用，从而耗尽上下文窗口。正因如此，*上下文窗口管理*是智能体的众多职责之一。下面我们就深入看看 Codex 是如何运行智能体循环的。

## 模型推理

Codex CLI 向 [Responses API](https://platform.openai.com/docs/api-reference/responses) 发送 HTTP 请求来执行模型推理。接下来我们会考察信息如何在 Codex 中流动——它借助 Responses API 驱动智能体循环。

Codex CLI 使用的 Responses API 端点[可配置](https://developers.openai.com/codex/config-advanced#custom-model-providers)，因此可以配合任何[实现了 Responses API](https://www.openresponses.org) 的端点使用：

- [使用 ChatGPT 登录](https://github.com/openai/codex/blob/d886a8646cb8d3671c3029d08ae8f13fa6536899/codex-rs/core/src/model_provider_info.rs#L141)运行 Codex CLI 时，端点为 `https://chatgpt.com/backend-api/codex/responses`

- [使用 API key 认证](https://github.com/openai/codex/blob/d886a8646cb8d3671c3029d08ae8f13fa6536899/codex-rs/core/src/model_provider_info.rs#L143)并搭配 OpenAI 托管的模型时，端点为 `https://api.openai.com/v1/responses`

- 以 `--oss` 运行 Codex CLI，用 [ollama 0.13.4+](https://github.com/openai/codex/pull/8798) 或 [LM Studio 0.3.39+](https://lmstudio.ai/blog/openresponses) 驱动 [gpt-oss](https://openai.com/index/introducing-gpt-oss/) 时，默认使用运行在你本机的 `http://localhost:11434/v1/responses`

- Codex CLI 也可以配合 Azure 等云厂商托管的 Responses API 使用

我们来看看 Codex 是如何为对话中的第一次推理调用构造提示词的。

### 构造初始提示词

作为终端用户，你查询 Responses API 时，并不是逐字指定用于采样模型的提示词。你指定的是若干种输入类型，由 Responses API 服务端决定如何把这些信息组织成模型设计上要消费的提示词。你可以把提示词理解成「一个条目列表」；本节会解释你的查询如何被转换成这个列表。

在初始提示词里，列表中的每个条目都关联一个角色（role）。`role` 表示关联内容应获得多大权重，取值（按优先级从高到低）为：`system`、`developer`、`user`、`assistant`。

[Responses API](https://platform.openai.com/docs/api-reference/responses/create) 接收一个包含许多参数的 JSON 负载。我们重点看这三个：

- [`instructions`](https://platform.openai.com/docs/api-reference/responses/create#responses_create-instructions)：插入模型上下文的 system（或 developer）消息

- [`tools`](https://platform.openai.com/docs/api-reference/responses/create#responses_create-tools)：模型在生成回复期间可以调用的工具列表

- [`input`](https://platform.openai.com/docs/api-reference/responses/create#responses_create-input)：给模型的文本、图像或文件输入列表

在 Codex 中，如果 `~/.codex/config.toml` 里指定了 [`model_instructions_file`](https://github.com/openai/codex/blob/338f2d634b2360ef3c899cac7e61a22c6b49c94f/codex-rs/core/src/config/mod.rs#L1474-L1483)，`instructions` 字段就从那里读取；否则使用[与该模型关联的 `base_instructions`](https://github.com/openai/codex/blob/338f2d634b2360ef3c899cac7e61a22c6b49c94f/codex-rs/core/src/codex.rs#L279-L288)。模型专属的指令存放在 Codex 仓库中，并被打包进 CLI（例如 [`gpt-5.2-codex_prompt.md`](https://github.com/openai/codex/blob/e958d0337e98f6398771917867d7de689dab3b7a/codex-rs/core/gpt-5.2-codex_prompt.md)）。

`tools` 字段是一个工具定义列表，遵循 Responses API 定义的 schema。对 Codex 来说，它包括 Codex CLI 提供的工具、Responses API 提供并应让 Codex 可用的工具，以及用户提供的工具——通常通过 MCP 服务器：

```js
[
  // Codex's default shell tool for spawning new processes locally.
  {
    "type": "function",
    "name": "shell",
    "description": "Runs a shell command and returns its output...",
    "strict": false,
    "parameters": {
      "type": "object",
      "properties": {
        "command": {"type": "array", "description": "The command to execute", ...},
        "workdir": {"description": "The working directory...", ...},
        "timeout_ms": {"description": "The timeout for the command...", ...},
        ...
      },
      "required": ["command"],
    }
  }

  // Codex's built-in plan tool.
  {
    "type": "function",
    "name": "update_plan",
    "description": "Updates the task plan...",
    "strict": false,
    "parameters": {
      "type": "object",
      "properties": {"plan":..., "explanation":...},
      "required": ["plan"]
    }
  },

  // Web search tool provided by the Responses API.
  {
    "type": "web_search",
    "external_web_access": false
  },

  // MCP server for getting weather as configured in the
  // user's ~/.codex/config.toml.
  {
    "type": "function",
    "name": "mcp__weather__get-forecast",
    "description": "Get weather alerts for a US state",
    "strict": false,
    "parameters": {
      "type": "object",
      "properties": {"latitude": {...}, "longitude": {...}},
      "required": ["latitude", "longitude"]
    }
  }
]
```

最后，JSON 负载的 `input` 字段是一个条目列表。Codex 在加入用户消息之前，会[插入以下条目](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L1387-L1415)：

1\. 一条 `role=developer` 的消息，描述沙箱——它*只对 Codex 提供的* `shell` *工具生效*，也就是 `tools` 部分定义的那个。换句话说，其他工具，比如 MCP 服务器提供的工具，不受 Codex 的沙箱约束，需要自己执行自己的护栏。

这条消息由模板生成，关键内容来自打包在 Codex CLI 里的 Markdown 片段，例如 [`workspace_write.md`](https://github.com/openai/codex/blob/1fc72c647fd52e3e73d4309c3b568d4d5fe012b5/codex-rs/protocol/src/prompts/permissions/sandbox_mode/workspace_write.md) 和 [`on_request.md`](https://github.com/openai/codex/blob/1fc72c647fd52e3e73d4309c3b568d4d5fe012b5/codex-rs/protocol/src/prompts/permissions/approval_policy/on_request.md)：

```text
<permissions instructions>
  - description of the sandbox explaining file permissions and network access
  - instructions for when to ask the user for permissions to run a shell command
  - list of folders writable by Codex, if any
</permissions instructions>
```

2\.（可选）一条 `role=developer` 的消息，内容是从用户的 `config.toml` 文件读取的 `developer_instructions` 值。

3\.（可选）一条 `role=user` 的消息，内容是「用户指令」。它并非来自单一文件，而是[从多个来源汇总](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/project_doc.rs#L37-L42)而来。一般而言，越具体的指令出现得越靠后：

- `$CODEX_HOME` 下 `AGENTS.override.md` 和 `AGENTS.md` 的内容

- 从 `cwd` 的 Git/项目根目录（如果存在）逐级向上到 `cwd` 本身，在每个文件夹中查找并加入 `AGENTS.override.md`、`AGENTS.md`，或 `config.toml` 中 `project_doc_fallback_filenames` 指定的任何文件名（受默认 32 KiB 的上限约束）

- 如果配置了任何 [skills](https://developers.openai.com/codex/skills/)：

  - 一段关于 skills 的简短前言

  - 每个 skill 的 [skill 元数据](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/skills/model.rs#L6-L13)

  - 一节关于[如何使用 skills](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/skills/render.rs#L20) 的内容

4\. 一条 `role=user` 的消息，描述智能体当前运行的本地环境。它[指定当前工作目录和用户的 shell](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/environment_context.rs#L51-L71)：

```text
<environment_context>
  <cwd>/Users/mbolin/code/codex5</cwd>
  <shell>zsh</shell>
</environment_context>
```

一旦 Codex 完成上述所有计算、初始化好 `input`，它就追加用户消息来开启对话。

前面的例子关注的是每条消息的内容，但要注意 `input` 里的每个元素都是一个 JSON 对象，包含 `type`、[`role`](https://www.reddit.com/r/OpenAI/comments/1hgxcgi/what_is_the_purpose_of_the_new_developer_role_in/) 和 `content`，如下所示：

```js
{
  "type": "message",
  "role": "user",
  "content": [
    {
      "type": "input_text",
      "text": "Add an architecture diagram to the README.md"
    }
  ]
}
```

Codex 构造完要发给 Responses API 的完整 JSON 负载后，就发出 HTTP POST 请求，`Authorization` 头取决于 `~/.codex/config.toml` 中 Responses API 端点的配置方式（如果指定了额外的 HTTP 头和查询参数，也会一并加上）。

当 OpenAI 的 Responses API 服务端收到请求时，它会用这些 JSON 按如下方式推导出给模型的提示词（需要说明的是，自定义实现的 Responses API 可能做出不同选择）：

![快照示意图，展示 AI 智能体循环中的一步。用户请求进入模型，模型产出一个思考、一个带工具名的动作，以及一个工具输入。图中高亮了这个在工具被调用之前的中间推理步骤。](https://images.ctfassets.net/kftzwdyauwt9/6CSnMeSFYZBLfSYRTUD7ez/13a686c9ff4ccde76e3a85df0d994c12/oai_Unrolling_the_Codex_agent_loop_Snapshot_1_desktop-light.svg?w=3840&q=90)

如你所见，提示词中前三个条目的顺序由服务端决定，而不是客户端。不过在这三个条目中，只有*系统消息*的内容也由服务端控制，因为 `tools` 和 `instructions` 是由客户端决定的。它们之后紧接着的是 JSON 负载里的 `input`，共同构成完整提示词。

现在提示词就绪，可以采样模型了。

### 第一轮

这个发往 Responses API 的 HTTP 请求启动了 Codex 中对话的第一「轮」。服务端回复一个 Server-Sent Events（[SSE](https://en.wikipedia.org/wiki/Server-sent_events)）流。每个事件的 `data` 是一个 JSON 负载，其 `"type"` 以 `"response"` 开头，可能像这样（完整的事件列表见我们的 [API 文档](https://platform.openai.com/docs/api-reference/responses-streaming)）：

```text
data: {"type":"response.reasoning_summary_text.delta","delta":"ah ", ...}
data: {"type":"response.reasoning_summary_text.delta","delta":"ha!", ...}
data: {"type":"response.reasoning_summary_text.done", "item_id":...}
data: {"type":"response.output_item.added", "item":{...}}
data: {"type":"response.output_text.delta", "delta":"forty-", ...}
data: {"type":"response.output_text.delta", "delta":"two!", ...}
data: {"type":"response.completed","response":{...}}
```

Codex [消费这个事件流](https://github.com/openai/codex/blob/2a68b74b9bf16b64e285495c1b149d7d6ac8bdf4/codex-rs/codex-api/src/sse/responses.rs#L334-L342)，并把它们重新发布为内部事件对象，供客户端使用。像 `response.output_text.delta` 这样的事件用于支持 UI 中的流式显示，而像 `response.output_item.added` 这样的事件则被转换成对象，追加到后续 Responses API 调用的 `input` 中。

假设第一次 Responses API 请求包含两个 `response.output_item.done` 事件：一个 `type=reasoning`，一个 `type=function_call`。当我们带着工具调用的结果再次查询模型时，这些事件必须以 JSON 的形式出现在 `input` 字段中：

```js
[
  /* ... original 5 items from the input array ... */
  {
    "type": "reasoning",
    "summary": [
      "type": "summary_text",
      "text": "**Adding an architecture diagram for README.md**\n\nI need to..."
    ],
    "encrypted_content": "gAAAAABpaDWNMxMeLw..."
  },
  {
    "type": "function_call",
    "name": "shell",
    "arguments": "{\"command\":\"cat README.md\",\"workdir\":\"/Users/mbolin/code/codex5\"}",
    "call_id": "call_8675309..."
  },
  {
    "type": "function_call_output",
    "call_id": "call_8675309...",
    "output": "<p align=\"center\"><code>npm i -g @openai/codex</code>..."
  }
]
```

作为后续查询的一部分，用于采样模型的提示词会变成这样：

![标注为「快照 2」的示意图，展示工具调用之后的 AI 智能体。模型收到一个工具观察结果，并产生新的思考与动作。箭头连接输入、观察与输出，说明智能体如何迭代其推理循环。](https://images.ctfassets.net/kftzwdyauwt9/1DzRt8bt6pC273urRPUVs1/716e333051c8839cffa2f4109d94661e/oai_EngBlog_Unrolling_the_Codex_agent_loop_Snapshot_2_desktop-light.svg?w=3840&q=90)

特别要注意，旧提示词是新提示词的*精确前缀*。这是有意为之，因为这样能让后续请求高效得多，使我们得以利用*提示词缓存*（下一节谈性能时会讨论）。

回到最初那张智能体循环示意图，可以看到推理与工具调用之间可能有很多次迭代。提示词可能持续增长，直到我们最终收到一条助手消息，标志着这一轮结束：

```text
data: {"type":"response.output_text.done","text": "I added a diagram to explain...", ...}
data: {"type":"response.completed","response":{...}}
```

在 Codex CLI 中，我们把助手消息展示给用户，并把焦点放到输入框，提示现在轮到用户继续对话。如果用户回复，上一轮的助手消息和用户的新消息都必须追加到 Responses API 请求的 `input` 中，以开启新的一轮：

```js
[
  /* ... all items from the last Responses API request ... */
  {
    "type": "message",
    "role": "assistant",
    "content": [
      {
        "type": "output_text",
        "text": "I added a diagram to explain the client/server architecture."
      }
    ]
  },
  {
    "type": "message",
    "role": "user",
    "content": [
      {
        "type": "input_text",
        "text": "That's not bad, but the diagram is missing the bike shed."
      }
    ]
  }
]
```

同样，因为我们在延续一段对话，发给 Responses API 的 `input` 长度会不断增加：

![标注为「快照 3」的示意图，展示 AI 智能体循环的最后阶段。收到工具结果后，模型产生一个收尾的思考，并把最终答案返回给用户。箭头说明从工具输出到完成回复的过渡。](https://images.ctfassets.net/kftzwdyauwt9/29dQVXimfduA5GoUR6uWhe/eb25359d27a683352878fe78c6d3e27b/oai_EngBlog_Unrolling_the_Codex_agent_loop_Snapshot_3_desktop-light.svg?w=3840&q=90)

我们来看看这个不断增长的提示词对性能意味着什么。

### 性能考量

你可能会问：「等等，随着对话进行，智能体循环发给 Responses API 的 JSON 量难道不是*平方级*增长吗？」你说得对。Responses API 确实支持一个可选的 [`previous_response_id`](https://platform.openai.com/docs/api-reference/responses/create#responses_create-previous_response_id) 参数来缓解这个问题，但 Codex 目前没有用它，主要是为了让请求完全无状态，并支持零数据保留（Zero Data Retention，ZDR）配置。

不使用 `previous_response_id` 简化了 Responses API 提供方的工作，因为它保证每个请求都是*无状态*的。这也让支持选择[零数据保留（ZDR）](https://platform.openai.com/docs/guides/migrate-to-responses#4-decide-when-to-use-statefulness)的客户变得简单，因为存储支撑 `previous_response_id` 所需的数据与 ZDR 相冲突。注意，ZDR 客户并不会因此失去利用此前各轮专有推理消息的能力，因为相关的 `encrypted_content` 可以在服务端解密。（OpenAI 会保存 ZDR 客户的解密密钥，但不保存其数据。）相关改动见 PR [#642](https://github.com/openai/codex/pull/642) 和 [#1641](https://github.com/openai/codex/pull/1641)。

总体而言，采样模型的成本远高于网络传输成本，因此采样是我们效率优化的首要目标。这就是提示词缓存如此重要的原因——它让我们能复用上一次推理调用的计算。命中缓存时，*采样模型是线性的，而不是平方级的*。我们的[提示词缓存](https://platform.openai.com/docs/guides/prompt-caching#structuring-prompts)文档对此有更详细的说明：

*缓存命中只可能发生在提示词内的精确前缀匹配上。要获得缓存收益，请把指令和示例这类静态内容放在提示词开头，把用户特定信息这类可变内容放在末尾。这也适用于图像和工具，它们在不同请求之间必须完全一致。*

考虑到这一点，我们来看看 Codex 中哪些类型的操作可能导致「缓存未命中」：

- 在对话中途改变模型可用的 `tools`。

- 改变 Responses API 请求的目标 `model`（在实践中，这会改变初始提示词中的第三个条目，因为它包含模型专属指令）。

- 改变沙箱配置、审批模式或当前工作目录。

Codex 团队在给 Codex CLI 引入新功能时必须格外勤勉，避免破坏提示词缓存。举个例子：我们最初支持 MCP 工具时引入了一个 [bug，工具枚举顺序不一致](https://github.com/openai/codex/pull/2611)，导致缓存未命中。注意 MCP 工具可能特别棘手，因为 MCP 服务器可以通过 [`notifications/tools/list_changed`](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#list-changed-notification) 通知，随时改变它们提供的工具列表。在长对话中途响应这个通知，可能造成代价高昂的缓存未命中。

在可能的情况下，对于对话中途发生的配置变更，我们采用向 `input` 追加*新*消息的方式来反映变化，而不是修改更早的消息：

- 如果沙箱配置或审批模式变化，我们[插入](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L1037-L1057)一条新的 `role=developer` 消息，格式与最初的 `<permissions instructions>` 条目相同。

- 如果当前工作目录变化，我们[插入](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L1017-L1035)一条新的 `role=user` 消息，格式与最初的 `<environment_context>` 相同。

为了性能，我们竭尽全力确保缓存命中。还有另一项我们必须管理的关键资源：上下文窗口。

我们避免耗尽上下文窗口的总体策略是：一旦 token 数超过某个阈值，就*压缩*（compact）对话。具体来说，我们把 `input` 替换为一个更小的新条目列表，它能代表这段对话，让智能体带着对迄今所发生事情的理解继续下去。早期[压缩功能的实现](https://github.com/openai/codex/pull/1527)要求用户手动调用 `/compact` 命令，该命令会带着现有对话加上用于[摘要](https://github.com/openai/codex/blob/e2c994e32a31415e87070bef28ed698968d2e549/SUMMARY.md)的自定义指令去查询 Responses API。Codex 随后把包含摘要的助手消息[作为新的 `input`](https://github.com/openai/codex/blob/e2c994e32a31415e87070bef28ed698968d2e549/codex-rs/core/src/codex.rs#L1424)，用于后续对话轮次。

自那以后，Responses API 演进出了专门的 [`/responses/compact` 端点](https://platform.openai.com/docs/guides/conversation-state#compaction-advanced)，能更高效地执行压缩。它返回[一个条目列表](https://platform.openai.com/docs/api-reference/responses/compacted-object)，可用来替代先前的 `input` 继续对话，同时释放上下文窗口。这个列表包含一个特殊的 `type=compaction` 条目，其中带有一段不透明的 `encrypted_content`，用来保留模型对原始对话的潜在理解。现在，当超过 [`auto_compact_limit`](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L2558-L2560) 时，Codex 会自动调用这个端点来压缩对话。

## 接下来

我们介绍了 Codex 的智能体循环，并走了一遍 Codex 在查询模型时如何构造和管理上下文。沿途我们也点出了一些实用考量与最佳实践，对任何在 Responses API 之上构建智能体循环的人都适用。

智能体循环为 Codex 提供了基础，但这只是开始。在后续文章中，我们会深入 CLI 的架构、探讨工具调用是如何实现的，并更仔细地考察 Codex 的沙箱模型。

---

*译注：原文的代码块带有「JavaScript」「JSON」「Plain text」等标签，译文改用标准的代码围栏语言标记；代码块内的注释与示例文本未作翻译。*
