# LLM 智能体不过是图——写给傻瓜的教程

> **原文标题**：LLM Agents are simply Graph — Tutorial For Dummies
> **原文地址**：https://zacharyhuang.substack.com/p/llm-agent-internal-as-a-graph-tutorial
> **作者**：Zachary Huang
> **发布时间**：2025-03-19
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Zachary Huang 所有，本译文仅用于学习与研究

> **译者说明**
>
> Substack 原文在当前网络环境下无法访问（TLS 握手失败），本译文依据作者本人发布在 DEV Community 的同文转载完成：https://dev.to/zachary62/llm-agent-internal-as-a-graph-tutorial-for-dummies-1h47 （该转载标注日期为 2025-03-18）。正文内容与结构一致，未做删节，也未凭记忆补写。若两处版本有细微差异，以 Substack 原文为准。

---

> *有没有想过 AI 智能体在幕后到底是怎么工作的？这份指南用尽可能对初学者友好的方式，拆解智能体系统是如何被构建成简单的图的！*

> *注：本文是 [PocketFlow 官方智能体文档](https://the-pocket.github.io/PocketFlow/design_pattern/agent.html)的超级友好、手把手的版本。我们补充了示例、简化了说明，把里面所有概念都展开讲了一遍。*

你是不是到处听到「LLM 智能体」这个词，却被一堆技术行话搞得晕头转向？你不是一个人！各家公司在竞相构建越来越复杂的 AI 智能体，比如 GitHub Copilot、PerplexityAI、AutoGPT，但大多数解释把它们说得像火箭科学。

**好消息是：它们不是。** 在这份面向初学者的指南里，你会学到：

- 所有 AI 智能体背后那个简单得令人意外的概念

- 智能体实际上是如何做决策的（用大白话说！）

- 如何只用几行代码构建你自己的简单智能体

- 为什么大多数框架把实际发生的事情搞复杂了

本教程使用 [**PocketFlow**](https://github.com/The-Pocket/PocketFlow)——一个只有 100 行的小框架，它剥掉了所有复杂性，让你看到智能体在底层到底怎么工作。不同于其他把重要细节藏起来的框架，PocketFlow 让你一眼看到整个系统。

## 为什么用 PocketFlow 学智能体？

大多数智能体框架把真正发生的事情藏在复杂的抽象后面，看上去很唬人，却把初学者搞糊涂。PocketFlow 走了另一条路——它只有 **100 行代码**，让你准确看到智能体如何工作！

对初学者的好处：

- **清楚透彻**：没有神秘的黑箱，也没有复杂的抽象

- **一览无余**：整个框架就在一个可读的文件里

- **学习基础**：理解智能体真正如何运作的完美材料

- **没有包袱**：没有庞大的依赖，也没有厂商锁定

与其去理解一个有成千上万个文件的巨型框架，PocketFlow 给你基础，让你自下而上建立自己的理解。

## 简单的积木

把我们的智能体系统想象成厨房：

- **节点（Node）** 就像不同的操作台（切菜台、灶台、装盘台）

- **流（Flow）** 就像食谱，告诉你下一步该去哪个台子

- **共享存储（shared store）** 就像那个大台面，每个人都能看到、都能取用其中的食材

在我们的厨房（智能体系统）里：

1. 每个台子（Node）有三项简单的职责：

   - **Prep（准备）**：从台面上拿你需要的东西（比如取食材）

   - **Exec（执行）**：完成你的专门工作（比如烹饪食材）

   - **Post（收尾）**：把结果放回台面，并告诉大家下一步去哪（比如上菜，并决定接下来做什么）

2. 食谱（Flow）只负责根据决策告诉你该去哪个台子：

   - 「如果菜切好了，就去灶台」

   - 「如果菜做好了，就去装盘台」

我们用研究助手来看看这是怎么运作的！

## 用人的话来说，什么是 LLM 智能体？

LLM（大语言模型）智能体基本上就是一个聪明的助手（像 ChatGPT，但能采取行动），它可以：

1. 思考下一步做什么

2. 从一份行动菜单里做选择

3. 在真实世界里真的做点什么

4. 看看发生了什么

5. 再思考一次……

把它想象成一个帮你管理任务的私人助理：

1. 他们查看你的收件箱和日历，了解情况

2. 他们决定哪件事最需要先处理（回一封紧急邮件？约一个会议？）

3. 他们采取行动（起草回复、预订会议室）

4. 他们观察结果（有人回信了吗？会议室有空吗？）

5. 他们根据发生的事规划下一个任务

## 大秘密：智能体不过就是简单的图！

关于智能体，有一个被框架们搞复杂了的、颠覆认知的真相：

![智能体不过就是简单的图](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/iyplwljmebkq7sv2955j.png)

就这样！每个智能体都只是一张图，包含：

1. 一个**决策节点**，分支到不同的行动

2. 若干**行动节点**，各自做具体任务

3. 一个**结束节点**，终止流程

4. 连接一切的**边**

5. 把执行带回决策节点的**循环**

没有复杂的数学，没有神秘的算法——只有节点和箭头！其余的都只是细节。我们用一个真实例子来看看。

## 来构建一个超简单的研究智能体

假设我们要构建一个能搜索网页并回答问题的 AI 助手——类似 Perplexity AI 那样的工具，但简单得多。我们希望这个智能体能：

1. 读取用户的问题

2. 判断是否需要搜索信息

3. 需要时在网上查资料

4. 信息足够时给出答案

我们把智能体拆成一个个「台子」，每个负责一项具体工作。把这些台子想成流水线上的工人——每人有自己特定的任务。

下面是我们的研究智能体的简图：

![研究智能体示意图](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/pwg7n4as23bjnxxwxr7e.png)

图中：

1. **DecideAction** 是我们的「思考台」，智能体在这里决定下一步做什么

2. **SearchWeb** 是我们的「研究台」，智能体在这里查资料

3. **AnswerQuestion** 是我们的「回复台」，智能体在这里生成最终答案

## 写代码之前：走一遍例子

假设你问我们的智能体：「2023 年超级碗谁赢了？」

接下来会一步步发生这些事：

1. **DecideAction 台**：

   - 看到：你的问题，以及我们目前已知的信息（还什么都没有）

   - 思考：「我不知道 2023 年超级碗谁赢了，我需要搜索」

   - 决定：搜索「2023 Super Bowl winner」

   - 交给：SearchWeb 台

2. **SearchWeb 台**：

   - 看到：搜索查询「2023 Super Bowl winner」

   - 执行：搜索互联网（假设它找到「堪萨斯城酋长队赢了」）

   - 保存：把搜索结果放到我们的共享台面上

   - 交给：回到 DecideAction 台

3. **DecideAction 台（第二次）**：

   - 看到：你的问题，以及我们现在已知的信息（搜索结果）

   - 思考：「很好，现在我知道酋长队赢了 2023 年超级碗」

   - 决定：信息足够，可以回答

   - 交给：AnswerQuestion 台

4. **AnswerQuestion 台**：

   - 看到：你的问题和我们全部的研究结果

   - 执行：用所有信息生成一个友好的回答

   - 保存：最终答案

   - 结束：任务完成！

这正是我们的代码要做的事——只是用编程语言表达出来。

我们把这些台子一个个搭起来，然后把它们连在一起！

### 第 1 步：构建第一个节点 DecideAction 🤔

**DecideAction** 节点就像智能体的「大脑」。它的职责很简单：

1. 查看问题和我们目前收集到的信息

2. 判断是需要搜索更多信息，还是现在就能回答

一步一步来构建它：

````
class DecideAction(Node):
    def prep(self, shared):
        # Think of "shared" as a big notebook that everyone can read and write in
        # It's where we store everything our agent knows

        # Look for any previous research we've done (if we haven't searched yet, just note that)
        context = shared.get("context", "No previous search")

        # Get the question we're trying to answer
        question = shared["question"]

        # Return both pieces of information for the next step
        return question, context
```

首先，我们创建了一个 `prep` 方法，用来收集信息。把 `prep` 想成厨师做菜前备料。它只做一件事：看看我们已经知道什么（我们的「context」），以及我们要回答什么问题。

现在，来构建「思考」的部分：

```
    def exec(self, inputs):
        # This is where the magic happens - the LLM "thinks" about what to do
        question, context = inputs

        # We ask the LLM to decide what to do next with this prompt:
        prompt = f"""
### CONTEXT
You are a research assistant that can search the web.
Question: {question}
Previous Research: {context}

### ACTION SPACE
[1] search
  Description: Look up more information on the web
  Parameters:
    - query (str): What to search for

[2] answer
  Description: Answer the question with current knowledge
  Parameters:
    - answer (str): Final answer to the question

## NEXT ACTION
Decide the next action based on the context and available actions.
Return your response in this format:

```yaml
thinking: |
    <your step-by-step reasoning process>
action: search OR answer
reason: <why you chose this action>
search_query: <specific search query if action is search>
```"""

        # Call the LLM to make a decision
        response = call_llm(prompt)

        # Pull out just the organized information part from the LLM's answer
        # (This is like finding just the recipe part of a cooking video)
        yaml_str = response.split("```yaml")[1].split("```")[0].strip()
        decision = yaml.safe_load(yaml_str)  # Convert the text into a format our program can use

        return decision
````

`exec` 方法是真正「思考」发生的地方。把它想成厨师烹饪食材。这里我们：

1. 构造一段提示，向 LLM 说明当前情况

2. 让 LLM 决定是搜索还是回答

3. 解析响应，得到一个明确的决策

最后，保存决策并告诉流下一步做什么：

```
    def post(self, shared, prep_res, exec_res):
        # If the LLM decided to search, save the search query
        if exec_res["action"] == "search":
            shared["search_query"] = exec_res["search_query"]

        # Return which action to take - this tells our flow where to go next!
        return exec_res["action"]  # Will be either "search" or "answer"
```

`post` 方法是保存结果、决定下一步的地方。把它想成厨师上菜，并决定下一道做什么。我们按需保存搜索查询，然后返回 `"search"` 或 `"answer"`，告诉流接下来访问哪个节点。

### 第 2 步：构建第二个节点 SearchWeb 🔍

**SearchWeb** 节点是我们的「研究员」。它唯一的职责是：

1. 拿到一条搜索查询

2. 去查（在这个简单例子里，我们会伪造结果）

3. 保存找到的内容

4. 告诉智能体去处理这些新信息

来构建它：

```
class SearchWeb(Node):
    def prep(self, shared):
        # Simply get the search query we saved earlier
        return shared["search_query"]
```

这里的 `prep` 方法只是取出 DecideAction 节点保存的搜索查询。

```
    def exec(self, search_query):
        # This is where we'd connect to Google to search the internet
        # Set up our connection to Google
        search_client = GoogleSearchAPI(api_key="GOOGLE_API_KEY")

        # Set search parameters
        search_params = {
            "query": search_query,
            "num_results": 3,
            "language": "en"
        }

        # Make the API request to Google
        results = search_client.search(search_params)

        # Format the results into readable text
        formatted_results = f"Results for: {search_query}\n"

        # Process each search result
        for result in results:
            # Extract the title and snippet from each result
            formatted_results += f"- {result.title}: {result.snippet}\n"

        return formatted_results
```

`exec` 方法连接搜索 API，发送查询，并格式化结果。在真实实现里，你需要注册一个搜索 API 服务，比如 Google Custom Search API，并拿到自己的 API key。

```
    def post(self, shared, prep_res, exec_res):
        # Store the search results in our shared whiteboard
        previous = shared.get("context", "")
        shared["context"] = previous + "\n\nSEARCH: " + shared["search_query"] + "\nRESULTS: " + exec_res

        # Always go back to the decision node after searching
        return "decide"
```

`post` 方法把搜索结果加进共享上下文。然后它返回 `"decide"`，告诉流回到 DecideAction 节点，好让它思考如何处理这些新信息。

### 第 3 步：构建第三个节点 AnswerQuestion 💬

**AnswerQuestion** 节点是我们的「回复者」。它的职责很简单：

1. 拿到我们收集的所有信息

2. 生成一个友好、有用的回答

3. 为用户保存这个回答

来构建它：

```
class AnswerQuestion(Node):
    def prep(self, shared):
        # Get both the original question and all the research we've done
        return shared["question"], shared.get("context", "")
```

`prep` 方法同时取出原始问题和全部研究结果。

```
    def exec(self, inputs):
        question, context = inputs
        # Ask the LLM to create a helpful answer based on our research
        prompt = f"""
### CONTEXT
Based on the following information, answer the question.
Question: {question}
Research: {context}

## YOUR ANSWER:
Provide a comprehensive answer using the research results.
"""
        return call_llm(prompt)
```

`exec` 方法让 LLM 基于我们的研究生成有用的回答。

```
    def post(self, shared, prep_res, exec_res):
        # Save the answer in our shared whiteboard
        shared["answer"] = exec_res

        # We're done! No need to continue the flow.
        return "done"
```

`post` 方法保存最终答案，并返回 `"done"` 表示流已结束。

### 第 4 步：把一切连接起来！🔄

现在到了有趣的部分——我们要把所有节点连起来，做出一个能工作的智能体！

```
# First, create instances of each node
decide = DecideAction()
search = SearchWeb()
answer = AnswerQuestion()

# Now connect them together - this is where the magic happens!
# Each connection defines where to go based on the action returned by post()

# If DecideAction returns "search", go to SearchWeb
decide - "search" >> search

# If DecideAction returns "answer", go to AnswerQuestion
decide - "answer" >> answer

# After SearchWeb completes, go back to DecideAction
search - "decide" >> decide

# Create our flow, starting with the DecideAction node
flow = Flow(start=decide)
```

就是这样！我们把节点连成了一个完整的流，它可以：

1. 从决定做什么开始

2. 需要时搜索信息

3. 循环回来判断是否需要更多信息

4. 准备好时回答

把它想成一张流程图：每个方框是一个节点，箭头表示根据沿途的决策下一步去哪。

### 运行我们的智能体！🚀

现在看看我们的智能体跑起来：

```
# Create a shared whiteboard with just a question
shared = {"question": "What is the capital of France?"}

# Run our flow!
flow.run(shared)

# Print the final answer
print(shared["answer"])
```

智能体运行时会发生这些事：

#### 第一轮：初次决策 🤔

首先，智能体思考问题：

```
thinking: |
  The question is asking about the capital of France. I don't have any prior search results to work with.
  To answer this question accurately, I should search for information about France's capital.
action: search
reason: I need to look up information about the capital of France
search_query: capital of France
```

智能体判断自己知道得还不够，需要搜索信息。

#### 第二轮：搜索网页 🔍

SearchWeb 节点现在搜索「capital of France」，得到这些结果：

```
Results for: capital of France
- The capital of France is Paris
- Paris is known as the City of Light
```

它把这些结果保存到共享上下文。

#### 第三轮：最终决策 🤔

智能体再次看这个问题，但现在它有了搜索结果：

```
thinking: |
  Now I have search results that clearly state "The capital of France is Paris".
  This directly answers the question, so I can provide a final answer.
action: answer
reason: I now have the information needed to answer the question
```

这一次，智能体判断信息足够回答了！

#### 第四轮：回答问题 💬

最后，AnswerQuestion 节点生成一个有用的回复：

```
The capital of France is Paris, which is also known as the City of Light.
```

完成了！我们的智能体成功做到了：

1. 意识到需要搜索信息

2. 执行了一次搜索

3. 判断信息已经足够

4. 生成了一个有用的回答

### 整个过程可视化：

![整个过程可视化](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/k3vml4marn4c0rohcwpy.png)

## 结语：理解智能体的秘诀

现在你知道秘诀了——LLM 智能体不过是**带分支的循环**：

1. **思考**当前状态

2. **分支**，从多个选项中选一个行动

3. **执行**选中的行动

4. **获取**行动的结果

5. **循环回来**再次思考

「思考」发生在提示里（我们问 LLM 什么），「分支」发生在智能体在可用工具之间做选择时，「执行」发生在我们调用外部函数时。其余的一切都只是管道！

下次你看到一个有成千上万行代码的复杂智能体框架，记住这个简单的模式，并问自己：「这个系统里的决策分支和循环在哪里？」

有了这份认知，你就能理解任何智能体系统，无论它表面上看起来多复杂。

---

*想了解更多关于构建简单智能体的内容？看看 GitHub 上的 [PocketFlow](https://github.com/the-pocket/PocketFlow)！*

---

*译注：代码块中的注释与字符串保持原文未译，便于对照运行。译文删去了 dev.to 页面上的反应按钮、评论区与侧栏推荐。*
