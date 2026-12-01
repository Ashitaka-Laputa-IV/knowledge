# Claude 现在可以使用工具了

> **原文标题**：Claude can now use tools
> **原文地址**：https://www.anthropic.com/news/tool-use-ga
> **作者**：Anthropic
> **发布时间**：2024-05-30
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Anthropic 所有，本译文仅用于学习与研究

---

Claude 现在可以连接外部工具和 API，来执行任务、操作数据，并给出更准确的回答。

工具调用（tool use）让 Claude 能够与外部工具和 API 交互，现已在 Anthropic Messages API、Amazon Bedrock 和 Google Cloud 的 Vertex AI 上面向整个 Claude 3 模型系列全面可用。借助工具调用，Claude 可以执行任务、操作数据，并给出更动态、也更准确的回答。

## 工具调用

为 Claude 定义一套工具集，用自然语言说明你的请求。Claude 随后会选择合适的工具来完成这项任务，并在适当的时候执行相应动作：

- **从非结构化文本中提取结构化数据**：从发票中提取姓名、日期和金额，减少人工数据录入。
- **把自然语言请求转换为结构化 API 调用**：让团队用简单的指令自助完成常见操作（例如「取消订阅」）。
- **通过搜索数据库或调用 Web API 来回答问题**：在客服聊天机器人中为客户咨询提供即时、准确的回答。
- **通过软件 API 自动化简单任务**：在数据录入或文件管理中节省时间、减少错误。
- **编排多个快速的 Claude 子智能体来处理细粒度任务**：根据参会者的空闲时间自动找出最佳的会议时间。

## 改进的开发者体验

为了让开发者更容易借 Claude 3 模型的智能来使用工具，我们还内置了一些功能，帮助开发者进一步定制终端用户体验。

- **流式工具调用缩短等待时间，带来更有吸引力的交互**：流式输出让客服聊天机器人等应用能够实时响应，对话更顺畅、更自然。
- **强制工具调用让开发者可以指定 Claude 如何选择工具**：开发者可以指定 Claude 应当使用哪些工具，也可以把选择权留给 Claude，从而构建更有针对性、更高效的应用。
- **工具同样支持图像**：Claude 可以在实时应用中接收图像输入。

在 beta 期间，许多开发者用 Opus 构建了复杂的、面向用户的助手。为进一步改善这一体验，Opus 现在会在输出中包含 \<thinking\> 标签，阐明 Claude 的推理过程，简化开发者的调试工作。我们的 Claude 3 模型目前尚不支持并行工具调用。

## 客户聚焦：StudyFetch

AI 原生学习平台 [StudyFetch](https://www.claude.com/customers/studyfetch) 利用 Claude 的工具调用能力来驱动其个性化 AI 导师 Spark.E。通过集成跟踪学生进度、浏览课程材料与讲座、创建交互式界面等工具，StudyFetch 为全球学生营造了更有吸引力的学习环境。

「带工具调用的 Claude 既准确又具成本效益，如今支撑着我们实时的语音 AI 辅导课程。我们只用了几天时间就把工具集成进了平台，」StudyFetch 首席技术官兼联合创始人 Ryan Trattner 表示。「结果是，我们的 AI 导师 Spark.E 能像智能体一样行动——显示交互式界面、在上下文中跟踪学生进度，并在讲座和材料之间穿行。自采用带工具调用的 Claude 以来，我们观察到正面人工反馈增加了 42%。」

## 客户聚焦：Intuned

浏览器自动化平台 Intuned 使用 Claude 在其云平台内驱动数据提取。借助 AI 驱动的数据提取，Intuned 能够大幅改善开发者构建和执行更可靠浏览器自动化的体验。

「带工具调用的 Claude 3 Haiku 对我们来说是颠覆性的改变。在接入该模型并跑完我们的基准测试后，我们意识到它在质量、速度和价格上的组合无可匹敌，」Intuned 联合创始人 Faisal Ilaiwi 表示。「Haiku 正帮助我们把客户的数据提取任务提升到一个全新的水平。」

## 客户聚焦：Hebbia

[Hebbia](https://www.claude.com/customers/hebbia) 正在为领先的金融和法律服务公司打造 AI 知识工作者。他们使用 Claude 3 Haiku 来支撑多项复杂的多步骤客户工作流。

「我们用 Claude 3 Haiku 生成实时建议、自动撰写提示词，并从长文档中提取关键元数据，」Hebbia 产品经理 Divya Mehta 分享道。「Claude 3 Haiku 的工具调用功能为我们的平台解锁了实时生成可靠建议和提示词的能力与速度。」

## 开始使用

你今天就可以在 Anthropic Messages API、Amazon Bedrock 和 Google Cloud 的 Vertex AI 上开始使用工具调用。欲了解更多，请查阅我们的[文档](https://docs.anthropic.com/en/docs/tool-use)、[工具调用教程](https://github.com/anthropics/courses/tree/master/tool_use)，以及 [Anthropic Cookbooks 中关于工具调用的内容](https://platform.claude.com/cookbook/tool-use-calculator-tool)。

---

*译注：原文三处客户聚焦均为独立小节，译文保留原文小节顺序与引语；文中的百分比、模型名与产品名均按原文照录。*
