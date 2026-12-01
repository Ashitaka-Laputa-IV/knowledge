# 译文规范

本目录存放外部文章的本地化译文。目标是：**离线可读、术语一致、可回溯原文**。

## 文件命名

- 译文：`research/sources/<slug>.zh.md`
- 配图：**直接引用原文图片 URL，不下载到仓库**（控制仓库体积）
- slug 尽量与原文标题对应，必要时加站点前缀（如 `openai-harness-engineering`）

## 文件模板

```markdown
# <中文标题>

> **原文标题**：<英文标题>
> **原文地址**：<URL>
> **作者**：<作者/团队>
> **发布时间**：<YYYY-MM-DD>
> **译文日期**：<YYYY-MM-DD>
> **版权**：原文及配图版权归 <版权方> 所有，本译文仅用于学习与研究

> **编者注（可选）**
>
> 仅当原文有「内容已过时」「后续有更新」等提示，或译文需要交代删节时使用。

![<中文 alt>](<原图 URL>)

---

<正文>

---

*译注：<可选，说明删节、术语选择或原文错误>*
```

## 翻译要求

1. **全文翻译，不做摘要。** 段落顺序、标题层级、列表层级与原文一致。
2. **代码块、命令、API 名称、参数名不翻译。**
3. 专有名词首次出现时加英文，例如「检索增强生成（RAG）」；之后只用中文。
4. 保留作者的语气：讽刺、谨慎、断言都要译出来，不要中性化。
5. 原文的链接保留原 URL；只有「文章自身入口」在中文调研文档里改成本地路径。
6. 图片直接引用原文 URL，**不下载到仓库**；引用前抽查是否可访问（部分站点有防盗链，必要时用原站 CDN 链接）。
7. 原文的导航栏、页脚、订阅框、相关推荐不译。
8. **抓不到原文就不要写。** 建一个 stub，注明抓取失败与原因，不要凭记忆补内容。

## 术语表

| 英文 | 中文 | 备注 |
| --- | --- | --- |
| agent | 智能体 | 首次出现可写「智能体（agent）」 |
| agentic systems | 代理式系统 | |
| harness | harness | 不译，2026 年已成本地术语 |
| workflow | 工作流 | |
| prompt chaining | 提示链 | |
| routing | 路由 | |
| parallelization | 并行化 | |
| orchestrator-workers | 编排者-工作者 | |
| evaluator-optimizer | 评估者-优化者 | |
| augmented LLM | 增强型 LLM | |
| context engineering | 上下文工程 | |
| context window | 上下文窗口 | |
| tool use / tool calling | 工具调用 | |
| guardrail | 护栏 | |
| human-in-the-loop | 人在环中 | |
| eval / evaluation | 评测 | |
| benchmark | 基准测试 | 榜单可保留 benchmark |
| sandbox | 沙箱 | |
| checkpoint | 检查点 | |
| token | token | 不译 |
| inference | 推理 | |
| fine-tuning | 微调 | |
| ACI (agent-computer interface) | 智能体-计算机接口 | |
| spec-driven development | 规格驱动开发 | |
| vibe coding | vibe coding | 不译，首次可加引号 |

## 质量自检

- 随机抽三段对照原文，确认没有漏段、没有合并段。
- 所有图片 URL 可访问（至少抽查首尾各一张）。
- 标题层级没有跳级。
- 中文里没有残留整句英文（代码与专名除外）。
