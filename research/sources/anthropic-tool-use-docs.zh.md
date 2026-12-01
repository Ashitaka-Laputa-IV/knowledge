# 在 Claude 中使用工具调用

> **原文标题**：Tool use with Claude
> **原文地址**：https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
> **作者**：Anthropic 文档团队
> **发布时间**：未标注（页面随模型与 API 版本持续更新）
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Anthropic 所有，本译文仅用于学习与研究

> **译者说明**
>
> 原文最初发布于 `https://docs.anthropic.com/en/docs/build-with-claude/tool-use`，该地址现已 301 重定向至上文「原文地址」所在的 `platform.claude.com`。本译文依据重定向后的页面翻译。
>
> 页面中的 `CodeGroup`（多语言代码切换）、`CardGroup`（卡片网格）、`Accordion`（折叠面板）、`Note` / `Tip`（提示块）等 MDX 组件，在译文中转换为普通的标题、列表与引用块。所有代码示例一律保留英文原文，未作翻译。

---

工具调用（tool use，也叫函数调用 / function calling）让你可以调用由你定义、或由 Anthropic 提供的函数。Claude 根据用户的请求和工具的说明自行判断何时调用某个工具，然后返回一个结构化的调用；这个调用或者由你的应用执行（客户端工具），或者由 Anthropic 执行（服务端工具）。

下面是一个使用服务端工具的最小示例——[Web 搜索工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)，它由 Anthropic 替你运行：

## 最小示例（服务端工具：Web 搜索）

### cURL

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2026-10-21" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 4096,
    "tools": [{"type": "web_search_20260209", "name": "web_search"}],
    "messages": [{"role": "user", "content": "What is the latest on the Mars rover?"}]
  }'
```

### CLI

```bash
ant messages create \
  --model claude-opus-5-5 \
  --max-tokens 4096 \
  --tool '{type: web_search_20260209, name: web_search}' \
  --message '{role: user, content: "What is the latest on the Mars rover?"}'
```

### Python

```python
client = anthropic.Anthropic()
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=4096,
    tools=[{"type": "web_search_20260209", "name": "web_search"}],
    messages=[{"role": "user", "content": "What is the latest on the Mars rover?"}],
)
print(response.content)
```

### TypeScript

```typescript
const client = new Anthropic();
const response = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 4096,
  tools: [{ type: "web_search_20260209", name: "web_search" }],
  messages: [{ role: "user", content: "What is the latest on the Mars rover?" }]
});
console.log(response.content);
```

### C#

```csharp
AnthropicClient client = new();

var parameters = new MessageCreateParams
{
    Model = Model.ClaudeOpus5_5,
    MaxTokens = 4096,
    Tools = [new ToolUnion(new WebSearchTool20260209())],
    Messages = [new UserMessageParam { Content = "What is the latest on the Mars rover?" }]
};

var message = await client.Messages.Create(parameters);
Console.WriteLine(message.Content);
```

### Go

```go
client := anthropic.NewClient()

response, err := client.Messages.New(context.TODO(), anthropic.MessageNewParams{
	Model:     anthropic.ModelClaudeOpus5_5,
	MaxTokens: 4096,
	Tools: []anthropic.ToolUnionParam{
		{OfWebSearchTool20260209: &anthropic.WebSearchTool20260209Param{}},
	},
	Messages: []anthropic.MessageParam{
		anthropic.NewUserMessage(anthropic.NewTextBlock("What is the latest on the Mars rover?")),
	},
})
if err != nil {
	log.Fatal(err)
}
fmt.Println(response.Content)
```

### Java

```java
import com.anthropic.models.messages.WebSearchTool20260209;

void main() {
    AnthropicClient client = AnthropicOkHttpClient.fromEnv();

    MessageCreateParams params = MessageCreateParams.builder()
        .model(Model.CLAUDE_OPUS_5_5)
        .maxTokens(4096L)
        .addTool(WebSearchTool20260209.builder().build())
        .addUserMessage("What is the latest on the Mars rover?")
        .build();

    Message response = client.messages().create(params);
    IO.println(response.content());
}
```

### PHP

```php
$client = new Client();

$message = $client->messages->create(
    model: 'claude-opus-5-5',
    maxTokens: 4096,
    tools: [
        ['type' => 'web_search_20260209', 'name' => 'web_search'],
    ],
    messages: [
        ['role' => 'user', 'content' => 'What is the latest on the Mars rover?'],
    ],
);

echo $message;
```

### Ruby

```ruby
client = Anthropic::Client.new

message = client.messages.create(
  model: Anthropic::Model::CLAUDE_OPUS_5_5,
  max_tokens: 4096,
  tools: [{ type: "web_search_20260209", name: "web_search" }],
  messages: [{ role: "user", content: "What is the latest on the Mars rover?" }]
)
puts message.content
```

Claude 会在 Anthropic 的基础设施上运行搜索，并在同一次响应里返回带引用的结果。若要让 Claude 调用你自己定义的函数，则需要传入一个带有 `input_schema` 的工具，然后在 Claude 返回 `tool_use` 块时执行这次调用。[客户端工具示例](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview#how-tool-use-works)完整演示了这个往返过程。关于[定义工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)和[处理工具调用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)，另有专门章节。

## 工具调用的工作方式

工具之间最主要的区别在于代码在哪里运行。**客户端工具**（包括用户自定义工具，以及使用 Anthropic 定义的 schema 的工具，例如 `bash` 和 `text_editor`）在你的应用里运行。Claude 会以 `stop_reason: "tool_use"` 和一个或多个 `tool_use` 块作为响应。你的代码执行相应操作，然后回传一个 `tool_result`。**服务端工具**（例如 `web_search`、`web_fetch`、`code_execution` 和 `tool_search`）运行在 Anthropic 的基础设施上：你直接看到结果，无需处理执行过程；除非 Claude 把该工具与你的某个客户端工具放在同一组并行工具调用中（参见[停止原因与回退](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons#tool-use)）。

下面是一个客户端工具的完整往返过程。第一个请求定义了一个 `get_weather` 工具，Claude 通过调用它来回答问题：响应里带有一个 `tool_use` 块，你的代码执行查询，第二个请求把结果放在 `tool_result` 块里发回去，Claude 据此给出答案。

> cURL：这个工作流需要的逻辑比单条 shell 命令更多，请使用 [Anthropic SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/overview) 运行。
>
> CLI：这个工作流需要的逻辑比单条 shell 命令更多，请使用 [Anthropic SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/overview) 运行。

### Python

```python
client = anthropic.Anthropic()

tools = [
    {
        "name": "get_weather",
        "description": "Get the current weather for a given location.",
        "input_schema": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "City and state, e.g. San Francisco, CA",
                }
            },
            "required": ["location"],
        },
    }
]
messages = [{"role": "user", "content": "What's the weather in San Francisco?"}]

# Claude replies with a tool_use block naming the tool and its arguments.
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    # Ask for at most one tool call in each turn.
    tool_choice={"type": "auto", "disable_parallel_tool_use": True},
    messages=messages,
)
tool_use = next(block for block in response.content if block.type == "tool_use")
print(f"Claude called {tool_use.name} with {json.dumps(tool_use.input)}")

# Run the tool, then send the result back in a tool_result block.
weather = "15 degrees Celsius, partly cloudy"  # your weather lookup goes here
messages += [
    {"role": "assistant", "content": response.content},
    {
        "role": "user",
        "content": [
            {"type": "tool_result", "tool_use_id": tool_use.id, "content": weather}
        ],
    },
]
followup = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    tool_choice={"type": "auto", "disable_parallel_tool_use": True},
    messages=messages,
)

# Claude uses the result to answer the original question.
final_text = next(block for block in followup.content if block.type == "text")
print(final_text.text)
```

### TypeScript

```typescript
const client = new Anthropic();

const tools: Anthropic.Tool[] = [
  {
    name: "get_weather",
    description: "Get the current weather for a given location.",
    input_schema: {
      type: "object",
      properties: {
        location: { type: "string", description: "City and state, e.g. San Francisco, CA" }
      },
      required: ["location"]
    }
  }
];
const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "What's the weather in San Francisco?" }
];

// Claude replies with a tool_use block naming the tool and its arguments.
const response = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 1024,
  tools,
  // Ask for at most one tool call in each turn.
  tool_choice: { type: "auto", disable_parallel_tool_use: true },
  messages
});
const toolUse = response.content.find((block) => block.type === "tool_use")!;
console.log(`Claude called ${toolUse.name} with ${JSON.stringify(toolUse.input)}`);

// Run the tool, then send the result back in a tool_result block.
const weather = "15 degrees Celsius, partly cloudy"; // your weather lookup goes here
messages.push(
  { role: "assistant", content: response.content },
  {
    role: "user",
    content: [{ type: "tool_result", tool_use_id: toolUse.id, content: weather }]
  }
);
const followup = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 1024,
  tools,
  tool_choice: { type: "auto", disable_parallel_tool_use: true },
  messages
});

// Claude uses the result to answer the original question.
const finalText = followup.content.find((block) => block.type === "text")!;
console.log(finalText.text);
```

### C#

```csharp
AnthropicClient client = new();

List<ToolUnion> tools =
[
    new ToolUnion(new Tool()
    {
        Name = "get_weather",
        Description = "Get the current weather for a given location.",
        InputSchema = new InputSchema()
        {
            Properties = new Dictionary<string, JsonElement>
            {
                ["location"] = JsonSerializer.SerializeToElement(new
                {
                    type = "string",
                    description = "City and state, e.g. San Francisco, CA",
                }),
            },
            Required = ["location"],
        },
    }),
];

// Ask for at most one tool call in each turn.
var toolChoice = new ToolChoice(new ToolChoiceAuto { DisableParallelToolUse = true });

const string userPrompt = "What's the weather in San Francisco?";

// Claude replies with a tool_use block naming the tool and its arguments.
var response = await client.Messages.Create(new MessageCreateParams
{
    Model = Model.ClaudeOpus5_5,
    MaxTokens = 1024,
    Tools = tools,
    ToolChoice = toolChoice,
    Messages = [new UserMessageParam { Content = userPrompt }],
});
ToolUseBlock? toolUse = null;
foreach (var block in response.Content)
{
    if (block.TryPickToolUse(out var picked))
    {
        toolUse = picked;
        break;
    }
}
Console.WriteLine($"Claude called {toolUse!.Name} with {JsonSerializer.Serialize(toolUse.Input)}");

// Run the tool, then send the result back in a tool_result block.
var weather = "15 degrees Celsius, partly cloudy";
List<ContentBlockParam> toolResults =
[
    new ContentBlockParam(new ToolResultBlockParam()
    {
        ToolUseID = toolUse.ID,
        Content = weather,
    }),
];
var followup = await client.Messages.Create(new MessageCreateParams
{
    Model = Model.ClaudeOpus5_5,
    MaxTokens = 1024,
    Tools = tools,
    ToolChoice = toolChoice,
    Messages =
    [
        new UserMessageParam { Content = userPrompt },
        new AssistantMessageParam { Content = response.Content.Select(block => new ContentBlockParam(block.Json)).ToList() },
        new UserMessageParam { Content = toolResults },
    ],
});

// Claude uses the result to answer the original question.
foreach (var block in followup.Content)
{
    if (block.TryPickText(out var text))
    {
        Console.WriteLine(text.Text);
    }
}
```

### Go

```go
client := anthropic.NewClient()
ctx := context.Background()

tools := []anthropic.ToolUnionParam{
	{OfTool: &anthropic.ToolParam{
		Name:        "get_weather",
		Description: anthropic.String("Get the current weather for a given location."),
		InputSchema: anthropic.ToolInputSchemaParam{
			Properties: map[string]any{
				"location": map[string]any{
					"type":        "string",
					"description": "City and state, e.g. San Francisco, CA",
				},
			},
			Required: []string{"location"},
		},
	}},
}
// Ask for at most one tool call in each turn.
toolChoice := anthropic.ToolChoiceUnionParam{
	OfAuto: &anthropic.ToolChoiceAutoParam{DisableParallelToolUse: anthropic.Bool(true)},
}
messages := []anthropic.MessageParam{
	anthropic.NewUserMessage(anthropic.NewTextBlock("What's the weather in San Francisco?")),
}

// Claude replies with a tool_use block naming the tool and its arguments.
response, err := client.Messages.New(ctx, anthropic.MessageNewParams{
	Model:      anthropic.ModelClaudeOpus5_5,
	MaxTokens:  1024,
	Tools:      tools,
	ToolChoice: toolChoice,
	Messages:   messages,
})
if err != nil {
	log.Fatal(err)
}
var toolUse anthropic.ContentBlockUnion
for _, block := range response.Content {
	if block.Type == "tool_use" {
		toolUse = block
		break
	}
}
fmt.Printf("Claude called %s with %s\n", toolUse.Name, string(toolUse.Input))

// Run the tool, then send the result back in a tool_result block.
weather := "15 degrees Celsius, partly cloudy"
var assistantContent []anthropic.ContentBlockParamUnion
for _, block := range response.Content {
	assistantContent = append(assistantContent, block.ToParam())
}
messages = append(messages,
	anthropic.NewAssistantMessage(assistantContent...),
	anthropic.NewUserMessage(anthropic.NewToolResultBlock(toolUse.ID, weather, false)),
)
followup, err := client.Messages.New(ctx, anthropic.MessageNewParams{
	Model:      anthropic.ModelClaudeOpus5_5,
	MaxTokens:  1024,
	Tools:      tools,
	ToolChoice: toolChoice,
	Messages:   messages,
})
if err != nil {
	log.Fatal(err)
}

// Claude uses the result to answer the original question.
for _, block := range followup.Content {
	if block.Type == "text" {
		fmt.Println(block.Text)
	}
}
```

### Java

```java
import com.anthropic.core.JsonValue;
import com.anthropic.models.messages.ContentBlockParam;
// ...
import com.anthropic.models.messages.Tool;
import com.anthropic.models.messages.Tool.InputSchema;
import com.anthropic.models.messages.ToolChoiceAuto;
import com.anthropic.models.messages.ToolResultBlockParam;
import com.anthropic.models.messages.ToolUseBlock;
// ...

void main() {
    AnthropicClient client = AnthropicOkHttpClient.fromEnv();

    Tool weatherTool = Tool.builder()
        .name("get_weather")
        .description("Get the current weather for a given location.")
        .inputSchema(InputSchema.builder()
            .properties(JsonValue.from(Map.of(
                "location", Map.of(
                    "type", "string",
                    "description", "City and state, e.g. San Francisco, CA"
                )
            )))
            .required(List.of("location"))
            .build())
        .build();

    // Ask for at most one tool call in each turn.
    ToolChoiceAuto toolChoice = ToolChoiceAuto.builder()
        .disableParallelToolUse(true)
        .build();

    String userPrompt = "What's the weather in San Francisco?";

    // Claude replies with a tool_use block naming the tool and its arguments.
    Message response = client.messages().create(MessageCreateParams.builder()
        .model(Model.CLAUDE_OPUS_5_5)
        .maxTokens(1024L)
        .addTool(weatherTool)
        .toolChoice(toolChoice)
        .addUserMessage(userPrompt)
        .build());
    ToolUseBlock toolUse = response.content().stream()
        .flatMap(block -> block.toolUse().stream())
        .findFirst()
        .orElseThrow();
    IO.println("Claude called " + toolUse.name() + " with " + toolUse._input());

    // Run the tool, then send the result back in a tool_result block.
    String weather = "15 degrees Celsius, partly cloudy";
    Message followup = client.messages().create(MessageCreateParams.builder()
        .model(Model.CLAUDE_OPUS_5_5)
        .maxTokens(1024L)
        .addTool(weatherTool)
        .toolChoice(toolChoice)
        .addUserMessage(userPrompt)
        .addMessage(response)
        .addUserMessageOfContentBlockParams(List.of(ContentBlockParam.ofToolResult(
            ToolResultBlockParam.builder()
                .toolUseId(toolUse.id())
                .content(weather)
                .build())))
        .build());

    // Claude uses the result to answer the original question.
    followup.content().stream()
        .flatMap(block -> block.text().stream())
        .forEach(textBlock -> IO.println(textBlock.text()));
}
```

### PHP

```php
use Anthropic\Messages\ToolChoiceAuto;

$client = new Client();

$tools = [
    [
        'name' => 'get_weather',
        'description' => 'Get the current weather for a given location.',
        'input_schema' => [
            'type' => 'object',
            'properties' => [
                'location' => [
                    'type' => 'string',
                    'description' => 'City and state, e.g. San Francisco, CA',
                ],
            ],
            'required' => ['location'],
        ],
    ],
];
$userMessage = ['role' => 'user', 'content' => "What's the weather in San Francisco?"];

// Ask for at most one tool call in each turn.
$toolChoice = ToolChoiceAuto::with(disableParallelToolUse: true);

// Claude replies with a tool_use block naming the tool and its arguments.
$response = $client->messages->create(
    model: 'claude-opus-5-5',
    maxTokens: 1024,
    tools: $tools,
    toolChoice: $toolChoice,
    messages: [$userMessage],
);
$toolUse = null;
foreach ($response->content as $block) {
    if ($block->type === 'tool_use') {
        $toolUse = $block;
        break;
    }
}
printf("Claude called %s with %s\n", $toolUse->name, json_encode($toolUse->input));

// Run the tool, then send the result back in a tool_result block.
$weather = '15 degrees Celsius, partly cloudy';
$followup = $client->messages->create(
    model: 'claude-opus-5-5',
    maxTokens: 1024,
    tools: $tools,
    toolChoice: $toolChoice,
    messages: [
        $userMessage,
        ['role' => 'assistant', 'content' => $response->content],
        [
            'role' => 'user',
            'content' => [
                [
                    'type' => 'tool_result',
                    'tool_use_id' => $toolUse->id,
                    'content' => $weather,
                ],
            ],
        ],
    ],
);

// Claude uses the result to answer the original question.
foreach ($followup->content as $block) {
    if ($block->type === 'text') {
        echo $block->text, "\n";
    }
}
```

### Ruby

```ruby
client = Anthropic::Client.new

tools = [
  {
    name: "get_weather",
    description: "Get the current weather for a given location.",
    input_schema: {
      type: "object",
      properties: {
        location: {type: "string", description: "City and state, e.g. San Francisco, CA"}
      },
      required: ["location"]
    }
  }
]
messages = [{role: "user", content: "What's the weather in San Francisco?"}]

# Claude replies with a tool_use block naming the tool and its arguments.
response = client.messages.create(
  model: Anthropic::Model::CLAUDE_OPUS_5_5,
  max_tokens: 1024,
  tools: tools,
  # Ask for at most one tool call in each turn.
  tool_choice: {type: "auto", disable_parallel_tool_use: true},
  messages: messages
)
tool_use = response.content.find { |block| block.type == :tool_use }
puts "Claude called #{tool_use.name} with #{JSON.generate(tool_use.input)}"

# Run the tool, then send the result back in a tool_result block.
weather = "15 degrees Celsius, partly cloudy"
messages += [
  {role: "assistant", content: response.content},
  {
    role: "user",
    content: [
      {type: "tool_result", tool_use_id: tool_use.id, content: weather}
    ]
  }
]
followup = client.messages.create(
  model: Anthropic::Model::CLAUDE_OPUS_5_5,
  max_tokens: 1024,
  tools: tools,
  tool_choice: {type: "auto", disable_parallel_tool_use: true},
  messages: messages
)

# Claude uses the result to answer the original question.
final_text = followup.content.find { |block| block.type == :text }
puts final_text.text
```

输出：

```text
Claude called get_weather with {"location": "San Francisco, CA"}
The current weather in San Francisco is 15 degrees Celsius with partly cloudy skies.
```

[处理工具调用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)详细讲解了其中的每一步，包括结果的格式化和错误的表达方式；[并行工具调用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use)则讲解了在响应中一次调用多个工具的情况。如果你想跳过这段自己写的往返逻辑，可以使用 [tool runner](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner)：由 SDK 执行你的工具并自动把结果发回去。

关于完整的概念模型——包括智能体循环、以及何时该选择哪种方式——请参阅[工具调用的工作方式](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works)。

要连接 Model Context Protocol（MCP）服务器，请参阅 [MCP 连接器](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)。要自己构建 MCP 客户端，请参阅 Model Context Protocol 的[构建 MCP 客户端](https://modelcontextprotocol.io/docs/develop/build-client)指南。

## Claude 何时使用工具

在默认的 `tool_choice: {"type": "auto"}` 下，Claude 会在每一轮自行判断是调用工具还是直接回答。当请求正好对应某个工具所描述的能力、且答案不在上下文中时，它会调用该工具；对于稳定的知识、创作类任务和闲聊，它会直接回答。

这条边界可以通过系统提示词来调节。如果 Claude 没有按你的预期调用工具，一句轻量的指示——例如 `"Use the tools to investigate before responding."`——就能提高工具使用率。更强的写法，例如 `"Always call a tool first before responding."`，推力更大。反过来，`"Use your judgment about whether to call a tool or respond directly."` 则会让触发行为保持保守。

如果你需要的是强制调用工具、而不是依赖提示词，请设置 [`tool_choice`](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools#forcing-tool-use)。

> **用严格模式（strict tool use）保证 schema 一致性**
>
> 在自定义工具定义中加入 `strict: true`，可确保 Claude 的工具调用始终与你的 schema 完全一致。参见[严格工具调用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use)。

每个服务端工具的文档页会更详细地描述它自己的触发边界。

> **必需参数缺失时**
>
> 如果用户的提示里信息不足以填满某个工具的全部必需参数，Claude Opus 更有能力识别出缺少参数并主动询问。Claude Sonnet 在被告知先思考再输出工具请求时，也可能这样做；但它也可能自行推断出一个合理的值。
>
> 例如，给定一个需要 `location` 参数的 `get_weather` 工具，如果你只问 Claude「What's the weather?」而不指定地点，Claude（尤其是 Claude Sonnet）可能会猜出你并未提供过的值：
>
> ```json
> {
>   "type": "tool_use",
>   "id": "toolu_01A09q90qw90lq917835lq9",
>   "name": "get_weather",
>   "input": { "location": "New York, NY", "unit": "fahrenheit" }
> }
> ```
>
> 这一行为并无保证，在更含糊的提示和更弱的模型上尤其如此。

## 选择工具

关于 `type` 字符串、版本号和 beta 请求头，请参阅[工具参考](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)。

### 你自己的工具

对于你自己定义的工具，schema 由你编写，每次调用由你的应用执行。

* **[定义工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)** —— 指定工具的 schema、编写说明，并控制 Claude 何时调用你的工具。
* **[处理工具调用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)** —— 解析 `tool_use` 块、格式化 `tool_result` 响应，并处理错误。

### 使用 Anthropic schema 的客户端工具

Anthropic 发布这些工具的 schema，并在此之上训练 Claude。每次调用仍然由你的应用执行，并返回 `tool_result`。

* **[记忆工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)** —— 在由你掌控的文件中跨对话存取信息。
* **[Bash 工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/bash-tool)** —— 在可保持状态的持久会话中运行 shell 命令。
* **[文本编辑器工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/text-editor-tool)** —— 查看和修改文本文件，用于调试、修复和改进代码。
* **[计算机操作工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)** —— 在桌面环境中截屏，并控制鼠标和键盘。
* **[浏览器工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool)** —— 在你自己的浏览器环境中导航、阅读网页并与之交互。

### 服务端工具

服务端工具运行在 Anthropic 的基础设施上，你的应用里不需要任何处理代码。它们共有的机制参见[服务端工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/server-tools)。

* **[Web 搜索工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)** —— 搜索训练截止时间之后的信息，并附上引用来源。
* **[Web 抓取工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool)** —— 获取指定网页和 PDF 文档的完整内容。
* **[代码执行工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)** —— 在沙箱容器中运行 Python 和 Bash 代码，用于分析数据、生成文件。
* **[顾问工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool)** —— 让一个执行更快的模型在生成过程中咨询一个智能更高的顾问模型。
* **[工具搜索工具](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)** —— 按需发现并加载工具，从而支撑数千个工具的规模。
* **[MCP 连接器](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)** —— 无需单独的 MCP 客户端，直接从 Messages API 连接远程 MCP 服务器。

> [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) 提供了一套内置工具，Claude 会在会话中自主使用。关于这套工具以及 Managed Agents 添加自定义工具的方式，请参阅其[工具](https://platform.claude.com/docs/en/managed-agents/tools)页面。

## 价格

工具调用请求的计费依据是：

1. 发送给模型的输入 token 总数（包括 `tools` 参数中的部分）。
2. 生成的输出 token 数量。
3. 对于服务端工具，额外的按使用量计费（例如 Web 搜索按执行的搜索次数收费）。

客户端工具的计费与任何其他 Claude API 请求相同；而服务端工具可能根据其具体使用量产生额外费用。

工具调用带来的额外 token 来自：

* API 请求中的 `tools` 参数（工具名称、说明和 schema）
* API 请求与响应中的 `tool_use` 内容块
* API 请求中的 `tool_result` 内容块

当你使用 `tools` 时，API 还会自动为模型附加一段特殊的系统提示词，用于启用工具调用。下表列出了各模型所需的工具调用 token 数量（不含上文列出的那些额外 token）。该表假设你至少提供了一个工具。如果你不提供任何 `tools`，且 `tool_choice` 为 `none`，则额外系统提示词 token 为 0。

| 模型 | 工具调用系统提示词 token：auto、none | 工具调用系统提示词 token：any、tool |
| :---- | :---- | :---- |
| Claude Opus 5.5 | 286 tokens |  |
| Claude Opus 5 | 286 tokens | 406 tokens |
| Claude Opus 4.8 | 290 tokens | 410 tokens |
| Claude Opus 4.7 | 675 tokens | 804 tokens |
| Claude Opus 4.6 | 497 tokens | 589 tokens |
| Claude Opus 4.5 | 496 tokens | 588 tokens |
| Claude Opus 4.1（[已退役，但 Claude Models on Google Cloud（Google managed）和 Bedrock 上仍可用](https://platform.claude.com/docs/en/about-claude/model-deprecations)） | 313 tokens | 315 tokens |
| Claude Opus 4（[已退役，但 Claude Models on Google Cloud（Google managed）上仍可用](https://platform.claude.com/docs/en/about-claude/model-deprecations)） | 313 tokens | 315 tokens |
| Claude Sonnet 5.5 | 286 tokens |  |
| Claude Sonnet 5 | 354 tokens | 474 tokens |
| Claude Sonnet 4.6 | 497 tokens | 589 tokens |
| Claude Sonnet 4.5（[已退役，但 Amazon Bedrock（bedrock-runtime）上仍可用](https://platform.claude.com/docs/en/about-claude/model-deprecations)） | 496 tokens | 588 tokens |
| Claude Sonnet 4（[已退役，但 Claude Models on Google Cloud（Google managed）和 Bedrock 上仍可用](https://platform.claude.com/docs/en/about-claude/model-deprecations)） | 313 tokens | 315 tokens |
| Claude Haiku 5.5 | 286 tokens | 406 tokens |
| Claude Haiku 4.5 | 496 tokens | 588 tokens |

* **auto、none**：`tool_choice` 为 `auto` 或 `none` 时的计数。
* **any、tool**：`tool_choice` 为 `any` 或 `tool` 时的计数。
* **已退役**：在其他云平台上可能仍然可用。更多信息参见[模型退役](https://platform.claude.com/docs/en/about-claude/model-deprecations)。

这些 token 数会叠加到正常的输入与输出 token 上，用于计算一次请求的总成本。

各模型当前的单价参见[全部模型](https://platform.claude.com/docs/en/models/overview#all-models)表。

和任何其他 API 请求一样，当你发送工具调用提示时，响应报告的 `usage` 指标中会同时包含输入和输出 token 数。

部分服务端工具会在 token 之外追加按使用量计费：费率参见 [Web 搜索工具的用量与价格](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool#usage-and-pricing)和[代码执行工具的用量与价格](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool#usage-and-pricing)。

## 下一步

* **[工具调用的工作方式](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works)** —— 理解工具调用循环、工具在哪里运行，以及何时该用工具而不是用文字回答。
* **[教程：构建一个会用工具的智能体](https://platform.claude.com/docs/en/agents-and-tools/tool-use/build-a-tool-using-agent)** —— 从单次工具调用一路走到可投入生产的智能体循环。
* **[工具参考](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)** —— Anthropic 提供的工具目录，以及工具定义可选属性的参考资料。

---

*译注：原文的价格表为 Markdown 表格，无法像 MDX 那样突出「已退役」标注，译文中保留了原文的方括号说明与链接。表格中 Claude Opus 5.5、Sonnet 5.5、Haiku 5.5 的「any、tool」列为空，与原文一致。*
