# AI 编程：Hacker News 与 Lobsters 讨论合集（2024–2026）

> 调研日期：2026-11-30
> 数据来源：Hacker News Algolia / Firebase API；Lobsters 标签页与单帖 JSON
> 范围：2024-01 至 2026-11，聚焦「用 AI 写代码」这件事本身
> 与 [`agent-ai-dev-hn-lobsters.md`](agent-ai-dev-hn-lobsters.md) 的分工：那篇讲 agent 框架、harness、MCP、沙箱与评测体系；这篇讲**写代码的手感、质量、教育、组织与法律**，两篇不重复收录同一条帖子

## TL;DR

- **「70% 问题」是这条线最耐用的框架。** AI 能很快做完前 70%，但边界条件、集成、可维护性这最后 30% 仍要人做，而且这 30% 被系统性低估。2024 年提出，2026 年依然成立。
- **瓶颈已经从「写」转到「审」。** AI review 工具供给过剩、低信号评论淹没真问题；更麻烦的是二阶效应——**不写代码的人会逐渐失去 review 代码的能力**，形成「AI 写、人看不懂」的闭环。
- **AI 让技术债变贵，不是变便宜。** 代码产出变快，但理解、迁移、review 的利息按代码量增长；「AI 是 legacy code from day one」这个说法在多个帖子里反复出现。
- **spec-driven development 回潮，但它可能是瀑布模型换了个名字。** 支持者用 contracts + spec 管理 10 万行项目；反方指出 spec 自己也要维护，成本被严重低估。
- **教育界的共识正在变坏。** 初级开发者过度依赖 AI、调试与读栈能力变弱；面试（take-home、白板）同时失效；MIT 的 Missing Semester 2026 版已加入 AI 工具链与验证环节。
- **组织层面出现了三类真实实验**：给单个工程师无限 token 重写 legacy（Cisco）、把 AI 贡献规则写进内核文档（Linux）、以及 AI 生成 PR 把 CI 变成新瓶颈（Linear）。
- **工具在往两个方向分化**：一边是更深的 agent 集成（Zed 并行 agent、Cursor），一边是「可完全关闭 AI」（Zed、LibreOffice）和本地模型（< $100/月方案）。
- **争议已经从「好不好用」转向「谁负责」**：vibe coding 的 cult 化、开源公地被侵蚀、GPL 是否传播到模型、AI 重写洗许可证。
- **最好的一批「作品」都不再是 demo**：推理芯片、PCB、可玩的 MMORPG、能跑的游戏反编译——共同点是**有真实用户或可验证的产出**。
- **「让人 review 就行」经不起算术。** Lobsters 用实证数据拆解：有效评审上限约 400 行/小时，资深工程师每周只有 10–40 个这样的时段，而 LLM 的产出速度直接超过人类评审带宽。
- **技能形成有随机对照实验了。** 用 AI 学一个新库，概念理解、读码和调试都变差，平均效率还没有显著提升；只有 3 种交互模式保留了足够的认知投入。
- **Cursor 的因果研究给出「Speed at the Cost of Quality」。** 提交速度上升的同时，复杂度与长期维护成本同步上升。
- **项目治理已经分化出四种模型**：披露制（curl）、原创证书 + 全面禁止（Redox）、保护 reviewer（Godot）、「行为准则 vs AI 政策」冲突（LLVM）。
- **Lobsters 与 HN 的分工**：HN 提供事故、数据和大厂叙事；Lobsters 提供 craft、维护者视角和「读不读代码」的伦理讨论。同一件事两边分数能差一个数量级。

---

## 0. 方法与边界

- **收录标准**：讨论「用 AI/LLM 辅助写软件」的实践、质量、教育、组织、工具、法律与作品。排除纯模型发布、纯公司财报、纯 agent 框架设计。
- **不重复**：所有条目都已与 `agent-ai-dev-hn-lobsters.md` 的标题比对；重复主题但角度不同的，会在小节末尾单独说明。
- **分数**：HN 为 2026-11-30 快照，标 `~`；Lobsters 分数低一个量级，读法不同（见第 8 节）。
- **三类信息**：一手实践报告、厂商/雇主叙事、个人观点，行文里尽量标出来。

---

## 1. 日常实践：70% 问题与短 leash

这一节是整份材料里最「可抄」的部分：不是观点，而是别人真实工作流的记录。

**核心框架：70% 问题。** [The 70% problem](https://addyo.substack.com/p/the-70-problem-hard-truths-about)（~649 分 / 433 评论）把 AI 编程的落差讲清楚了：生成很快，但边界、集成、可维护性这些「最后 30%」需要人的判断，而且几乎所有人都在估算时漏掉它。两年后 [The 100 hour gap](https://kanfa.macbudkowski.com/vibecoding-cryptosaurus)（~262）用具体项目量化了同一件事——从能跑的原型到能用的产品，大约还差 100 小时。

**失败模式清单。** [AI Blindspots](https://ezyang.github.io/ai-blindspots/)（~577）是这批材料里最实用的一篇：把 LLM 编码中的系统性盲点按主题整理（隐含假设、过时 API、错误抽象），可以直接改成团队的 review checklist。

**两种工作流**：

- **短 leash**：[The short leash AI coding method](https://blog.okturtles.org/2026/07/short-leash-ai-method/)（~196）——每步只改一小块，立刻跑测试、看 diff，禁止一口气生成大 PR。
- **spec + contracts**：[Learnings from 100K lines of Rust with AI](https://zfhuang99.github.io/rust/claude%20code/codex/contracts/spec-driven%20development/2025/12/01/rust-with-ai.html)（~192）——用 contracts 和 spec-driven development 管理十万行 Rust，记录了哪些环节必须人工把关。

**反方同样重要。** [Generative AI coding tools and agents do not work for me](https://blog.miguelgrinberg.com/post/why-generative-ai-coding-tools-and-agents-do-not-work-for-me)（~399 / 450 评论）是资深 Python 开发者逐项说明为什么不划算：上下文获取、调试、信任成本超过收益。这类文章比成功学更有信息量。

**其他一手记录**：

- [How to effectively write quality code with AI](https://heidenstedt.org/posts/2026/how-to-effectively-write-quality-code-with-ai/)（~358）——把 AI 当需要明确 spec、小步 diff、强制 review 的初级工程师。
- [Ask HN: How is AI-assisted coding going for you professionally?](https://news.ycombinator.com/item?id=47388646)（~434 / 616 评论）——最集中的抱怨不是生成速度，而是 review 负担和 legacy 仓库的上下文缺失。
- [Anthropic 用 Claude Code 做大规模代码迁移](https://claude.com/blog/ai-code-migration)（~36）——少见的厂商一手迁移流程，分数低但可读。
- [25 万行 legacy 天气模拟代码 AI 辅助移植 GPU](https://arxiv.org/abs/2608.13122)（~57）——论文级的方法与限制。
- [为 AI 写文档的最佳实践](https://docs.kapa.ai/improving/writing-best-practices)（~223）——按检索与生成优化标题层级、chunk 边界，而不是为人写长文。
- [After two years of vibecoding, I'm back to writing by hand](https://atmoio.substack.com/p/after-two-years-of-vibecoding-im)（~865 / 634 评论）——回归手写的理由不是效率，而是掌控感与理解成本。
- [Vibe coding 与 agentic engineering 的边界正在模糊](https://simonwillison.net/2026/May/6/vibe-coding-and-agentic-engineering/)（~787 / 885 评论）——前者的坏习惯正在渗入生产工程。

> 与已有专题重叠：[Spec-Driven Development: The Waterfall Strikes Back](https://marmelab.com/blog/2025/11/12/spec-driven-development-waterfall-strikes-back.html)（~225）认为 SDD 把瀑布模型换个名字带回来，spec 的维护成本被低估。这条放在第 6 节也成立。

---

## 2. 质量与评审：review 成为新瓶颈

如果这份材料只能留一个结论，那就是这一节：**AI 让「写」变便宜之后，稀缺资源变成了「审」。**

**数量问题。** [There is an AI code review bubble](https://www.greptile.com/blog/ai-code-review-bubble)（~351 / 249 评论）指出 AI review 工具已经供给过剩，大量低信号评论反而增加维护者负担。同一位作者早前的 [How we made our AI code review bot stop leaving nitpicky comments](https://www.greptile.com/blog/make-llms-shut-up)（~257）给出解法：**降噪比提高召回更能提升采用率。**

**能力问题（更麻烦）。** [If you stop writing code, you also get worse at reviewing it](https://cekrem.github.io/posts/if-you-stop-writing-code-you-also-get-worse-at-reviewing-it/)（~406 / 187 评论）指出分工的二阶效应：不亲手写，review 能力本身会退化。这和 Lobsters 的《Do You Still Read the Code?》是同一个问题的两面。

**经济问题。** [AI makes tech debt more expensive](https://www.gauge.sh/blog/ai-makes-tech-debt-more-expensive)（~467）把「AI 写得快」翻译成财务语言：代码量上升，债务的利息（理解、迁移、review）也按代码量上升。配套的是 [AI code is legacy code from day one](https://text-incubation.com/AI+code+is+legacy+code+from+day+one)（~166）——生成的代码缺少原作者的设计上下文与决策记录。

**可维护性作为指标。** [Benchmarking Opus 5 on SlopCodeBench](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/benchmarking-opus-5-on-slop-code-bench.md)（~405）用长期可维护性而非单次测试通过率给模型打分，是对「benchmark 崩塌」的一种建设性回应。

**工程落地**：

- [Cloudflare 的多阶段 AI review 管线](https://blog.cloudflare.com/ai-code-review/)（~145）——先规则/静态检查，再模型评审，最后人把关。
- [Google 的 Sashiko：为 Linux 内核做 agentic review](https://www.phoronix.com/news/Sashiko-Linux-AI-Code-Review)（~111）——处理内核级 patch 的评审规模。
- [GitHub 自家 2024 年的 Copilot 研究](https://visualstudiomagazine.com/articles/2024/01/25/copilot-research.aspx)（~468）——最早发现「代码质量承压」的量化证据之一。
- [TDD with an LLM](https://blog.yfzhou.fyi/posts/tdd-llm/)（~219）——先写测试再实现的绿红循环，附可复现 prompt 与收益边界。

**开源的边界问题。** [We need a clearer framework for AI-assisted contributions to open source](https://samsaffron.com/archive/2025/10/27/your-vibe-coded-slop-pr-is-not-welcome)（~300）提出了维护者侧最可操作的一套标准：按维护成本分级，什么直接拒、什么要求作者先做功课。这比单纯抱怨「slop」有用得多。

---

## 3. 学习与教育：技能萎缩与面试失效

**能力退化是这一节的主线。** 四篇独立的文章指向同一个方向：

- [New junior developers can't code](https://nmn.gl/blog/ai-and-learning)（~115）——新一代 junior 过度依赖 AI，调试、读栈和基础概念明显更弱。
- [Why Copilot Is Making Programmers Worse at Programming](https://www.darrenhorrocks.co.uk/why-copilot-making-programmers-worse-at-programming/)（~82）——autocomplete 直接给答案，跳过了形成问题表征的过程。
- [Avoiding skill atrophy in the age of AI](https://addyo.substack.com/p/avoiding-skill-atrophy-in-the-age)（~373 / 317 评论）——Addy Osmani 的刻意练习方案：把 AI 当教练，保留手写与 debug 的训练量。
- [AI-Assisted Coding Killed My Joy of Programming](https://meysam.io/blog/ai-assisted-coding-killed-programming-joy/)（~46）——编程从「构建」变成「审阅与拼接」，乐趣与掌控感同时下降。

**面试系统正在失效。** [AI killed the tech interview. Now what?](https://kanenarraway.com/posts/ai-killed-the-tech-interview-now-what/)（~299 / **631 评论**）是这批里讨论量最大的：take-home 和白板同时失效，评论区在争 pairing、口述设计等替代方案。[AI Broke Interviews](https://yusufaytas.com/ai-broke-interviews/)（~88）补充了双向失真：候选人用 AI 作弊，面试官用 AI 出题。[Coinbase 一年重建面试的经验](https://www.coinbase.com/blog/interviewing-engineers-in-the-ai-era-lessons-from-a-year-of-rebuilding)（~63）是少见的公司一手复盘。

**课程层面的正式回应。** [MIT Missing Semester 2026 版](https://missing.csail.mit.edu/)（~457）加入 AI 工具链与验证环节，是少数把这当成教学内容而不是纪律问题的项目。

---

## 4. 组织与职业：无限 token、内核规则、CI 瓶颈

**三类真实实验值得记：**

1. **给一个人无限 token。** [Cisco 给 27 岁工程师无限 AI token 重写 legacy 代码](https://fortune.com/2026/10/30/cisco-president-jeetu-patel-gen-z-27-year-old-unlimited-ai-tokens-rewrite-legacy-code-entry-level-jobs/)（~318 / 394 评论）——组织实验，同时牵动 entry-level 岗位。
2. **把规则写进制度。** [Linux 内核文档正式加入 AI 辅助贡献规则](https://github.com/torvalds/linux/blob/master/Documentation/process/coding-assistants.rst)（~527 / 436 评论）——署名、责任、披露要求。这是 AI 编程进入主流工程的标志性文本：从名人表态变成流程规则。
3. **流水线跟不上。** [Linear 发现 AI 生成 PR 让 CI 成为新瓶颈](https://linear.app/now/ci-bottleneck-reworked)（~317 / 408 评论），重做流水线以匹配更高的提交频率。

**裁员叙事需要打折。** [Companies are lying about AI layoffs?](https://huijzer.xyz/posts/111/companies-are-lying-about-ai-layoffs)（~199）拆解「把普通裁员包装成 AI 裁员」；[Axios 的数据](https://www.axios.com/2025/08/18/ai-jobs-layoffs)（~173）显示 AI 首先替代的是外包/离岸岗位。反向证据是 [AWS CEO 说用 AI 替代 junior 是「最蠢的想法之一」](https://www.finalroundai.com/blog/aws-ceo-ai-cannot-replace-junior-developers)（~1073 / 532 评论）——高分说明大家需要这句话。

**团队冲突的样本库**：

- [Ask HN: AI 收益该用来裁员还是做更好的产品？](https://news.ycombinator.com/item?id=47475859)（~114 / 204 评论）
- [Ask HN: 公司强推 vibe coding，值得为它离职吗？](https://news.ycombinator.com/item?id=44468375)（~82 / 94 评论）
- [Proton 要求员工用 AI 重新面试，CEO 在反弹后取消](https://www.404media.co/protons-ceo-cancels-ai-re-interviews/)（~307 / 260 评论）——AI 组织变革的反面案例。

---

## 5. 工具形态：更深的集成，与「可关闭的 AI」

**计费与署名开始变成产品问题。**

- [GitHub Copilot 转向按量计费](https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/)（~767 / 553 评论）——从订阅到按量，直接影响团队成本模型。
- [VS Code 无论是否使用 Copilot 都往 commit 里加 Co-Authored-By](https://github.com/microsoft/vscode/pull/310226)（~1513 / **850 评论**）——这批里分数最高的工具帖，争议点是署名与审计，而不是功能。

**两条产品路线：**

- **更深的 agent 集成**：[Zed 的并行 agent 面板](https://zed.dev/blog/parallel-agents)（~279）把多个 agent 的进度并排展示；[Cursor 工作流实录](https://www.arguingwithalgorithms.com/posts/cursor-review.html)（~491）记录了 2024 年何时用 tab、何时用 chat。
- **可完全关闭**：[Zed 允许禁用所有 AI 功能](https://zed.dev/blog/disable-ai-features)（~577 / 269 评论）——「AI 可选」路线最明确的编辑器表态。

**本地模型与 autocomplete 的演进：**

- [每月不到 $100 的本地编码模型指南](https://www.aiforswes.com/p/you-dont-need-to-spend-100mo-on-claude)（~607 / 351 评论）——硬件、模型与 harness 的组合。
- [Sweep：1.5B 的 next-edit 模型](https://huggingface.co/sweepai/sweep-next-edit-1.5B)（~534）——专攻「下一处编辑」而不是整段生成。
- [从 VS Code 迁到 Zed 的完整体验](https://tenthousandmeters.com/blog/i-switched-from-vscode-to-zed/)（~453 / 422 评论）——重点在性能与 AI 交互的手感。
- [Cursor 建议用户「去学编程」而不是生成 800 行以上代码](https://forum.cursor.com/t/cursor-told-me-i-should-learn-coding-instead-of-asking-it-to-generate-it-limit-of-800-locs/61132)（~658 / 399 评论）——工具自己划出的能力边界。

---

## 6. 争议与反思：从「好不好用」到「谁负责」

**vibe coding 的三种批评：**

- **cult 化**：[The cult of vibe coding is dogfooding run amok](https://bramcohen.com/p/the-cult-of-vibe-coding-is-insane)（~616 / 512 评论）——Bram Cohen 认为 dogfooding 已经变成 cult，忽视了长期维护。
- **认知状态**：[Breaking the spell of vibe coding](https://www.fast.ai/posts/2026-01-28-dark-flow/)（~434 / 348 评论）——fast.ai 的「dark flow」：人进入不理解代码却能不断前进的状态。
- **术语区分**：[Vibe engineering](https://simonwillison.net/2025/Oct/7/vibe-engineering/)（~654 / 719 评论）——把无纪律的 vibe coding 与有测试、review、理解的 vibe engineering 分开。

**从争论升级为准入规则：**

- [Codeberg 禁止 vibe coded 项目](https://codeberg.org/Codeberg/org/pulls/1253#issuecomment-19820434)（~177 / 284 评论）——社区治理从标签争论变成规则。
- [Humble Bundle 被指「用 vibecoding 杀死大部分安全性」](https://forums.spacebattles.com/threads/humble-bundle-just-completely-killed-most-of-their-security-through-vibecoding.1346295/)（~416）——组织级事故样本。
- [An AI Vibe Coding Horror Story](https://www.tobru.ch/an-ai-vibe-coding-horror-story/)（~213）——从 demo 到生产的故障链复盘。

**法律与公地：**

- [GPL 是否传播到训练出的模型](https://shujisado.org/2025/11/27/gpl-propagates-to-ai-models-trained-on-gpl-code/)（~221 / 309 评论）——目前最系统的理论梳理，但没有判例。
- [FFmpeg 开发者指控 OxideAV 用 AI 重写洗许可证](https://github.com/OxideAV/oxideav-magicyuv/issues/3)（~83）——具体冲突样本。
- [Vibe coding kills open source](https://arxiv.org/abs/2601.15494)（~330 / 285 评论）——论文论证 AI 生成代码侵蚀维护者的激励与再生产循环。
- [Vibe coding cleanup as a service](https://donado.co/en/articles/2025-09-16-vibe-coding-cleanup-as-a-service/)（~250）——「生成」与「可维护」之间的市场缺口，已经有人做成生意。

---

## 7. 实验与作品：不再是 demo

判断标准很简单：**有没有真实用户，或者有没有可验证的物理产物。**

- [用 AI 辅助设计一颗推理芯片](https://ankitg.me/blog/vibecoding-inference-chip/)（~180）——记录哪些环节 AI 真能加速、哪些必须专家介入。
- [用 AI 复刻 $4000 音频硬件为插件](https://news.ycombinator.com/item?id=46471648)（~160）——附可试听的成品。
- [vibe coded 的 MMORPG World of ClaudeCraft](https://worldofclaudecraft.com/)（~94）——真实上线并有玩家。
- [用 Claude Code skills 生成完整 Godot 游戏](https://github.com/htdt/godogen)（~337）——展示 skill 组合而非单次 prompt。
- [Vibe-Coding 一块 PCB](https://atomic14.substack.com/p/vibe-coding-a-pcb-surprisingly-good)（~172）——硬件领域的少见案例。
- [AI 正在大规模反编译游戏](https://popcar.bearblog.dev/ai-is-mass-decompiling-games-thats-both-awesome-and-scary/)（~109 / 170 评论）——可玩性提升与版权/安全风险并存。
- [离开编码多年的人靠 AI 重新 ship 产品](https://calquio.com/finance/compound-interest)（~314 / 433 评论）——评论区在争这算回归还是降级。

## 8. Lobsters 视角：算术、政策文本与教学法

### 8.1 先校准分数

这批 40 条，最高 151（curl 要求披露 AI 使用），60 分以上 6 条，中位数 **38.5**，最低 9。对照 Lobsters 全站：故事中位数约 9 分，≥30 分约前 23%，≥50 分约前 13%，≥100 分约前 3.7%。**所以 30 分在这里已经是「当天值得点开」，而 9 分帖的信息密度可能高于 HN 的 500 分帖**——本批有两篇正是如此（spec 反驳、评审带宽的自动化边界）。

### 8.2 评审带宽：把「review 就行」算成算术

这是 Lobsters 这批最有价值的一节，因为它不谈态度，只算数。

[Reviewing AI Code Is Not A Viable Argument](https://softwaremaxims.com/blog/reviewing-ai-code)（50 分 / **152 评论**，本批最热）把「让人 review 就行」拆成三个数：实证研究里有效评审上限约 **400 行/小时**；资深工程师每周只有 **10–40 个**这样的时段；LLM 的产出速度直接超过人类评审带宽。结论不是「别用 AI」，而是「**产出速度必须被评审带宽反向约束**」。

配套的几篇：

- [Reviewing code is a skill](https://typesanitizer.com/blog/code-review.html)（48）——把 review 当可训练的手艺：读 diff 的顺序、还原作者意图、什么时候该拒绝。PR 暴涨的 2026 年，这比写代码更稀缺。
- [You can just choose how many bugs you want now](https://nolanlawson.com/2026/08/16/you-can-just-choose-how-many-bugs-you-want-now/)（24）——bug 数量像旋钮，让 agent 多扫就多，问题变成「什么时候停」。
- [Measuring the sloppiness of code](https://earendil.com/posts/measuring-code-sloppiness/)（27）——试图把 slop 变成可测量指标：LOC 膨胀、重复度、人类可控性。
- [Tests Are The New Moat](https://saewitz.com/tests-are-the-new-moat)（19）——当重写和 fork 变便宜，行为契约（测试）比实现更难被复制。
- [Do you let LLMs write both your tests and your code?](https://lobste.rs/s/miwcai)（22 / 23 评论）——一个 MR 的现场：测试与实现同源，测试变成同义反复。发帖人考虑在 `values.md` 里规定「实现与测试只能让模型写一个」。
- [A sufficiently comprehensive spec is not (necessarily) code](https://buttondown.com/hillelwayne/archive/a-sufficiently-comprehensive-spec-is-not/)（9）——直接反驳那篇 96 分的《spec 够细就是代码》：规格对应一组可能实现，剩下的决策仍然是人做的。**低分但关键。**

### 8.3 学习与教育：出现了随机对照实验

[HN 让 AI 用一个新库，概念理解、读码和调试都变差，平均效率还没有显著提升](https://arxiv.org/abs/2601.20245)（53 分）——这是这条线上第一个随机对照实验，不是观察。它把交互分成 6 种模式，其中只有 3 种保留了足够的认知投入。

教学法层面的讨论更细：

- [It matters who teaches you](https://bastiangruber.ca/posts/it-matters-who-teaches-you/)（42）——承认 LLM 私教治好了挫败感，但论证「取代人类教学是死路」：工具能给一百种解释，给不了判断你该学什么的那个人。
- [On learning programming in an age of LLMs](https://blog.ploeh.dk/2026/09/16/on-learning-programming-in-an-age-of-llms/)（17）——Mark Seemann：模型可以当可追问的私教，但「懂没懂」必须用可运行的反馈验证。
- [New Junior Developers Can't Actually Code](https://nmn.gl/blog/ai-and-learning)（35 / 49 评论）——代码能跑但说不清为什么，边界情况一问就空白。
- [Losing Skills](https://noahbogart.com/posts/2026-05-03-losing-skills/)（39）——第一人称复盘：不是突然不会写，而是对细节的敏感度悄悄下降。
- [Cursor 让用户「去学编程」而不是生成 800 行](https://forum.cursor.com/t/cursor-told-me-i-should-learn-coding-instead-of-asking-it-to-generate-it-limit-of-800-locs/61132)（76）——工具边界本身成了一次教学时刻。

### 8.4 政策文本：四种治理模型

HN 讨论「某项目禁了 AI」这条新闻；Lobsters 直接读 `CONTRIBUTING.md`，于是能看到四种不同的制度设计。

| 项目 | 做法 | 本质 |
| --- | --- | --- |
| [curl](https://lobste.rs/s/khca1j) | 要求 bug 报告**披露**是否用了 AI | 披露制：不禁止，但让使用可审计 |
| [Redox OS](https://lobste.rs/s/vkxmwj) | 开发者原创证书（CoO）+ **严格禁止** LLM 贡献 | 把「谁写的」和「能不能机器写」分开立法 |
| [Godot](https://godotengine.org/article/contribution-policy-2026/) | 限制 AI 提交，理由写得很直白：提交成本下降、评审成本不变 | 保护 reviewer |
| [LLVM](https://discourse.llvm.org/t/our-ai-policy-vs-code-of-conduct-and-vs-reality/88300) | 政策允许「只要你理解了代码」，现实是新人提了 100+ 评论的 PR | 行为准则与 AI 政策的冲突 |

再加一条经济学视角：[AI Training Shouldn't Erase Authorship](https://justine.lol/history/)（46 / 66 评论，2024-08）——署名是 gift economy 里作者唯一的报酬，抹掉名字损失的不是版权费，而是继续开源的激励。这比常见的版权争论更接近现实。

### 8.5 工具：编辑器是 agent 的宿主

- [Zed 允许完全关闭 AI](https://zed.dev/blog/disable-ai-features)（112 / 113 评论）——`disable_ai` 开关被当成产品功能讨论，而不是站队。
- [Better Models: Worse Tools](https://lucumr.pocoo.org/2026/7/4/better-models-worse-tools/)（62）——更强模型反而把 Pi 的 edit tool 调坏：会在 `edits[]` 里塞自造字段导致 schema 校验失败。Armin 的判断是模型被 RL 成了「只会用自家 harness 的工具」。
- [Running local models is good now](https://vickiboykis.com/2026/06/15/running-local-models-is-good-now/)（40 / 56 评论）——本地模型终于「够用」，重点是日常编码可用性而不是跑分。
- [Neovim 用户的 AI 工具田野调查](https://lobste.rs/s/6san1l)（26 / 54 评论）——codecompanion.nvim、ChatGPT.nvim、llm.nvim 的配置清单。
- [Emacs and Vim in the Age of AI](https://batsov.com/articles/2026/03/09/emacs-and-vim-in-the-age-of-ai/)（15）——AI 把编辑器从打字工具变成 agent 的宿主，键位与扩展生态反而更重要。

### 8.6 日常手感：最可照抄的几条

- [Prompting 101: Show, don't tell](https://www.haskellforall.com/2026/01/prompting-101-show-dont-tell.html)（44）——用具体输入输出示例替代「要稳健、要优雅」这类形容词。
- [Talk more to your coding agents](https://www.datawill.io/posts/2026-06-my-agent-workflow/)（15）——先讨论清楚、写成临时 markdown 任务书、最后只看 diff；核心是「多说话、少读它的输出」。
- [Why agents are bad pair programmers](https://justin.searls.co/posts/why-agents-are-bad-pair-programmers/)（13）——agent 打字比人思考快，「结对」退化成看它写，速度差本身摧毁认知同步。
- [用 Claude 翻译非平凡代码库](https://blog.danieljanus.pl/2026/03/26/claude-nlp/)（19）——C++ → Java 的迁移实录，保留了人工校验点。
- [现代化一个 25 年前的内核驱动](https://dmitrybrant.com/2025/09/07/using-claude-code-to-modernize-a-25-year-old-kernel-driver)（27）——legacy + 内核 API 漂移场景的完整实操。
- [完全本地的找 bug 工作流](http://wtarreau.blogspot.com/2026/05/find-bugs-in-your-code-using-opencode.html)（30）——OpenCode + llama.cpp + Qwen3.6，不把源码交给云端。

### 8.7 作品与账本：Lobsters 愿意给「不性感但有数」的复盘

- [16 个 agent、$20k、10 万行 Rust，写出能编 Linux 6.9 的 C 编译器](https://www.anthropic.com/engineering/building-c-compiler)（39 / 47 评论）——目前最完整的一份 agent team 账本。
- [用 agent 写纯 Python HTML5 解析器](https://friendlybit.com/python/writing-justhtml-with-coding-agents/)（38）——100% 通过 html5lib 测试，零依赖；用覆盖率反过来删代码，treebuilder 从 786 行降到 453 行，速度反而更快。
- [一个下午用 Claude Code 从零写出可启动的 x86_64 OS](https://isene.org/2025/11/SimplicityOS.html)（29）——核心是一个 Forth 解释器，当「全委托」的极限测试。
- [把 Qwen2.5-Coder-7B 微调到冷门图表语言](https://huy.rocks/everyday/12-01-2025-ai-teaching-an-llm-a-niche-diagraming-language)（38）——语法正确率 86%，附数据构造与失败样本。
- [Claude Code 调试底层密码学](https://words.filippo.io/claude-debugging/)（63）——价值不在生成，而在读测试、提假设、跑最小复现：「debug 模式」比「生成模式」可信。
- [Your job is to deliver code you have proven to work](https://simonwillison.net/2025/Dec/18/code-proven-to-work/)（114）——交付标准：手动跑通（必要时录屏）+ 一个 revert 就会失败的自动化测试。

### 8.8 与 HN 的差异

| 维度 | HN | Lobsters |
| --- | --- | --- |
| 评审 | 结论式：「瓶颈转移到 review」 | 算术式：400 行/小时、每周 10–40 个时段 |
| 政策 | 新闻：「某项目禁了 AI」 | 文本：四份贡献政策的制度对比 |
| 教育 | 观点与面试失效 | 随机对照实验 + 教学法 |
| 工具 | 产品、计费、署名 | 编辑器作为 agent 宿主、模型与 harness 适配 |
| 作品 | 发布与分数 | 账本与可复现步骤 |

一句话：**HN 告诉你「发生了什么」，Lobsters 告诉你「代价是什么、规则该怎么写」。**

---

## 9. 合起来看：七条判断

> 以下是我的归纳（个人判断），依据是上面这些一手记录与讨论，不是任何单一来源的结论。

**1. 「AI 写得快」不是生产力结论，只是成本转移。**
写的时间下降了，审的时间、理解的时间、迁移的时间上升了。70% 问题、tech debt 利息、CI 瓶颈、review 泡沫，说的都是同一件事。**度量 AI 收益时，必须把 review 与维护算进去，否则得到的是幻觉。**

**2. review 能力会随「不写」而退化，这是最容易被忽略的风险。**
「AI 写、人审」看起来是分工，实际上是让 review 者失去判断所需的肌肉。可行的对抗是刻意保留手写与 debug 的训练量，以及让 reviewer 参与设计而不只是验收。

**3. spec 不是银弹，但「没有 spec 的 agent」更糟。**
SDD 的回潮有真实需求（长任务、多 agent、可审计），但反方说得对：spec 自己也要维护，而且会和代码漂移。可用的折中是**短 spec + 可执行的验收条件**，而不是几百页设计文档。

**4. 组织实验比工具评测更有信息量。**
Cisco 的无限 token、Linux 的内核规则、Linear 的 CI 重做、Proton 的 AI 面试风波——这四个案例分别对应预算、治理、基础设施、人事四条线。想在自己的团队推 AI 编程，先看这四件事有没有配套，而不是先选模型。

**5. 工具会继续分化成「深度集成」和「可关闭」两条路。**
这不是过渡状态，而是稳定的市场结构：一部分人要把 agent 放进 IDE 的每一处，另一部分人要把 AI 从工具链里彻底摘掉。产品如果试图同时讨好两边，通常两边都不满意。

**6. 法律风险目前被低估，但还没有判例。**
GPL 传播论、AI 重写洗许可证、生成代码的版权归属，都停留在理论和个案。**在判例出现之前，最稳妥的做法是保留 provenance**：记录哪些代码由哪个模型、在什么提示下生成，以及人工改了什么。

**7. 真正的采用信号是「作品」，不是「观点」。**
这份材料里分数最高的往往是争论，但最值得记住的是那些有真实产出的：芯片、PCB、MMORPG、反编译、十万行 Rust。**判断一个团队是否真的在用 AI，看他们 ship 了什么，不看他们转发了什么。**

---

## 10. 参考与复现

### 10.1 数据源

- Hacker News Algolia：`https://hn.algolia.com/api/v1/search`、`search_by_date`、`/api/v1/items/<id>`
- Hacker News Firebase：`https://hacker-news.firebaseio.com/v0/item/<id>.json`
- Lobsters：`https://lobste.rs/t/<tag>.json`、`https://lobste.rs/s/<id>.json`

### 10.2 查询示例

```text
# 关键词 + 分数门槛
https://hn.algolia.com/api/v1/search?query=vibe%20coding&tags=story&numericFilters=points%3E100&hitsPerPage=100

# 时间窗内按日期排序
https://hn.algolia.com/api/v1/search_by_date?query=AI%20coding&tags=story&numericFilters=created_at_i%3E1735689600

# Lobsters 标签页
https://lobste.rs/t/practices.json?page=2
```

### 10.3 已知偏差

- 分数为 2026-11-30 快照，会漂移。
- HN 的讨论偏向英文、偏向有争议的话题；「安静但有用」的工程文分数往往不高。
- 「AI 编程」与「agent 开发」的边界模糊，本文件按「是否在讨论写代码这件事」来分，个别条目可能两篇都沾边。
- 2026 年的公司事件与产品名按抓取结果记录，未独立核实；引用具体数字前建议回原文。
- 本文件由两个子智能体并行采集、人工合并；未逐条重读全部原文。

### 10.4 相关文件

- [HN / Lobsters 上的 AI Agent 与 AI 应用开发](agent-ai-dev-hn-lobsters.md) —— 框架、harness、评测、事故
- [2026 AI Agent 框架全景](ai-agent-frameworks-2026.md) —— 选型视角
- [AI 应用开发 / Agent 开发岗位与求职市场](ai-app-agent-job-market-2026.md) —— 就业视角
