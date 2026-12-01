# 带工具调用的 LLM 智能体循环，为何有效得不可思议

> **原文标题**：The Unreasonable Effectiveness of an LLM Agent Loop with Tool Use
> **原文地址**：https://sketch.dev/blog/agent-loop
> **作者**：Philip Zeyliger（sketch.dev）
> **发布时间**：2025-05-15
> **译文日期**：2026-12-01
> **版权**：原文版权归 sketch.dev 与 Philip Zeyliger 所有，本译文仅用于学习与研究

---

过去几个月，我和同事们一直在做一个叫 [Sketch](https://sketch.dev/) 的 AI 编程助手。最让我意外的是，「LLM + 工具调用」的主循环竟然简单到离谱：

```python
def loop(llm):
    msg = user_input()
    while True:
        output, tool_calls = llm(msg)
        print("Agent: ", output)
        if tool_calls:
            msg = [ handle_tool_call(tc) for tc in tool_calls ]
        else:
            msg = user_input()
```

要让上面这段跑起来还有一些仪式性的东西（[完整脚本在这里](https://sketch.dev/sketch/agent_loop.py)），但核心思想就是这 9 行。这里的 `llm()` 是一个函数，它把系统提示、到目前为止的对话，以及下一条消息发送给 LLM API。

工具调用（tool use）是个花哨的说法，意思是「LLM 返回了符合某个 schema 的输出」。在完整脚本里，我们通过系统提示和工具描述告诉 LLM：它可以访问 `bash`。

只靠这一个非常通用的工具，当前的模型（我们大量使用 Claude 3.7 Sonnet）就能搞定很多问题，其中一些问题还是「一把过」。以前我要查一个冷门的 git 操作再复制粘贴，现在直接让 Sketch 去做；以前我手动处理 git merge，现在让 Sketch 先过一遍；以前我改一个类型然后逐个处理类型检查器报出来的错误（说实话，有时是用 `perl -pie` 之类的骚操作），现在我让 Sketch 试一把。如果提示得当，这个智能体循环可以很执着：你要是没装某个工具，它会去装上；你的 `grep` 命令行选项不一样，它会自己适配。（它也会让人抓狂！有时它会说「哦，这个测试没过……那我们跳过它吧」，气死人。）

对很多工作流来说，智能体工具会走向专用化。Sketch 的工具箱里不只有 `bash`——我们发现少量额外工具能提升质量、加快迭代，并带来更好的开发者工作流。让 LLM 正确地编辑文本的工具，难度出乎意料地高。看着 LLM 在 `sed` 单行命令上挣扎，反过来印证了可视化编辑器（相对于按行的编辑器）是个奇迹。

我毫不怀疑，智能体循环会被吸收进更多日常的自动化琐事里——这些事历史上要么太具体、不适合通用工具，要么太冷门、太不稳定，没法用传统方式自动化。我总在想，我以前花了多少时间去把堆栈跟踪和 git 提交对应起来，而 LLM 做这种第一遍梳理有多擅长。我们会在自己的 `bin/` 目录里看到越来越多定制的、一次性的、用完就扔的 LLM 智能体循环。拿上你最喜欢的 bearer token，试一把吧。

---

*译注：原文同时发布在 [philz.dev/blog/agent-loop/](https://philz.dev/blog/agent-loop/)。另：任务派发时给出的作者信息为「sketch.dev（crawshaw）」，但页面署名是 Philip Zeyliger，此处以页面署名为准。*
