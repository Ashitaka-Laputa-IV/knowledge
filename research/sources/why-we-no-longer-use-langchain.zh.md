# 我们为什么不再用 LangChain 构建 AI 智能体

> **原文标题**：why we no longer use LangChain for building our AI agents
> **原文地址**：https://www.octomind.dev/blog/why-we-no-longer-use-langchain-for-building-our-ai-agents
> **作者**：Fabian Both（Octomind，Staff Deep Learning Engineer）
> **发布时间**：2024-06-20
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Octomind 与 Fabian Both 所有，本译文仅用于学习与研究

> **编者注**
>
> 原始域名 `octomind.dev` 在当前抓取环境中 TLS 握手失败，无法直连。本译文依据作者 Fabian Both 个人站点上标注「原发表于 Octomind」的完整转载版（https://fabianboth.dev/blog/why-we-no-longer-use-langchain-for-building-our-ai-agents ）翻译，正文内容与原文一致。

![DIY 章鱼插画](assets/why-we-no-longer-use-langchain/01-hero.webp)

---

当抽象弊大于利：在生产环境使用 LangChain 的经验教训，以及我们本该如何做

在 Octomind，我们用多个 LLM 驱动的 AI 智能体来自动创建和修复 Playwright 端到端测试。直到几个月前，我们还在用 [LangChain 框架](https://www.langchain.com/)做这件事。

这篇文章里，我会分享我们在 LangChain 上踩过的坑，以及为什么用模块化的构建块替换掉它那些僵硬的高层抽象后，我们的代码库更简单了，团队也更开心、更高效了。

## 背景

我们在生产环境用 LangChain 超过 12 个月：2023 年初引入，2024 年移除。

2023 年时 LangChain 看起来是我们最好的选择。它的组件和工具清单令人印象深刻，人气也一路飙升。它承诺能「*让开发者在一个下午内把想法变成可运行的代码*」。但随着我们的需求越来越复杂，问题开始浮现，LangChain 从生产力来源变成了摩擦来源。

当它的不灵活开始显现，我们很快发现自己得钻进 LangChain 内部，去改进系统更底层的行为。但 LangChain 有意对大量细节做了抽象，我们需要的那些底层代码往往很难写、甚至根本写不了。

## 过早成为框架的风险

AI 和 LLM 是变化极快的领域，每周都有新概念、新想法冒出来。所以当 LangChain 这样一个框架建立在多项新兴技术之上时，要设计出经得起时间考验的抽象是极其困难的。

我确信，如果换成我在他们那个时间点去造一个 LangChain 这样的框架，我也不会做得更好。错误总是事后看来一目了然，这篇文章的意图并不是不公平地批评 LangChain 的核心开发者或贡献者。每个人都在尽力而为。

**设计良好的抽象本身就很难**——哪怕需求已经被充分理解。而当你建模的组件正处于剧烈变化之中（比如智能体），更稳妥的做法是只对底层构建块使用抽象。

## LangChain 抽象的问题

最初我们的简单需求恰好与它的使用假设吻合时，LangChain 确实帮了忙。但它的高层抽象很快让代码变得更难理解、也更难维护。当团队花在理解和调试 LangChain 上的时间，和花在开发功能上的时间一样多时，这就不是什么好兆头了。

LangChain 在抽象上的问题，可以用一个把英文单词翻译成意大利语的简单例子来说明。

这是一个只用 OpenAI 包的 Python 示例：

```python
from openai import OpenAI

client = OpenAI(api_key="<your_api_key>")

text = "hello!"
language = "Italian"

messages = [
  {"role": "system", "content": "You are an expert translator"},
  {"role": "user", "content": f"Translate the following from English into {language}"},
  {"role": "user", "content": f"{text}"},
]

response = client.chat.completions.create(model="gpt-4o", messages=messages)
result = response.choices[0].message.content
```

这段代码简单易懂：一个类、一次函数调用，其余都是标准 Python。

再对比 LangChain 的版本：

```python
from langchain_openai import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

os.environ["OPENAI_API_KEY"] = "<your_api_key>"
text = "hello!"
language = "Italian"

prompt_template = ChatPromptTemplate.from_messages(
  [("system", "You are an expert translator"),
  ("user", "Translate the following from English into {language}"),
  ("user", "{text}")]
)

parser = StrOutputParser()
chain = prompt_template | model | parser
result = chain.invoke({"language": language, "text": text})
```

两段代码做的事大致相同，但相似之处也就到此为止。

现在我们有三个类和四次函数调用。最让人担心的是，它引入了三个新抽象：

- Prompt 模板：向 LLM 提供提示
- 输出解析器：处理 LLM 的输出
- 链（Chains）：LangChain 的「LCEL 语法」，重载了 Python 的 `|` 运算符

LangChain 做到的，只是增加了代码复杂度，看不出任何收益。

这段代码对早期原型来说或许还行。但**用于生产时，每个组件都必须被合理地理解**，这样它才不会在真实使用条件下突然炸掉。你必须遵守它给定的数据结构，并围绕这些抽象来设计你的应用。

再看一个 Python 里的抽象对比，这次是从 API 获取 JSON。

用内置的 http 包：

```python
import http.client
import json

conn = http.client.HTTPSConnection("api.example.com")
conn.request("GET","/data")
response = conn.getresponse()
data = json.loads(response.read().decode())
conn.close()
```

用 requests 包：

```python
import requests

response = requests.get("https://api.example.com/data")
data = response.json()
```

赢家显而易见。好的抽象给人的感觉就是这样。

诚然，这些都是很简单的例子。但我想说的是：好的抽象会简化你的代码，降低理解它所需的认知负担。

LangChain 想靠**把细节藏起来**、用更少的代码做更多的事，来让你的日子更好过。但当代价是牺牲简单性和灵活性时，抽象就失去了价值。

LangChain 还有个习惯：**在抽象之上再套抽象**，所以你经常被迫用嵌套抽象的思维去理解一个 API 该怎么正确使用。这不可避免地导致你要去读懂巨大的堆栈跟踪、去调试你没写过的框架内部代码，而不是去实现新功能。

## LangChain 对我们开发团队的影响

我们的应用大量使用 AI 智能体来执行不同类型的任务，比如测试用例发现、Playwright 测试生成和自动修复。

当我们想从单一顺序智能体的架构转向更复杂的架构时，LangChain 成了限制因素。比如生成子智能体并让它们与原来的智能体交互，或者让多个专职智能体互相交互。

还有一次，我们需要根据业务逻辑和 LLM 输出来动态改变智能体可访问的工具集合。但 LangChain 没有提供从外部观察智能体状态的方法，结果我们只能缩小实现范围，去迁就 LangChain Agents 那点有限的功能。

> 一旦把它移除，我们就不再需要把需求「翻译」成符合 LangChain 的解法。我们直接写代码就行。

那么，如果不用 LangChain，该用什么框架？也许你根本不需要框架。

## 构建 AI 应用需要框架吗？

LangChain 早期确实帮了我们：它提供了 LLM 相关功能，让我们能专注于构建应用。但事后看，长期来说不用框架对我们更有利。

LangChain 那一长串组件会给人一种错觉，好像构建 LLM 应用很复杂。但大多数应用真正需要的核心组件通常只有：

- 一个用于和 LLM 通信的客户端
- 用于函数调用的函数/工具
- 用于 RAG 的向量数据库
- 一个用于追踪、评测等的可观测性平台

其余要么是围绕这些组件的辅助工具（比如向量数据库用的分块与嵌入），要么就是常规的应用任务，比如通过数据持久化和缓存来管理文件与应用状态。

如果你不带框架开始 AI 开发之旅，是的，攒起自己的工具箱会更慢，也需要更多前期的学习和调研。但这些时间花得值，是对你自己和你应用未来的一笔值得的投资，因为你学到的是你将要身处其中的这个领域的基础。

大多数情况下，**你对 LLM 的用法会是简单直接的**。你主要就是在写顺序代码、迭代 prompt、提升输出的质量和可预测性。绝大多数任务用简单代码加少量外部包就能完成。

即便用智能体，你大概率也不会超出「在预定的顺序流程中做简单的智能体间通信，并用业务逻辑处理智能体状态和它们的响应」这个范围。这不需要框架。

> 智能体领域正在快速演进，有令人兴奋的可能性和有趣的用例，但我们建议在用法模式稳定下来之前，先保持简单。

## 用构建块保持快速和精简

假设你不是在往生产环境推垃圾代码，那么团队创新和迭代的速度就是最重要的成功指标。AI 领域的大量开发都是由实验和原型驱动的。

但框架通常是为**基于成熟使用模式去强制结构**而设计的——而 LLM 应用目前还没有这样的成熟模式。被迫把新想法翻译成框架特有的代码，会拖慢你的迭代速度。

构建块思路偏好简单的底层代码加上精心挑选的外部包，让架构保持精简，这样开发者能把注意力放在他们真正要解决的问题上。

所谓构建块，是指那种你感觉已经被充分理解、并且不太会变化的东西。比如向量数据库。它是一种已知类型的**模块化组件，有一套基线功能，因此可以轻易替换**。你的代码库需要精简且可适应，才能最大化学习速度，以及每一轮迭代带来的价值。

. . .

希望我够周全、够公平地描述了我们在 LangChain 上遇到的挑战，以及为什么彻底离开框架对我们的团队大有好处。

我们当前「模块化构建块 + 最小抽象」的策略，让我们现在开发得更快、摩擦更少。

---

*译注：原文第二个 LangChain 代码示例中 `model` 变量确实未在任何位置定义（`chain = prompt_template | model | parser` 直接引用了它），此处照录原文，未做修补。*
