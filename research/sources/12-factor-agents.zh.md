# 12-Factor Agents：构建可靠 LLM 应用的原则

> **原文标题**：12-Factor Agents - Principles for building reliable LLM applications
> **原文地址**：https://github.com/humanlayer/12-factor-agents
> **作者**：Dex Horthy（HumanLayer）
> **发布时间**：2025（仓库持续更新，正文含 2025-06-09 的更新说明）
> **译文日期**：2026-12-01
> **版权**：原文及配图以 CC BY-SA 4.0 授权，代码以 Apache 2.0 授权，版权归 HumanLayer 与 Dex Horthy 所有；本译文仅用于学习与研究

> **编者注**
>
> 该仓库的 `README.md` 本身是一个索引页，12 个因子的完整说明分别存放在 `content/` 目录下的独立章节里。为满足「全文可离线阅读」的目标，本译文把 README 正文与 `content/` 下各章节（软件简史、因子 1–12、附录因子 13）合并为一份连续文档，并保留原有的层级关系。
>
> 按翻译规范，以下内容已略去：仓库徽章（badges）、Star 历史、视觉导航图块（Visual Nav，纯导航用途）、贡献者头像墙、特别致谢名单，以及许可证条款正文（在文末保留一行说明）。README 中 12 个因子清单出现了三次，第三次重复已并入下方的详细章节。原文中的若干动画已按原文件（GIF）或静态帧保留。

*致敬 [12 Factor Apps](https://12factor.net)*。*本项目源码公开在 https://github.com/humanlayer/12-factor-agents ，欢迎你的反馈和贡献。让我们一起把它搞清楚！*

> **提示**
>
> 错过了 AI Engineer World's Fair？[演讲在这里](https://www.youtube.com/watch?v=8kMaTybvDUw)
>
> 在找上下文工程的内容？[直接跳到因子 3](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)
>
> 想为 `npx/uvx create-12-factor-agent` 做贡献——去看[讨论帖](https://github.com/humanlayer/12-factor-agents/discussions/61)

---

嗨，我是 Dex。我在 [AI 智能体](https://theouterloop.substack.com)上[折腾](https://youtu.be/8bIHcttkOTE)了[有一阵子](https://humanlayer.dev)。

**市面上每一个智能体框架我都试过**，从即插即用的 crew/langchain 系，到走「极简」路线的 smolagents 系，再到「生产级」的 langraph、griptape 等等。

**我跟很多非常强的创始人聊过**，YC 内外的都有，他们都在用 AI 做非常了不起的东西。其中大多数人是在自己搭整套栈。我没怎么见到生产环境、面向客户的智能体里用框架。

**让我意外的是**，市面上大多数自称「AI 智能体」的产品，其实没那么多智能体成分。它们大部分是确定性的代码，只在恰到好处的位置撒上几步 LLM 调用，让体验变得真正有魔力。

智能体——至少那些好的智能体——并不遵循[「这是你的提示，这是一袋工具，循环到达成目标为止」](https://www.anthropic.com/engineering/building-effective-agents#agents)的模式。它们主要由软件构成。

所以我开始回答这个问题：

> ### **有哪些原则，能让我们构建出真正好到可以交到生产客户手里的 LLM 驱动软件？**

欢迎来到 12-factor agents。正如芝加哥每一任市长（自 Daley 起）都会把这句话贴满全城的主要机场：我们很高兴你来了。

## 短版：12 个因子

即便 LLM [继续保持指数级的变强](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md#what-if-llms-get-smarter)，仍然会有一些核心工程手法，让 LLM 驱动的软件更可靠、更可扩展、更容易维护。

- [我们是怎么走到这里的：一份软件简史](https://github.com/humanlayer/12-factor-agents/blob/main/content/brief-history-of-software.md)
- [因子 1：从自然语言到工具调用](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-01-natural-language-to-tool-calls.md)
- [因子 2：自己掌控你的提示](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-02-own-your-prompts.md)
- [因子 3：自己掌控你的上下文窗口](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)
- [因子 4：工具不过是结构化输出](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-04-tools-are-structured-outputs.md)
- [因子 5：统一执行状态与业务状态](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md)
- [因子 6：用简单的 API 启动/暂停/恢复](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md)
- [因子 7：用工具调用联系人类](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)
- [因子 8：自己掌控控制流](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)
- [因子 9：把错误压缩进上下文窗口](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md)
- [因子 10：小而专注的智能体](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md)
- [因子 11：从任何地方触发，到用户所在之处去找他们](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-11-trigger-from-anywhere.md)
- [因子 12：把你的智能体做成无状态归约器](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-12-stateless-reducer.md)

## 我们是怎么走到这里的

关于我的智能体历程以及是什么引出了这些内容，更深入的版本见[软件简史](https://github.com/humanlayer/12-factor-agents/blob/main/content/brief-history-of-software.md)，这里先给个简短总结：

### 智能体的承诺

我们会大量谈到有向图（Directed Graphs，DG）和它的无环朋友——有向无环图（DAG）。先说一句……软件本身就是一张有向图。我们当年用流程图来表示程序，是有原因的。

![软件即 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/010-software-dag.png)

### 从代码到 DAG

大约 20 年前，DAG 编排器开始流行。经典的有 [Airflow](https://airflow.apache.org/)、[Prefect](https://www.prefect.io/)，还有一些前辈，以及更新的（[dagster](https://dagster.io/)、[inggest](https://www.inngest.com/)、[windmill](https://www.windmill.dev/)）。它们遵循同样的图模式，额外带来可观测性、模块化、重试、管理等等好处。

![DAG 编排器](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/015-dag-orchestrators.png)

### 智能体的承诺

我不是[第一个这么说的人](https://youtu.be/Dc99-zTMyMg?si=bcT0hIwWij2mR-40&t=73)，但我刚开始了解智能体时最大的收获是：你可以把 DAG 扔掉。不需要软件工程师去编码每一个步骤和边界情况，你只要给智能体一个目标和一组转移条件：

![智能体 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/025-agent-dag.png)

再让 LLM 实时决策，自己找出路径：

![智能体 DAG 连线](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/026-agent-dag-lines.png)

这里的承诺是：你写更少的软件，只把图的「边」交给 LLM，让它自己搞定节点。你能从错误中恢复，能写更少的代码，甚至可能发现 LLM 找到了你没想到的新颖解法。

### 智能体就是循环

后面我们会看到，事实证明这条路并不太走得通。

再往深一层：有了智能体，你就有了一个由 3 步组成的循环：

1. LLM 决定工作流中的下一步，输出结构化的 JSON（「工具调用」）
2. 确定性代码执行这个工具调用
3. 结果被追加到上下文窗口
4. 重复，直到下一步被判定为「完成」

```python
initial_event = {"message": "..."}
context = [initial_event]
while True:
  next_step = await llm.determine_next_step(context)
  context.append(next_step)

  if (next_step.intent === "done"):
    return next_step.final_answer

  result = await execute_step(next_step)
  context.append(result)
```

我们最初的上下文只是一个起始事件（可能是一条用户消息，可能是 cron 触发，可能是 webhook，等等），然后我们让 LLM 选择下一步（工具），或者判定我们已经做完了。

下面是一个多步的例子（原文为动画，这里为静态帧）：

![智能体循环动画](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/027-agent-loop-animation.gif)

## 为什么需要 12-factor agents？

归根结底，这条路就是没有我们希望的那样好用。

在打造 HumanLayer 的过程中，我至少和 100 位 SaaS 构建者（大多是技术创始人）聊过，他们都想让现有产品更「智能体化」。这段旅程通常长这样：

1. 决定要做一个智能体
2. 产品设计、UX 梳理、确定要解决哪些问题
3. 想快速推进，于是抓来 `$FRAMEWORK`，*开始干*
4. 做到 70–80% 的质量线
5. 意识到对大多数面向客户的功能来说，80% 还不够
6. 意识到要突破 80%，得逆向工程框架、提示、流程等等
7. 推倒重来

> **随手写的免责声明**
>
> **免责声明 1**：我不确定这句话放在哪里最合适，但这里似乎也不差：**本文绝不是在贬低市面上众多框架，也不是在贬低那些为它们工作的、相当聪明的人**。它们实现了了不起的东西，加速了整个 AI 生态。
>
> 我希望这篇文章的一个结果是：智能体框架的构建者能从我和其他人的经历中学到东西，把框架做得更好——尤其是对那些想快速推进、但又需要深度控制权的构建者。
>
> **免责声明 2**：我不打算谈 MCP。你大概能看出它该放在哪儿。
>
> **免责声明 3**：我主要用 TypeScript，[原因见此](https://www.linkedin.com/posts/dexterihorthy_llms-typescript-aiagents-activity-7290858296679313408-Lh9e?utm_source=share&utm_medium=member_desktop&rcm=ACoAAA4oHTkByAiD-wZjnGsMBUL_JT6nyyhOh30)，但这些东西在 Python 或任何你喜欢的语言里都成立。
>
> 总之，回到正题……

### 优秀 LLM 应用的设计模式

翻过几百个 AI 库、和几十位创始人合作之后，我的直觉是这样的：

1. 有一些核心的东西让智能体变得出色
2. 全押一个框架、做一次本质上是推倒重来的绿地重写，可能适得其反
3. 有一些核心原则让智能体出色，如果你引入框架，你大概率能拿到其中大部分
4. 但是，我见过的让构建者最快把高质量 AI 软件交到客户手里的方式，是从智能体构建中抽取小而模块化的概念，融入他们已有的产品
5. 这些模块化的智能体概念，大多数熟练的软件工程师都能定义并应用，即便没有 AI 背景

> #### 我见过的让构建者最快把好的 AI 软件交到客户手里的方式，是从智能体构建中抽取小而模块化的概念，融入他们已有的产品

---

# 长篇版：我们是怎么走到这里的

## 你不必听我的

无论你是刚接触智能体，还是像我这样脾气不太好的老兵，我都要试着说服你：把关于 AI 智能体的大部分既有想法扔掉，退后一步，从第一性原理重新思考。（剧透一下：如果你没注意到几周前 OpenAI responses 的发布——把更多智能体逻辑推到 API 后面，不是答案。）

## 智能体就是软件，以及它的一段简史

我们来聊聊我们是怎么走到今天的。

### 60 年前

我们会大量谈到有向图（DG）和它的无环朋友——有向无环图（DAG）。先说一句……软件本身就是一张有向图。我们当年用流程图来表示程序，是有原因的。

![软件即 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/010-software-dag.png)

### 20 年前

大约 20 年前，DAG 编排器开始流行。经典的有 [Airflow](https://airflow.apache.org/)、[Prefect](https://www.prefect.io/)，还有一些前辈，以及更新的（[dagster](https://dagster.io/)、[inggest](https://www.inngest.com/)、[windmill](https://www.windmill.dev/)）。它们遵循同样的图模式，额外带来可观测性、模块化、重试、管理等等好处。

![DAG 编排器](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/015-dag-orchestrators.png)

### 10–15 年前

当 ML 模型开始好用到有实际价值时，我们开始看到 DAG 里撒进了 ML 模型。你可以想象这样的步骤：「把这一列的文本摘要到一个新列」，或者「按严重程度或情绪对支持工单分类」。

![带 ML 的 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/020-dags-with-ml.png)

但归根结底，它大部分仍然是原来那套确定性的软件。

### 智能体的承诺

我不是[第一个这么说的人](https://youtu.be/Dc99-zTMyMg?si=bcT0hIwWij2mR-40&t=73)，但我刚开始了解智能体时最大的收获是：你可以把 DAG 扔掉。不需要软件工程师去编码每一个步骤和边界情况，你只要给智能体一个目标和一组转移条件：

![智能体 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/025-agent-dag.png)

再让 LLM 实时决策，自己找出路径：

![智能体 DAG 连线](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/026-agent-dag-lines.png)

这里的承诺是：你写更少的软件，只把图的「边」交给 LLM，让它自己搞定节点。你能从错误中恢复，能写更少的代码，甚至可能发现 LLM 找到了你没想到的新颖解法。

### 智能体就是循环

换个说法，你有一个由 3 步组成的循环：

1. LLM 决定工作流中的下一步，输出结构化的 JSON（「工具调用」）
2. 确定性代码执行这个工具调用
3. 结果被追加到上下文窗口
4. 重复，直到下一步被判定为「完成」

```python
initial_event = {"message": "..."}
context = [initial_event]
while True:
  next_step = await llm.determine_next_step(context)
  context.append(next_step)

  if (next_step.intent === "done"):
    return next_step.final_answer

  result = await execute_step(next_step)
  context.append(result)
```

我们最初的上下文只是一个起始事件（可能是一条用户消息，可能是 cron 触发，可能是 webhook，等等），然后我们让 LLM 选择下一步（工具），或者判定我们已经做完了。

下面是一个多步的例子（原文为动画，这里为静态帧）：

![智能体循环动画](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/027-agent-loop-animation.gif)

最终「物化」出来的 DAG 大概长这样：

![智能体循环物化后的 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/027-agent-loop-dag.png)

### 这种「循环到解决为止」模式的问题

这个模式最大的问题是：

- 上下文窗口一长，智能体就会迷路——它们会一遍又一遍地重复同一种错误的做法，直接打转
- 就这么一条，但这一条就够把这个思路的腿打折了

即便你没手写过智能体，你在用智能体编程工具时大概也见过这个长上下文问题。它们用着用着就迷路了，你得开一个新对话。

我甚至想抛出一个我反复听到、而你自己大概也已经形成直觉的说法：

> ### **即便模型支持的上下文窗口越来越长，用小而聚焦的提示和上下文，你永远会得到更好的结果**

跟我聊过的大多数构建者，在意识到超过 10–20 轮之后就会变成一团 LLM 无法恢复的乱麻时，都**把「工具调用循环」这个想法搁到了一边**。即便智能体能 90% 的时候做对，那也离「好到能交到客户手里」差了十万八千里。你能想象一个网页应用有 10% 的页面加载是崩溃的吗？

**2025-06-09 更新**——我很喜欢 [@swyx](https://x.com/swyx/status/1932125643384455237) 的这个说法：

[![swyx 的推文截图](https://github.com/user-attachments/assets/c7d94042-e4b9-4b87-87fd-55c7ff94bb3b)](https://x.com/swyx/status/1932125643384455237)

### 真正有效的做法：微智能体

我**确实**在真实世界里经常看到一种做法：把智能体模式拿过来，撒进一个更宏观、更确定性的 DAG 里。

![微智能体 DAG](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/028-micro-agent-dag.png)

你可能会问：「那这种情况下为什么还要用智能体？」——我们很快会讲到，但基本原因是：让语言模型去管理范围清晰的一组任务，很容易把真人反馈纳入进来，把反馈翻译成工作流步骤，同时不会打转成上下文错误的死循环。（[因子 1](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-01-natural-language-to-tool-calls.md)、[因子 3](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)、[因子 7](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)）

> #### 让语言模型去管理范围清晰的一组任务，很容易把真人反馈纳入进来……同时不会打转成上下文错误的死循环

### 一个真实的微智能体

下面这个例子展示了确定性代码如何运行一个微智能体，专门负责部署中的人在环中（human-in-the-loop）步骤。

![deploybot 概览](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/029-deploybot-high-level.png)

- **人类**把 PR 合并到 GitHub 主分支
- **确定性代码**部署到预发环境（staging）
- **确定性代码**对预发环境跑端到端（e2e）测试
- **确定性代码**把生产部署交给智能体，初始上下文是：「把 SHA 4af9ec0 部署到生产环境」
- **智能体**调用 `deploy_frontend_to_prod(4af9ec0)`
- **确定性代码**就这个操作请求人类批准
- **人类**拒绝，并给出反馈「能不能先部署后端？」
- **智能体**调用 `deploy_backend_to_prod(4af9ec0)`
- **确定性代码**就这个操作请求人类批准
- **人类**批准
- **确定性代码**执行后端部署
- **智能体**调用 `deploy_frontend_to_prod(4af9ec0)`
- **确定性代码**就这个操作请求人类批准
- **人类**批准
- **确定性代码**执行前端部署
- **智能体**判定任务已成功完成，收工！
- **确定性代码**对生产环境跑端到端测试
- **确定性代码**任务完成，或者交给回滚智能体去审查失败并视情况回滚

这个例子基于一个[我们真正上线、用来管理 Humanlayer 部署的开源智能体](https://github.com/got-agents/agents/tree/main/deploybot-ts)。下面是我上周和它的一次真实对话：

![deploybot 真实对话](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/035-deploybot-conversation.png)

我们并没有给这个智能体一大堆工具或任务。LLM 的主要价值在于解析人类的自然语言反馈，并提出更新后的行动方案。我们尽可能把任务和上下文隔离开，让 LLM 聚焦在一个 5–10 步的小工作流里。

这里还有另一个[更经典的支持/聊天机器人演示](https://x.com/chainlit_io/status/1858613325921480922)。

### 那么智能体到底是什么？

- **提示（prompt）**——告诉 LLM 该怎么表现，以及它能用哪些「工具」。提示的输出是一个 JSON 对象，描述工作流中的下一步（「工具调用」或「函数调用」）。（[因子 2](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-02-own-your-prompts.md)）
- **switch 语句**——根据 LLM 返回的 JSON，决定拿它做什么。（[因子 8](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md) 的一部分）
- **累积的上下文**——存储已经发生的步骤及其结果。（[因子 3](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)）
- **for 循环**——直到 LLM 发出某种「终止」工具调用（或纯文本响应）为止，把 switch 语句的结果加入上下文窗口，再让 LLM 选择下一步。（[因子 8](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)）

![四个组件](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/040-4-components.png)

在「deploybot」这个例子里，自己掌控控制流和上下文累积带来了几点好处：

- 在**switch 语句**和 **for 循环**里，我们可以劫持控制流，暂停下来等待人类输入，或等待长时间运行的任务完成
- 我们可以轻易地把**上下文**窗口序列化，用于暂停+恢复
- 在**提示**里，我们可以极尽所能地优化「如何把指令和『到目前为止发生了什么』传给 LLM」

[第二部分](https://github.com/humanlayer/12-factor-agents#12-factor-agents)会**把这些模式形式化**，使它们能被应用在任何软件项目上，添加令人印象深刻的 AI 功能，而无需全盘接受传统「AI 智能体」的实现方式与定义。

---

# 12 个因子详解

## 因子 1：从自然语言到工具调用

智能体构建中最常见的模式之一，是把自然语言转换成结构化的工具调用。这是个强大的模式，能让你构建出可以对任务进行推理并执行的智能体。

![从自然语言到工具调用](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/110-natural-language-tool-calls.png)

当这个模式被原子化地应用时，它就是把这样一句话：

> 你能给 Terri 创建一个 750 美元的付款链接吗？她赞助了二月的 AI tinkerers meetup。

翻译成一个描述 Stripe API 调用的结构化对象：

```json
{
  "function": {
    "name": "create_payment_link",
    "parameters": {
      "amount": 750,
      "customer": "cust_128934ddasf9",
      "product": "prod_8675309",
      "price": "prc_09874329fds",
      "quantity": 1,
      "memo": "Hey Jeff - see below for the payment link for the february ai tinkerers meetup"
    }
  }
}
```

**注**：现实中 Stripe API 要更复杂一些，[真正做这件事的智能体](https://github.com/dexhorthy/mailcrew)（[视频](https://www.youtube.com/watch?v=f_cKnoPC_Oo)）会先列出客户、商品、价格等，以便用正确的 ID 构造这个请求体，或者把这些 ID 放进提示/上下文窗口里（不过下面我们会看到，这两者其实差不多是一回事！）。

接下来，确定性代码可以接手这个请求体，拿它去做点什么。（更多见[因子 3](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)）

```python
# The LLM takes natural language and returns a structured object
nextStep = await llm.determineNextStep(
  """
  create a payment link for $750 to Jeff 
  for sponsoring the february AI tinkerers meetup
  """
  )

# Handle the structured output based on its function
if nextStep.function == 'create_payment_link':
    stripe.paymentlinks.create(nextStep.parameters)
    return  # or whatever you want, see below
elif nextStep.function == 'something_else':
    # ... more cases
    pass
else:  # the model didn't call a tool we know about
    # do something else
    pass
```

**注**：一个完整的智能体接下来会收到 API 调用的结果，然后带着结果继续循环，最终返回类似这样的话：

> 我已经为 Terri 创建了一个 750 美元的付款链接，她赞助了二月的 AI tinkerers meetup。链接在此：https://buy.stripe.com/test_1234567890

**不过**，我们在这里会跳过那一步，把它留到另一个因子里，要不要一起采纳由你决定！

## 因子 2：自己掌控你的提示

不要把 prompt engineering 外包给框架。

![自己掌控你的提示](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/120-own-your-prompts.png)

顺便说一句，[这远不是什么新鲜建议](https://hamel.dev/blog/posts/prompt/)：

![关于 prompt engineering 的推文截图](https://github.com/user-attachments/assets/575bab37-0f96-49fb-9ce3-9a883cdd420b)

有些框架提供这种「黑盒」式做法：

```python
agent = Agent(
  role="...",
  goal="...",
  personality="...",
  tools=[tool1, tool2, tool3]
)

task = Task(
  instructions="...",
  expected_output=OutputModel
)

result = agent.run(task)
```

这对快速引入一些顶级的 prompt engineering 来起步很有帮助，但通常很难调优，也很难逆向工程，去把完全正确的 token 送进模型。

反过来，自己掌控提示，把它当作一等公民的代码来对待：

```rust
function DetermineNextStep(thread: string) -> DoneForNow | ListGitTags | DeployBackend | DeployFrontend | RequestMoreInformation {
  prompt #"
    {{ _.role("system") }}
    
    You are a helpful assistant that manages deployments for frontend and backend systems.
    You work diligently to ensure safe and successful deployments by following best practices
    and proper deployment procedures.
    
    Before deploying any system, you should check:
    - The deployment environment (staging vs production)
    - The correct tag/version to deploy
    - The current system status
    
    You can use tools like deploy_backend, deploy_frontend, and check_deployment_status
    to manage deployments. For sensitive deployments, use request_approval to get
    human verification.
    
    Always think about what to do first, like:
    - Check current deployment status
    - Verify the deployment tag exists
    - Request approval if needed
    - Deploy to staging before production
    - Monitor deployment progress
    
    {{ _.role("user") }}

    {{ thread }}
    
    What should the next step be?
  "#
}
```

（上面这个例子用 [BAML](https://github.com/boundaryml/baml) 生成提示，但你也可以用任何 prompt engineering 工具，甚至手工套模板。）

如果这个签名看起来有点奇怪，我们在[因子 4——工具不过是结构化输出](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-04-tools-are-structured-outputs.md)里会讲到。

```typescript
function DetermineNextStep(thread: string) -> DoneForNow | ListGitTags | DeployBackend | DeployFrontend | RequestMoreInformation {
```

自己掌控提示的关键好处：

1. **完全控制**：精确写出你的智能体需要的指令，没有黑盒抽象
2. **测试与评测**：像对待其他代码一样，为提示建立测试和评测
3. **迭代**：根据真实世界的表现快速修改提示
4. **透明**：清楚知道你的智能体到底在按什么指令工作
5. **角色劫持（Role Hacking）**：利用那些支持非标准使用 user/assistant 角色的 API——比如现在已弃用的 OpenAI「completions」非对话式 API。这也包括一些所谓的「model gaslighting」技巧

记住：提示是你的应用逻辑与 LLM 之间的主要接口。

完全掌控提示，才能给你生产级智能体所需的灵活性和提示控制力。

我不知道最好的提示长什么样，但我知道你需要能试**一切**的灵活性。

## 因子 3：自己掌控你的上下文窗口

你未必需要使用标准的、基于消息的格式来向 LLM 传递上下文。

> #### 在任何时刻，你在智能体里给 LLM 的输入都是「到目前为止发生了什么，下一步是什么」

一切都是上下文工程（context engineering）。[LLM 是无状态的函数](https://thedataexchange.media/baml-revolution-in-ai-engineering/)，把输入变成输出。要得到最好的输出，你就得给它最好的输入。

构建好的上下文意味着：

- 你给模型的提示和指令
- 你检索到的任何文档或外部数据（例如 RAG）
- 任何过去的状态、工具调用、结果或其他历史
- 任何来自相关但独立的会话/历史的过去消息或事件（记忆）
- 关于要输出什么结构化数据的指令

![上下文的构成](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/130-own-your-context-building.png)

### 关于上下文工程

本指南讲的是如何从当下的模型中榨出尽可能多的东西。特别地，以下这些不在讨论范围内：

- 修改模型参数，比如 temperature、top_p、frequency_penalty、presence_penalty 等
- 训练你自己的补全模型或嵌入模型
- 微调现有模型

再说一次，我不知道把上下文交给 LLM 的最佳方式是什么，但我知道你需要能试**一切**的灵活性。

#### 标准 vs 自定义上下文格式

大多数 LLM 客户端使用这样的标准消息格式：

```yaml
[
  {
    "role": "system",
    "content": "You are a helpful assistant..."
  },
  {
    "role": "user",
    "content": "Can you deploy the backend?"
  },
  {
    "role": "assistant",
    "content": null,
    "tool_calls": [
      {
        "id": "1",
        "name": "list_git_tags",
        "arguments": "{}"
      }
    ]
  },
  {
    "role": "tool",
    "name": "list_git_tags",
    "content": "{\"tags\": [{\"name\": \"v1.2.3\", \"commit\": \"abc123\", \"date\": \"2024-03-15T10:00:00Z\"}, {\"name\": \"v1.2.2\", \"commit\": \"def456\", \"date\": \"2024-03-14T15:30:00Z\"}, {\"name\": \"v1.2.1\", \"commit\": \"abe033d\", \"date\": \"2024-03-13T09:15:00Z\"}]}",
    "tool_call_id": "1"
  }
]
```

这对大多数用例都很管用，但如果你想真正从当下的 LLM 里榨出**最多**，你需要用尽可能 token 高效、注意力高效的方式把上下文送进 LLM。

作为标准消息格式的替代方案，你可以构建一套为自己的用例优化的上下文格式。例如，你可以使用自定义对象，并视情况把它们打包/展开进一条或多条 user、system、assistant 或 tool 消息里。

下面是把整个上下文窗口塞进单条 user 消息的例子：

```yaml

[
  {
    "role": "system",
    "content": "You are a helpful assistant..."
  },
  {
    "role": "user",
    "content": |
            Here's everything that happened so far:
        
        <slack_message>
            From: @alex
            Channel: #deployments
            Text: Can you deploy the backend?
        </slack_message>
        
        <list_git_tags>
            intent: "list_git_tags"
        </list_git_tags>
        
        <list_git_tags_result>
            tags:
              - name: "v1.2.3"
                commit: "abc123"
                date: "2024-03-15T10:00:00Z"
              - name: "v1.2.2"
                commit: "def456"
                date: "2024-03-14T15:30:00Z"
              - name: "v1.2.1"
                commit: "ghi789"
                date: "2024-03-13T09:15:00Z"
        </list_git_tags_result>
        
        what's the next step?
    }
]
```

模型也许能从你提供的工具 schema 推断出你在问它 `what's the next step`，但把它写进提示模板里总没坏处。

### 代码示例

我们可以这样构建：

```python

class Thread:
  events: List[Event]

class Event:
  # could just use string, or could be explicit - up to you
  type: Literal["list_git_tags", "deploy_backend", "deploy_frontend", "request_more_information", "done_for_now", "list_git_tags_result", "deploy_backend_result", "deploy_frontend_result", "request_more_information_result", "done_for_now_result", "error"]
  data: ListGitTags | DeployBackend | DeployFrontend | RequestMoreInformation |  
        ListGitTagsResult | DeployBackendResult | DeployFrontendResult | RequestMoreInformationResult | string

def event_to_prompt(event: Event) -> str:
    data = event.data if isinstance(event.data, str) \
           else stringifyToYaml(event.data)

    return f"<{event.type}>\n{data}\n</{event.type}>"


def thread_to_prompt(thread: Thread) -> str:
  return '\n\n'.join(event_to_prompt(event) for event in thread.events)
```

#### 上下文窗口示例

用这种思路，上下文窗口可能是这样的：

**最初的 Slack 请求：**

```xml
<slack_message>
    From: @alex
    Channel: #deployments
    Text: Can you deploy the latest backend to production?
</slack_message>
```

**列出 Git 标签之后：**

```xml
<slack_message>
    From: @alex
    Channel: #deployments
    Text: Can you deploy the latest backend to production?
    Thread: []
</slack_message>

<list_git_tags>
    intent: "list_git_tags"
</list_git_tags>

<list_git_tags_result>
    tags:
      - name: "v1.2.3"
        commit: "abc123"
        date: "2024-03-15T10:00:00Z"
      - name: "v1.2.2"
        commit: "def456"
        date: "2024-03-14T15:30:00Z"
      - name: "v1.2.1"
        commit: "ghi789"
        date: "2024-03-13T09:15:00Z"
</list_git_tags_result>
```

**出错并恢复之后：**

```xml
<slack_message>
    From: @alex
    Channel: #deployments
    Text: Can you deploy the latest backend to production?
    Thread: []
</slack_message>

<deploy_backend>
    intent: "deploy_backend"
    tag: "v1.2.3"
    environment: "production"
</deploy_backend>

<error>
    error running deploy_backend: Failed to connect to deployment service
</error>

<request_more_information>
    intent: "request_more_information_from_human"
    question: "I had trouble connecting to the deployment service, can you provide more details and/or check on the status of the service?"
</request_more_information>

<human_response>
    data:
      response: "I'm not sure what's going on, can you check on the status of the latest workflow?"
</human_response>
```

从这里，你的下一步可能是：

```python
nextStep = await determine_next_step(thread_to_prompt(thread))
```

```python
{
  "intent": "get_workflow_status",
  "workflow_name": "tag_push_prod.yaml",
}
```

XML 风格格式只是一个例子——重点是你可以构建对自己的应用有意义的格式。如果你有灵活性去尝试不同的上下文结构、去决定存什么和往 LLM 传什么，你会得到更好的质量。

自己掌控上下文窗口的关键好处：

1. **信息密度**：以最大化 LLM 理解的方式组织信息
2. **错误处理**：用有助于 LLM 恢复的格式包含错误信息。考虑在错误和失败调用解决后把它们从上下文窗口里隐藏掉
3. **安全**：控制哪些信息传给 LLM，过滤掉敏感数据
4. **灵活性**：随着你摸清什么最适合自己的用例，调整格式
5. **token 效率**：为 token 效率和 LLM 理解优化上下文格式

上下文包括：提示、指令、RAG 文档、历史、工具调用、记忆。

记住：上下文窗口是你与 LLM 的主要接口。掌控如何组织和呈现信息，能显著提升智能体的表现。

例子——信息密度：同一条消息，更少的 token：

![信息密度对比](https://github.com/user-attachments/assets/5cf041c6-72da-4943-be8a-99c73162b12a)

### 别光听我说

12-factor agents 发布大约两个月后，context engineering 开始成为一个相当流行的说法。

[![Karpathy 的推文](https://github.com/user-attachments/assets/97e6e667-c35f-4855-8233-af40f05d6bce)](https://x.com/karpathy/status/1937902205765607626) [![tobi 的推文](https://github.com/user-attachments/assets/7e6f5738-0d38-4910-82d1-7f5785b82b99)](https://x.com/tobi/status/1935533422589399127)

另外 [@lenadroid](https://x.com/lenadroid) 在 2025 年 7 月做了一份相当不错的 [Context Engineering Cheat Sheet](https://x.com/lenadroid/status/1943685060785524824)。

反复出现的主题是：我不知道什么是最好的方法，但我知道你需要能试**一切**的灵活性。

## 因子 4：工具不过是结构化输出

工具不需要很复杂。本质上，它们就是 LLM 输出的、用来触发确定性代码的结构化输出。

![工具不过是结构化输出](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/140-tools-are-just-structured-outputs.png)

举例来说，假设你有两个工具：`CreateIssue` 和 `SearchIssues`。让 LLM「从几个工具里选一个用」，本质上就是让它输出我们可以解析成代表这些工具的对象。

```python

class Issue:
  title: str
  description: str
  team_id: str
  assignee_id: str

class CreateIssue:
  intent: "create_issue"
  issue: Issue

class SearchIssues:
  intent: "search_issues"
  query: str
  what_youre_looking_for: str
```

模式很简单：

1. LLM 输出结构化 JSON
3. 确定性代码执行相应的动作（比如调用外部 API）
4. 结果被捕获并喂回上下文

这在 LLM 的决策和你应用的动作之间形成了清晰的分离。LLM 决定做什么，但你的代码控制怎么做。LLM「调用了一个工具」，并不意味着你就必须在每次都以同样的方式执行某个对应的函数。

回想一下上面那个 switch 语句：

```python
if nextStep.intent == 'create_payment_link':
    stripe.paymentlinks.create(nextStep.parameters)
    return # or whatever you want, see below
elif nextStep.intent == 'wait_for_a_while': 
    # do something monadic idk
else: #... the model didn't call a tool we know about
    # do something else
```

**注**：关于「纯提示」vs「工具调用」vs「JSON 模式」各自的好处与性能取舍，已经有很多讨论。我们很快会链接一些资料，但这里不展开。见[Prompting vs JSON Mode vs Function Calling vs Constrained Generation vs SAP](https://www.boundaryml.com/blog/schema-aligned-parsing)、[When should I use function calling, structured outputs, or JSON mode?](https://www.vellum.ai/blog/when-should-i-use-function-calling-structured-outputs-or-json-mode#:~:text=We%20don%27t%20recommend%20using%20JSON,always%20use%20Structured%20Outputs%20instead) 以及 [OpenAI JSON vs Function Calling](https://docs.llamaindex.ai/en/stable/examples/llm/openai_json_vs_function_calling/)。

「下一步」未必像「运行一个纯函数并返回结果」那样原子化。当你把「工具调用」理解为「模型输出一段 JSON，描述确定性代码该做什么」时，你会获得大量灵活性。把这和[因子 8：自己掌控控制流](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)结合起来看。

## 因子 5：统一执行状态与业务状态

即便在 AI 世界之外，很多基础设施系统也试图把「执行状态」和「业务状态」分开。对 AI 应用而言，这可能涉及复杂的抽象，用来追踪当前步骤、下一步、等待状态、重试次数等等。这种分离引入了复杂度，有时值得，但对你的用例来说可能过度设计。

一如既往，什么对你的应用是对的，由你决定。但别以为你**必须**分开管理它们。

更清楚地说：

- **执行状态**：当前步骤、下一步、等待状态、重试次数等
- **业务状态**：智能体工作流到目前为止发生了什么（例如 OpenAI 消息列表、工具调用及其结果列表等）

如果可能，简化——尽可能统一它们。

![统一状态](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/150-unify-state.png)

现实中，你可以把应用设计成能从上下文窗口推断出全部执行状态。很多情况下，执行状态（当前步骤、等待状态等）就是关于「到目前为止发生了什么」的元数据。

你可能有一些不能放进上下文窗口的东西，比如 session id、密码上下文等，但你的目标应该是把这些东西减到最少。拥抱[因子 3](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)，你就能控制真正进入 LLM 的内容。

这个做法有几个好处：

1. **简单**：所有状态只有一个事实来源
2. **序列化**：线程可以轻易地序列化/反序列化
3. **调试**：全部历史都集中在一处可见
4. **灵活性**：添加新的状态只需添加新的事件类型
5. **恢复**：只要加载线程就能从任意点恢复
6. **分叉**：把线程的一部分复制到一个新的上下文/状态 ID，就能在任意点分叉
7. **人类界面与可观测性**：把线程转换成人类可读的 markdown 或丰富的 Web 应用 UI，轻而易举

## 因子 6：用简单的 API 启动/暂停/恢复

智能体就是程序，我们对如何启动、查询、恢复和停止它们是有期待的。

![暂停-恢复动画](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/160-pause-resume-with-simple-apis.png)

用户、应用、流水线和其他智能体应该能通过简单的 API 轻松启动一个智能体。

智能体以及编排它的确定性代码，应该能在需要长时间运行操作时暂停智能体。

像 webhook 这样的外部触发器应该能让智能体从上次停下的地方恢复，而无需与智能体编排器深度集成。

这与[因子 5——统一执行状态与业务状态](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md)和[因子 8——自己掌控控制流](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)密切相关，但可以独立实现。

**注**——AI 编排器通常允许暂停和恢复，但不允许在工具选择与工具执行之间暂停。另见[因子 7——用工具调用联系人类](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)和[因子 11——从任何地方触发，到用户所在之处去找他们](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-11-trigger-from-anywhere.md)。

## 因子 7：用工具调用联系人类

默认情况下，LLM API 依赖一个高风险的基本 token 选择：我们返回的是纯文本内容，还是结构化数据？

![用工具联系人类](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/170-contact-humans-with-tools.png)

你把很大的权重压在了第一个 token 的选择上。在「东京的天气」这个例子里，这个 token 是

> 「the」

但在 `fetch_weather` 这个例子里，它是某个表示 JSON 对象开始的特殊 token。

> |JSON>

你也许能通过让 LLM **总是**输出 JSON 来获得更好的结果，然后用一些自然语言 token 来声明意图，比如 `request_human_input` 或 `done_for_now`（而不是用 `check_weather_in_city` 这样的「正规」工具）。

同样，这未必能带来性能提升，但你应该做实验，并确保自己能自由地尝试奇怪的东西以拿到最好的结果。

```python

class Options:
  urgency: Literal["low", "medium", "high"]
  format: Literal["free_text", "yes_no", "multiple_choice"]
  choices: List[str]

# Tool definition for human interaction
class RequestHumanInput:
  intent: "request_human_input"
  question: str
  context: str
  options: Options

# Example usage in the agent loop
if nextStep.intent == 'request_human_input':
  thread.events.append({
    type: 'human_input_requested',
    data: nextStep
  })
  thread_id = await save_state(thread)
  await notify_human(nextStep, thread_id)
  return # Break loop and wait for response to come back with thread ID
else:
  # ... other cases
```

之后，你可能会收到来自某个处理 Slack、邮件、短信或其他事件的系统的 webhook。

```python

@app.post('/webhook')
def webhook(req: Request):
  thread_id = req.body.threadId
  thread = await load_state(thread_id)
  thread.events.push({
    type: 'response_from_human',
    data: req.body
  })
  # ... simplified for brevity, you likely don't want to block the web worker here
  next_step = await determine_next_step(thread_to_prompt(thread))
  thread.events.append(next_step)
  result = await handle_next_step(thread, next_step)
  # todo - loop or break or whatever you want

  return {"status": "ok"}
```

上面的代码包含了[因子 5——统一执行状态与业务状态](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md)、[因子 8——自己掌控控制流](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)、[因子 3——自己掌控你的上下文窗口](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)、[因子 4——工具不过是结构化输出](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-04-tools-are-structured-outputs.md)等多个因子的模式。

如果我们用的是[因子 3](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)里那种 XML 风格格式，几轮之后的上下文窗口可能是这样：

```xml

(snipped for brevity)

<slack_message>
    From: @alex
    Channel: #deployments
    Text: Can you deploy backend v1.2.3 to production?
    Thread: []
</slack_message>

<request_human_input>
    intent: "request_human_input"
    question: "Would you like to proceed with deploying v1.2.3 to production?"
    context: "This is a production deployment that will affect live users."
    options: {
        urgency: "high"
        format: "yes_no"
    }
</request_human_input>

<human_response>
    response: "yes please proceed"
    approved: true
    timestamp: "2024-03-15T10:30:00Z"
    user: "alex@company.com"
</human_response>

<deploy_backend>
    intent: "deploy_backend"
    tag: "v1.2.3"
    environment: "production"
</deploy_backend>

<deploy_backend_result>
    status: "success"
    message: "Deployment v1.2.3 to production completed successfully."
    timestamp: "2024-03-15T10:30:00Z"
</deploy_backend_result>
```

好处：

1. **指令清晰**：针对不同类型人类联系的工具，让 LLM 能更精确地表达
2. **内循环 vs 外循环**：让智能体工作流可以运行在传统 ChatGPT 式界面**之外**，那里控制流和上下文初始化可能是「智能体→人类」而不是「人类→智能体」（想想由 cron 或事件启动的智能体）
3. **多人类接入**：可以通过结构化事件轻松追踪和协调来自不同人类的输入
4. **多智能体**：这个简单抽象可以轻易扩展，支持「智能体→智能体」的请求与响应
5. **持久**：结合[因子 6——用简单的 API 启动/暂停/恢复](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md)，可以做出持久、可靠、可内省的多方协作工作流

[更多关于外循环智能体的内容在这里](https://theouterloop.substack.com/p/openais-realtime-api-is-a-step-towards)

![外循环智能体](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/175-outer-loop-agents.png)

和[因子 11——从任何地方触发，到用户所在之处去找他们](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-11-trigger-from-anywhere.md)配合得很好。

## 因子 8：自己掌控控制流

如果你自己掌控控制流，你能做很多好玩的事。

![控制流](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/180-control-flow.png)

为你的具体用例构建自己的控制结构。特别是，某些类型的工具调用可能是跳出循环、等待人类或某个长时间任务（比如训练流水线）响应的理由。你可能还想加入这些自定义实现：

- 工具调用结果的摘要或缓存
- 对结构化输出做 LLM-as-judge
- 上下文窗口压缩或其他[记忆管理](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)
- 日志、追踪和指标
- 客户端限流
- 持久化睡眠/暂停/「等待事件」

下面这个例子展示了三种可能的控制流模式：

- request_clarification：模型要求更多信息，跳出循环，等待人类响应
- fetch_git_tags：模型要求一份 git 标签列表，拉取标签，追加到上下文窗口，然后直接回传给模型
- deploy_backend：模型要求部署后端，这是高风险操作，所以跳出循环，等待人类批准

```python
def handle_next_step(thread: Thread):

  while True:
    next_step = await determine_next_step(thread_to_prompt(thread))
    
    # inlined for clarity - in reality you could put 
    # this in a method, use exceptions for control flow, or whatever you want
    if next_step.intent == 'request_clarification':
      thread.events.append({
        type: 'request_clarification',
          data: nextStep,
        })

      await send_message_to_human(next_step)
      await db.save_thread(thread)
      # async step - break the loop, we'll get a webhook later
      break
    elif next_step.intent == 'fetch_open_issues':
      thread.events.append({
        type: 'fetch_open_issues',
        data: next_step,
      })

      issues = await linear_client.issues()

      thread.events.append({
        type: 'fetch_open_issues_result',
        data: issues,
      })
      # sync step - pass the new context to the LLM to determine the NEXT next step
      continue
    elif next_step.intent == 'create_issue':
      thread.events.append({
        type: 'create_issue',
        data: next_step,
      })

      await request_human_approval(next_step)
      await db.save_thread(thread)
      # async step - break the loop, we'll get a webhook later
      break
```

这个模式让你能按需打断并恢复智能体的流程，创造更自然的对话和工作流。

**例子**——我对市面上每个 AI 框架的第一号功能需求，就是我们得能在智能体干活时打断它、之后再恢复，**尤其**是在工具**被选中**的那一刻与工具**被调用**的那一刻之间。

没有这种级别的可恢复性/粒度，就无法在工具调用运行之前审查/批准它，这意味着你被迫三选一：

1. 把任务停在内存里等长时间操作完成（想想 `while...sleep`），进程一旦被中断就从头重来
2. 把智能体限制在只有研究、摘要这类低风险、低代价的调用上
3. 让智能体去做更大、更有用的事，然后 yolo 祈祷它别搞砸

你可能会注意到，这与[因子 5——统一执行状态与业务状态](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md)和[因子 6——用简单的 API 启动/暂停/恢复](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md)密切相关，但可以独立实现。

## 因子 9：把错误压缩进上下文窗口

这一条有点短，但值得一提。智能体的好处之一是「自愈」——对于短任务，LLM 可能调用一个失败的工具。好的 LLM 有相当大的概率能读懂错误信息或堆栈跟踪，并在下一次工具调用里弄清楚该改什么。

大多数框架都实现了这一点，但你**只做这一件事**、不做其他 11 个因子也能用。举个例子：

```python
thread = {"events": [initial_message]}

while True:
  next_step = await determine_next_step(thread_to_prompt(thread))
  thread["events"].append({
    "type": next_step.intent,
    "data": next_step,
  })
  try:
    result = await handle_next_step(thread, next_step) # our switch statement
  except Exception as e:
    # if we get an error, we can add it to the context window and try again
    thread["events"].append({
      "type": 'error',
      "data": format_error(e),
    })
    # loop, or do whatever else here to try to recover
```

你可能想为某个特定工具调用实现一个 errorCounter，把单个工具的尝试限制在 3 次左右，或者其他对你的用例有意义的逻辑。

```python
consecutive_errors = 0

while True:

  # ... existing code ...

  try:
    result = await handle_next_step(thread, next_step)
    thread["events"].append({
      "type": next_step.intent + '_result',
      data: result,
    })
    # success! reset the error counter
    consecutive_errors = 0
  except Exception as e:
    consecutive_errors += 1
    if consecutive_errors < 3:
      # do the loop and try again
      thread["events"].append({
        "type": 'error',
        "data": format_error(e),
      })
    else:
      # break the loop, reset parts of the context window, escalate to a human, or whatever else you want to do
      break
  }
}
```

碰到某个连续错误阈值，也许正是[升级给人类](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)的好时机——无论是通过模型决策，还是通过确定性地接管控制流。

![错误处理](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/190-factor-9-errors-static.png)

好处：

1. **自愈**：LLM 能读懂错误信息，并在后续工具调用中弄清楚该改什么
2. **持久**：即便某次工具调用失败，智能体也能继续运行

我敢肯定你会发现：如果你**太**依赖这个，智能体会开始打转，可能一遍又一遍重复同一个错误。

这时候就轮到[因子 8——自己掌控控制流](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)和[因子 3——自己掌控你的上下文构建](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)上场了——你不必把原始错误原样放回去，你完全可以重构它的表示方式、把之前的事件从上下文窗口里移除，或者用任何你发现的、能让智能体回到正轨的确定性做法。

但防止错误打转的头号方式，是拥抱[因子 10——小而专注的智能体](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md)。

## 因子 10：小而专注的智能体

与其构建试图做所有事情的单体智能体，不如构建把一件事做好的小智能体。智能体只是一个更大的、主要由确定性代码构成的系统里的一块积木。

![小而专注的智能体](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/1a0-small-focused-agents.png)

这里的关键洞察关乎 LLM 的局限：任务越大越复杂，需要的步骤就越多，上下文窗口也就越长。随着上下文增长，LLM 更容易迷路或失焦。把智能体限制在特定领域、3–10 步、最多 20 步左右，我们就能让上下文窗口保持可控，让 LLM 表现保持高位。

> #### 随着上下文增长，LLM 更容易迷路或失焦

小而专注的智能体的好处：

1. **上下文可控**：更小的上下文窗口意味着更好的 LLM 表现
2. **职责清晰**：每个智能体都有明确的边界和目的
3. **更可靠**：在复杂工作流中迷路的概率更低
4. **更易测试**：测试和验证特定功能更简单
5. **更好调试**：出问题时更容易定位和修复

### 如果 LLM 变得更聪明了呢？

如果 LLM 聪明到能处理 100 步以上的工作流，我们还需要这个吗？

一句话：需要。随着智能体和 LLM 变强，它们**可能**自然会扩展到能处理更长的上下文窗口。这意味着能处理一个更大 DAG 中的更多部分。这种小而专注的做法能确保你**今天**就能拿到结果，同时让你做好准备，等 LLM 的上下文窗口变得更可靠时，再慢慢扩大智能体的范围。（如果你以前重构过大型确定性代码库，现在大概在点头。）

![智能体范围增长](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/1a5-agent-scope-grow.gif)

有意地控制智能体的大小/范围，只以能维持质量的方式扩张，这才是关键。正如[打造 NotebookLM 的团队所说](https://open.substack.com/pub/swyx/p/notebooklm?selection=08e1187c-cfee-4c63-93c9-71216640a5f8&utm_campaign=post-share-selection&utm_medium=web)：

> 我总觉得，AI 构建中最有魔力的时刻，总是出现在我离模型能力边界非常、非常、非常近的时候。

不管这条边界在哪里，只要你能找到它并且稳定地踩准，你就能构建出有魔力的体验。这里有很多护城河可以挖，但一如既往，它们需要一些工程上的严谨。

## 因子 11：从任何地方触发，到用户所在之处去找他们

如果你在等 [humanlayer](https://humanlayer.dev) 的推销，你等到了。如果你已经做了[因子 6——用简单的 API 启动/暂停/恢复](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md)和[因子 7——用工具调用联系人类](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)，你就准备好纳入这个因子了。

![从任何地方触发](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/1b0-trigger-from-anywhere.png)

让用户能从 Slack、邮件、短信或任何他们想要的渠道触发智能体。让智能体也能通过同样的渠道回应。

好处：

- **到用户所在之处去找他们**：这能帮你构建出像真人——至少像数字同事——的 AI 应用
- **外循环智能体**：让智能体能被非人类触发，比如事件、cron、故障告警等等。它们可能工作 5 分钟、20 分钟、90 分钟，但当到达关键节点时，它们能联系人类寻求帮助、反馈或批准
- **高风险工具**：如果你能快速地把各种人类拉进来，你就可以让智能体接触更高风险的操作，比如发送对外邮件、更新生产数据等等。维持清晰的标准，能让你对[做更大更好的事](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md#what-if-llms-get-smarter)的智能体有可审计性和信心

## 因子 12：把你的智能体做成无状态归约器

好吧，到这里我们已经写了 1000 多行 markdown 了。这一条主要就是图个乐。

![无状态归约器](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/1c0-stateless-reducer.png)

![智能体即 foldl](https://raw.githubusercontent.com/humanlayer/12-factor-agents/main/img/1c5-agent-foldl.png)

## 附录：因子 13——预取你可能需要的所有上下文

如果模型有很高的概率会调用工具 X，就不要浪费 token 往返去让模型来取它。也就是说，不要写成这样的伪提示：

```jinja
When looking at deployments, you will likely want to fetch the list of published git tags,
so you can use it to deploy to prod.

Here's what happened so far:

{{ thread.events }}

What's the next step?

Answer in JSON format with one of the following intents:

{
  intent: 'deploy_backend_to_prod',
  tag: string
} OR {
  intent: 'list_git_tags'
} OR {
  intent: 'done_for_now',
  message: string
}
```

而代码长这样：

```python
thread = {"events": [initial_message]}
next_step = await determine_next_step(thread)

while True:
  switch next_step.intent:
    case 'list_git_tags':
      tags = await fetch_git_tags()
      thread["events"].append({
        type: 'list_git_tags',
        data: tags,
      })
    case 'deploy_backend_to_prod':
      deploy_result = await deploy_backend_to_prod(next_step.data.tag)
      thread["events"].append({
        "type": 'deploy_backend_to_prod',
        "data": deploy_result,
      })
    case 'done_for_now':
      await notify_human(next_step.message)
      break
    # ...
```

你不如直接把标签取来放进上下文窗口，像这样：

```diff
- When looking at deployments, you will likely want to fetch the list of published git tags,
- so you can use it to deploy to prod.

+ The current git tags are:

+ {{ git_tags }}


Here's what happened so far:

{{ thread.events }}

What's the next step?

Answer in JSON format with one of the following intents:

{
  intent: 'deploy_backend_to_prod',
  tag: string
- } OR {
-   intent: 'list_git_tags'
} OR {
  intent: 'done_for_now',
  message: string
}

```

而代码长这样：

```diff
thread = {"events": [initial_message]}
+ git_tags = await fetch_git_tags()

- next_step = await determine_next_step(thread)
+ next_step = await determine_next_step(thread, git_tags)

while True:
  switch next_step.intent:
-    case 'list_git_tags':
-      tags = await fetch_git_tags()
-      thread["events"].append({
-        type: 'list_git_tags',
-        data: tags,
-      })
    case 'deploy_backend_to_prod':
      deploy_result = await deploy_backend_to_prod(next_step.data.tag)
      thread["events"].append({
        "type": 'deploy_backend_to_prod',
        "data": deploy_result,
      })
    case 'done_for_now':
      await notify_human(next_step.message)
      break
    # ...
```

或者干脆把标签放进线程里，并从提示模板里删掉那个特定参数：

```diff
thread = {"events": [initial_message]}
+ # add the request
+ thread["events"].append({
+  "type": 'list_git_tags',
+ })

git_tags = await fetch_git_tags()

+ # add the result
+ thread["events"].append({
+  "type": 'list_git_tags_result',
+  "data": git_tags,
+ })

- next_step = await determine_next_step(thread, git_tags)
+ next_step = await determine_next_step(thread)

while True:
  switch next_step.intent:
    case 'deploy_backend_to_prod':
      deploy_result = await deploy_backend_to_prod(next_step.data.tag)
      thread["events"].append(deploy_result)
    case 'done_for_now':
      await notify_human(next_step.message)
      break
    # ...
```

总之：

> #### 如果你已经知道想让模型调用哪些工具，那就**确定性地**直接调用它们，让模型去做难的那部分——搞清楚如何使用它们的输出

再说一次，AI 工程就是[上下文工程](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)。

## 荣誉提名 / 其他建议

- [因子 13：预取你可能需要的所有上下文](https://github.com/humanlayer/12-factor-agents/blob/main/content/appendix-13-pre-fetch.md)

## 相关资源

- 在这里为这份指南[做贡献](https://github.com/humanlayer/12-factor-agents)
- 2025 年 3 月，我在 [Tool Use 播客的一集](https://youtu.be/8bIHcttkOTE)里聊了很多这些内容
- 我在 [The Outer Loop](https://theouterloop.substack.com) 写一些这类东西
- 我和 [@hellovai](https://github.com/hellovai) 一起做[关于最大化 LLM 表现的网络研讨会](https://github.com/hellovai/ai-that-works/tree/main)
- 我们在 [got-agents/agents](https://github.com/got-agents/agents) 下用这套方法构建开源智能体
- 我们无视了自己所有的建议，做了一个[在 Kubernetes 里运行分布式智能体的框架](https://github.com/humanlayer/kubechain)
- 这份指南里的其他链接：
  - [12 Factor Apps](https://12factor.net)
  - [Building Effective Agents（Anthropic）](https://www.anthropic.com/engineering/building-effective-agents#agents)
  - [Prompts are Functions](https://thedataexchange.media/baml-revolution-in-ai-engineering/)
  - [Library patterns: Why frameworks are evil](https://tomasp.net/blog/2015/library-frameworks/)
  - [The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction)
  - [Mailcrew Agent](https://github.com/dexhorthy/mailcrew)
  - [Mailcrew 演示视频](https://www.youtube.com/watch?v=f_cKnoPC_Oo)
  - [Chainlit 演示](https://x.com/chainlit_io/status/1858613325921480922)
  - [TypeScript for LLMs](https://www.linkedin.com/posts/dexterihorthy_llms-typescript-aiagents-activity-7290858296679313408-Lh9e)
  - [Schema Aligned Parsing](https://www.boundaryml.com/blog/schema-aligned-parsing)
  - [Function Calling vs Structured Outputs vs JSON Mode](https://www.vellum.ai/blog/when-should-i-use-function-calling-structured-outputs-or-json-mode)
  - [BAML on GitHub](https://github.com/boundaryml/baml)
  - [OpenAI JSON vs Function Calling](https://docs.llamaindex.ai/en/stable/examples/llm/openai_json_vs_function_calling/)
  - [Outer Loop Agents](https://theouterloop.substack.com/p/openais-realtime-api-is-a-step-towards)
  - [Airflow](https://airflow.apache.org/)
  - [Prefect](https://www.prefect.io/)
  - [Dagster](https://dagster.io/)
  - [Inngest](https://www.inngest.com/)
  - [Windmill](https://www.windmill.dev/)
  - [The AI Agent Index（MIT）](https://aiagentindex.mit.edu/)
  - [NotebookLM on Finding Model Capability Boundaries](https://open.substack.com/pub/swyx/p/notebooklm?selection=08e1187c-cfee-4c63-93c9-71216640a5f8)

## 许可

全部内容与图片以 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 授权；代码以 [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0) 授权。

---

*译注：*
*1. 原文 README 把 12 个因子清单完整列了三次；本译文保留「短版」与详细章节两部分，第三次重复的清单不再复述，内容无删减。*
*2. 原文中部分动画（GIF）已随原文件下载并在正文中直接展示，例如智能体循环、智能体范围增长；另有状态统一、暂停恢复、错误处理等动画改为对应的静态演示图（`150-unify-state.png`、`160-pause-resume-with-simple-apis.png`、`190-factor-9-errors-static.png`），其原始动画链接仍可在正文对应位置找到。*
*3. 「视觉导航（Visual Nav）」是一张 12 宫格图片导航，属于页面导航元素，未翻译。*
*4. 因子 3 引用的 Karpathy、tobi、swyx 三条推文截图，以及因子 2 的 prompt engineering 推文截图、信息密度对比图，均改为引用原文图片地址（不存入本仓库）；原文中链接的 X 推文本身仍保留原 URL。*
