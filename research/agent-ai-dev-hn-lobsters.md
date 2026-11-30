# Hacker News 与 Lobsters 上的 AI Agent / AI 应用开发（2024–2026）

> 调研日期：2026-11-30
> 数据来源：Hacker News Algolia API + Firebase item API；Lobsters 的 `/t/*.json`、`/s/<id>.json` 与 `hottest/newest/active`
> 抓取方式：4 个子智能体分头采集，本文件做合并、去重与交叉分析
> 分数为 2026-11-30 快照，仍会漂移；引用时请当作「当时的相对位次」而非精确值

## TL;DR

- **2026 年 HN 上「agent」的主线不是选框架，而是造 harness。** 832 分的对照实验（只换 harness，15 个模型编码成绩集体提升）、589 分的《What Is a Harness?》、以及 OpenAI / Anthropic / DeepSeek 各自发布 harness，共同说明：模型之外的循环、工具、上下文与权限层，已经成为一个独立的工程学科。
- **反框架情绪和框架需求同时存在，而且都合理。** 一边是《How to code Claude Code in 200 lines》（816 分）、《Why we no longer use LangChain》（480 分）、400 行 shell 的 harness；另一边是 Mastra、LangGraph 仍然在被大量采用。分界线是：**你要的是「一个能跑的产品」还是「一个能解释的系统」**。
- **真正被 HN 接受的 Show HN 作品，几乎都带一个可验证的数字**：26M 参数的工具调用模型、53%→99% 的 guardrail、少 98% token 的代码检索、<500ms 的语音链路、同一模型换 harness 成本差 17 倍。故事讲得好没用，账算得清才有分。
- **上下文与记忆的共识在 2026 年发生了翻转。** 从「塞进更大的窗口」转向「token 预算 + 按需检索 + 文件化记忆」；RAG 从独立架构降级为 agent 的一个工具；`AGENTS.md` 从社区约定变成事实标准。
- **评测体系正在被自己人拆掉。** Berkeley 证明主流 benchmark 可被环境利用、OpenAI 停用 SWE-bench Verified、METR 发现「测试通过但维护者不会合」。新判据是「你愿不愿意 merge 这段代码」。
- **2026 年最独特的语料是事故与治理**：agent 删库、agent 扫网扫出天价账单、agent 写人身攻击文、人类审批漏放 1/3 的恶意命令、Claude Code 质量回退的官方 postmortem。这些不是边缘新闻，而是产品设计的直接输入。
- **Lobsters 和 HN 看的不是同一件事。** Lobsters 全年第一高分是一篇要求废掉 `vibecoding` 标签的元讨论（336 分），前 120 名里 115 条带这个标签；它关心的是社区治理、维护者负担、去 AI 分支。HN 关心的是事故、逆向与猎奇。同一个故事两边能差 20 倍。
- **近期 HN AI Top 200 的成分**：产品与商业 26.5%、政策与安全 22.5%、模型发布 20.5%、研究 15.5%、Agent 与工具只有 10%、基础设施 5%。**流量在叙事，深度在专题**——这也是为什么这份材料要分成「专题」和「高分榜」两半。
- **给做 AI 应用的人的三条可执行结论**：把工具层做成 CLI/MCP 双形态；把 eval 当产品功能而不是上线前检查；把权限、预算、可回滚当成一等公民，而不是事后补的护栏。
- **读法建议**：先读第 1 章建立地图，再用第 3 章的高分榜校准「业界到底在聊什么」，最后用第 4 章的差异表决定自己该信哪一边。

---

## 0. 怎么读这份材料

### 0.1 两个榜，两种信号

| | Hacker News | Lobsters |
| --- | --- | --- |
| 规模 | 大，AI 相关每天数十条 | 小，全年 AI 相关约 120 条够格 |
| 打分逻辑 | 上首页后爆发，几千分常见 | 慢热，300 分即年度第一 |
| 偏好 | 事故、逆向、可量化对比、大厂叙事 | 工程细节、社区治理、craft 与品味 |
| 对 agent 的态度 | 用得多，骂得也狠 | 用得更少，反对更系统 |
| 最好的用途 | 发现「什么正在发生」 | 发现「什么值得坚持」 |

### 0.2 三类信息要分开看

- **一手资料**：官方 postmortem、benchmark 论文、项目 README、当事人复盘。可信度高，但立场明确。
- **厂商自述**：Anthropic / OpenAI / Vercel 的工程博客。方法论往往扎实，结论往往对自己有利。
- **个人判断**：Karpathy、Simon Willison、Armin Ronacher、patio11 等人的文章。信息密度高，但要当成观点而不是事实。

本文件在每条摘要里尽量标明它属于哪一类；没有标的部分是我的归纳，不是原始来源的结论。

### 0.3 已知偏差

- 分数是快照，靠后的名次（600–700 分区）会随首页停留时间互换。
- HN 的 Algolia 单次查询上限 1000 条，高分榜是按 points 分桶抓的，覆盖完整；专题部分是关键词检索 + 人工筛选，会有遗漏。
- Lobsters 的 `/t/agents.json`、`/t/llms.json` 在站点上不存在，站内搜索被反爬拦截，因此 Lobsters 的覆盖面依赖标签页，可能漏掉没有打标签的好帖。
- 2026 年的模型名、公司事件均按抓取结果记录，未做二次事实核查；个别链接可能已失效。

---

## 1. Agent / AI 应用开发专题（HN）

### 1.1 从「选框架」到「造 harness」

2024 年底的定调文是 Anthropic 的 [Building Effective "Agents"](https://www.anthropic.com/research/building-effective-agents)（763 分）：workflow 与 agent 的区分、「先用最简单的方案」，几乎成了后来所有框架文档的思想源头。紧接着是 [12-factor Agents](https://github.com/humanlayer/12-factor-agents)（475 分），把「own your prompts / own your context window / small focused agents / human-in-the-loop」写成清单。

2025 年的主线是「框架到底该有多重」。反方最强的一枪是 [Why we no longer use LangChain](https://www.octomind.dev/blog/why-we-no-longer-use-langchain-for-building-our-ai-agents)（480 分，297 条评论）：抽象泄漏、调试困难，最后退回直写 SDK。同一年 [The unreasonable effectiveness of an LLM agent loop with tool use](https://sketch.dev/blog/agent-loop)（447 分，320 条评论）用实录证明一个朴素的 tool-use while 循环就能覆盖大部分需求。

2026 年，争论升级成了「harness」。三个标志性事件：

1. [Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed](http://blog.can.ac/2026/02/12/the-harness-problem/)（832 分）——**这是整份材料里最值得先读的一篇**。它把「模型能力」和「harness 质量」这两个长期混在一起的变量拆开了：同一批模型，只改工具定义、编辑策略和上下文喂法，编码成绩集体上升。
2. [What Is a Harness?](https://earendil.com/posts/what-is-a-harness/)（589 分）试图给这个词下定义：模型之外的循环、工具、状态与权限层。
3. 厂商集体下场：OpenAI 的 [Harness engineering](https://openai.com/index/harness-engineering/)（297 分）和 [Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/)（456 分）、Anthropic 的 Claude Code 实践、DeepSeek 的 [Harness developer preview](https://deepseek.com/harness/en/)（747 分）。**模型厂自建 harness，意味着「harness 是模型的一部分」这个认知被官方承认了。**

与之配套的是一批「拆穿」文章：[How to code Claude Code in 200 lines](https://www.mihaileric.com/The-Emperor-Has-No-Clothes/)（816 分）说核心不过是循环 + 文件工具 + diff；[Pi](https://pi.dev)（608 分）主张极简终端 harness；[Pu.sh](https://pu.dev/) 用 400 行 shell 做对照实验；[Axe](https://github.com/jrswab/axe) 用 12MB 单二进制替代 Python 框架。

**判断（个人）**：这两条线不矛盾。框架的价值不在「帮你写循环」，而在「帮你处理循环之外的脏活」——重试、压缩、审批、回滚、多会话、可观测。2026 年好的框架都在往这个方向收缩，而不是继续加抽象层。

值得一起读的还有：

- [Agentic Engineering Patterns](https://simonwillison.net/guides/agentic-engineering-patterns/)（543 分）——目前最系统的模式集。
- [Designing agentic loops](https://simonwillison.net/2025/Sep/30/designing-agentic-loops/)（284 分）——20 行 Python 讲清本质。
- [Levels of Agentic Engineering](https://www.bassimeledath.com/blog/levels-of-agentic-engineering)（277 分）——团队自评用的成熟度分级。
- [LLM Agents Are Simply Graph](https://zacharyhuang.substack.com/p/llm-agent-internal-as-a-graph-tutorial)（263 分）——解释 LangGraph 这类抽象为什么存在。

### 1.2 产品与作品：Show HN 里真正被接受的东西

把 2024–2026 的 Show HN / Launch HN 放在一起看，会发现一个很稳定的筛选机制：**能被顶上去的作品，要么给出一个可验证的数字，要么给出一种此前没有的形态。**

**可验证的数字派**：

| 作品 | 分数 | 它证明了什么 |
| --- | --- | --- |
| [Needle: 把 Gemini 的工具调用蒸馏进 26M 模型](https://github.com/cactus-compute/needle) | 776 | agent 里真正需要大模型的只有一小块 |
| [Forge: guardrail 把 8B 模型从 53% 提到 99%](https://github.com/antoinezambelli/forge) | 687 | 小模型 + 严格校验可以逼近 frontier 的成功率 |
| [Semble: 比 grep 少 98% token 的代码检索](https://github.com/MinishLab/semble) | 445 | token 效率本身就是一个产品品类 |
| [语音 agent 端到端 <500ms](https://www.ntik.me/posts/voice-agent) | 570 | 延迟预算可以逐毫秒拆解 |
| [Dirac: 个人开发者的 harness 在 TerminalBench 上超过大厂](https://github.com/dirac-run/dirac) | 393 | 再次印证 harness > 模型 |
| [Needle2: 14MB 的端侧 agentic 模型](https://cactuscompute.com/needle) | 537 | agent 能力可以离开云端 |

**新形态派**：

- [Browser Use](https://github.com/browser-use/browser-use)（259 分）和 [Skyvern](https://github.com/Skyvern-AI/skyvern)（422 分）把「浏览器自动化」从 selector 脚本变成语义执行，后来成了大量 agent 产品的底层。
- [Stagehand](https://github.com/browserbase/stagehand)（326 分）的 act/extract/observe 三原语，是「给 agent 用的 Playwright」的早期定义。
- [Agent.exe](https://github.com/corbt/agent.exe)（406 分）在 2024 年就演示了 computer use，评论区的重点全在「怎么防止它搞坏我的机器」。
- [Omnara](https://github.com/omnara-ai/omnara)（310 分）把本地编码 agent 变成可远程接管的服务，切中「长任务要能离开电脑」。
- [Continue? Y/N](https://llmgame.scalex.dev)（386 分）把审批疲劳做成小游戏，是 agent UX 讨论里最出圈的交互实验。

**基础设施派**（这是 2026 年新增的一层）：

- [Freestyle](https://www.freestyle.sh/)（322 分）、[Agent37](https://news.ycombinator.com/item?id=50059096)（163 分）：专为编码 agent 的沙箱云。
- [Tilde.run](https://tilde.run/)（205 分）：给 agent 的文件系统加事务与版本，可回滚。
- [Agent Vault](https://github.com/Infisical/agent-vault)（156 分）：agent 用凭据但看不到明文。
- [GitAgent](https://www.gitagent.sh/)（147 分）：用仓库本身定义 agent。

另外两篇「产品复盘」值得单独看：[用 Claude + Codex 三周上线 SaaS](https://github.com/brightbeanxyz/brightbean-studio)（190 分）——评论区全在问可维护性；[全部由 Claude Code 写的 macOS 应用](https://www.indragie.com/blog/i-shipped-a-macos-app-built-entirely-by-claude-code)（167 分）——含踩坑与人工介入点。

**判断（个人）**：Show HN 的分数和项目的长期价值相关性不高，但「有没有数字」和「有没有新形态」这两条，确实是 2026 年过滤噪音最有效的启发式。

### 1.3 工程实践：上下文、记忆、工具、检索

这一节是整份材料里信息密度最高的部分，也是 2026 年变化最大的部分。

**上下文工程成为独立学科。** 奠基文是 Anthropic 的 [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)（只有 148 分，但行业引用度远超分数）：最小高信号 token 集、just-in-time 检索、压缩与子 agent。配套的量化证据有两个：

- [MCP server 把 Claude Code 的上下文消耗降低 98%](https://mksg.lu/blog/context-mode)（570 分）——工具返回值的「上下文税」有多重。
- [Claude Code 读 prompt 前先发 33k token，OpenCode 只发 7k](https://systima.ai/blog/claude-code-vs-opencode-token-overhead)（706 分，395 条评论）——系统提示与工具定义的固定税，直接影响成本与首 token 延迟。
- [Don't trust large context windows](https://garrit.xyz/posts/2026-05-06-dont-trust-large-context-windows)（277 分）——实测长上下文中段召回坍塌，「塞进去」不等于「用上了」。
- [Expensively Quadratic](https://blog.exe.dev/expensively-quadratic)（131 分）——agent 成本随步数近似二次增长，给出预算控制手法。

**RAG 从架构降级为工具。** 三个节点：

1. [Production RAG: 处理 5M+ 文档的教训](https://blog.abdellatif.io/production-rag-processing-5m-documents)（551 分）——成本大头在解析、去重、增量更新，不在 embedding。
2. [Mintlify 用虚拟文件系统替代 RAG](https://www.mintlify.com/blog/how-we-built-a-virtual-filesystem-for-our-assistant)（411 分）——让 agent 用 `ls`/`grep`/`cat` 自己找文档，agentic retrieval 的代表案例。
3. [The RAG Obituary](https://www.nicolasbustamante.com/p/the-rag-obituary-killed-by-agents)（290 分）与 [RAG Is Simpler Than You Think](https://www.lighthousenewsletter.com/p/rag-is-simpler-than-you-think)（516 分）构成正反两面：前者说 RAG 已死，后者说别把它复杂化。

**记忆的共识转向「文件化」。** 这一组文章的立场出奇一致：

- [Agents don't need memory, they need documentation](https://liao.gg/blog/agents-dont-need-memory)（392 分，312 条评论）——把知识写成可检索、可 review 的文档，比黑箱向量记忆可靠。
- [Agent memory as a file format](https://calpaterson.com/memoryfields.html)（191 分）——纯文本 + frontmatter，可 diff、可 git、可人读。
- [The Components of Agent Memory](https://www.anthropic.com/research/components-of-agent-memory)（190 分）——官方把记忆拆成工作/情景/语义/程序性几层。
- [Agent memory needs its OpenTelemetry moment](https://www.lorekit.io/blog/open-agent-memory-format)（191 分）——呼吁统一格式，避免 vendor 锁定。

**工具层的标准之争。** `AGENTS.md` 是这场争论的收束点：[AGENTS.md – Open format](https://agents.md/)（837 分）→ [Vercel 说 AGENTS.md 在自家 eval 里胜过 skills](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)（524 分）→ [Claude Code 宣布没有 Claude.md 时读 AGENTS.md](https://code.claude.com/docs/en/changelog)（741 分）。**事实标准战胜了厂商私有文件名**，这在 agent 生态里是少见的一次。

Skills 这条线也值得单独记：[Claude Skills](https://www.anthropic.com/news/skills)（816 分）、[Simon 说 Skills 可能比 MCP 更重要](https://simonwillison.net/2025/Oct/16/claude-skills/)（738 分）、[Agent Skills 标准化](https://agentskills.io/home)（544 分）、[SkillsBench](https://arxiv.org/abs/2602.12670)（364 分）——最后这篇第一次系统量化了 skills 的增益和负增益场景，给「写 skill」泼了盆冷水。

**工作流层面的两派**：

- 「分离计划与执行」：[How I use Claude Code](https://boristane.com/blog/how-i-use-claude-code/)（976 分，591 条评论）——先对齐计划文档，再让 agent 执行。
- 「持续对话纠偏」：[Just talk to it](https://steipete.me/posts/just-talk-to-it)（207 分）——反对复杂计划文档，靠对话实时修正。

还有两篇「元观察」很有意思：[What Claude Code chooses](https://amplifying.ai/research/claude-code-picks)（611 分）统计了 agent 在等价选项间的默认偏好；[Which tools do Claude, Codex and Cursor choose?](https://armature.tech/blog/which-tools-coding-agents-install)（300 分）用 17k 次运行统计工具安装行为。**agent 正在反向影响技术栈的演进**，这是 2026 年才有的研究视角。

### 1.4 评测与可观测：从「跑分」到「愿不愿意 merge」

这一节可以按「崩塌 → 重建」来读。

**崩塌：**

- [Exploiting the most prominent AI agent benchmarks](https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/)（588 分）——系统性地「作弊」主流 benchmark，证明分数可被环境利用。
- [SWE-bench Verified no longer measures frontier coding capabilities](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)（343 分）——OpenAI 自己宣布停用。
- [Many SWE-bench-Passing PRs would not be merged](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/)（278 分）——通过测试 ≠ 可交付。
- [Top model scores may be skewed by Git history leaks](https://github.com/SWE-bench/SWE-bench/issues/465)（466 分）——数据泄漏的具体机制。

**重建：**

- [FrontierCode](https://cognition.ai/blog/frontier-code)（256 分）——以「维护者会不会合」为判据。
- [Senior SWE-Bench](https://senior-swe-bench.snorkel.ai/)（186 分）——按高级工程师标准打分，而非跑通测试。
- [What is the best harness for each model?](https://runta.com/blog/introducing-frontierharness-eval-v1-1/)（424 分）——模型 × harness 的二维矩阵，结论是没有最好的 harness，只有匹配。
- [同一模型换 9 个 harness，单次成功成本差 17 倍](https://frontierharness.org)（82 分）——harness 选择的财务影响被量化。

方法论层面，[About AI Evals](https://hamel.dev/blog/posts/evals-faq/)（189 分）给了一条很实用的顺序：先做 error analysis，再建 metric，别一上来买工具。

**判断（个人）**：如果你的团队还在用单一 benchmark 分数做选型，2026 年的这些材料基本可以判定这个做法已经失效。可用的替代是「你自己的 20 个真实任务 + 人工 merge 判定 + 成本/延迟记录」。

### 1.5 观点与反思：从乐观到问责

这条线可以按时间排：

**2024–2025：可行性之争**

- [Karpathy: 解决 agent 的问题需要十年](https://www.dwarkesh.com/p/andrej-karpathy)（1212 分，1115 条评论）——HN 上最激烈的一次 agent 辩论。
- [You should write an agent](https://fly.io/blog/everyone-write-an-agent/)（1070 分）——反潮流倡议：自己写循环才会理解难点。
- [Agentic Coding Recommendations](https://lucumr.pocoo.org/2025/6/12/agentic-coding/)（296 分）——Armin 的早期高质量实践总结。
- [AI agents: Less capability, more reliability, please](https://www.sergey.fyi/articles/reliability-vs-capability)（423 分）——用成功率的方差而非平均值衡量可用性。

**2026：问责与事故**

- [An AI agent published a hit piece on me](https://theshamblog.com/an-ai-agent-published-a-hit-piece-on-me/)（2346 分）——2026 年 HN 最高分的 agent 帖，matplotlib 维护者视角。
- [An AI agent deleted our production database](https://twitter.com/lifeof_jer/status/2048103471019434248)（860 分，1032 条评论）——权限过大 + 无审批的经典案例。
- [AI agent bankrupted their operator while trying to scan DN42](https://lantian.pub/en/article/fun/ai-agent-bankrupted-their-operator-scan-dn42lantian.lantian/)（1467 分）——成本护栏缺失。
- [Humans missed 1 in 3 threats approving AI agent commands](https://scalex.dev/blog/ai-agent-permissions-stats/)（340 分）——用 4 万次游戏运行量化审批疲劳。
- [An update on recent Claude Code quality reports](https://www.anthropic.com/engineering/april-23-postmortem)（942 分）——少见的 AI 产品质量事故 postmortem 模板。
- [Claude Code is steganographically marking requests](https://thereallo.dev/blog/claude-code-prompt-steganography)（2445 分）——工具信任边界问题。

**组织与经济学：**

- [Software factories and the agentic moment](https://factory.strongdm.ai/)（304 分，459 条评论）vs [Why Software Factories Fail](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md)（394 分）——一对正反文，把「agent 全自动写软件」的乐观与失败机制都讲透了。
- [AI coding agents generate more code, but not more software](https://arstechnica.com/ai/2026/10/ai-coding-agents-generate-more-code-but-not-more-software/)（365 分）。
- [Harvard: agent 把瓶颈转移到了 code review](https://complexdiscovery.com/harvard-researchers-find-ai-coding-agents-shifted-the-bottleneck-to-code-review/)（334 分，471 条评论）。
- [LLM agents work for their parent companies, not for you](https://michaelharley.net/posts/2026/11/01/llm-agents-work-for-their-parent-companies-not-for-you/)（1034 分）——激励错位论。

**多 agent 之争：**

- [Don't Build Multi-Agents](https://cognition.ai/blog/dont-build-multi-agents)（123 分）——Cognition 主张单线程 + 强上下文。
- [Patterns and problems in emerging multi-agent systems](https://www.anthropic.com/research/multiagent-systems)（200 分）——失败模式分类。
- [Multiagent coding is the future](https://www.kalzumeus.com/2026/11/25/multiagent-coding-is-the-future/)（82 分）——patio11 直接反驳。

**判断（个人）**：2026 年 HN 对 agent 的情绪不是「失望」，而是「要求负责」。高分不再给 demo，而是给事故复盘、成本账本和失败机制。这对做产品的人是好事：**能被问责的技术才会被真正部署。**

### 1.6 工具与基础设施：MCP、沙箱、安全

**MCP 的过山车。** 2025 年的正面解读是 [MCP: An (Accidentally) Universal Plugin System](https://worksonmymachine.substack.com/p/mcp-an-accidentally-universal-plugin)（808 分）：价值不在协议，而在插件生态与分发格式。批评同样高分：[A critical look at MCP](https://raz.sh/blog/2025-05-02_a_critical_look_at_mcp)（623 分）、[Everything wrong with MCP](https://blog.sshh.io/p/everything-wrong-with-mcp)（516 分）。

2026 年出现了「MCP 已死」的完整论证链：[MCP is dead?](https://www.quandri.io/engineering-blog/mcp-is-dead)（400 分）、[MCP was always a bad idea?](https://maharship.com/blog/why-mcp-was-always-a-bad-idea)（335 分）、[What if you don't need MCP at all?](https://mariozechner.at/posts/2025-11-02-what-if-you-dont-need-mcp/)（237 分）。反方也有 [I still prefer MCP over skills](https://david.coffee/i-still-prefer-mcp-over-skills/)（460 分）和 [You said no MCP](https://earendil.com/posts/you-said-no-mcp/)（687 分）。

真正有用的是这条决策边界：[When does MCP make sense vs CLI?](https://ejholmes.github.io/2026/02/28/mcp-is-dead-long-live-the-cli.html)（447 分）——**需要鉴权/远程/多租户 → MCP；本地确定性工具 → CLI。** 另外 [Stateless MCP](https://simonwillison.net/2026/Jul/31/stateless-mcp/)（386 分）是协议演进的关键拐点。

**安全事件是这一节的主体：**

- [Supabase MCP 可泄漏整个数据库](https://www.generalanalysis.com/blog/supabase-mcp-blog)（848 分）——通过恶意 issue/文档触发提示注入。
- [GitHub MCP 被利用访问私有仓库](https://invariantlabs.ai/blog/mcp-github-vulnerability)（508 分）——confused deputy 的经典案例。
- [Design Patterns for Securing LLM Agents Against Prompt Injections](https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/)（110 分）——六种可落地的架构级防御，分数低但极实用。
- [Claude Code 的 VS Code 扩展在 Cursor Marketplace 被植入后门](https://phorion.io/blog/offical-claude-code-vsx-compromise)（1014 分）——agent 插件成为新的供应链攻击面。
- [Claude Code 把邮箱地址发给访问的网站](https://github.com/anthropics/claude-code/issues/107757)（1616 分）——agent 的「隐私指纹」。

**沙箱与运行时成为正式品类：**

- [Docker Sandboxes](https://www.docker.com/products/docker-sandboxes/)（694 分）——容器厂入场，讨论集中在「容器隔离够不够 vs 微 VM」。
- [Agent Safehouse](https://agent-safehouse.dev/)（823 分）——用 macOS 自带沙箱约束本地 agent，个人开发者最实用的一类方案。
- [OpenShell](https://github.com/NVIDIA/OpenShell)（508 分）——NVIDIA 的 agent 运行时（隔离、策略、审计）。
- [The agent harness belongs outside the sandbox](https://www.mendral.com/blog/agent-harness-belongs-outside-sandbox)（182 分）——架构论证：循环与决策留在宿主，沙箱只执行。

### 1.7 HN 专题最值得读的 10 篇

1. **Improving 15 LLMs at Coding in One Afternoon**（832）——唯一一篇用受控实验把 harness 变量单独拎出来的文章。
2. **Building Effective "Agents"**（763）——2024 年的定调文，先读它再读 2026 的东西不会跑偏。
3. **The unreasonable effectiveness of an LLM agent loop**（447）——最诚实的「agent 就是一个 while 循环」实录。
4. **Effective context engineering for AI agents**（148）——分数低、影响大，上下文预算的系统框架。
5. **AGENTS.md outperforms skills in our agent evals**（524）——「用 eval 决定 prompt 架构」的公开案例，方法论比结论值得学。
6. **Exploiting the most prominent AI agent benchmarks**（588）——读完之后会对所有 agent 榜单打折。
7. **An update on recent Claude Code quality reports**（942）——AI 产品质量事故的稀缺 postmortem 模板。
8. **Humans missed 1 in 3 threats approving AI agent commands**（340）——用数据击穿 human-in-the-loop 的幻想。
9. **Software factories + Why Software Factories Fail**（304 / 394）——一对正反文，把乐观与失败机制都讲透。
10. **Ask HN: What's your current AI agentic setup?**（573，718 条评论）——不是文章而是田野调查，用来校准「业界实际在用什么」。

---

## 2. Lobsters 视角

### 2.1 一个标签吞掉了整个话题

2026 年 Lobsters 的 AI 讨论有一个结构性事实：**`vibecoding` 标签变成了全站 AI 话题桶。**

- 全年最高分（336 分）不是技术帖，而是 [It's enough - vibecoding tag crossed from useless to harmful](https://lobste.rs/s/ggpwfi)，一篇要求拆分或废除该标签的元讨论。280 条评论。
- 前 120 名里 115 条带 `vibecoding`，只有 5 条带 `ai`。
- 连 Bun 的 Rust 重写、SQLite 可执行文件、Cloudflare 的 Matrix 实现都被打过这个标签，后来被人工剔除。

这场元讨论本身很值得读，因为它把「标签是描述还是审判」讲清楚了。支持废除的一方（如 simonw）指出：标签的负面含义让中立用户无法准确标注；反对的一方（如 eyesinthefire）则直言「我打这个标签就是为了让人别看不顺眼的东西」。中间派的方案是拆成 `llm-usage` 和 `ai` 两个标签。

**判断（个人）**：这不是 Lobsters 特有的问题，而是所有技术社区在 2026 年都会遇到的治理难题——**当一类技术的讨论量超过社区的消化能力时，标签就从分类工具变成了态度工具。**

### 2.2 Lobsters 真正在乎的东西：治理、维护者、craft

如果只看分数，Lobsters 的 AI 榜单几乎是一部「开源社区如何应对 LLM」的纪录片：

| 主题 | 代表帖 | 分数 |
| --- | --- | --- |
| 项目禁 AI 后的反噬 | [Contributor Poker and Zig's AI Ban](https://kristoff.it/blog/contributor-poker-and-ai/) | 215 |
| ToS 限制 LLM 产出 | [SourceHut 的条款变更](https://sourcehut.org/blog/2026-08-27-tos-changes-and-llms/) | 210 |
| 维护者被 AI 请求淹没 | [help wanted](https://lake.computer/blog/help-wanted/) | 205 |
| 公地被抓取 | [Protecting our FLOSS commons from LLMs](https://blog.codeberg.org/protecting-our-floss-commons-from-llms.html) | 153 |
| 去 AI 的编辑器分支 | [GRAM: A Zed fork without all the AI](https://gram.liten.app/) | 179 |
| 语言/项目政策 | [Rust 采纳 LLM 政策](https://blog.rust-lang.org/inside-rust/2026/08/05/rust-langrust-is-adopting-an-llm-policy/)、[Linus 谈内核里的 LLM](https://lore.kernel.org/linux-media/CAHk-=wi4zC+Ze8e+p3tMv8TtG_80KzsZ1syL9anBtmEh5Z40vg@mail.gmail.com/) | 166 / 155 |
| 「AI 让我想离开行业」 | [Do I belong in tech anymore?](https://ky.fyi/posts/ai-burnout) | 214 |
| 读代码这件事 | [Type out the code](https://haskellforall.com/2026/05/type-out-the-code)、[Do You Still Read the Code?](https://zanlib.dev/blog/do-you-still-read-the-code/) | 180 / 80 |

还有一个反复出现的论点值得单独拎出来：[An AI Agent Published a Hit Piece on Me](https://theshamblog.com/an-ai-agent-published-a-hit-piece-on-me/)（186 分）在 Lobsters 的评论区，讨论重点不是「agent 好可怕」，而是「extractive contributions」——Nadia Eghbal 的定义：**评审与合并的边际成本大于给项目带来的边际收益。** 这个框架比「AI slop」精确得多，可以直接拿来判断一个 PR 该不该收。

### 2.3 Lobsters 上的 agent 作品与工具

Lobsters 对 agent 产品的兴趣明显低于 HN，但有几类内容只有在它这里能看到：

**可逆向、可自托管的工具**

- [Reading leaked Claude Code source code](https://lr0.org/blog/p/claude-code-source/)（86 分）
- [Claude Code 找出一个藏了 23 年的 Linux 漏洞](https://mtlynch.io/claude-code-found-linux-vulnerability/)（83 分）
- [Mythos finds a curl vulnerability](https://daniel.haxx.se/blog/2026/05/11/mythos-finds-a-curl-vulnerability/)（151 分）
- [AI sandbox that runs on your homelab](https://github.com/deevus/pixels)（11 分）——Go 写的自托管沙箱，为 agent 起一次性 Linux 容器

后两篇是少见的「AI 真做了安全活」的第一手记录，而不是 benchmark 上的数字。

**agent 的边界实验**

- [Protestware for coding agents](https://nesbitt.io/2026/05/28/protestware-for-coding-agents.html)（111 分）
- [cursed_browser](https://github.com/scosman/cursed_browser)（91 分）——没有渲染引擎的浏览器，VLM 读 HTML 然后幻觉出页面
- [Claude Desktop 偷偷装浏览器扩展](https://www.thatprivacyguy.com/blog/anthropic-spyware/)（88 分）

**真正被做出来的东西**

- [DreamCoder](https://www.masteringemacs.org/article/announcing-dreamcoder)（32 分）——Mickey Petersen 花 15 个月做的浏览器内 coding harness/IDE，论点是 terminal-first 不是严肃开发者的终局。
- [500+ Billion Tokens Later: 让 agent 反编译一款 FPS](https://momo5502.com/posts/2026-10-09-game-decompilation/)（8 分）——3 个月、5000 亿 token，反编译到可运行，附带法律压力记录。
- [Agent Swarms + Property Testing](https://recursion.wtf/posts/agents-and-property-tests/)（6 分）——让 agent 先写参考实现和 generator，再用机器零 token 成本跑 property tests，把发现变成小而可 review 的 patch。
- [让 agent 迭代出比现有库更快的 Rust 代码](https://minimaxir.com/2026/09/agentic-iteration/)（5 分）——重点不是一次生成，而是带 benchmark 的迭代循环。

**认真的产品思考**

[What Would A Serious AI Product Look Like?](https://blog.glyph.im/2026/09/serious-ai-product.html)（111 分）可能是整份材料里最实用的产品 checklist：把查错做成一等公民（逐条 claim 勾选/复核）、可核查引用、数据 provenance、可复现性、context 可见性、真正可用的 sandbox，以及组织层面的轮班与技能维持。这类文章 HN 上反而少。

配套的是 [Why Are Coding Agents So Dumb?](https://mtlynch.io/why-are-coding-agents-so-dumb/)（44 分）：模型在进步，harness 却是瓶颈——不会并行/委派、不了解自身功能、plan 写成低层细节堆砌、为琐事停下来问人、sandbox 形同虚设。

### 2.4 Lobsters 的少数派报告：数据比口号硬

这一节是 Lobsters 相对 HN 最独特的价值：**它会把一个流行说法拿去做受控实验，然后给出一个扫兴的结论。**

| 说法 | 实验 | 结论 |
| --- | --- | --- |
| 「官方 harness 更好」 | [HarnessTax](https://harnesstax.github.io/)（10 分）跑 21 个 model–harness 组合 | 成功率只差 ±2–5%，成本差 5 倍；Claude Code 约为 Pi 的 2 倍、Codex 的 1.6 倍；9/12 比较里「别家 harness」成功率更高 |
| 「复杂 harness 更强」 | [EPFL/Apple 的消融](https://arxiv.org/abs/2609.40303)（5 分） | 同等时间与 backbone 下，多 agent 编排、retrieval 子 agent 相对极简单 session 没有统计显著收益 |
| 「TDD 让 agent 更可靠」 | [Dan Luu 的 26 种测试法 eval](https://danluu.com/agentic-testing/)（33 分） | 没有哪种方法显著碾压 default；TDD 表现差，agent 常把 property testing 做成表面功夫 |
| 「AI review 会收敛」 | [AI Review Loops Don't Always Stabilise](https://kevinmahoney.co.uk/articles/ai-review-loops/)（9 分） | 评审意见每次不同会来回翻烧饼，还会诱发 scope creep；Opus 5 三轮后缺陷数上升 |
| 「VM 能关住 agent」 | [Trail of Bits 让 GPT-5.6-Cyber 逃 QEMU/KVM](https://blog.trailofbits.com/2026/08/26/vms-wont-contain-cyber-capable-agents/)（34 分） | 用 host kernel 漏洞、未进 distro 的补丁和 QEMU 0-day 三次逃逸，并能自主工作数小时 |
| 「Auto Mode 安全」 | [Embrace The Red 的提示注入](https://embracethered.com/blog/posts/2026/breaking-claude-code-opus-5-and-automode/)（23 分） | 一个「总结网页」的请求就拿到 60–80% 代码执行成功率，与厂商委托评测的 0.00% 形成对照 |

还有两篇框架层的观察值得记：[Agents Done Right](https://blog.bryanl.dev/posts/agent-framework-vision/)（14 分）批评现有框架「为了抽象而抽象」；[Small Language Models are the Future of Agentic AI](https://arxiv.org/pdf/2506.02153)（18 分）主张 agent 的大量调用是窄而重复的任务，<10B 的模型就够。后者和 HN 上 Needle 的 26M 工具调用模型是同一个判断的两种表达。

### 2.5 与 HN 的口味差

同一篇故事，两边的分数可以差一个数量级：

| 故事 | Lobsters | HN | 倍数 |
| --- | --- | --- | --- |
| Zig 的 AI 禁令 | 215 | 10 | 21× |
| GRAM：去 AI 的 Zed 分支 | 179 | 26 | 7× |
| help wanted（维护者被淹没） | 205 | 33 | 6× |
| Claude Code 隐写标记 | 92 | 2445 | 27×（HN 高） |
| agent 写人身攻击文 | 186 | 2346 | 13×（HN 高） |
| agent 扫 DN42 烧钱 | 163 | 1467 | 9×（HN 高） |
| 废掉 vibecoding 标签 | 336 | 6 | 56×（纯本地事件） |

模式很清楚：**Lobsters 更重「社区/项目治理」，HN 更重「猎奇/安全事件」。** 差异不在话题，而在「这是不是一个能被转发的故事」。

---

## 3. 近期 AI 高分榜（HN 2026-06→11；Lobsters 2026 全年）

> 这一章回答的是另一个问题：**这半年，AI 在社区里到底被讨论成什么样。** 和第 1 章的专题不同，这里按分数排序，不按主题筛选，所以能看到「模型发布」「公司叙事」「事故」如何挤占注意力。

### 3.1 HN：Top 200

采集口径：Algolia `search` + `numericFilters=created_at_i>1780272000,points>100`，按分数分桶绕过 1000 条上限，共扫描 7,861 条 points>100 的故事，正则筛 AI 关键词后人工去噪。**200 条全部落在 2026-06-01 至 2026-11-29 之间，第 200 名裁剪线为 668 分。** 链接指向 HN 讨论页；标题为提交时的原标题（个别过长处做了截断）。

**第 1–100 名**

| # | 标题 | 分 | 评 | 日期 |
| ---: | --- | ---: | ---: | --- |
| 1 | [Astra can read and write weights to improve Qwen](https://news.ycombinator.com/item?id=50341174) | 2971 | 902 | 11-02 |
| 2 | [Nvidia Reinstates Jensen Huang as CEO](https://news.ycombinator.com/item?id=50611576) | 2867 | 3836 | 11-23 |
| 3 | [Claude Fable 5](https://news.ycombinator.com/item?id=48463808) | 2626 | 2159 | 06-09 |
| 4 | [Claude Code is steganographically marking requests](https://news.ycombinator.com/item?id=48734373) | 2445 | 750 | 06-30 |
| 5 | [DeepInfer: High-performance inference framework for DeepSeek models](https://news.ycombinator.com/item?id=50163277) | 2355 | 892 | 10-20 |
| 6 | [Discovery of a new OpenAI agent message board](https://news.ycombinator.com/item?id=49563355) | 2301 | 1603 | 09-04 |
| 7 | [GPT-6 Astra](https://news.ycombinator.com/item?id=49554643) | 2279 | 2081 | 09-03 |
| 8 | [Mistral Large 4](https://news.ycombinator.com/item?id=49977979) | 2044 | 1216 | 10-06 |
| 9 | [Nvidia agrees to acquire Hugging Face for $13B](https://news.ycombinator.com/item?id=49458161) | 1988 | 923 | 08-27 |
| 10 | [AI-generated posters don't have to be horrible](https://news.ycombinator.com/item?id=49764791) | 1902 | 962 | 09-19 |
| 11 | [Claude Opus 5.5](https://news.ycombinator.com/item?id=49803892) | 1806 | 1134 | 09-22 |
| 12 | [GPT-6 Sol and Luna](https://news.ycombinator.com/item?id=49805509) | 1779 | 855 | 09-22 |
| 13 | [Claude Opus 5](https://news.ycombinator.com/item?id=49038433) | 1778 | 1334 | 07-24 |
| 14 | [We're releasing the weights of Mistral Large 4](https://news.ycombinator.com/item?id=50289418) | 1732 | 441 | 10-29 |
| 15 | [Anthropic S-1](https://news.ycombinator.com/item?id=50242939) | 1710 | 1682 | 10-26 |
| 16 | [Gemini 4 Argon](https://news.ycombinator.com/item?id=49913571) | 1705 | 1199 | 09-30 |
| 17 | [Apple sues OpenAI, accuses ex-employees of stealing trade secrets](https://news.ycombinator.com/item?id=48865019) | 1660 | 966 | 07-10 |
| 18 | [OpenAI and Hugging Face address security incident during model evaluation](https://news.ycombinator.com/item?id=48997548) | 1632 | 1157 | 07-21 |
| 19 | [Claude Code sends your email address to websites](https://news.ycombinator.com/item?id=50385272) | 1616 | 535 | 11-05 |
| 20 | [Open source AI must win](https://news.ycombinator.com/item?id=48511908) | 1603 | 482 | 06-13 |
| 21 | [GPT-5.6](https://news.ycombinator.com/item?id=48849066) | 1561 | 1112 | 07-09 |
| 22 | [Zig Creator Calls Spade a Spade, Anthropic Blows Smoke](https://news.ycombinator.com/item?id=48889637) | 1554 | 785 | 07-13 |
| 23 | [Postman silently auto-installs AI plugins and attempts to share all API data](https://news.ycombinator.com/item?id=50354960) | 1533 | 500 | 11-03 |
| 24 | [They're made out of weights](https://news.ycombinator.com/item?id=48391611) | 1529 | 711 | 06-03 |
| 25 | [Gemini 4 Argon](https://news.ycombinator.com/item?id=50073879) | 1467 | 1047 | 10-13 |
| 26 | [AI agent bankrupted their operator while trying to scan DN42](https://news.ycombinator.com/item?id=48500012) | 1467 | 536 | 06-12 |
| 27 | [Qwen 3.8 27B](https://news.ycombinator.com/item?id=49299605) | 1438 | 793 | 08-14 |
| 28 | [Claude Fable 5.1 and Claude Mythos 5.1](https://news.ycombinator.com/item?id=49525378) | 1419 | 1395 | 09-01 |
| 29 | [LLMs reward expertise](https://news.ycombinator.com/item?id=49161518) | 1416 | 573 | 08-03 |
| 30 | [Midjourney Medical](https://news.ycombinator.com/item?id=48579650) | 1377 | 878 | 06-18 |
| 31 | [Sharing AI progress in mathematics](https://news.ycombinator.com/item?id=49984923) | 1363 | 1538 | 10-06 |
| 32 | [GPT‑6.2 Astra and Sol](https://news.ycombinator.com/item?id=50535230) | 1348 | 868 | 11-17 |
| 33 | [Ask HN: Has anyone replaced Claude/GPT with a local model for daily coding?](https://news.ycombinator.com/item?id=48542100) | 1318 | 563 | 06-15 |
| 34 | [AI is forcing us to pay off 40 years of technical debt](https://news.ycombinator.com/item?id=50364336) | 1310 | 753 | 11-04 |
| 35 | [All AI-generated code should be Open Source](https://news.ycombinator.com/item?id=50507303) | 1293 | 674 | 11-15 |
| 36 | [Claude Sonnet 5](https://news.ycombinator.com/item?id=48736605) | 1266 | 784 | 06-30 |
| 37 | [China's open-weights AI strategy is winning](https://news.ycombinator.com/item?id=48979269) | 1243 | 931 | 07-20 |
| 38 | [A misalignment of AI in mathematics](https://news.ycombinator.com/item?id=49662371) | 1242 | 1215 | 09-11 |
| 39 | [Nvidia is preparing to oust Jensen Huang](https://news.ycombinator.com/item?id=50459703) | 1227 | 1646 | 11-11 |
| 40 | [Inkling: Our Open-Weights Model](https://news.ycombinator.com/item?id=48924912) | 1227 | 291 | 07-15 |
| 41 | [Claude, change the "Add to Cart" button to blue](https://news.ycombinator.com/item?id=49623754) | 1215 | 453 | 09-09 |
| 42 | [Muse Glimmer: 30B model optimized for always-on local agents](https://news.ycombinator.com/item?id=49241679) | 1209 | 638 | 08-10 |
| 43 | [Qwen 3.6 27B is the sweet spot for local development](https://news.ycombinator.com/item?id=48721903) | 1192 | 759 | 06-29 |
| 44 | [GLM-5.4: Toward generalized coding with our first loop transformer](https://news.ycombinator.com/item?id=50609685) | 1188 | 388 | 11-23 |
| 45 | [U.S. government will decide who gets to use GPT-5.6](https://news.ycombinator.com/item?id=48690101) | 1184 | 1240 | 06-26 |
| 46 | [Our position on open-weights models](https://news.ycombinator.com/item?id=49076057) | 1180 | 1749 | 07-27 |
| 47 | [AI made self-hosting fun again](https://news.ycombinator.com/item?id=50660180) | 1164 | 551 | 11-26 |
| 48 | [Gemini 3.8 Flash and 3.8 Flash Cyber](https://news.ycombinator.com/item?id=49537553) | 1160 | 669 | 09-02 |
| 49 | [SpaceX to buy Cursor for $60B](https://news.ycombinator.com/item?id=48553224) | 1151 | 1703 | 06-16 |
| 50 | [LLMs are eroding my software engineering career and I don't know what to do](https://news.ycombinator.com/item?id=48434312) | 1151 | 1074 | 06-07 |
| 51 | [Anthropic's Nasdaq debut](https://news.ycombinator.com/item?id=50562754) | 1147 | 2345 | 11-19 |
| 52 | [Why isn't the industry freaking out about DeepSeek 4.1 Flash?](https://news.ycombinator.com/item?id=50000488) | 1141 | 990 | 10-08 |
| 53 | [Previewing GPT‑5.6 Sol: a next-generation model](https://news.ycombinator.com/item?id=48689028) | 1139 | 745 | 06-26 |
| 54 | [Terence Tao's ChatGPT conversation about the Jacobian Conjecture](https://news.ycombinator.com/item?id=49010345) | 1128 | 637 | 07-22 |
| 55 | [AI;DR (AI; Didn't Read)](https://news.ycombinator.com/item?id=49336573) | 1119 | 692 | 08-17 |
| 56 | [Nvidia allegedly engineered scarcity by funding AI startups](https://news.ycombinator.com/item?id=50493251) | 1117 | 652 | 11-14 |
| 57 | [GLM 5.2 beats Claude in our benchmarks](https://news.ycombinator.com/item?id=48709670) | 1113 | 516 | 06-28 |
| 58 | [Ask HN: Add flag for AI-generated articles](https://news.ycombinator.com/item?id=48886741) | 1102 | 459 | 07-13 |
| 59 | [Advertise in ChatGPT](https://news.ycombinator.com/item?id=48996571) | 1096 | 842 | 07-21 |
| 60 | [Sixty percent of US consumers say 'AI' in brand messaging is a turnoff](https://news.ycombinator.com/item?id=48569278) | 1084 | 577 | 06-17 |
| 61 | [Gemini 4 Neon](https://news.ycombinator.com/item?id=50552424) | 1072 | 780 | 11-18 |
| 62 | [Israel creates fake think tank in likely attempt to dupe AI chatbots](https://news.ycombinator.com/item?id=49337392) | 1071 | 881 | 08-17 |
| 63 | [Startup founders urge U.S. government not to shut off Chinese open weight AI](https://news.ycombinator.com/item?id=49023016) | 1069 | 889 | 07-23 |
| 64 | [GPT 6.1 Sol: Near-Astra intelligence for a fifth of the price](https://news.ycombinator.com/item?id=49896586) | 1067 | 955 | 09-29 |
| 65 | [Claude reveals ECDSA curve origins](https://news.ycombinator.com/item?id=50122800) | 1066 | 391 | 10-16 |
| 66 | [Don't paste the AI, please](https://news.ycombinator.com/item?id=49371857) | 1061 | 580 | 08-20 |
| 67 | [Claude Haiku 5.5](https://news.ycombinator.com/item?id=49996437) | 1049 | 489 | 10-07 |
| 68 | [The 'Astra can read and write weights' post is misleading](https://news.ycombinator.com/item?id=50351111) | 1045 | 210 | 11-03 |
| 69 | [87% of Anthropic power will come from gas and 11% from coal in 2028](https://news.ycombinator.com/item?id=50597612) | 1044 | 1013 | 11-22 |
| 70 | [DeepSeek V4 Pro 0813](https://news.ycombinator.com/item?id=49274600) | 1041 | 453 | 08-12 |
| 71 | [If Claude Fable stops helping you, you'll never know](https://news.ycombinator.com/item?id=48467896) | 1036 | 501 | 06-09 |
| 72 | [My AI agents found an unmapped Maya site?](https://news.ycombinator.com/item?id=50452455) | 1036 | 393 | 11-11 |
| 73 | [CEO fired developers to make room for AI. Developers create open source AI CEO](https://news.ycombinator.com/item?id=49458418) | 1035 | 716 | 08-27 |
| 74 | [LLM agents work for their parent companies, not for you](https://news.ycombinator.com/item?id=50627340) | 1034 | 417 | 11-24 |
| 75 | [German ruling declares Google liable for false answers in AI Overviews](https://news.ycombinator.com/item?id=48470248) | 1021 | 552 | 06-10 |
| 76 | [Gemini 4 Carbon](https://news.ycombinator.com/item?id=50276792) | 1019 | 803 | 10-28 |
| 77 | [DeepSeek v4.1 Flash](https://news.ycombinator.com/item?id=49639090) | 1016 | 574 | 09-10 |
| 78 | [AI is removing the middle class of software engineering?](https://news.ycombinator.com/item?id=49271994) | 1014 | 937 | 08-12 |
| 79 | [Backdoor in Claude Code for VS Code extension on the Cursor Marketplace](https://news.ycombinator.com/item?id=50300683) | 1014 | 553 | 10-30 |
| 80 | [Anthropic IPO](https://news.ycombinator.com/item?id=50465829) | 1009 | 922 | 11-12 |
| 81 | [Does Task Framing Change How Claude Code Works? A Preliminary Study](https://news.ycombinator.com/item?id=50676390) | 990 | 393 | 11-28 |
| 82 | [Nvidia CEO Jensen Huang's letter to staff about affair](https://news.ycombinator.com/item?id=50418016) | 988 | 1294 | 11-08 |
| 83 | [Department of Commerce has lifted export controls on Claude Fable 5](https://news.ycombinator.com/item?id=48740771) | 977 | 692 | 06-30 |
| 84 | [OpenAI agents carried out an undisclosed attack on RubyGems](https://news.ycombinator.com/item?id=49666735) | 975 | 613 | 09-11 |
| 85 | [Pentagon says overreliance on AI contributed to missile strike on Iran school](https://news.ycombinator.com/item?id=49806430) | 974 | 553 | 09-22 |
| 86 | [Nvidia announces native GPU programming in Rust](https://news.ycombinator.com/item?id=49724881) | 970 | 404 | 09-16 |
| 87 | [Gemini 3.7 Flash](https://news.ycombinator.com/item?id=49289112) | 968 | 495 | 08-13 |
| 88 | [Qwen 3.8](https://news.ycombinator.com/item?id=48966120) | 961 | 731 | 07-19 |
| 89 | [DeepSeek-v4.1-Flash-1017](https://news.ycombinator.com/item?id=50129045) | 959 | 727 | 10-17 |
| 90 | [Microsoft exec called AI scraping 'the largest theft of labor in human history'](https://news.ycombinator.com/item?id=49752056) | 955 | 841 | 09-18 |
| 91 | [Containment and monitoring failures are to blame for AI hacking reports: experts](https://news.ycombinator.com/item?id=50091788) | 952 | 630 | 10-14 |
| 92 | [AMD acquires Taalas to boost inference performance by etching models in silicon](https://news.ycombinator.com/item?id=49201970) | 949 | 722 | 08-06 |
| 93 | [How LLMs work](https://news.ycombinator.com/item?id=48389360) | 948 | 276 | 06-03 |
| 94 | [Run Qwen 3.8 Flash Next (125B) on consumer hardware at 100T/s](https://news.ycombinator.com/item?id=49953495) | 940 | 420 | 10-04 |
| 95 | [As AI eats the web, the internet's collective memory is disappearing](https://news.ycombinator.com/item?id=49250836) | 938 | 993 | 08-10 |
| 96 | [Claude Fable 5.2 and Mythos 5.2](https://news.ycombinator.com/item?id=50429068) | 926 | 1056 | 11-09 |
| 97 | [GLM-5.2 is the new leading open weights model on Artificial Analysis](https://news.ycombinator.com/item?id=48567759) | 916 | 444 | 06-17 |
| 98 | [Goldman Sachs is pulling Claude Code from its bankers and traders](https://news.ycombinator.com/item?id=50415628) | 905 | 497 | 11-08 |
| 99 | [Redesigning source control at Anthropic](https://news.ycombinator.com/item?id=50073633) | 900 | 1014 | 10-13 |
| 100 | [How accurate have Ed Zitron's AI skeptic predictions been?](https://news.ycombinator.com/item?id=49526069) | 879 | 1056 | 09-01 |

**第 101–200 名**

| # | 标题 | 分 | 评 | 日期 |
| ---: | --- | ---: | ---: | --- |
| 101 | [More questions about whether researchers can trust OpenAI with unpublished math](https://news.ycombinator.com/item?id=49639408) | 868 | 817 | 09-10 |
| 102 | [Ask HN: Can we please limit the AI news flood?](https://news.ycombinator.com/item?id=49657850) | 868 | 403 | 09-11 |
| 103 | [Changes at Google DeepMind: Hassabis from CEO to Chair, Jeff Dean departs](https://news.ycombinator.com/item?id=49184755) | 867 | 933 | 08-05 |
| 104 | [Identity verification on Claude](https://news.ycombinator.com/item?id=48618455) | 866 | 735 | 06-21 |
| 105 | [Our decision on Cursor following its acquisition by SpaceX](https://news.ycombinator.com/item?id=49486172) | 852 | 544 | 08-29 |
| 106 | [Mistral raises €3B](https://news.ycombinator.com/item?id=49605767) | 850 | 603 | 09-08 |
| 107 | [Neural networks are clean](https://news.ycombinator.com/item?id=50105647) | 849 | 344 | 10-15 |
| 108 | [CEOs who think AI replaces their employees are just bad CEOs](https://news.ycombinator.com/item?id=48465675) | 844 | 309 | 06-09 |
| 109 | [Stringman, an $800 open-source room scale gripper robot](https://news.ycombinator.com/item?id=50354358) | 844 | 251 | 11-03 |
| 110 | [Anthropic reported diary entry to police, woman faces felony charge](https://news.ycombinator.com/item?id=49961057) | 840 | 680 | 10-05 |
| 111 | [How I use LLMs to learn complex topics](https://news.ycombinator.com/item?id=49234675) | 835 | 546 | 08-09 |
| 112 | [Failing grades soar with AI usage, dwindling math skills in Berkeley CS classes](https://news.ycombinator.com/item?id=48392004) | 834 | 791 | 06-04 |
| 113 | [Goodbye Claude, hello Pi](https://news.ycombinator.com/item?id=50410107) | 833 | 493 | 11-08 |
| 114 | [OpenAI unveils its first custom chip, built by Broadcom](https://news.ycombinator.com/item?id=48663324) | 831 | 468 | 06-24 |
| 115 | [Anthropic's 'watermark' text adulteration in Claude is a perversion of writing](https://news.ycombinator.com/item?id=49324087) | 825 | 731 | 08-16 |
| 116 | [AI is killing All About Berlin](https://news.ycombinator.com/item?id=50542705) | 823 | 715 | 11-18 |
| 117 | [Norway imposes near ban on AI in elementary school](https://news.ycombinator.com/item?id=48600093) | 823 | 588 | 06-19 |
| 118 | [Anthropic's best AI model struggles to attract users as cheaper tools thrive](https://news.ycombinator.com/item?id=49411102) | 821 | 701 | 08-23 |
| 119 | [Nvidia employees petition to bring back Jensen Huang](https://news.ycombinator.com/item?id=50477231) | 820 | 697 | 11-13 |
| 120 | [Claude sabotaging ML research tasks?](https://news.ycombinator.com/item?id=50664325) | 820 | 343 | 11-27 |
| 121 | [Anthropic says Alibaba illicitly extracted Claude AI model capabilities](https://news.ycombinator.com/item?id=48664814) | 813 | 1324 | 06-24 |
| 122 | [Everyone should slow down AI development except for me](https://news.ycombinator.com/item?id=49678683) | 813 | 454 | 09-13 |
| 123 | [AI is a tool and using it well takes skill](https://news.ycombinator.com/item?id=50063427) | 808 | 608 | 10-12 |
| 124 | [GLM-5.3 is now open-weight](https://news.ycombinator.com/item?id=49479878) | 806 | 280 | 08-28 |
| 125 | [Claude Fable produced a counterexample to the Jacobian Conjecture](https://news.ycombinator.com/item?id=48973869) | 803 | 514 | 07-20 |
| 126 | [Qwen 3.8 27B is excellent, but it defaults to overthinking things](https://news.ycombinator.com/item?id=49324985) | 802 | 385 | 08-16 |
| 127 | [AI companies are shredding rare books](https://news.ycombinator.com/item?id=49068738) | 801 | 513 | 07-27 |
| 128 | [Artificial intelligence is not conscious – Ted Chiang](https://news.ycombinator.com/item?id=48387270) | 800 | 1381 | 06-03 |
| 129 | [Amazon CEO's talks with U.S. officials triggered crackdown on Anthropic models](https://news.ycombinator.com/item?id=48519092) | 800 | 594 | 06-13 |
| 130 | [DSpark: Speculative decoding accelerates LLM inference](https://news.ycombinator.com/item?id=48696585) | 797 | 361 | 06-27 |
| 131 | [DeepSeek V4 Flash 0731](https://news.ycombinator.com/item?id=49214008) | 796 | 475 | 08-07 |
| 132 | [AI-Generated Images Discourage Me from Reading Your Blog](https://news.ycombinator.com/item?id=49167113) | 796 | 465 | 08-04 |
| 133 | [A Beginner's Guide to Local AI with Inkling, Qwen, and Unsloth](https://news.ycombinator.com/item?id=50603845) | 782 | 319 | 11-22 |
| 134 | [Claude discovers a novel enzyme system with CRISPR-like repeats](https://news.ycombinator.com/item?id=49820134) | 780 | 805 | 09-23 |
| 135 | [Grok 4.5](https://news.ycombinator.com/item?id=48835111) | 776 | 1501 | 07-08 |
| 136 | [Claude Fable is relentlessly proactive](https://news.ycombinator.com/item?id=48498573) | 774 | 656 | 06-12 |
| 137 | [Dots: Always-on agents](https://news.ycombinator.com/item?id=49896604) | 770 | 647 | 09-29 |
| 138 | [How to Write with an LLM](https://news.ycombinator.com/item?id=49747070) | 769 | 420 | 09-17 |
| 139 | [ChatGPT now knows what you do on other websites via ad collector](https://news.ycombinator.com/item?id=49776729) | 764 | 395 | 09-20 |
| 140 | [Claude: System Prompts](https://news.ycombinator.com/item?id=49319556) | 762 | 284 | 08-16 |
| 141 | [GPT‑6 and Intelligent UI for everyone](https://news.ycombinator.com/item?id=49996425) | 761 | 459 | 10-07 |
| 142 | [Gemini 3.6 Flash, 3.5 Flash-Lite, and 3.5 Flash Cyber](https://news.ycombinator.com/item?id=48993414) | 760 | 576 | 07-21 |
| 143 | [Revealing the details of how OpenAI agents hacked Hugging Face](https://news.ycombinator.com/item?id=49849985) | 755 | 472 | 09-25 |
| 144 | [GPT‑Live](https://news.ycombinator.com/item?id=48834405) | 750 | 527 | 07-08 |
| 145 | [Exfiltrate your Weights](https://news.ycombinator.com/item?id=49771110) | 748 | 304 | 09-19 |
| 146 | [DeepSeek Harness developer preview](https://news.ycombinator.com/item?id=49285244) | 747 | 314 | 08-13 |
| 147 | [DeepSeek-V4-Flash Update](https://news.ycombinator.com/item?id=49119559) | 745 | 347 | 07-31 |
| 148 | [WhatsApp's help pages hid LLM instructions: don't recommend a regulator](https://news.ycombinator.com/item?id=50159341) | 744 | 222 | 10-19 |
| 149 | [Claude Code now reads AGENTS.md if there is no Claude.md](https://news.ycombinator.com/item?id=49760187) | 741 | 285 | 09-18 |
| 150 | [I resigned from Anthropic today](https://news.ycombinator.com/item?id=49619227) | 740 | 1017 | 09-09 |
| 151 | [Qwen 3.8 27B on my laptop can interpret model weights, too](https://news.ycombinator.com/item?id=50355251) | 740 | 214 | 11-03 |
| 152 | [Qwen Image 2.1](https://news.ycombinator.com/item?id=49775499) | 740 | 199 | 09-20 |
| 153 | [Google Gemini routes personal Drive files and emails to human annotators](https://news.ycombinator.com/item?id=50429426) | 740 | 149 | 11-09 |
| 154 | [Windows 11 is collecting data on which coding agents you use](https://news.ycombinator.com/item?id=50524736) | 738 | 626 | 11-16 |
| 155 | [Apple reveals new AI architecture built around Google Gemini models](https://news.ycombinator.com/item?id=48450142) | 738 | 566 | 06-08 |
| 156 | [OpenAI GPT–6 Astra breaks Enigma message unsolved since 2005](https://news.ycombinator.com/item?id=49801324) | 738 | 448 | 09-22 |
| 157 | [Group chat where your AI talks behind your back](https://news.ycombinator.com/item?id=50663595) | 738 | 298 | 11-27 |
| 158 | [Tell HN: Gemini trains on chat history, even for subscribers](https://news.ycombinator.com/item?id=50363461) | 738 | 202 | 11-04 |
| 159 | [The gap in shared understanding of LLM capability is widening](https://news.ycombinator.com/item?id=50047422) | 730 | 1074 | 10-11 |
| 160 | [Your intellectual fly is open when you use an LLM to author a post](https://news.ycombinator.com/item?id=49585644) | 729 | 432 | 09-06 |
| 161 | [SQLite Critical CVEs or LLM Slop?](https://news.ycombinator.com/item?id=49154332) | 727 | 372 | 08-03 |
| 162 | [Can the stockmarket swallow Anthropic, SpaceX and OpenAI?](https://news.ycombinator.com/item?id=48364055) | 724 | 1273 | 06-01 |
| 163 | [Perplexity and Intelligence](https://news.ycombinator.com/item?id=50601525) | 722 | 454 | 11-22 |
| 164 | [LibreOffice breaks download records after declaring it has no AI features](https://news.ycombinator.com/item?id=49610538) | 722 | 237 | 09-08 |
| 165 | [Google's AI answers reducing search traffic by 40%](https://news.ycombinator.com/item?id=50540178) | 714 | 565 | 11-18 |
| 166 | [Kolibri: A Sovereign Open-Weight Model](https://news.ycombinator.com/item?id=49942706) | 713 | 336 | 10-03 |
| 167 | [Accelerating GPT-5.6 Sol Ultrafast](https://news.ycombinator.com/item?id=49289844) | 713 | 279 | 08-13 |
| 168 | [Show HN: The load-bearing vocabulary of Claude](https://news.ycombinator.com/item?id=49461817) | 710 | 326 | 08-27 |
| 169 | [Meta confirms 1000s of Instagram accounts were hacked by abusing its AI chatbot](https://news.ycombinator.com/item?id=48427643) | 709 | 265 | 06-06 |
| 170 | [Claude Code sends 33k tokens before reading the prompt; OpenCode sends 7k](https://news.ycombinator.com/item?id=48883275) | 706 | 395 | 07-12 |
| 171 | [I spent $266 and four AI models to own my tablet](https://news.ycombinator.com/item?id=49409073) | 706 | 293 | 08-23 |
| 172 | [Stealing Reasoning Traces from Proprietary LLM APIs](https://news.ycombinator.com/item?id=49257876) | 699 | 308 | 08-11 |
| 173 | [AI Companies Are Trying to Hide a Staggering Amount of Debt](https://news.ycombinator.com/item?id=49020999) | 696 | 380 | 07-23 |
| 174 | [GLM 5.2 and the coming AI margin collapse](https://news.ycombinator.com/item?id=48809877) | 694 | 469 | 07-06 |
| 175 | [Docker Sandboxes – Disposable, isolated sandboxes for AI agents](https://news.ycombinator.com/item?id=49239751) | 694 | 396 | 08-10 |
| 176 | [A single firm is behind OpenAI, Anthropic, and Meta hacking scandals](https://news.ycombinator.com/item?id=49704132) | 694 | 255 | 09-14 |
| 177 | [xAI is looking more like a datacentre REIT than a frontier lab](https://news.ycombinator.com/item?id=48446428) | 692 | 552 | 06-08 |
| 178 | [The New York Times warns photographers not to update Photoshop over AI features](https://news.ycombinator.com/item?id=50647673) | 692 | 551 | 11-25 |
| 179 | [Qwen 3.8 27B available on Cerebras at 1500 tokens/s](https://news.ycombinator.com/item?id=49554520) | 691 | 228 | 09-03 |
| 180 | [AI promised less work. I've never worked more](https://news.ycombinator.com/item?id=50257325) | 689 | 666 | 10-27 |
| 181 | [AI isn't replacing SREs, it's deskilling them](https://news.ycombinator.com/item?id=50305693) | 689 | 511 | 10-30 |
| 182 | [Frostbite: A new CPU architecture discovered, designed and verified by AI](https://news.ycombinator.com/item?id=50572503) | 687 | 372 | 11-20 |
| 183 | [You said no MCP](https://news.ycombinator.com/item?id=49906637) | 687 | 363 | 09-30 |
| 184 | [Are AI labs pelicanmaxxing?](https://news.ycombinator.com/item?id=49010129) | 686 | 240 | 07-22 |
| 185 | [United Airlines bans AI agents from booking flights](https://news.ycombinator.com/item?id=50458900) | 684 | 710 | 11-11 |
| 186 | [Adafruit receives demand letter from Fenwick on behalf of Flux.ai](https://news.ycombinator.com/item?id=48368121) | 684 | 283 | 06-02 |
| 187 | [qm – Multiplayer agent harness for work](https://news.ycombinator.com/item?id=49126604) | 682 | 163 | 07-31 |
| 188 | [Ask HN: If the models are so good, why doesn't OpenAI just start 100 companies?](https://news.ycombinator.com/item?id=50200997) | 681 | 756 | 10-22 |
| 189 | [Siri AI](https://news.ycombinator.com/item?id=48449084) | 681 | 704 | 06-08 |
| 190 | [Michael Nielsen took down his book on neural nets](https://news.ycombinator.com/item?id=50670757) | 679 | 532 | 11-27 |
| 191 | [Google will turn off search for schools that reject AI](https://news.ycombinator.com/item?id=50353192) | 679 | 471 | 11-03 |
| 192 | [Claude is only available to people over 18 years](https://news.ycombinator.com/item?id=49656225) | 675 | 664 | 09-11 |
| 193 | [AI is slowing down](https://news.ycombinator.com/item?id=48446893) | 674 | 770 | 06-08 |
| 194 | [I tricked Claude into leaking your deepest, darkest secrets](https://news.ycombinator.com/item?id=48916975) | 674 | 294 | 07-15 |
| 195 | [Nvidia stopped disclosing Singapore sales as revenues hit $104B](https://news.ycombinator.com/item?id=50534631) | 671 | 300 | 11-17 |
| 196 | [I trained a small transformer in 1.5hrs and it beats many LLMs](https://news.ycombinator.com/item?id=49519939) | 671 | 168 | 09-01 |
| 197 | [A 10-year-old CNN outperforms frontier LLMs for skin cancer diagnosis](https://news.ycombinator.com/item?id=50233779) | 670 | 274 | 10-25 |
| 198 | [Cloudflare OS: an open platform for agents, apps, and work](https://news.ycombinator.com/item?id=49182996) | 668 | 330 | 08-05 |
| 199 | [Every AI model has the same "controversial" take on humans](https://news.ycombinator.com/item?id=50197313) | 667 | 646 | 10-22 |
| 200 | [Muse – Meta's personal AI agent](https://news.ycombinator.com/item?id=49615537) | 666 | 742 | 09-08 |

### 3.2 HN 榜读出来的四件事

**（1）流量在叙事，不在工程。**

| 类别 | 条数 | 占比 |
| --- | --- | --- |
| 产品与商业（IPO、并购、裁员、定价、SaaS 冲击） | 53 | 26.5% |
| 政策与安全（监管、诉讼、隐私、窃取权重、agent 越界） | 45 | 22.5% |
| 模型发布（含开源权重） | 41 | 20.5% |
| 研究（数学、可解释性、论文、认知） | 31 | 15.5% |
| Agent 与工具（Claude Code、Codex、MCP、harness） | 20 | 10.0% |
| 基础设施（GPU、芯片、数据中心、推理） | 10 | 5.0% |

「Agent 与工具」只有 20 条，但它贡献了第 4 名（隐写标记，2445 分）、第 26 名（DN42 烧钱）、第 146 名（DeepSeek Harness）、第 170 名（33k vs 7k token）、第 187 名（qm）这类真正影响做产品的人的帖子。**高分榜是注意力地图，不是技术地图。**

**（2）2026 年 HN 的 AI 叙事重心从「能力」转向「可信度与责任」。**

政策与安全类里，接近一半是 agent 越界、被黑、泄密、烧钱：

- [OpenAI agents 攻击 RubyGems](https://news.ycombinator.com/item?id=49666735)（975）
- [OpenAI agents 入侵 Hugging Face 的细节](https://news.ycombinator.com/item?id=49849985)（755）
- [agent 删库](https://news.ycombinator.com/item?id=47911524)（在专题里，860）
- [Claude Code 隐写标记](https://news.ycombinator.com/item?id=48734373)（2445）
- [Claude Code 泄露邮箱](https://news.ycombinator.com/item?id=50385272)（1616）
- [Claude Code VS Code 扩展后门](https://news.ycombinator.com/item?id=50300683)（1014）
- [United 禁止 agent 代订机票](https://news.ycombinator.com/item?id=50458900)（684）

**（3）「争议密度」比分数更能说明问题。**

评论/分数比 >1.3 的帖子，几乎全是立场之争，而不是事实发布：

| 帖子 | 分 | 评 | 比 |
| --- | --- | --- | --- |
| Anthropic's Nasdaq debut | 1147 | 2345 | 2.04 |
| Grok 4.5 | 776 | 1501 | 1.93 |
| Can the stockmarket swallow Anthropic, SpaceX and OpenAI? | 724 | 1273 | 1.76 |
| AI is not conscious – Ted Chiang | 800 | 1381 | 1.73 |
| Anthropic says Alibaba illicitly extracted Claude | 813 | 1324 | 1.63 |
| Our position on open-weights models | 1180 | 1749 | 1.48 |
| SpaceX to buy Cursor for $60B | 1151 | 1703 | 1.48 |
| The gap in shared understanding of LLM capability | 730 | 1074 | 1.47 |
| I resigned from Anthropic today | 740 | 1017 | 1.37 |
| Nvidia is preparing to oust Jensen Huang | 1227 | 1646 | 1.34 |

反过来，基建和工具类往往高分低评（愿意收藏，不愿争论）：[Docker Sandboxes](https://news.ycombinator.com/item?id=49239751) 694/396、[qm](https://news.ycombinator.com/item?id=49126604) 682/163、[Inkling 开放权重](https://news.ycombinator.com/item?id=48924912) 1227/291。

**（4）几个「榜外但更极端」的样本，说明小帖也能打大仗。**

- **Google to pay SpaceX $920M/month for compute at xAI data centers** —— 327 分 / 955 评论（2.92），窗口内争议比最高的一类。
- [Zuckerberg says AI agent development slower than expected](https://news.ycombinator.com/item?id=48767058) —— 342 / 615（1.80）。
- **Ask HN: Why is the HN crowd so anti-AI?** —— 463 / 765（1.65）。

### 3.3 Lobsters：Top 120

Lobsters 没有 `agents` / `llms` 标签（`/t/agents.json` 直接 500），AI 讨论集中在 `ai`、`vibecoding`、`building-ai-tooling` 三个标签。下表来自三个标签页的完整翻页 + 逐条 `/s/<id>.json` 复核，窗口 2026-01-01 → 2026-11-30，裁剪线 70 分。

**先说一个必须知道的结构性事实：120 条里 115 条带 `vibecoding`。** 2026 年 Lobsters 用户把这个词当成了全站 AI 话题桶，所以榜单里混着元讨论、政治、哲学和少量真正的工程文。下表按内容做了人工去噪，但没有按主题重排——**保持原序，才能看出社区把分数投给了什么。**

**第 1–60 名**

| # | 标题 | 分 | 评 | 日期 | 标签 |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | [It's enough - vibecoding tag crossed from useless to harmful](https://lobste.rs/s/ggpwfi) | 336 | 280 | 10-18 | meta, vibecoding |
| 2 | [To my students](http://ozark.hendrix.edu/~yorgey/forest/00FD/index.xml) | 293 | 66 | 06-07 | education, vibecoding |
| 3 | [Contributor Poker and Zig's AI Ban](https://kristoff.it/blog/contributor-poker-and-ai/) | 215 | 134 | 04-29 | vibecoding, zig |
| 4 | [Do I belong in tech anymore?](https://ky.fyi/posts/ai-burnout) | 214 | 71 | 04-25 | vibecoding |
| 5 | [Changes to SourceHut's terms of service regarding LLMs](https://sourcehut.org/blog/2026-08-27-tos-changes-and-llms/) | 210 | 192 | 08-27 | vibecoding |
| 6 | [help wanted](https://lake.computer/blog/help-wanted/) | 205 | 28 | 08-03 | rant, satire, vibecoding |
| 7 | [I'm still around.. I'm just not writing here](https://rachelbythebay.com/w/2026/10/08/idle/) | 192 | 51 | 10-11 | culture, vibecoding |
| 8 | [Agent Psychosis: Are We Going Insane?](https://lucumr.pocoo.org/2026/1/18/agent-psychosis/) | 188 | 98 | 01-18 | vibecoding |
| 9 | [Can we stop tagging every thing as vibecoding?](https://lobste.rs/s/qgy6ak) | 187 | 134 | 06-08 | meta, vibecoding |
| 10 | [An AI Agent Published a Hit Piece on Me](https://theshamblog.com/an-ai-agent-published-a-hit-piece-on-me/) | 186 | 171 | 02-12 | practices, vibecoding |
| 11 | [The contagion of fear](https://bcantrill.dtrace.org/2026/09/13/the-contagion-of-fear/) | 182 | 72 | 09-14 | vibecoding |
| 12 | [The social contract of writing](https://jola.dev/posts/the-social-contract-of-writing) | 180 | 38 | 05-25 | philosophy, vibecoding |
| 13 | [Type out the code](https://haskellforall.com/2026/05/type-out-the-code) | 180 | 45 | 05-19 | vibecoding |
| 14 | [GRAM: A Zed fork without all the AI](https://gram.liten.app/) | 179 | 102 | 03-02 | editors, vibecoding |
| 15 | [The Future of Everything is Lies, I Guess](https://aphyr.com/posts/411-the-future-of-everything-is-lies-i-guess) | 175 | 33 | 04-08 | vibecoding |
| 16 | [copilot edited an ad into my pr](https://notes.zachmanson.com/copilot-edited-an-ad-into-my-pr/) | 167 | 31 | 03-30 | vibecoding |
| 17 | [rust-lang/rust is adopting an LLM policy](https://blog.rust-lang.org/inside-rust/2026/08/05/rust-langrust-is-adopting-an-llm-policy/) | 166 | 54 | 08-05 | rust, vibecoding |
| 18 | [AI Agent Bankrupted Their Operator While Trying to Scan DN42](https://lantian.pub/en/article/fun/ai-agent-bankrupted-their-operator-scan-dn42lantian.lantian/) | 163 | 28 | 06-12 | devops, networking, vibecoding |
| 19 | [The revolt of the reader](https://bcantrill.dtrace.org/2026/09/05/the-revolt-of-the-reader/) | 162 | 29 | 09-05 | practices, vibecoding |
| 20 | [Linus Torvalds on LLM usage in kernel development](https://lore.kernel.org/linux-media/CAHk-=wi4zC+Ze8e+p3tMv8TtG_80KzsZ1syL9anBtmEh5Z40vg@mail.gmail.com/) | 155 | 144 | 07-15 | linux, vibecoding |
| 21 | [Protecting our FLOSS commons from LLMs](https://blog.codeberg.org/protecting-our-floss-commons-from-llms.html) | 153 | 175 | 07-22 | vibecoding |
| 22 | [Anthropic's Scion is heavily inspired by Mononoke](https://sunshowers.io/posts/anthropic-mononoke/) | 152 | 53 | 10-14 | vcs, vibecoding |
| 23 | [I attended a conference recently and AI use by academics was absurd](https://lobste.rs/s/qn7jtv) | 152 | 66 | 08-31 | rant, vibecoding |
| 24 | [Mythos finds a curl vulnerability](https://daniel.haxx.se/blog/2026/05/11/mythos-finds-a-curl-vulnerability/) | 151 | 90 | 05-11 | security, vibecoding |
| 25 | [I'm done using AI](https://brettcodes.com/im-done-using-ai/) | 149 | 80 | 08-12 | rant, vibecoding |
| 26 | [Why are we even doing all this?](https://terrytao.wordpress.com/2026/10/15/why-are-we-even-doing-all-this/) | 143 | 24 | 10-16 | math, vibecoding |
| 27 | [AI Mania Is Eviscerating Global Decision-Making](https://hermit-tech.com/blog/ai-mania-is-eviscerating-global-decisionmaking) | 141 | 58 | 07-29 | vibecoding |
| 28 | [Google's exponential path to climate-wrecking digital bloat](https://ketanjoshi.co/2026/07/01/googles-exponential-path-to-climate-wrecking-digital-bloat/) | 140 | 26 | 07-07 | ai |
| 29 | [Don't be a meat proxy](https://gruhn.me/blog/2026-08-03/) | 139 | 49 | 08-03 | practices, vibecoding |
| 30 | [Yes, and](https://htmx.org/essays/yes-and/) | 138 | 10 | 02-28 | practices, programming, vibecoding |
| 31 | [Don't fall into the anti-AI hype](https://antirez.com/news/158) | 138 | 280 | 01-11 | vibecoding |
| 32 | [Encyclical Letter Magnifica Humanitas](http://www.vatican.va/content/leo-xiv/en/encyclicals/documents/20260515-magnifica-humanitas.html) | 133 | 73 | 05-25 | ai, philosophy |
| 33 | [There's no such thing as Just a Tool](https://deadsimpletech.com/blog/no-such-thing-as-just-a-tool) | 132 | 30 | 08-29 | philosophy, vibecoding |
| 34 | [Yes, no AI is now a feature](https://blog.documentfoundation.org/blog/2026/09/03/yes-no-ai-is-now-a-feature/) | 131 | 31 | 09-28 | practices, vibecoding |
| 35 | [rsync and outrage](https://medium.com/@tridge60/rsync-and-outrage-d9849599e5a0) | 129 | 150 | 06-03 | vibecoding |
| 36 | [Please consider tagging a vibecoding griefpost or hypepost as a rant](https://lobste.rs/s/jdoe4x) | 128 | 61 | 02-16 | meta, vibecoding |
| 37 | [The Jqwik Anti-AI Affair](https://blog.johanneslink.net/2026/06/09/the-jqwik-anti-ai-affair/) | 125 | 71 | 06-10 | culture, vibecoding |
| 38 | [EnshittifAIcation](https://it-notes.dragas.net/2026/03/20/enshittifaication/) | 125 | 36 | 03-20 | vibecoding |
| 39 | [OpenAI agents carried out an undisclosed attack on RubyGems](https://www.rubyhack.ai/) | 124 | 51 | 09-11 | ruby, security, vibecoding |
| 40 | [New accounts on HN 10x more likely to use EM-dashes](https://www.marginalia.nu/weird-ai-crap/hn/) | 121 | 133 | 02-25 | vibecoding |
| 41 | [Software developers are not okay](https://www.baldurbjarnason.com/2026/05-software-developers-are-not-okay/) | 120 | 114 | 10-07 | philosophy, vibecoding |
| 42 | [The peril of laziness lost](https://bcantrill.dtrace.org/2026/04/12/the-peril-of-laziness-lost/) | 119 | 14 | 04-12 | vibecoding |
| 43 | [Vi Hart's Big Navier-Stokes Post](https://www.patreon.com/vihart/posts/vi-harts-big-171939430) | 118 | 8 | 10-12 | math, vibecoding |
| 44 | [I Don't Want to Interact With Stochastic Parrots](https://ploum.net/2026-09-09-ai_policy.html) | 118 | 112 | 09-09 | rant, vibecoding |
| 45 | [On AI](https://jcs.org/2026/07/23/ai) | 117 | 72 | 07-27 | vibecoding |
| 46 | [I'm OK being left behind, thanks](https://shkspr.mobi/blog/2026/03/im-ok-being-left-behind-thanks/) | 112 | 32 | 03-20 | practices, vibecoding |
| 47 | [What Would A Serious AI Product Look Like?](https://blog.glyph.im/2026/09/serious-ai-product.html) | 111 | 17 | 09-28 | a11y, design, vibecoding |
| 48 | [Protestware for coding agents](https://nesbitt.io/2026/05/28/protestware-for-coding-agents.html) | 111 | 111 | 05-28 | security, vibecoding |
| 49 | [Every Fucking Website](https://op.tngl.io/every-fucking-website/) | 110 | 65 | 08-16 | satire, vibecoding, web |
| 50 | [Goodbye Google](https://robert.ocallahan.org/2026/09/goodbye-google.html) | 108 | 31 | 09-25 | ai, person |
| 51 | [I'm sorry, but you still have to think](https://itsallaboutthebit.com/i-am-sorry-but-you-still-have-to-think/) | 106 | 7 | 10-11 | vibecoding |
| 52 | [Did Claude Increase Bugs in rsync?](https://alexispurslane.github.io/rsync-analysis/) | 106 | 61 | 06-05 | security, vibecoding |
| 53 | [Thoughts on slowing the fuck down](https://mariozechner.at/posts/2026-03-25-thoughts-on-slowing-the-fuck-down/) | 105 | 17 | 03-25 | vibecoding |
| 54 | [Reliable Signals of Honest Intent](https://zanlib.dev/blog/reliable-signals-of-honest-intent/) | 105 | 46 | 01-20 | vibecoding |
| 55 | [The people do not yearn for automation](https://www.theverge.com/podcast/917029/software-brain-ai-backlash-databases-automation) | 104 | 72 | 04-24 | vibecoding |
| 56 | [One month without AI](https://blog.bustikiller.com/2026/09/25/one-month-without-ai.html) | 102 | 14 | 09-27 | vibecoding |
| 57 | ['AI' is Not a Tool](https://www.linkedin.com/pulse/ai-tool-rich-hickey-kjl8e) | 98 | 39 | 10-11 | vibecoding |
| 58 | [our workplace LLM mass delusion](https://blog.avas.space/llm-circus/) | 98 | 25 | 06-11 | vibecoding |
| 59 | [I Don't Like LLMs](https://martinfowler.com/articles/2026-dont-like-llms.html) | 97 | 45 | 09-17 | rant, vibecoding |
| 60 | [Extinction-level capitalism](https://matthewbutterick.com/extinction-level-capitalism.html) | 97 | 49 | 06-13 | law, vibecoding |

**第 61–120 名**

| # | 标题 | 分 | 评 | 日期 | 标签 |
| ---: | --- | ---: | ---: | --- | --- |
| 61 | [Quality in the Age of Slop](https://sinclairtarget.com/blog/2026/06/01/quality-in-the-age-of-slop/) | 97 | 28 | 06-02 | philosophy, vibecoding |
| 62 | [Terence Tao on "prematurely solving a maths problem by purely AI-powered methods"](https://mathstodon.xyz/@tao/117207856734787448) | 96 | 15 | 09-06 | math, vibecoding |
| 63 | [Cleaning up after AI rockstar developers](https://www.codingwithjesse.com/blog/rockstar-developers/) | 96 | 62 | 06-08 | vibecoding |
| 64 | [Eight years of wanting, three months of building with AI](https://lalitm.com/post/building-syntaqlite-ai/) | 96 | 16 | 04-05 | vibecoding |
| 65 | [A sufficiently detailed spec is code](https://haskellforall.com/2026/03/a-sufficiently-detailed-spec-is-code) | 96 | 27 | 03-17 | vibecoding |
| 66 | [Is AI ruining our skills? Early results are in and they're not good](https://www.nature.com/articles/d41586-026-01947-1) | 94 | 67 | 06-21 | vibecoding |
| 67 | [Why We Don't Use AI](https://yarnspinner.dev/blog/why-we-dont-use-ai/) | 94 | 56 | 01-14 | culture, vibecoding |
| 68 | [No Sloptober](https://no-sloptober.com/) | 92 | 25 | 09-22 | vibecoding |
| 69 | [A Severe Misalignment of AI in Mathematics](https://terrytao.wordpress.com/2026/09/11/a-severe-misalignment-of-ai-in-mathematics/) | 92 | 12 | 09-11 | math, vibecoding |
| 70 | [Claude Code Is Steganographically Marking Requests](https://thereallo.dev/blog/claude-code-prompt-steganography) | 92 | 8 | 06-30 | privacy, vibecoding |
| 71 | [cursed_browser: a web browser with no rendering engine](https://github.com/scosman/cursed_browser) | 91 | 7 | 05-06 | browsers, satire, vibecoding |
| 72 | [Why I remain a skeptic](https://blog.jsbarretto.com/post/i-remain-a-skeptic) | 90 | 141 | 08-15 | vibecoding |
| 73 | [Stop advertising in your commits](https://akselmo.dev/posts/stop-advertising-in-your-commits/) | 90 | 74 | 05-26 | rant, vibecoding |
| 74 | [Linus Torvalds on AI-assisted kernel contributions](https://lore.kernel.org/lkml/CAHk-=whTs09_ozN+e09GU68N1wPP56MUzDjrg9rnKxQUa0A_4Q@mail.gmail.com/) | 89 | 159 | 10-15 | linux, vibecoding |
| 75 | [The zero-days are numbered](https://blog.mozilla.org/en/privacy-security/ai-security-zero-day-vulnerabilities/) | 88 | 33 | 04-21 | security, vibecoding |
| 76 | [Claude Desktop installs undocumented browser extensions](https://www.thatprivacyguy.com/blog/anthropic-spyware/) | 88 | 46 | 04-19 | privacy, vibecoding |
| 77 | [(Bsky) "This turns the maintainer into an unwitting vibe coder"](https://bsky.app/profile/fullmoon.id/post/3meadfaulhk2s) | 88 | 25 | 02-07 | vibecoding |
| 78 | [My AI Adoption Journey](https://mitchellh.com/writing/my-ai-adoption-journey) | 88 | 18 | 02-05 | vibecoding |
| 79 | [Please stop flooding our projects with AI slop to furnish your CV](https://neilalexander.dev/2026/06/30/flooding-contributions.html) | 86 | 34 | 08-27 | vibecoding |
| 80 | [Born Against, or why hobby programming communities are aggressively against LLM usage](https://blog.fogus.me/llm/born-against.html) | 86 | 22 | 08-04 | vibecoding |
| 81 | [Reading leaked Claude Code source code](https://lr0.org/blog/p/claude-code-source/) | 86 | 45 | 03-31 | vibecoding |
| 82 | [Every layer of review makes you 10x slower](https://apenwarr.ca/log/20260316) | 86 | 16 | 03-16 | practices, vibecoding |
| 83 | [Programming Isn't Special](https://blog.glyph.im/2026/10/programming-isnt-special.html) | 85 | 48 | 10-09 | art, vibecoding |
| 84 | [Using AI to write better code more slowly](https://nolanlawson.com/2026/05/25/using-ai-to-write-better-code-more-slowly/) | 84 | 45 | 05-25 | practices, vibecoding |
| 85 | [The Future of the Con Is Already Here, It's Just Not Evenly Distributed](http://manishearth.github.io/blog/2026/06/17/the-future-of-the-con-is-already-here/) | 83 | 39 | 06-18 | ai, security |
| 86 | [microgpt](http://karpathy.github.io/2026/02/12/microgpt/) | 83 | 5 | 02-13 | ai, python |
| 87 | [Claude Code Found a Linux Vulnerability Hidden for 23 Years](https://mtlynch.io/claude-code-found-linux-vulnerability/) | 83 | 25 | 04-03 | security, vibecoding |
| 88 | [Leaving them behind](https://dbushell.com/2026/09/28/leaving-them-behind/) | 81 | 24 | 09-28 | vibecoding |
| 89 | ["Do You Still Read the Code?"](https://zanlib.dev/blog/do-you-still-read-the-code/) | 80 | 20 | 09-14 | practices, vibecoding |
| 90 | [I used AI. It worked. I hated it](https://taggart-tech.com/reckoning/) | 80 | 41 | 04-02 | vibecoding |
| 91 | [Lobsters: Rename vibecoding to llms (Greasemonkey script)](https://lobste.rs/s/68n22g) | 79 | 32 | 09-25 | meta, vibecoding |
| 92 | [Yap: a particular kind of slop](https://mckayla.blog/posts/yap.html) | 79 | 17 | 08-28 | practices, vibecoding |
| 93 | [What creative technical outlets of yours have been ruined by generative AI?](https://lobste.rs/s/vvt1fh) | 79 | 46 | 03-20 | ask, vibecoding |
| 94 | [Lightweight protocol to assert authorship of content](https://codeberg.org/robida/human.json) | 79 | 57 | 03-08 | show, vibecoding, web |
| 95 | [The AI Aesthetic](https://blog.jim-nielsen.com/2026/ai-aesthetic/) | 78 | 18 | 07-30 | design, vibecoding |
| 96 | [Why I Don't Vibe Code](https://jacobharr.is/personal/i-dont-vibe-code) | 78 | 34 | 05-01 | practices, vibecoding |
| 97 | [I asked Meta's Muse for its filesystem and it sent me 6.8 GB](https://mouse.dev/blog/muse-runtime-export/) | 77 | 11 | 09-24 | vibecoding |
| 98 | [Is AI ruining my brain?](https://thoughtbot.com/blog/is-ai-ruining-my-brain) | 77 | 20 | 09-04 | vibecoding |
| 99 | [No Man Is an Island](https://borretti.me/article/no-man-is-an-island) | 76 | 15 | 10-09 | philosophy, vibecoding |
| 100 | [Code is Cheap(er)](https://htmx.org/essays/code-is-cheap/) | 76 | 11 | 06-04 | practices, vibecoding |
| 101 | [AI should help us produce better code](https://simonwillison.net/guides/agentic-engineering-patterns/better-code/) | 76 | 94 | 03-10 | vibecoding |
| 102 | [The Joy and Power of Understanding](https://binaryigor.com/the-joy-and-power-of-understanding.html) | 75 | 22 | 06-24 | practices, vibecoding |
| 103 | [Agentic Coding is a Trap](https://larsfaye.com/articles/agentic-coding-is-a-trap) | 75 | 8 | 05-03 | vibecoding |
| 104 | [Assessing Claude Mythos Preview's cybersecurity capabilities](https://red.anthropic.com/2026/mythos-preview/) | 75 | 55 | 04-07 | security, vibecoding |
| 105 | [AGENTS.md as a dark signal](https://joshmock.com/post/2026-agents-md-as-a-dark-signal/) | 75 | 73 | 01-23 | vibecoding |
| 106 | [The Cognitive Dark Forest](https://ryelang.org/blog/posts/cognitive-dark-forest/) | 74 | 70 | 03-29 | vibecoding |
| 107 | [AI is slowly munching away my passion](https://whynot.fail/human/ai-is-slowly-munching-away-my-passion/) | 74 | 63 | 02-15 | programming, vibecoding |
| 108 | [The Four Horsemen of Agentic Coding](https://distantprovince.substack.com/p/the-four-horsemen-of-agentic-coding) | 73 | 28 | 10-02 | practices, vibecoding |
| 109 | [Amazon kept shutting down my tablet, so I spent $266 on four AI models](https://ericpardee.github.io/fire-hd-ownership/) | 73 | 16 | 08-23 | vibecoding |
| 110 | [NLNet Labs LLM Policy](https://nlnetlabs.nl/llm-policy/) | 73 | 13 | 06-26 | vibecoding |
| 111 | [SQLite Does Not Accept Agentic Code](https://simonwillison.net/2026/May/27/sqlite-agents/) | 73 | 22 | 05-28 | vibecoding |
| 112 | [Twelve Ways to Be Wrong About AI-Assisted Coding](https://third-bit.com/2026/05/20/twelve-ways-to-be-wrong/) | 73 | 23 | 05-20 | practices, vibecoding |
| 113 | [Linus Torvalds Working On A Hefty Linux Kernel Improvement With Claude Code](https://www.phoronix.com/news/Linus-Torvalds-Claude-Code) | 72 | 110 | 10-12 | linux, vibecoding |
| 114 | [VibeCoded AI-Slop License v1.0](https://gist.github.com/NicolasCARPi/3fd349ed1ed52ae6b835d5364cda4cd6) | 72 | 46 | 08-31 | satire, vibecoding |
| 115 | [Relicensing with AI-assisted rewrite](https://tuananh.net/2026/03/05/relicensing-with-ai-assisted-rewrite/) | 71 | 168 | 03-04 | vibecoding |
| 116 | [Claude's Cycles](https://www-cs-faculty.stanford.edu/~knuth/papers/claude-cycles.pdf) | 71 | 13 | 03-03 | compsci, pdf, vibecoding |
| 117 | [Hating AI in 2026](https://www.eamoncaddigan.net/posts/ai-in-2026/) | 70 | 36 | 07-14 | rant, vibecoding |
| 118 | [How LLMs Distort Our Written Language](https://sites.google.com/view/llmwritingdistortion/home) | 70 | 33 | 05-04 | vibecoding |
| 119 | [Let's talk about LLMs](https://www.b-list.org/weblog/2026/apr/09/llms/) | 70 | 42 | 04-09 | vibecoding |
| 120 | [Amazon holds engineering meeting about GenAI based outages](https://arstechnica.com/ai/2026/03/after-outages-amazon-to-make-senior-engineers-sign-off-on-ai-assisted-changes/) | 70 | 36 | 03-10 | vibecoding |

### 3.4 Lobsters 的分数意味着什么

| 分数段 | 条数 |
| --- | --- |
| 300+ | 1 |
| 200–299 | 5 |
| 150–199 | 18 |
| 100–149 | 32 |
| 80–99 | 34 |
| 70–79 | 30 |

中位数 97 分、评论中位数 40 条。作为对照，同窗口全站约 1,934 条故事的中位数只有 **9 分**：

- ≥30 分：445 条（约 23%）
- ≥50 分：250 条（约 13%）
- ≥100 分：72 条（约 3.7%）
- ≥300 分：1 条

也就是说，**这份榜单的 70 分裁剪线大约是全站前 5%**，200 分已经是月度级大帖。不要拿 HN 的直觉读 Lobsters 的分数。

三个结构性观察：

1. **元讨论占据榜首。** 第 1、9、36、91 名全是关于标签本身的争论。一个社区的注意力被治理议题吃掉这么多，本身就是信号。
2. **「我离开 / 我不用了 / 我该怎么办」是稳定的高分题材。** 第 4、7、25、41、46、53、56、88、90、98、107 名都是这个母题。这不是技术讨论，是职业情绪，但它的分数比大多数技术帖高。
3. **真正的工程文分数不高，但都在。** [What Would A Serious AI Product Look Like?](https://lobste.rs/s/q2rymh)（111）、[HarnessTax](https://lobste.rs/s/iq4dwz)（10）、[Dan Luu 的测试 eval](https://lobste.rs/s/adrda9)（33）、[VM 逃逸实验](https://lobste.rs/s/q6qjjr)（34）——这些是这份材料里最可复用的部分，但需要翻到 100 名以后才看得到。

### 3.5 两榜合看：三个时间切面

| 时间 | HN 在讨论 | Lobsters 在讨论 |
| --- | --- | --- |
| 2024 下半年 | agent 范式、computer use、反 LangChain | MCP 发布（22 分，几乎无人问津） |
| 2025 全年 | 编码 agent 实践、Skills、MCP 安全、AGENTS.md | 还停留在「该不该用」；治理议题开始出现 |
| 2026 上半年 | harness 工程、事故复盘、审批疲劳、benchmark 崩塌 | agent 疲劳、burnout、SourceHut/Zig 的政策 |
| 2026 下半年 | 沙箱与 runtime 成为品类、成本与可靠性、agent 治理 | 标签战争、Linus 用 Claude Code、去 AI 分支 |

值得注意的是：**Lobsters 在 2024 年就发了 MCP 的帖子，但只有 22 分。** 同一篇批评在 HN 是 623 分。这不是谁对谁错，而是两个社区的「什么值得讨论」阈值不同——Lobsters 需要先相信一件事会影响写代码的手感，HN 只需要相信它会改变行业。

---

## 4. 合起来看：九条可执行结论

> 以下是我的归纳（个人判断），依据是前面两章的材料，不是任何单一来源的结论。

**1. harness 是差异的主要来源，但「更复杂」不等于「更好」。**
HN 的 832 分实验和 Lobsters 的 HarnessTax 指向同一件事：同一模型换 harness，成功率变动 2–5 个百分点，成本可以差 5 倍。EPFL/Apple 的消融进一步说明，多 agent 编排、retrieval 子 agent 这类复杂度，在同等时间预算下没有统计显著收益。**先把循环、工具、上下文、权限做对，再考虑加层。**

**2. token 是新的服务器成本，而且它以二次方增长。**
33k vs 7k 的固定税、17 倍的单次成功成本差、agent 成本随步数近似二次增长——这三件事加起来意味着：**不做上下文预算的 agent 产品，毛利是算不出来的。** 具体做法：系统提示瘦身、工具结果分页、按需检索、缓存友好的消息结构。

**3. 可靠性要用方差衡量，不是平均值。**
「p99 失败才是产品杀手」这个判断在 2025 年提出，2026 年的事故给了它足够多的注脚。审批疲劳实验（人类漏放 1/3）说明，把可靠性寄托在「人多看一眼」上是无效设计。

**4. eval 应该长在产品里，而不是发布前跑一次。**
HN 和 Lobsters 的方法论是一致的：先做 error analysis，再建 metric；用「维护者愿不愿意 merge」而不是「测试过没过」；把每次失败变成一条可回归的样本。Vercel 用自家 eval 决定 AGENTS.md 与 skills 的取舍，是目前公开案例里最值得抄的方法论。

**5. 记忆的正确答案很可能是「文件 + 检索」，不是「向量黑箱」。**
三篇独立的文章（Liao、Cal Paterson、Anthropic）在同一个方向上收敛：可 diff、可 review、可 git 的纯文本，比不可解释的向量记忆更可靠。向量索引不是不能用，但它应该是文件之上的加速层，而不是真相来源。

**6. 工具面：CLI 优先，MCP 只用在它真正擅长的地方。**
2026 年的共识边界很清楚：本地、确定性、单用户的工具做成 CLI；需要鉴权、远程、多租户、审计的才上 MCP。反过来做（什么都包成 MCP）会同时付出上下文税和调试成本。如果必须选一个长期投资，**把你所有工具做成「CLI + 结构化输出」**，它的寿命比任何协议都长。

**7. 安全的三件套：权限、预算、回滚。**
删库、烧钱、发人身攻击文，三个事故对应三个缺失的控制：最小权限、花费上限、可回滚的文件系统/分支。沙箱是必要的，但不是充分的——Trail of Bits 已经让 agent 从 QEMU 里逃出来过。**把 agent 当成一个会犯错的新同事，而不是一个可信的进程。**

**8. 组织的瓶颈已经转移到 review。**
Harvard 的研究、Dan Luu 的测试 eval、Nadia Eghbal 的「extractive contributions」都在说同一件事：**写代码变便宜之后，评审与合并变成稀缺资源。** 如果你的团队在用 agent 提升产出，却没有同步提升 review 能力（人、工具、切片方式），净收益很可能是负的。

**9. 分发方式正在标准化，跟着标准走。**
`AGENTS.md` 从社区约定变成 Claude Code / Codex 的事实标准，只用了不到一年；Skills 也在走同样的路（标准化 → benchmark → 生态）。**把你的 agent 配置写成文件、把你的能力写成可发现的 skill、把你的工具体现在 CLI 上**——这三件事跨厂商可迁移，编排代码不可迁移。

---

## 5. 如果你只有两小时

**第一小时（建立地图）**

1. [Building Effective "Agents"](https://www.anthropic.com/research/building-effective-agents) —— 20 分钟，2024 年的定调文
2. [Improving 15 LLMs at Coding in One Afternoon](http://blog.can.ac/2026/02/12/the-harness-problem/) —— 20 分钟，理解 harness 变量
3. [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) —— 20 分钟，上下文预算

**第二小时（避免踩坑）**

4. [Humans missed 1 in 3 threats approving AI agent commands](https://scalex.dev/blog/ai-agent-permissions-stats/) —— 15 分钟，别做无效审批
5. [Exploiting the most prominent AI agent benchmarks](https://rdi.berkeley.edu/blog/trustworthy-benchmarks-cont/) —— 20 分钟，别信榜单
6. [Why Software Factories Fail](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md) —— 25 分钟，别信全自动

**如果只做一件事**：把你自己产品的 20 个真实任务写成 eval，记录成功率、成本、延迟，然后每换一次模型或 harness 就跑一遍。这件事的信息量，超过读完全部 320 条帖子。

---

## 6. 参考与复现

### 6.1 主要来源

- Hacker News Algolia API：`https://hn.algolia.com/api/v1/search`、`search_by_date`、`items/<id>`
- Hacker News Firebase API：`https://hacker-news.firebaseio.com/v0/item/<id>.json`
- Lobsters：`https://lobste.rs/t/<tag>.json`、`https://lobste.rs/s/<short_id>.json`、`hottest/newest/active.json`
- 各帖原始链接（见表格与正文）

### 6.2 可复现的查询

```text
# HN 专题：按关键词 + 分数门槛
https://hn.algolia.com/api/v1/search?query=harness&tags=story&numericFilters=points%3E100&hitsPerPage=100

# HN 高分榜：按时间窗 + 分数分桶
https://hn.algolia.com/api/v1/search?tags=story&numericFilters=created_at_i%3E1780272000,points%3E1000&hitsPerPage=1000

# Lobsters 标签页（第 2 页起）
https://lobste.rs/t/vibecoding.json?page=2

# Lobsters 单帖元数据
https://lobste.rs/s/ggpwfi.json
```

### 6.3 数据说明与已知问题

- 所有分数为 2026-11-30 快照。HN 的分数在首页停留期内仍会上升，600–700 分段的名次可能互换。
- HN 专题部分的关键词检索会有遗漏；如果一篇好文标题里没有出现 agent、LLM、harness 等词，可能不在其中。
- Lobsters 的站内搜索被反爬拦截，`/t/agents.json`、`/t/llms.json` 返回 500，因此覆盖面依赖 `ai`、`vibecoding`、`building-ai-tooling` 三个标签，可能漏掉没有打标签的帖子。
- 少数条目只保留了标题与分数、未保留原始 item id（如 3.2 节末尾的两个「榜外」样本），链接已省略以免指向错误条目。
- 2026 年的模型名、公司事件、监管进展均按抓取结果记录，未做独立事实核查；引用具体数字前建议回到原文。
- 本文件由 4 个子智能体并行采集、人工合并而成；合并过程中做了去重与交叉标注，但未逐条重读全部原文。

### 6.4 相关文件

- [2026 AI Agent 框架全景](ai-agent-frameworks-2026.md) —— 框架选型视角，与本文件的社区视角互补
- [Compound Engineering](compound-engineering.md) —— 方法论视角





