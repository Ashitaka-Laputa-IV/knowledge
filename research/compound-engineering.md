# Compound Engineering 调研

> 调研日期：2026-11-30 ｜ 对象：Every 的 Compound Engineering 方法论与官方插件
> 仓库：[EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin)（MIT）

## TL;DR

- **它不是一个工具，而是一套「让每次工程工作都降低下一次成本」的方法论**，插件只是把这套流程固化成 38 个 agent skills。
- 核心循环：**brainstorm → plan → work（含 simplify + review）→ compound**。前三步产出一个功能，第四步产出一个「下次更好用」的系统。
- 官方主张时间分配是 **80% 规划与评审、20% 执行**；放到整个工程周期则是 **50% 做功能、50% 改进系统**。
- 目前 26.3k stars、2.1k forks、14 个 agent host 支持、MIT；维护者是 Kieran Klaassen 和 Trevin Chow。
- **最大价值在 `docs/solutions/` 这个知识沉淀闭环，最大风险是仪式感、token 成本和文档腐化。** 适合长期维护、小团队/单人负责多产品的场景；不适合一次性脚本和赶工热修。

---

## 1. 它到底是什么

一句话：**把「技术债」反过来变成「技术资产」的 AI 工程流程。**

传统开发里，每加一个功能，代码库就更复杂一点，下一个人要重新理解一遍上下文；每个 bug 修完，经验留在某个人脑子里。Compound Engineering 的假设是：如果每次工作结束都把「为什么这样做、哪里踩坑、下次怎么避免」写进 agent 会读的地方，那么第 N 次任务的起点会比第 N-1 次更高。

它由三部分组成：

| 层 | 内容 |
| --- | --- |
| 理念 | 每个工作单元都应让后续工作更容易，而不是更难 |
| 流程 | plan → work → review → compound 的循环 |
| 实现 | 官方插件：38 个 skills、多 host 安装、`docs/` 产物目录、`config.yaml` 配置 |

注意命名演变：2025 年 8 月 Kieran 称之为 **compounding engineering**，2025 年 12 月 Dan Shipper 与 Kieran 合写的文章改称 **compound engineering**，插件名也固定为 `compound-engineering`。中文语境里两种叫法都能看到。

---

## 2. 起源与时间线

| 时间 | 事件 |
| --- | --- |
| 2025-08-18 | Kieran Klaassen 在 Every 发表《My AI Had Already Fixed the Code Before I Saw It》，首次提出 "compounding engineering" |
| 2025-10-09 | GitHub 仓库 `EveryInc/compound-engineering-plugin` 创建 |
| 2025-12-11 | Dan Shipper + Kieran 发表《Compound Engineering: How Every Codes With Agents》，正式定名并系统化描述四步循环 |
| 2026 年 | 插件从「26 agents + 23 commands + 13 skills」演进为 **root-native、skills-only 的 38 skills**，支持 14 个 host |
| 2026-11-30 | 26,271 stars / 2,057 forks / 86 open issues，MIT |

背景很重要：这套方法不是实验室产物，而是 Every 用 **单人工程团队** 维护 5 个产品（Cora、Monologue、Sparkle、Spiral、Every.to）时逼出来的。Kieran 是 Cora 的 GM，插件最初就是「边做产品边做工具」的副产物。

---

## 3. 核心主张

### 3.1 复利，而不是折旧

> "Each unit of engineering work should make subsequent units easier — not harder."

传统工程默认复杂度单调上升；CE 认为只要把学习写进系统，代码库复杂度上升的同时，AI 对它的理解也在上升，净效果可以是「越做越快」。

### 3.2 计划是新的代码

计划文档成为真正的 source of truth：agent 依据计划生成、测试、验证代码。先改想法再改代码，比先写代码再补文档便宜得多。

### 3.3 品味要进系统，不要进 review

命名、错误处理、测试风格这些「资深工程师脑子里的东西」，应该被写进 `AGENTS.md` / `CLAUDE.md`、review agent、skill 和检查规则里，而不是靠人肉逐行 review 传递。

### 3.4 建安全网，而不是建关卡

不逐行审代码，而是用测试、自动 review、监控、回滚能力来托底。「不信任输出」的正确反应是补系统，而不是回到人工盯每一行。

### 3.5 环境要 agent-native

agent 能跑测试、看日志、开分支、提 PR、读 CI，才算真正参与工程。人能做而 agent 不能做的事，最后都会变成人的手工负担。

### 3.6 接受「第一版很烂」

Every 给出的经验数字：**第一版 95% 是垃圾，第二版仍有 50%**。这不是失败，而是流程的一部分——目标不是一次做对，而是让第三版比第一版更快落地。

> ⚠️ 这些百分比是厂商自述经验，没有公开的对照实验或基准测试支撑，阅读时应按「案例分享」而非「实验结论」对待。

---

## 4. 循环怎么跑

当前官方 README 的四步：

```
ce-brainstorm  →  ce-plan  →  ce-work（内含 simplify + review）  →  ce-compound
      ↑                                                                    │
      └──────────────── 下一次规划读取 docs/solutions/ ←──────────────────┘
```

早期文章写作 **Plan → Work → Review → Compound**；现在 review 被折叠进 `ce-work`，但 `ce-code-review` / `ce-simplify-code` 仍可单独调用。两种说法指的是同一件事。

### 4.1 Brainstorm：把模糊需求问清楚

- 轻量调研代码库，然后**一次问一个问题**，澄清目的、用户、约束、边界情况
- 产出 requirements-only 的统一计划，存到 `docs/brainstorms/`
- 适合「不知道要建什么」的阶段；需求已经清楚时可以直接 `ce-plan`

### 4.2 Plan：把需求变成可执行方案

- 并行调研：代码库模式、框架文档、行业最佳实践、用户流程与边界
- 产出：目标、架构、涉及文件、实现步骤、成功标准、参考来源
- 关键点：计划里会**主动检索 `docs/solutions/` 中的历史教训**，把约束带进新计划——这就是「复利」真正发生的地方
- `ultrathink` / deepen 模式会拉起更多并行研究 agent（官方称 40+）

### 4.3 Work：执行、简化、自审、交付

- 默认在 git worktree / 独立分支里做，隔离风险
- 按计划逐项实现，每步跑测试、lint、类型检查
- 结束前自己 simplify + code review，再提交、开 PR
- 官方强调「信任计划就可以不盯每一行」，但需要有测试和回滚兜底

### 4.4 Compound：把这次的教训变成下次的默认值

- 六个并行子 agent：上下文分析、方案提取、关联文档、防复发策略、分类打标、文档撰写
- 产出带 YAML frontmatter 的 markdown，落到 `docs/solutions/`，按类别组织，便于后续检索
- 检验标准：**「下次系统会不会自动抓到这个问题？」** 如果不会，说明沉淀得不够可执行

### 4.5 自主模式：`lfg`

`/lfg` 把整条流水线串起来：选路线（plan 或 `ce-debug` 修复）→ 实现 → simplify → code review 并应用修复 → compound → 浏览器测试 → 提交 → push → 开 PR → 盯 CI 并有限次修复。它**不会自动 merge**，修复预算用完会带着遗留项停下。

建议先 `ce-brainstorm` 再 `lfg`，否则等于让 agent 拿一句话需求去规划。

---

## 5. 38 个 skills 的全景

官方按用途分组（截至 2026-11-30）：

| 分组 | Skills | 作用 |
| --- | --- | --- |
| 核心循环 | `ce-brainstorm` `ce-plan` `ce-work` `ce-compound` | 每次迭代的四步 |
| 循环外围 | `ce-strategy` `ce-product-pulse` `ce-sweep` `ce-retro` `ce-compound-refresh` | 战略锚点、反馈扫描、复盘、刷新旧知识 |
| 按需调用 | `ce-ideate` `ce-bakeoff` `ce-pov` `ce-debug` `ce-explain` `ce-simplify-code` `ce-code-review` `ce-doc-review` `ce-optimize` `ce-prototype` | 具体问题出现时才用 |
| Git 流程 | `ce-commit` `ce-commit-push-pr` `ce-babysit-pr` `ce-resolve-pr-feedback` `ce-worktree` | 提交、发 PR、守 PR、处理 review、隔离工作区 |
| 自主流水线 | `lfg` | 全流程托管 |
| 测试与设计 | `ce-test-browser` `ce-test-xcode` `ce-polish` `ce-dogfood` | 验证与打磨 |
| 协作 | `ce-proof` `ce-handoff` `ce-promote` | 发布文档、交接、推广文案 |
| 工具 | `ce-help` `ce-setup` `ce-noslop` `wtf` `ce-retune` `ce-riffrec-feedback-analysis` | 帮助、初始化、写作、维护 |

几个值得单独说的：

- **`ce-pov`**：除了给判断，还能组「oracle panel」咨询其他模型并汇总意见，适合技术选型。
- **`ce-retune`**：用测量驱动的方式重新调优 skill 语料，**没有 A/B 基准会直接拒绝执行**——这是整个项目里少见的「反自嗨」设计。
- **`ce-compound-refresh`**：已并入 `ce-compound`，只作为旧名字兼容。
- **`ce-proof`**：把 markdown 发布到 Proof 并回传链接，适合把计划/调研直接共享给非工程同事。

---

## 6. 知识落盘：文件都写在哪

默认布局（可配置）：

```
your-project/
├── AGENTS.md / CLAUDE.md      # 每次会话都会读的偏好与项目规则
├── .compound-engineering/
│   └── config.yaml            # 配置（如 docs_root 重定位产物目录）
├── docs/
│   ├── brainstorms/           # ce-brainstorm 产出
│   ├── plans/                 # ce-plan 产出
│   └── solutions/             # ce-compound 产出（按类别，带 frontmatter）
└── todos/                     # 早期版本的 P1/P2/P3 待办（新版更多用 docs/plans）
```

三个关键机制：

1. **`docs_root` 配置**：如果项目 `docs/` 是受版本管理的正式内容，可以把所有 CE 产物挪到一个统一根目录，避免污染。
2. **Compound Packs（实验性）**：把团队规范、安全策略、某技术栈的血泪规则打包成只读规则集（本地目录或 ref-pinned git 仓库），planning 时作为依据、review 时强制执行，并且每条引用都能指回规则文件。这是从「单仓库复利」走向「组织级复利」的关键设计。
3. **`ce-setup`**：首次进入项目时检查工具能力、生成 `config.yaml`、处理 gitignore，避免手工搭骨架。

> 一个容易被忽略的点：**沉淀不等于可检索**。如果 `docs/solutions/` 写到几百篇却没有好的分类和检索，agent 找不到就等于没写。CE 用 frontmatter + 分类 + 规划期主动检索来解决，但仍需人工定期 `ce-compound` 审计/刷新。

---

## 7. 安装与当前环境

主流安装方式：

| Host | 命令 |
| --- | --- |
| Claude Code | `/plugin marketplace add EveryInc/compound-engineering-plugin` → `/plugin install compound-engineering` |
| Cursor | `/add-plugin compound-engineering` |
| Codex CLI | `codex plugin marketplace add ...` → `codex plugin add compound-engineering@compound-engineering-plugin` |
| OpenCode | `opencode.json` 的 `plugin` 数组加入 `compound-engineering@git+https://github.com/EveryInc/compound-engineering-plugin.git` |
| 其他 | Kimi、Cline、Grok、Devin、Copilot、Factory Droid、Qwen、Pi、omp、Antigravity 等，共 14 个 host |

**本机现状（本次调研验证）**：`~/.config/opencode/opencode.json` 的 `plugins` 里已经配置了

```json
"compound-engineering@git+https://github.com/EveryInc/compound-engineering-plugin.git"
```

所以本次会话里能直接看到 `ce-*` 系列 skill。也就是说，调研对象不是「远处的项目」，而是当前工作环境正在使用的工具。

升级注意：官方从旧的 `agents/` + `commands/` 布局迁移到了 **root-native、skills-only**。老用户升级必须先刷新 marketplace 再更新插件，单独跑 `/plugin update` 会留在旧版本。

---

## 8. 官方给出的效果数据

来自 Every 自己的文章（**厂商自述，非独立验证**）：

- 5 个产品、以单人工程团队为主，服务数千日活用户
- 功能交付周期从 **1 周以上降到平均 1–3 天**
- PR review 周期从 **数天降到数小时**
- 「一个开发者今天能做几年前五个开发者的事」
- 第一版 95% 不可用、第二版 50% 不可用

这些数字有具体的产品背景（Cora 等），不能直接外推到所有团队；但它们至少说明这套流程在「高迭代、强 agent 依赖、单人负责制」的环境里跑通过。

---

## 9. 批判性评估

### 优势

1. **闭环完整**：多数 AI 工程方法停在「plan → code → review」，CE 多了 compound 这一步，并且真的把产物接回下一次 planning。
2. **多 host、MIT、无锁定**：同一套 skill 可以跑在 Claude Code / Codex / Cursor / OpenCode 等，迁移成本低。
3. **流程可裁剪**：38 个 skill 不是必须全用，核心四步 + 按需 review 就能跑。
4. **对「人」的定位清晰**：人负责意图、品味、判断和最终 review；agent 负责研究、实现、检查、记录。
5. **有反自嗨机制**：`ce-retune` 要求基准测试，`lfg` 不自动 merge，`ce-code-review` 要求给出可执行发现——这些细节比宣传语更可信。

### 成本与风险

1. **仪式感与 token 成本**：一次 `lfg` 可能拉起 50+ agent，plan 阶段 40+ 并行研究。小改动用全套流程，成本远高于收益。
2. **文档腐化**：`docs/solutions/` 很容易变成「写了没人看」的坟墓。规则过期比没有规则更危险，必须配合 `ce-compound-refresh` 定期审计。
3. **review 噪声**：12–14 个 LLM reviewer 并行，必然产生误报和优先级争议。P1/P2/P3 的最终判断仍然是人。
4. **技能过载**：38 个 skill 的命名和边界对新人不友好（`ce-compound` vs `ce-compound-refresh`、`ce-plan` vs `ce-brainstorm` 都需要学）。
5. **流程锁定与升级摩擦**：布局迁移、marketplace 刷新顺序、各 host 的能力差异，都会带来维护成本。
6. **安全边界**：官方建议在可信环境里 `--dangerously-skip-permissions`；同时 agent 要读生产日志、开 PR、跑迁移。权限给得越多，prompt injection 和误操作的面越大。repo 内容本身是不可信输入，这一点在 skill 执行模型里尤其要注意。
7. **并行冲突**：多 agent 同时改同一代码库需要 worktree、feature flag、小 PR 纪律，否则合并冲突会吃掉收益。
8. **替代不了基础设施**：CE 不替你写测试、不替你搭 CI、不替你监控。没有这些，「信任流程」就是裸奔。

### 不适合的场景

- 一次性脚本、临时数据清洗、几行配置修改
- 生产事故热修（先止血，再补 compound）
- 强监管、要求逐行审计签字的流程
- 团队不愿意维护文档和规则，只想「装个插件就变快」

---

## 10. 与相邻方法对比

| 方法 | 核心 | 与 CE 的差异 |
| --- | --- | --- |
| **Compound Engineering** | 四步循环 + 知识沉淀 + 38 skills | 最完整，强调 compound 和跨 host；也最重 |
| GitHub spec-kit | spec → plan → tasks → implement | 更轻、更贴 GitHub 工作流；知识沉淀弱于 CE |
| BMAD-METHOD | 角色化 agent（PM/Architect/Dev/QA） | 更强调角色分工和文档模板；流程更重、更「表演化」 |
| Agent OS | 把标准注入 agent 上下文 | 更轻量，偏规则层；没有完整 review/compound 闭环 |
| 原生 `AGENTS.md` + TDD + PR review | 手写规则 + 测试 + 人审 | 零依赖、最灵活；复利靠人肉维护 |

结论：CE 不是唯一解，但它是目前**把「知识复利」做得最具体、可安装、可验证**的一套。其他方法大多解决「怎么让 agent 按规范写代码」，CE 多解决了「怎么让 agent 下次不再犯同样的错」。

---

## 11. 如果要在团队里采用

### 第一周：最小可用

1. 安装插件，在项目里跑 `ce-setup`
2. 写一版 `AGENTS.md`：构建/测试命令、目录约定、三条最重要的代码品味
3. 选一个中等复杂度的功能，走 `ce-plan` → `ce-work`
4. 不要一上来用 `lfg`

### 第二周：加上复利

1. 每次 PR 合并前跑 `ce-compound`，只记录「下次会再犯」的教训
2. 下一次 `ce-plan` 时检查是否真的引用了 `docs/solutions/`
3. 记录三个数：交付周期、review 发现采纳率、重复错误次数

### 第一个月：形成系统

1. 把高频 review 意见固化成规则或自定义 reviewer
2. 用 `ce-retro` 看哪些环境摩擦在拖慢 agent
3. 需要跨仓库规范时再上 Compound Packs，不要提前抽象

### 验证是否值得

做一个两周的小实验：选 3 个规模相近的任务，1 个走原流程、2 个走 CE，记录 **总耗时、token 成本、review 返工次数、上线后缺陷数**。如果 CE 组在「返工」和「重复错误」上没有明显下降，说明问题不在流程，而在规则质量和测试覆盖。

---

## 12. 结论

Compound Engineering 的真正创新点不是「多 agent 并行」——那是 2025 年以来所有 coding agent 都在做的事——而是**把「学习」变成了流程里一个不可跳过的、有产物、有检索、有验证的步骤**。

它值得借鉴的三个想法，即使不用插件也成立：

1. 每次任务结束问一句「下次怎么让 agent 自动避免这个问题？」
2. 把品味写成规则，而不是留在 review 评论里。
3. 用测试、监控、回滚建安全网，而不是用逐行 review 建关卡。

它最需要警惕的一点：**不要把「写了很多文档」误当成「系统变聪明了」。** 只有当这些文档在下次 planning 时被真正检索、引用、执行，复利才发生；否则只是更贵的仪式。

---

## 参考

- 官方仓库（README / skills / docs）：<https://github.com/EveryInc/compound-engineering-plugin>
- 官方指南：<https://every.to/guides/compound-engineering>
- 起源文章（2025-08-18）：<https://every.to/source-code/my-ai-had-already-fixed-the-code-before-i-saw-it>
- 定名文章（2025-12-11）：<https://every.to/chain-of-thought/compound-engineering-how-every-codes-with-agents>
- Kieran 访谈：《The Era of Compound Engineering》 <https://www.youtube.com/watch?v=_ehJyfHg1Vk>
- GitHub API 仓库数据（stars/forks/创建时间），访问于 2026-11-30

> 数据与 star 数会随时间变化；引用具体数字时请注明日期。
