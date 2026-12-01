# 代理式工程模式

> **原文标题**：Agentic Engineering Patterns
> **原文地址**：https://simonwillison.net/guides/agentic-engineering-patterns/
> **作者**：Simon Willison
> **发布时间**：2026-03（指南，持续更新）
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Simon Willison 所有，本译文仅用于学习与研究

> **译者说明**
>
> 该页面是 Simon Willison 的《代理式工程模式》指南的**目录页**，正文只有一段导语和下面的章节索引；各章内容是独立的子页面，本译文只翻译目录页。子页面清单与链接见文末「未收录的子页面」。指南的缘起见作者 2026-02-23 的[介绍文章](https://simonwillison.net/2026/Feb/23/agentic-engineering-patterns/)。

---

## 代理式工程模式

为从 Claude Code 和 OpenAI Codex 这类编程智能体（coding agent）身上拿到最好结果而总结的模式。关于这个项目的更多背景，见[我的介绍](https://simonwillison.net/2026/Feb/23/agentic-engineering-patterns/)。

1. **原则**

   1. [什么是代理式工程？](https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/)

      - [代理式工程](https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/#agentic-engineering)

      - [这不就是 vibe coding 吗？](https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/#isnt-this-just-vibe-coding)

      - [关于本指南](https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/#about-this-guide)

   2. [现在写代码很便宜](https://simonwillison.net/guides/agentic-engineering-patterns/code-is-cheap/)

      - [好代码仍然有成本](https://simonwillison.net/guides/agentic-engineering-patterns/code-is-cheap/#good-code)

      - [我们需要养成新习惯](https://simonwillison.net/guides/agentic-engineering-patterns/code-is-cheap/#we-need-to-build-new-habits)

   3. [囤积你知道怎么做的事](https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/)

      - [把囤积的东西重新组合](https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/#recombining-things-from-your-hoard)

      - [编程智能体让这件事更有威力](https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/#coding-agents-make-this-even-more-powerful)

   4. [AI 应该帮助我们写出更好的代码](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/)

      - [避免背上技术债](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/#avoiding-taking-on-technical-debt)

      - [编程智能体可以替我们处理这些](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/#coding-agents-can-handle-these-for-us)

      - [AI 工具让我们能考虑更多选项](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/#ai-tools-let-us-consider-more-options)

      - [拥抱复合工程循环](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/#embrace-the-compound-engineering-loop)

   5. [反模式：应该避免的事](https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns/)

      - [把未经审阅的代码甩给协作者](https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns/#inflicting-unreviewed-code-on-collaborators)

2. **与编程智能体协作**

   1. [编程智能体如何工作](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/)

      - [大语言模型](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#large-language-models)

      - [聊天模板化的提示](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#chat-templated-prompts)

      - [token 缓存](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#token-caching)

      - [调用工具](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#calling-tools)

      - [系统提示](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#the-system-prompt)

      - [推理](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#reasoning)

      - [LLM + 系统提示 + 工具，在循环中](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/#llm-system-prompt-tools-in-a-loop)

   2. [与编程智能体一起使用 Git](https://simonwillison.net/guides/agentic-engineering-patterns/using-git-with-coding-agents/)

      - [Git 基础](https://simonwillison.net/guides/agentic-engineering-patterns/using-git-with-coding-agents/#git-essentials)

      - [核心概念与提示](https://simonwillison.net/guides/agentic-engineering-patterns/using-git-with-coding-agents/#core-concepts-and-prompts)

      - [重写历史](https://simonwillison.net/guides/agentic-engineering-patterns/using-git-with-coding-agents/#rewriting-history)

   3. [子智能体](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/)

      - [Claude Code 的 Explore 子智能体](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/#claude-codes-explore-subagent)

      - [并行子智能体](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/#parallel-subagents)

      - [专家型子智能体](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/#specialist-subagents)

      - [官方文档](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/#official-documentation)

3. **测试与质量保证**

   1. [红/绿 TDD](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/)

   2. [先跑测试](https://simonwillison.net/guides/agentic-engineering-patterns/first-run-the-tests/)

   3. [智能体式手动测试](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/)

      - [智能体式手动测试的机制](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/#mechanisms-for-agentic-manual-testing)

      - [用浏览器自动化测试 Web UI](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/#using-browser-automation-for-web-uis)

      - [让它们用 Showboat 记笔记](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/#have-them-take-notes-with-showboat)

4. **理解代码**

   1. [线性走查](https://simonwillison.net/guides/agentic-engineering-patterns/linear-walkthroughs/)

      - [一个使用 Showboat 和 Present 的例子](https://simonwillison.net/guides/agentic-engineering-patterns/linear-walkthroughs/#an-example-using-showboat-and-present)

   2. [交互式解释](https://simonwillison.net/guides/agentic-engineering-patterns/interactive-explanations/)

      - [理解词云](https://simonwillison.net/guides/agentic-engineering-patterns/interactive-explanations/#understanding-word-clouds)

5. **带注解的提示词**

   1. [用 WebAssembly 和 Gifsicle 做 GIF 优化工具](https://simonwillison.net/guides/agentic-engineering-patterns/gif-optimization/)

      - [后续的提示](https://simonwillison.net/guides/agentic-engineering-patterns/gif-optimization/#the-follow-up-prompts)

   2. [给我的博客转邮件工具加一种新内容类型](https://simonwillison.net/guides/agentic-engineering-patterns/adding-a-new-content-type/)

6. **附录**

   1. [我常用的提示词](https://simonwillison.net/guides/agentic-engineering-patterns/prompts/)

      - [Artifacts](https://simonwillison.net/guides/agentic-engineering-patterns/prompts/#artifacts)

      - [校对](https://simonwillison.net/guides/agentic-engineering-patterns/prompts/#proofreader)

      - [替代文本（alt text）](https://simonwillison.net/guides/agentic-engineering-patterns/prompts/#alt-text)

      - [播客要点](https://simonwillison.net/guides/agentic-engineering-patterns/prompts/#podcast-highlights)

---

## 未收录的子页面

以下章节均为独立页面，本次未译，可直接访问原文：

| 章节 | 子页面 |
| --- | --- |
| 原则 | [什么是代理式工程？](https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/) · [现在写代码很便宜](https://simonwillison.net/guides/agentic-engineering-patterns/code-is-cheap/) · [囤积你知道怎么做的事](https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/) · [AI 应该帮助我们写出更好的代码](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/) · [反模式：应该避免的事](https://simonwillison.net/guides/agentic-engineering-patterns/anti-patterns/) |
| 与编程智能体协作 | [编程智能体如何工作](https://simonwillison.net/guides/agentic-engineering-patterns/how-coding-agents-work/) · [与编程智能体一起使用 Git](https://simonwillison.net/guides/agentic-engineering-patterns/using-git-with-coding-agents/) · [子智能体](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/) |
| 测试与质量保证 | [红/绿 TDD](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/) · [先跑测试](https://simonwillison.net/guides/agentic-engineering-patterns/first-run-the-tests/) · [智能体式手动测试](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/) |
| 理解代码 | [线性走查](https://simonwillison.net/guides/agentic-engineering-patterns/linear-walkthroughs/) · [交互式解释](https://simonwillison.net/guides/agentic-engineering-patterns/interactive-explanations/) |
| 带注解的提示词 | [GIF 优化工具](https://simonwillison.net/guides/agentic-engineering-patterns/gif-optimization/) · [给博客转邮件工具加新内容类型](https://simonwillison.net/guides/agentic-engineering-patterns/adding-a-new-content-type/) |
| 附录 | [我常用的提示词](https://simonwillison.net/guides/agentic-engineering-patterns/prompts/) |

---

*译注：目录页原文只列出各章节标题，没有正文；上表仅为便于检索的补充索引。*
